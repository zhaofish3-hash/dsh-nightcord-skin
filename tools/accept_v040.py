# -*- coding: utf-8 -*-
"""accept_v040.py — v0.4.0 干净分发版的实机验收（安装 → 核对 → 切回自用版）。

流程：
  1. 安装 v0.4.0 包到 DSH（release.py install，自带备份）
  2. live 核对：catalog 收录 / active 指向 / 明暗渲染关键项
  3. 切回 v0.5.0 自用版（重新部署工作区 skin/）
用法：DSH_GUI_URL=http://127.0.0.1:<port> python tools/accept_v040.py
"""
from __future__ import annotations

import json
import os
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SKIN = ROOT / "skin"
DIST = ROOT / "dist"
PY = sys.executable
URL = os.environ.get("DSH_GUI_URL", "").rstrip("/")

sys.path.insert(0, str(ROOT / "tools"))
results: list[tuple[str, bool, str]] = []


def check(name: str, ok: bool, detail: str = ""):
    results.append((name, ok, detail))


def run(*args):
    return subprocess.run(args, cwd=ROOT, capture_output=True, text=True,
                          encoding="utf-8", errors="replace")


# ── 1. 安装 v0.4.0 ──────────────────────────────────────────────────────────
zp = DIST / "nightcord-at-25-v0.4.0.zip"
print("═══ 安装 v0.4.0 分发版 ═══")
r = run(PY, str(ROOT / "tools" / "release.py"), "install", "--zip", str(zp))
check("1.1 v0.4.0 安装成功", r.returncode == 0, r.stdout.strip().splitlines()[-1][:100] if r.stdout.strip() else f"exit={r.returncode}")
print(r.stdout.strip()[-300:])

dep = Path(os.environ.get("DSH_HOME") or (Path.home() / ".dsh")) / "skins" / "nightcord-at-25"
inst = json.loads((dep / "skin.json").read_text(encoding="utf-8"))
check("1.2 安装版本 = 0.4.0", inst.get("version") == "0.4.0", str(inst.get("version")))
check("1.3 安装物无 hooks/provenance",
      not (dep / "hooks.mjs").exists() and not (dep / "dsh-market.provenance.json").exists(),
      f"hooks={(dep/'hooks.mjs').exists()} prov={(dep/'dsh-market.provenance.json').exists()}")
inst_files = sorted(p.relative_to(dep).as_posix() for p in dep.rglob("*") if p.is_file())
check("1.4 安装物 11 文件", len(inst_files) == 11, f"{len(inst_files)} 个")

# ── 2. live 核对 ───────────────────────────────────────────────────────────
print("\n═══ live 核对 ═══")
if not URL:
    check("2.0 DSH_GUI_URL 已设置", False, "未设置")
else:
    from playwright.sync_api import sync_playwright
    import gui_auth, gui_theme

    with sync_playwright() as p:
        b = p.chromium.launch(headless=True)
        ctx = b.new_context(viewport={"width": 1440, "height": 900})
        gui_auth.add_auth_cookie(ctx, URL)
        pg = ctx.new_page()
        errs: list[str] = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
        pg.goto(URL, wait_until="domcontentloaded")
        pg.wait_for_timeout(5000)
        gui_theme.dismiss_welcome(pg)
        pg.wait_for_timeout(1000)

        cat = json.loads(pg.evaluate("async () => (await fetch('/api/skin-center/v2/catalog')).text()"))
        ent = next((s for s in cat["skins"] if s.get("manifest", {}).get("id") == "nightcord-at-25"), None)
        check("2.1 catalog 收录且无 warnings", bool(ent) and not ent.get("warnings"),
              f"origin={(ent or {}).get('origin')} warnings={(ent or {}).get('warnings')}")

        act = json.loads(pg.evaluate("async () => (await fetch('/api/skin-center/v2/active')).text()"))
        check("2.2 active = nightcord-at-25", act.get("active") == "nightcord-at-25", str(act.get("active")))

        for theme in ("dark", "light"):
            gui_theme.set_theme(pg, theme)
            pg.wait_for_timeout(1200)
            st = pg.evaluate("""() => {
              const q = s => document.querySelector(s);
              const g = (el, prop) => el ? getComputedStyle(el).getPropertyValue(prop).trim() : null;
              const row = q("[data-dsh-surface='sidebar'] [data-window-drag='true']");
              const slot = q("[data-slot='sidebar.brand.name']");
              const after = slot ? getComputedStyle(slot, '::after') : null;
              const dots = row ? getComputedStyle(row, '::after') : null;
              const grp = q("[data-sidebar-workspace-header] > span:first-child");
              const body = getComputedStyle(document.body);
              return {
                skin: document.documentElement.getAttribute('data-dsh-skin'),
                wordmark: after ? after.content : null,
                wordmarkSize: after ? after.fontSize : null,
                wordmarkWeight: after ? after.fontWeight : null,
                dots: dots ? dots.backgroundImage.slice(0, 80) : null,
                dotsW: dots ? dots.width : null,
                dotsH: dots ? dots.height : null,
                groupPrefix: grp ? getComputedStyle(grp, '::before').content : null,
                fontFamily: body.fontFamily,
                fontSize: body.fontSize,
                letterSpacing: body.letterSpacing,
                dark: document.body.hasAttribute('data-ds-dark-theme'),
              };
            }""")
            check(f"2.3 {theme} 字标 = nightcord", st["wordmark"] and "nightcord" in st["wordmark"], str(st["wordmark"]))
            check(f"2.3 {theme} 三色点在位（27×7）", st["dotsW"] == "27px" and st["dotsH"] == "7px",
                  f"{st['dotsW']}×{st['dotsH']}")
            check(f"2.3 {theme} 分组前缀 '> '", st["groupPrefix"] and ">" in st["groupPrefix"], str(st["groupPrefix"]))
            check(f"2.3 {theme} 字体栈 Noto Sans", "Noto Sans" in (st["fontFamily"] or ""), (st["fontFamily"] or "")[:44])
            # 字距按 em 比值判定（computed 是 px：16px 字号下 .02em = 0.32px）
            try:
                ls_px = float((st["letterSpacing"] or "0").replace("px", ""))
                fs_px = float((st["fontSize"] or "16").replace("px", ""))
                ratio = ls_px / fs_px if fs_px else 0.0
            except Exception:
                ratio = -1.0
            check(f"2.3 {theme} 字距 .02em", abs(ratio - 0.02) < 0.002,
                  f"{st['letterSpacing']} / {st['fontSize']} = {ratio:.4f}em")

        check("2.4 console error = 0", not errs, str(errs[:2]))
        pg.screenshot(path=str(ROOT / "shots" / "_v040-live-dark.png"))
        b.close()

# ── 3. 切回 v0.5.0 自用版 ──────────────────────────────────────────────────
print("\n═══ 切回 v0.5.0 本地自用版 ═══")
r = run(PY, str(ROOT / "tools" / "release.py"), "install", "--zip", str(DIST / "nightcord-at-25-v0.5.0.zip"))
check("3.1 v0.5.0 装回成功", r.returncode == 0, r.stdout.strip().splitlines()[-1][:100] if r.stdout.strip() else f"exit={r.returncode}")
inst2 = json.loads((dep / "skin.json").read_text(encoding="utf-8"))
check("3.2 安装版本 = 0.5.0", inst2.get("version") == "0.5.0", str(inst2.get("version")))
check("3.3 hooks + provenance 就位",
      (dep / "hooks.mjs").exists() and (dep / "dsh-market.provenance.json").exists())

if URL:
    from playwright.sync_api import sync_playwright
    import gui_auth, gui_theme
    with sync_playwright() as p:
        b = p.chromium.launch(headless=True)
        ctx = b.new_context(viewport={"width": 1440, "height": 900})
        gui_auth.add_auth_cookie(ctx, URL)
        pg = ctx.new_page()
        pg.goto(URL, wait_until="domcontentloaded")
        pg.wait_for_timeout(5000)
        gui_theme.dismiss_welcome(pg)
        pg.wait_for_timeout(1500)
        tgl = pg.evaluate("""() => {
          const b = document.querySelector('[data-nightcord-theme-toggle]');
          return b ? { tag: b.tagName, aria: b.getAttribute('aria-label'), w: Math.round(b.getBoundingClientRect().width) } : null;
        }""")
        check("3.4 一键换肤按钮在位", bool(tgl) and tgl["tag"] == "BUTTON", str(tgl))
        pg.screenshot(path=str(ROOT / "shots" / "_v050-live-dark.png"))
        b.close()

# ── 输出 ────────────────────────────────────────────────────────────────────
print("\n═══ 结果 ═══")
w = max(len(n) for n, _, _ in results)
for name, ok, detail in results:
    print(f"  [{'PASS' if ok else 'FAIL'}] {name.ljust(w)}  {detail}")
fails = [n for n, ok, _ in results if not ok]
print(f"\n  合计 {len(results)} 项，通过 {len(results)-len(fails)}，失败 {len(fails)}")
sys.exit(1 if fails else 0)
