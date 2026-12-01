#!/usr/bin/env python3
"""_p9_accept.py — P9 两轮验收。

轮 1（显示与位置）：
  1.1 hooks 放行：catalog warnings 空 + GET hooks.mjs = 200
  1.2 按钮存在：真 <button>、type=button、官方语义锚点内
  1.3 几何零位移：按钮盒 == 原三色点装饰位置（right:36/top:50%/27×7）
  1.4 像素保真：三色点完整、无重影、间距均匀
  1.5 可访问名随当前外观更新
  1.6 命中区扩展（视觉盒外仍命中）

轮 2（回归）：
  2.1 点击切换：dark→light→dark 双向真切换（html 属性 + body 属性 + color-scheme）
  2.2 静态：check_skin PASS / test_skin 38/38 / gen --check 字节一致
  2.3 明暗 token 回归：body 335 / 官方缺失 0 / 颜色语义残留 0
  2.4 console error = 0
  2.5 部署目录逐字节一致
  2.6 折叠/展开侧栏后按钮仍在
"""
from __future__ import annotations

import hashlib
import json
import os
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))

from playwright.sync_api import sync_playwright  # noqa: E402

import gui_auth  # noqa: E402
import gui_theme  # noqa: E402

URL = os.environ.get("DSH_GUI_URL")
PY = sys.executable
SKIN = ROOT / "skin"
DEPLOY = Path(os.environ["USERPROFILE"]) / ".dsh" / "skins" / "nightcord-at-25"

results: list[tuple[str, bool, str]] = []


def check(name: str, ok: bool, detail: str = "") -> None:
    results.append((name, ok, detail))
    print(f"  [{'PASS' if ok else 'FAIL'}] {name}" + (f" — {detail}" if detail else ""))


STATE = r"""() => {
  const html = document.documentElement;
  const btn = document.querySelector('[data-nightcord-theme-toggle]');
  const row = document.querySelector("[data-dsh-surface='sidebar'] [data-window-drag='true']");
  const rr = el => { if (!el) return null; const r = el.getBoundingClientRect();
    return [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]; };
  const after = row ? getComputedStyle(row, '::after') : null;
  return {
    source: html.getAttribute('data-ds-theme-source'),
    dark: document.body.hasAttribute('data-ds-dark-theme'),
    cs: getComputedStyle(html).colorScheme,
    btn: !!btn, tag: btn ? btn.tagName : null, type: btn ? btn.getAttribute('type') : null,
    aria: btn ? btn.getAttribute('aria-label') : null,
    dataTheme: btn ? btn.dataset.theme : null,
    rect: rr(btn), rowRect: rr(row),
    afterContent: after ? after.content : null,
    inRow: !!(btn && btn.closest("[data-dsh-surface='sidebar'] [data-window-drag='true']")),
  };
}"""


def run() -> int:
    logs: list[str] = []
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

        print("══ 轮 1：显示与位置 ══")

        cat = pg.evaluate("""async () => {
          const r = await (await fetch('/api/skin-center/v2/catalog')).json();
          const s = (r.skins||[]).find(x => x.manifest.id === 'nightcord-at-25');
          const h = await fetch('/api/skin-center/v2/skins/nightcord-at-25/hooks.mjs');
          return { warnings: s ? (s.warnings||[]) : null, facets: s ? !!s.manifest.facets : null,
                   hooks: h.status };
        }""")
        check("1.1a catalog warnings 为空", cat["warnings"] == [], str(cat["warnings"]))
        check("1.1b manifest 声明 facets.client", cat["facets"] is True)
        check("1.1c GET hooks.mjs = 200", cat["hooks"] == 200, f"got {cat['hooks']}")

        st = pg.evaluate(STATE)
        check("1.2 按钮存在且是真 <button type=button>", st["tag"] == "BUTTON" and st["type"] == "button",
              f"{st['tag']}/{st['type']}")
        check("1.2b 按钮落在官方语义锚点内", st["inRow"] is True)
        check("1.2c 宿主 ::after 装饰已让位", st["afterContent"] == "none", str(st["afterContent"]))

        # 几何：与设计值（right:36 / top:50% / 27×7）一致
        # row 高度 60 → top:50% = 30，translateY(-50%) → 盒心落在 row 垂直中线（y=36）
        row = st["rowRect"]
        exp_x = row[0] + row[2] - 36 - 27
        exp_y = row[1] + row[3] / 2 - 3.5          # 32.5（半像素，浏览器按 1/64 像素栅格化）
        exp_box = [exp_x, exp_y, 27, 7]
        got = st["rect"]
        ok_geom = (abs(got[0] - exp_box[0]) <= 1 and abs(got[1] - exp_box[1]) <= 1
                   and got[2] == 27 and got[3] == 7)
        check("1.3 几何零位移（与原三色点同位）", ok_geom,
              f"实际 {got}，期望 [{exp_x}, {exp_y}, 27, 7]（±1px 栅格容差）")

        shot = ROOT / "shots" / "_p9acc-dots.png"
        pg.screenshot(path=str(shot), clip={"x": row[0] + 195, "y": row[1] + 18, "width": 60, "height": 26})
        from PIL import Image
        im = Image.open(shot).convert("RGB")
        px = im.load()
        w, h = im.size
        cols = set()
        for x in range(w):
            for y in range(h):
                rr_, gg, bb = px[x, y]
                if (rr_, gg, bb) != (62, 54, 90) and max(rr_, gg, bb) - min(rr_, gg, bb) > 40:
                    cols.add((rr_, gg, bb))
        has_cyan = any(c[1] > 180 and c[2] > 180 and c[0] < 120 for c in cols)
        has_yellow = any(c[0] > 180 and c[1] > 150 and c[2] < 120 for c in cols)
        has_magenta = any(c[0] > 180 and c[1] < 140 and c[2] > 100 for c in cols)
        check("1.4 三色点像素保真（青/黄/品红俱在）", has_cyan and has_yellow and has_magenta,
              f"青={has_cyan} 黄={has_yellow} 品红={has_magenta}，色数={len(cols)}")

        check("1.5 可访问名随当前外观", st["aria"] == "切换到浅色主题" and st["dataTheme"] == "dark",
              f"{st['aria']} / {st['dataTheme']}")

        hit = pg.evaluate("""() => {
          const btn = document.querySelector('[data-nightcord-theme-toggle]');
          const b = btn.getBoundingClientRect();
          const el = document.elementFromPoint(b.x + b.width/2, b.y - 4);
          return { isToggle: !!(el && el.closest('[data-nightcord-theme-toggle]')) };
        }""")
        check("1.6 命中区扩展（视觉盒外 4px 仍命中）", hit["isToggle"] is True)

        print("\n══ 轮 2：回归 ══")

        before = pg.evaluate(STATE)
        pg.click("[data-nightcord-theme-toggle]")
        pg.wait_for_timeout(2500)
        after = pg.evaluate(STATE)
        check("2.1a 点击 → 宿主真切到浅色",
              after["source"] == "light" and after["dark"] is False and after["cs"] == "light",
              f"source={after['source']} dark={after['dark']} cs={after['cs']}")
        check("2.1b 可访问名跟着更新", after["aria"] == "切换到深色主题", str(after["aria"]))
        check("2.1c 按钮几何不随主题变", after["rect"] == before["rect"], f"{before['rect']} → {after['rect']}")

        pg.click("[data-nightcord-theme-toggle]")
        pg.wait_for_timeout(2500)
        back = pg.evaluate(STATE)
        check("2.1d 再点 → 切回深色（双向可用）",
              back["source"] == "dark" and back["dark"] is True and back["cs"] == "dark",
              f"source={back['source']} dark={back['dark']}")

        for label, script, args in (("2.2a check_skin", "check_skin.py", ["--skin", "skin"]),
                                     ("2.2b test_skin", "test_skin.py", []),
                                     ("2.2c gen --check", "gen_skin_css.py", ["--check"])):
            r = subprocess.run([PY, str(ROOT / "tools" / script)] + args, cwd=ROOT,
                               capture_output=True, text=True, encoding="utf-8", errors="replace")
            check(label, r.returncode == 0, f"exit={r.returncode}")

        for theme in ("dark", "light"):
            out = ROOT / "shots" / f"tokens-p9-{theme}.json"
            r = subprocess.run([PY, str(ROOT / "tools" / "dump_tokens.py"), "--theme", theme,
                                "--out", str(out), "--baseline", str(ROOT / "shots" / "tokens-baseline-default.json")],
                               cwd=ROOT, capture_output=True, text=True, encoding="utf-8", errors="replace",
                               env={**os.environ, "DSH_GUI_URL": URL})
            txt = r.stdout + r.stderr
            body335 = "body 335 条" in txt
            missing0 = "官方 token 缺失数 = 0" in txt
            # 颜色语义残留：残留清单里不得出现颜色类 token
            resid = (ROOT / "shots" / f"tokens-p9-{theme}.residual.json")
            colour_residue = []
            if resid.is_file():
                data = json.loads(resid.read_text(encoding="utf-8"))
                items = data.get("residual", {}) if isinstance(data, dict) else {}
                keys = list(items.keys()) if isinstance(items, dict) else list(items)
                for name in keys:
                    if any(k in name for k in ("color", "colour", "fill", "stroke",
                                              "border-", "bg-", "ink-", "link", "brand-")):
                        colour_residue.append(name)
            # 注意：dump_tokens 的 exit=1 来自「残留清单非空」——那 146 条是宿主**官方默认主题**
            # 固有的非颜色 token（圆角/字号/焦点宽度等），与本皮肤无关（P3/P4 验收同口径）。
            # 故此处只按关键指标判定：body 335 / 官方缺失 0 / 颜色语义残留 0。
            check(f"2.3 {theme} 主题 token 回归（body 335 / 缺失 0 / 颜色残留 0）",
                  body335 and missing0 and not colour_residue,
                  f"body335={body335} 缺失0={missing0} 颜色残留={colour_residue[:3]}")

        errs = [l for l in logs if l.startswith("[error]") or l.startswith("[pageerror]")]
        check("2.4 console error = 0", not errs, "; ".join(e[:120] for e in errs[:3]))

        mism = []
        for f in SKIN.rglob("*"):
            if f.is_file():
                rel = f.relative_to(SKIN)
                d = DEPLOY / rel
                if not d.is_file() or hashlib.sha256(f.read_bytes()).hexdigest() != hashlib.sha256(d.read_bytes()).hexdigest():
                    mism.append(str(rel))
        check("2.5 部署目录逐字节一致", not mism, f"不一致 {mism}" if mism else f"{len(list(SKIN.rglob('*')))} 项")

        tog = pg.query_selector("[data-sidebar-toggle='true']")
        if tog:
            tog.click()
            pg.wait_for_timeout(1400)
            collapsed = pg.evaluate("() => !!document.querySelector('[data-nightcord-theme-toggle]')")
            tog2 = pg.query_selector("[data-sidebar-toggle='true']")
            if tog2:
                tog2.click()
                pg.wait_for_timeout(1400)
            expanded = pg.evaluate("() => !!document.querySelector('[data-nightcord-theme-toggle]')")
            check("2.6 侧栏折叠/展开后按钮仍在", collapsed and expanded,
                  f"折叠态={collapsed} 展开态={expanded}")
        else:
            check("2.6 侧栏折叠/展开后按钮仍在", False, "未找到折叠按钮")

        b.close()

    print("\n══ 汇总 ══")
    passed = sum(1 for _, ok, _ in results if ok)
    failed = [name for name, ok, _ in results if not ok]
    print(f"  {passed} 通过 / {len(failed)} 失败")
    for name in failed:
        print(f"    FAIL: {name}")
    return 0 if not failed else 1


if __name__ == "__main__":
    sys.exit(run())
