#!/usr/bin/env python3
"""_p9_live.py — P9 实机验证：按钮注入 + 点击真切换宿主主题。

V1. hooks 是否放行（catalog warnings 为空 + GET hooks.mjs 200）
V2. 按钮是否注入侧栏顶栏、几何是否与原三色点一致
V3. 点击后宿主主题是否真切换（html[data-ds-theme-source] + body[data-ds-dark-theme]）
V4. 切换后按钮的可访问名是否跟着更新
V5. 复原为深色，确认状态一致
"""
from __future__ import annotations

import json
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))

from playwright.sync_api import sync_playwright  # noqa: E402

import gui_auth  # noqa: E402
import gui_theme  # noqa: E402

URL = os.environ.get("DSH_GUI_URL")

JS_STATE = r"""() => {
  const html = document.documentElement;
  const btn = document.querySelector('[data-nightcord-theme-toggle]');
  const row = document.querySelector("[data-dsh-surface='sidebar'] [data-window-drag='true']");
  const rr = el => { if (!el) return null; const r = el.getBoundingClientRect();
    return [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]; };
  const after = row ? getComputedStyle(row, '::after') : null;
  return {
    themeSource: html.getAttribute('data-ds-theme-source'),
    darkAttr: document.body.hasAttribute('data-ds-dark-theme'),
    colorScheme: getComputedStyle(html).colorScheme,
    btnExists: !!btn,
    btnRect: rr(btn),
    btnAria: btn ? btn.getAttribute('aria-label') : null,
    btnTitle: btn ? btn.getAttribute('title') : null,
    btnTag: btn ? btn.tagName : null,
    btnType: btn ? btn.getAttribute('type') : null,
    btnDataTheme: btn ? btn.dataset.theme : null,
    rowRect: rr(row),
    rowAfterContent: after ? after.content : null,
    rowAfterPointerEvents: after ? after.pointerEvents : null,
  };
}"""


def main() -> None:
    logs = []
    with sync_playwright() as p:
        b = p.chromium.launch(headless=True)
        ctx = b.new_context(viewport={"width": 1440, "height": 900})
        gui_auth.add_auth_cookie(ctx, URL)
        pg = ctx.new_page()
        pg.on("console", lambda m: logs.append(f"[{m.type}] {m.text}"))
        pg.on("pageerror", lambda e: logs.append(f"[pageerror] {e}"))
        pg.goto(URL, wait_until="domcontentloaded")
        pg.wait_for_timeout(5000)
        gui_theme.dismiss_welcome(pg)
        pg.wait_for_timeout(1200)

        print("=== V1. catalog / hooks 放行 ===")
        cat = pg.evaluate("""async () => {
          const r = await (await fetch('/api/skin-center/v2/catalog')).json();
          const s = (r.skins||[]).find(x => x.manifest.id === 'nightcord-at-25');
          const h = await fetch('/api/skin-center/v2/skins/nightcord-at-25/hooks.mjs');
          return { warnings: s ? (s.warnings||[]) : null, channel: s ? s.channel : null,
                   facets: s ? !!s.manifest.facets : null, hooksStatus: h.status };
        }""")
        print("  ", json.dumps(cat, ensure_ascii=False))

        print("\n=== V2. 按钮注入状态 ===")
        before = pg.evaluate(JS_STATE)
        print("  ", json.dumps(before, ensure_ascii=False, indent=1))

        print("\n=== V3. 点击按钮 → 宿主主题应真切换 ===")
        pg.click("[data-nightcord-theme-toggle]")
        pg.wait_for_timeout(2500)
        after = pg.evaluate(JS_STATE)
        print("  themeSource:", before["themeSource"], "→", after["themeSource"])
        print("  darkAttr   :", before["darkAttr"], "→", after["darkAttr"])
        print("  colorScheme:", before["colorScheme"], "→", after["colorScheme"])
        print("  aria-label :", before["btnAria"], "→", after["btnAria"])
        print("  btnDataTheme:", before["btnDataTheme"], "→", after["btnDataTheme"])
        print("  btnRect    :", before["btnRect"], "→", after["btnRect"])

        print("\n=== V4. 再点一次 → 应切回 ===")
        pg.click("[data-nightcord-theme-toggle]")
        pg.wait_for_timeout(2500)
        back = pg.evaluate(JS_STATE)
        print("  themeSource:", after["themeSource"], "→", back["themeSource"])
        print("  darkAttr   :", after["darkAttr"], "→", back["darkAttr"])
        print("  aria-label :", back["btnAria"])

        print("\n=== V5. console 错误 ===")
        errs = [l for l in logs if l.startswith("[error]") or l.startswith("[pageerror]")]
        for e in errs[:8]:
            print("  ", e[:220])
        if not errs:
            print("  （无 error）")

        b.close()


if __name__ == "__main__":
    main()
