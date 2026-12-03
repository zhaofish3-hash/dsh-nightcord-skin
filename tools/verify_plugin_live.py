#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""verify_plugin_live.py — Nightcord 插件实机验收（C1 五屏 + v1.5 行为）。

做四件事：
  1. 等插件接管：确认 [data-nightcord-plugin-toggle] 私有按钮、data-nightcord-stamped 章、
     style[data-plugin-css] 与 ≥139 个 inline token 全部就位；
  2. 核对 compat 四条的可见效果：body 底色透明、正文色、#root 透明、--shiki-background；
  3. 抓 5 屏（侧栏/标题栏、会话区空态、输入条、代码块、设置弹窗），并扫描官方蓝紫残留；
  4. 用插件自己的三色点按钮切到浅色，重抓同一批屏。

用法：
  C:\\Python314\\python tools/verify_plugin_live.py --url http://127.0.0.1:<端口> --tag v15
"""
from __future__ import annotations

import argparse
import json
import os
import sys
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

import gui_auth  # noqa: E402
import gui_theme  # noqa: E402

ROOT = HERE.parent
SHOTS = ROOT / "shots"
# 截图文件名前缀（命令行 --tag），避免多轮跑互相覆盖
TAG = "v15"

# 官方默认渐变/强调色（design-facts §1.9 与 token-map 记录），出现即视为“官方蓝紫残留”。
OFFICIAL_RGB = {
    "rgb(57, 100, 254)": "#3964fe",   # 官方蓝
    "rgb(2, 147, 180)": "#0293b4",    # 官方青
    "rgb(42, 47, 182)": "#2a2fb6",    # 官方紫蓝
}

STATE_JS = r"""() => {
  const html = document.documentElement;
  const body = document.body;
  const style = document.querySelector('style[data-plugin-css]');
  const own = document.querySelectorAll('[data-nightcord-plugin-toggle]');
  const any = document.querySelectorAll('[data-nightcord-theme-toggle]');
  const stamp = document.querySelector('[data-nightcord-stamped]');
  const row = document.querySelector("[data-dsh-surface='sidebar'] [data-window-drag='true']");
  const after = row ? getComputedStyle(row, '::after') : null;
  let inline = 0;
  for (const prop of body.style) if (prop.startsWith('--dsw-')) inline += 1;
  const cs = getComputedStyle(body);
  const rootEl = document.getElementById('root');
  return {
    skinAttr: html.getAttribute('data-dsh-skin'),
    themeSource: html.getAttribute('data-ds-theme-source'),
    darkAttr: body.hasAttribute('data-ds-dark-theme'),
    inlineTokens: inline,
    styleCount: document.querySelectorAll('style[data-plugin-css]').length,
    ruleCount: style && style.sheet ? style.sheet.cssRules.length : -1,
    ownButtons: own.length,
    anyButtons: any.length,
    stamped: !!stamp,
    stampSurface: stamp ? stamp.getAttribute('data-dsh-surface') : null,
    btnAria: own.length ? own[0].getAttribute('aria-label') : null,
    btnTitle: own.length ? own[0].getAttribute('title') : null,
    bodyBg: cs.backgroundColor,
    bodyColor: cs.color,
    rootBg: rootEl ? getComputedStyle(rootEl).backgroundColor : null,
    shikiBg: cs.getPropertyValue('--shiki-background').trim(),
    bgBase: cs.getPropertyValue('--dsw-alias-bg-base').trim(),
    sidebarFill: cs.getPropertyValue('--dsw-specific-sidebar-fill').trim(),
    motifContent: after ? after.content : null,
  };
}"""

RESIDUE_JS = r"""() => {
  const official = ['rgb(57, 100, 254)', 'rgb(2, 147, 180)', 'rgb(42, 47, 182)'];
  const hits = [];
  const props = ['color', 'backgroundColor', 'borderTopColor', 'borderBottomColor',
                 'borderLeftColor', 'borderRightColor', 'outlineColor', 'fill', 'stroke'];
  for (const el of document.querySelectorAll('body *')) {
    if (el.offsetParent === null && getComputedStyle(el).position !== 'fixed') continue;
    const cs = getComputedStyle(el);
    for (const prop of props) {
      const value = cs[prop];
      if (!value || value === 'rgba(0, 0, 0, 0)') continue;
      if (official.includes(value)) {
        hits.push({ tag: el.tagName, cls: String(el.className || '').slice(0, 60), prop, value });
      }
    }
  }
  return { count: hits.length, samples: hits.slice(0, 12) };
}"""


def wait_for_takeover(page, timeout_ms=30000) -> bool:
    try:
        page.wait_for_function(
            "() => document.querySelectorAll('[data-nightcord-plugin-toggle]').length === 1",
            timeout=timeout_ms,
        )
        return True
    except Exception:
        return False


def js_click(page, js: str) -> bool:
    try:
        return bool(page.evaluate(js))
    except Exception:
        return False


def open_settings(page) -> bool:
    for combo in ("Control+Alt+Comma", "Control+Alt+,"):
        try:
            page.keyboard.press(combo)
            page.wait_for_timeout(1500)
            if page.evaluate("() => !!document.querySelector('[role=\"dialog\"]')"):
                return True
        except Exception:
            pass
    if js_click(page, "() => { const el=document.querySelector('[data-slot=\"settings.launcher\"]'); if (el) { el.click(); return true } return false }"):
        page.wait_for_timeout(900)
        if js_click(page, "() => { const els=[...document.querySelectorAll('button,[role=\"menuitem\"],div,span')]; const el=els.find(e => (e.innerText||'').trim()==='设置' && e.offsetParent!==null); if (el) { el.click(); return true } return false }"):
            page.wait_for_timeout(1600)
            return True
    return False


def park(page, press_escape=True):
    try:
        page.mouse.move(900, 780)
        page.wait_for_timeout(300)
        if press_escape:
            page.keyboard.press("Escape")
            page.wait_for_timeout(250)
    except Exception:
        pass


def capture(page, shots: list[tuple[str, str]], name: str, scheme: str, clip=None, press_escape=True) -> None:
    park(page, press_escape)
    path = SHOTS / f"{TAG}-{scheme}-{name}.png"
    try:
        if clip:
            page.screenshot(path=str(path), clip=clip)
        else:
            page.screenshot(path=str(path))
        shots.append((name, str(path)))
    except Exception as exc:  # noqa: BLE001
        shots.append((name, f"FAILED: {exc}"))


def open_code_session(page) -> bool:
    hints = [
        "编写跨 harness 皮肤插件",
        "Nightcord 压缩包能否改",
        "复用PPTX工作流工具包评估",
        "人格创建影响与harness文档总结",
    ]
    for hint in hints:
        try:
            loc = page.get_by_text(hint, exact=False).first
            loc.wait_for(state="visible", timeout=8000)
            loc.click()
            page.wait_for_timeout(2200)
            page.wait_for_function(
                "() => document.querySelectorAll('[data-chat-flow-kind]').length > 0", timeout=15000
            )
            page.wait_for_timeout(1200)
            return True
        except Exception:
            continue
    return False


def collect_screens(page, shots: list[tuple[str, str]], scheme: str, report: dict) -> None:
    # 1 侧栏/标题栏（整屏 + 侧栏裁切）
    capture(page, shots, "1-sidebar-title", scheme)
    capture(page, shots, "1-sidebar-title-crop", scheme, clip={"x": 0, "y": 0, "width": 340, "height": 900})

    # 2 会话区空态：优先回到 hero
    try:
        page.evaluate(
            "() => { const b=[...document.querySelectorAll('button')].find(e => /新会话|新建会话|New session/i.test((e.innerText||e.getAttribute('aria-label')||''))); if (b) b.click(); }"
        )
        page.wait_for_timeout(2200)
    except Exception:
        pass
    capture(page, shots, "2-session-empty", scheme)

    # 3 输入条
    try:
        composer = page.locator('[data-slot="conversation.composer"] [contenteditable="true"]').first
        composer.click(force=True, timeout=8000)
        page.keyboard.type("25:00 — ")
        page.wait_for_timeout(600)
    except Exception as exc:  # noqa: BLE001
        report.setdefault("notes", []).append(f"composer: {exc}"[:160])
    capture(page, shots, "3-composer", scheme)
    try:
        page.keyboard.press("Control+A")
        page.keyboard.press("Delete")
    except Exception:
        pass

    # 4 代码块
    opened = open_code_session(page)
    report["state"]["codeSessionOpened"] = opened
    if opened:
        try:
            loc = page.locator("pre").first
            if loc.count():
                loc.scroll_into_view_if_needed(timeout=6000)
                page.wait_for_timeout(1200)
        except Exception:
            pass
    report["state"]["preCount"] = page.evaluate("() => document.querySelectorAll('pre').length")
    capture(page, shots, "4-codeblock", scheme)

    # 5 设置弹窗：优先用账号菜单路径（快捷键在部分版本不可用）
    opened = False
    try:
        gui_theme.open_settings(page)
        opened = page.evaluate("() => !!document.querySelector('[role=\"dialog\"]')")
    except Exception as exc:  # noqa: BLE001
        report.setdefault("notes", []).append(f"settings(gui_theme): {exc}"[:160])
    if not opened:
        opened = open_settings(page)
    report["state"]["settingsOpened"] = opened
    page.wait_for_timeout(1200)
    capture(page, shots, "5-settings", scheme, press_escape=False)
    try:
        page.keyboard.press("Escape")
        page.wait_for_timeout(700)
    except Exception:
        pass


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--url", default=os.environ.get("DSH_GUI_URL", "http://127.0.0.1:55626"))
    ap.add_argument("--tag", default="v15")
    ap.add_argument("--wait", type=int, default=6000)
    args = ap.parse_args()

    global TAG
    TAG = args.tag

    SHOTS.mkdir(exist_ok=True)
    report: dict = {
        "tag": args.tag,
        "url": args.url,
        "capturedAt": time.strftime("%Y-%m-%dT%H:%M:%S%z"),
        "state": {},
        "shots": [],
        "screens": [],
    }

    with sync_playwright() as p:
        browser = p.chromium.launch(
            headless=True, args=["--disable-lcd-text", "--force-color-profile=srgb"]
        )
        ctx = browser.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=1)
        gui_auth.add_auth_cookie(ctx, args.url)
        page = ctx.new_page()
        errors: list[str] = []
        failed: list[str] = []
        page.on("pageerror", lambda e: errors.append(str(e)[:200]))
        page.on("console", lambda m: errors.append(f"[{m.type}] {m.text}"[:200]) if m.type == "error" else None)
        page.on("response", lambda r: failed.append(f"HTTP {r.status} {r.url}") if r.status >= 400 else None)

        page.goto(args.url, wait_until="domcontentloaded", timeout=30000)
        page.wait_for_timeout(args.wait)
        gui_theme.dismiss_welcome(page)
        page.wait_for_timeout(1500)

        # 主题是服务端持久化的全局状态：开场先钉到深色，保证明暗标签与截图一致
        try:
            gui_theme.set_theme(page, "dark")
            report["state"]["forcedDarkAtStart"] = True
        except Exception as exc:  # noqa: BLE001
            report.setdefault("notes", []).append(f"force dark: {exc}"[:160])
        page.wait_for_timeout(1200)

        took_over = wait_for_takeover(page)
        report["state"]["tookOver"] = took_over
        report["state"]["dark"] = page.evaluate(STATE_JS)
        report["state"]["residueDark"] = page.evaluate(RESIDUE_JS)

        shots_dark: list[tuple[str, str]] = []
        collect_screens(page, shots_dark, "dark", report)
        report["screens"] += [{"scheme": "dark", "name": n, "path": q} for n, q in shots_dark]

        # 用插件自己的三色点按钮切到浅色（顺带验证 v1.5 按钮可用）
        toggled = js_click(page, "() => { const b=document.querySelector('[data-nightcord-plugin-toggle]'); if (b) { b.click(); return true } return false }")
        page.wait_for_timeout(2500)
        report["state"]["toggledByOwnButton"] = toggled
        report["state"]["light"] = page.evaluate(STATE_JS)
        report["state"]["residueLight"] = page.evaluate(RESIDUE_JS)

        shots_light: list[tuple[str, str]] = []
        collect_screens(page, shots_light, "light", report)
        report["screens"] += [{"scheme": "light", "name": n, "path": q} for n, q in shots_light]

        # 主题是服务端持久化的全局状态：截图跑完必须留在深色
        try:
            gui_theme.set_theme(page, "dark")
            report["state"]["restoredDark"] = page.evaluate("() => document.documentElement.getAttribute('data-ds-theme-source')")
        except Exception as exc:  # noqa: BLE001
            report.setdefault("notes", []).append(f"restore dark: {exc}"[:160])

        report["state"]["consoleErrors"] = errors[:10]
        report["state"]["failedRequests"] = failed[:20]
        browser.close()

    out = SHOTS / f"{args.tag}-verify.json"
    out.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps({
        "tookOver": report["state"]["tookOver"],
        "dark": {k: report["state"]["dark"][k] for k in
                 ("themeSource", "inlineTokens", "styleCount", "ruleCount", "ownButtons", "stamped",
                  "bodyBg", "bodyColor", "rootBg", "shikiBg", "bgBase", "motifContent")},
        "light": {k: report["state"]["light"][k] for k in
                  ("themeSource", "inlineTokens", "styleCount", "ruleCount", "ownButtons", "stamped",
                   "bodyBg", "bodyColor", "rootBg", "shikiBg", "bgBase", "motifContent")},
        "residueDark": report["state"]["residueDark"]["count"],
        "residueLight": report["state"]["residueLight"]["count"],
        "consoleErrors": report["state"]["consoleErrors"],
        "failedRequests": report["state"]["failedRequests"],
        "shots": [s["path"] for s in report["screens"]],
        "report": str(out),
    }, ensure_ascii=False, indent=1))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
