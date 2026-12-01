#!/usr/bin/env python3
"""capture_preview.py — 生成皮肤商店预览图（P2：明暗各 2 张，1440×900 JPG）。

规格（docs/p2-delivery-spec.md §3.4）：
  - 1440×900 / device_scale_factor=1 / headless Chromium /
    `--disable-lcd-text --force-color-profile=srgb`（与 gui_shot.py / capture_screens.py 同口径）；
  - 空态（新会话 hero）：标题 + 25:00 + 输入卡 idle + 侧栏成员点；无菜单/无 hover 卡/无 toast；
  - 长对话：滚动到「用户轮（2px 信号条） + 代码块 + 助手回复」同屏；
  - 明暗各两张：`preview/{light,dark}-empty.jpg`、`preview/{light,dark}-long.jpg`；
  - PNG 原图存 `.team/builder/p2-previews/`（不进仓库）；JPG quality 90、RGB、目标 150–450 KB；
  - 主题切换走设置 UI（tools/gui_theme.py），跑完恢复 dark。

用法：
  python tools/capture_preview.py                 # 4 张 + PNG
  python tools/capture_preview.py --only empty    # 只拍空态
  python tools/capture_preview.py --out skin/preview --png-dir <dir>
"""

from __future__ import annotations

import argparse
import os
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = HERE.parent
sys.path.insert(0, str(HERE))

import gui_auth  # noqa: E402
import gui_theme  # noqa: E402

SHOT_ARGS = ["--disable-lcd-text", "--force-color-profile=srgb"]
VIEWPORT = {"width": 1440, "height": 900}
PARK_MOUSE = (760, 140)
THEMES = ("light", "dark")
SCENES = ("empty", "long")
LONG_SESSION_HINTS = ["25分钟倒计时Python程序", "空房间倒计时", "25:00 的空房间倒计时"]
JPEG_QUALITY = 100
JPEG_SUBSAMPLING = 0  # 4:4:4（商店图优先清晰度；pale/flat 大图在 q100+4:4:4 下刚好落进 150–450 KB）
JPEG_MIN_KB, JPEG_MAX_KB = 150, 450


# ---------------------------------------------------------------- 页面操作


def dismiss_welcome(page) -> bool:
    try:
        btn = page.get_by_role("button", name="继续")
        if btn.count() and btn.first.is_visible():
            btn.first.click()
            page.wait_for_timeout(600)
            return True
    except Exception:  # noqa: BLE001
        pass
    return False


def park(page) -> None:
    """移开鼠标 + Esc 关弹层 + 清焦点，保证截图里没有 hover/菜单/toast/焦点框。"""
    try:
        page.mouse.move(*PARK_MOUSE)
        page.wait_for_timeout(300)
        page.keyboard.press("Escape")
        page.wait_for_timeout(250)
        page.evaluate("() => { try { document.activeElement && document.activeElement.blur(); } catch (e) {} }")
        page.wait_for_timeout(250)
    except Exception:  # noqa: BLE001
        pass


def ensure_hero(page) -> bool:
    """回到空态（hero）：先 reload，失败则点侧栏「新会话」。"""
    try:
        page.reload(wait_until="domcontentloaded", timeout=30000)
        page.wait_for_timeout(5000)
        dismiss_welcome(page)
        if page.locator("[data-content-phase='hero']").count():
            return True
    except Exception:  # noqa: BLE001
        pass
    try:
        btn = page.get_by_role("button", name="新会话")
        if btn.count():
            btn.first.click()
            page.wait_for_timeout(2500)
            return bool(page.locator("[data-content-phase='hero']").count())
    except Exception:  # noqa: BLE001
        pass
    return False


def expand_more_sessions(page) -> bool:
    try:
        more = page.get_by_text("展开其余")
        if more.count():
            more.first.click()
            page.wait_for_timeout(2500)
            return True
    except Exception:  # noqa: BLE001
        pass
    return False


def open_long_session(page) -> bool:
    for hint in LONG_SESSION_HINTS:
        try:
            loc = page.get_by_text(hint, exact=False).first
            loc.wait_for(state="visible", timeout=6000)
            loc.click()
            page.wait_for_timeout(3000)
            page.wait_for_function(
                "() => document.querySelectorAll('[data-chat-flow-kind]').length > 0", timeout=20000
            )
            page.wait_for_timeout(1200)
            return True
        except Exception:  # noqa: BLE001
            continue
    if expand_more_sessions(page):
        for hint in LONG_SESSION_HINTS:
            try:
                page.get_by_text(hint, exact=False).first.click()
                page.wait_for_timeout(3000)
                page.wait_for_function(
                    "() => document.querySelectorAll('[data-chat-flow-kind]').length > 0",
                    timeout=20000,
                )
                page.wait_for_timeout(1200)
                return True
            except Exception:  # noqa: BLE001
                continue
    return False


VISIBILITY_JS = r"""
() => {
  const vh = window.innerHeight, vw = window.innerWidth;
  const vis = (r) => r && r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < vh && r.right > 0 && r.left < vw;
  const boxes = [...document.querySelectorAll('[data-code-wrap="true"]')].map((el) => {
    const r = el.getBoundingClientRect();
    return {top: r.top, bottom: r.bottom, h: r.height, vis: vis(r)};
  });
  const users = [...document.querySelectorAll("[data-chat-flow-kind='user'] [data-message-bubble]")]
    .map((el) => el.getBoundingClientRect()).filter(vis).map((r) => ({top: r.top, bottom: r.bottom}));
  const assistants = [...document.querySelectorAll("[data-chat-flow-kind='assistant-step']")]
    .map((el) => el.getBoundingClientRect()).filter(vis).map((r) => ({top: r.top, bottom: r.bottom}));
  return {vh, vw, boxes, users, assistants,
          preCount: document.querySelectorAll('pre').length,
          wrapCount: document.querySelectorAll('[data-code-wrap="true"]').length};
}
"""


def score_frame(state: dict) -> dict | None:
    """给当前帧打分：代码块可见(2) + 上方有用户轮(2) + 下方有助手回复(2)。"""
    best = None
    for idx, box in enumerate(state.get("boxes") or []):
        if box["h"] > 620:
            continue
        users_above = [u for u in state.get("users") or [] if u["bottom"] <= box["top"] + 8]
        asst_below = [a for a in state.get("assistants") or [] if a["top"] >= box["bottom"] - 8]
        score = (2 if box["vis"] else 0) + (2 if users_above else 0) + (2 if asst_below else 0)
        cand = {"index": idx, "score": score, "usersAbove": len(users_above),
                "assistantsBelow": len(asst_below), "boxTop": box["top"], "boxBottom": box["bottom"],
                "boxH": box["h"]}
        if best is None or score > best["score"]:
            best = cand
    return best


def find_long_frame(page) -> dict:
    """用鼠标滚轮扫描会话，找「用户轮 + 短代码块 + 助手回复」同屏的帧。

    做法：先滚到底，再逐步向上滚（每次 300px），每步评估一次；命中 6 分即停，
    否则取最高分位置。返回 {score, index, usersAbove, assistantsBelow, boxH, step}。
    """
    page.mouse.move(900, 450)
    page.wait_for_timeout(300)
    for _ in range(40):  # 滚到底
        page.mouse.wheel(0, 800)
        page.wait_for_timeout(60)
    page.wait_for_timeout(500)
    best: dict | None = None
    for step in range(60):
        if step:
            page.mouse.wheel(0, -300)
            page.wait_for_timeout(220)
        cand = score_frame(page.evaluate(VISIBILITY_JS))
        if cand is None:
            continue
        cand["step"] = step
        if best is None or cand["score"] > best["score"]:
            best = cand
        if cand["score"] >= 6:
            break
    # 微调：再上滚 120px，把回复末尾的杂物/元信息压到输入卡后面，画面更干净（不影响评分）
    if best is not None:
        try:
            page.mouse.wheel(0, -120)
            page.wait_for_timeout(320)
            tuned = score_frame(page.evaluate(VISIBILITY_JS))
            if tuned and tuned["score"] >= best["score"]:
                tuned["step"] = best.get("step")
                tuned["bias"] = -120
                best = tuned
            else:
                page.mouse.wheel(0, 120)
                page.wait_for_timeout(320)
        except Exception:  # noqa: BLE001
            pass
    return best or {"score": 0, "step": None}


# ---------------------------------------------------------------- 截图/JPG


def take_png(page, path: Path) -> Path:
    path.parent.mkdir(parents=True, exist_ok=True)
    park(page)
    page.screenshot(path=str(path))
    return path


def png_to_jpg(png: Path, jpg: Path) -> dict:
    from PIL import Image  # noqa: PLC0415

    jpg.parent.mkdir(parents=True, exist_ok=True)
    im = Image.open(png).convert("RGB")
    quality = JPEG_QUALITY
    im.save(jpg, "JPEG", quality=quality, subsampling=JPEG_SUBSAMPLING, optimize=True)
    size_kb = jpg.stat().st_size / 1024
    # 目标 150–450 KB；q100+4:4:4 下 4 张均在区间内。体积超界时退到 q95（仍 4:4:4）并记实际值。
    if size_kb > JPEG_MAX_KB and quality > 95:
        im.save(jpg, "JPEG", quality=95, subsampling=JPEG_SUBSAMPLING, optimize=True)
        quality = 95
        size_kb = jpg.stat().st_size / 1024
    return {"png": str(png), "jpg": str(jpg), "size": im.size, "quality": quality,
            "subsampling": "4:4:4" if JPEG_SUBSAMPLING == 0 else "default",
            "kb": round(size_kb, 1), "in_range": JPEG_MIN_KB <= size_kb <= JPEG_MAX_KB}


# ---------------------------------------------------------------- 主流程

VIEWPORT_CTX = {"width": VIEWPORT["width"], "height": VIEWPORT["height"]}


def _open_page(browser, url: str, wait_ms: int):
    """新 context 打开页面（fresh localStorage → 首次进入是 hero；长对话再手动点开）。"""
    ctx = browser.new_context(viewport=VIEWPORT_CTX, device_scale_factor=1)
    gui_auth.add_auth_cookie(ctx, url)
    page = ctx.new_page()
    console_errors: list[str] = []
    page_errors: list[str] = []
    page.on("console", lambda m: console_errors.append(m.text[:200]) if m.type == "error" else None)
    page.on("pageerror", lambda exc: page_errors.append(str(exc)[:200]))
    page.goto(url, wait_until="domcontentloaded", timeout=30000)
    page.wait_for_timeout(wait_ms)
    dismiss_welcome(page)
    return ctx, page, console_errors, page_errors


def _meta(page, scene: str, theme: str, console_errors, page_errors) -> dict:
    return {"scene": scene, "theme": theme, "url": page.url,
            "skin": page.evaluate("() => document.documentElement.getAttribute('data-dsh-skin')"),
            "console_errors": len(console_errors), "page_errors": len(page_errors)}


def _restore_dark(page) -> dict:
    try:
        gui_theme.set_theme(page, "dark")
        return gui_theme.read_theme(page)
    except Exception as exc:  # noqa: BLE001
        print(f"[FAIL] 恢复深色失败：{exc}")
        return {"error": str(exc)}


def main(argv: list[str] | None = None) -> int:
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding="utf-8", errors="replace")
        except (AttributeError, ValueError):
            pass
    ap = argparse.ArgumentParser(description="生成皮肤商店预览图（明暗空态/长对话 4 张）")
    ap.add_argument("--url", default=os.environ.get("DSH_GUI_URL", "http://127.0.0.1:55626"))
    ap.add_argument("--out", default=str(REPO / "skin" / "preview"), help="JPG 输出目录（默认 skin/preview）")
    ap.add_argument("--png-dir", default=str(REPO.parent / ".team" / "builder" / "p2-previews"),
                    help="PNG 原图目录（默认 .team/builder/p2-previews，不进仓库）")
    ap.add_argument("--only", choices=["empty", "long", "both"], default="both")
    ap.add_argument("--wait", type=int, default=6000, help="首屏加载等待毫秒")
    args = ap.parse_args(argv)
    only = set(SCENES if args.only == "both" else [args.only])
    out_dir = Path(args.out)
    png_dir = Path(args.png_dir)
    png_dir.mkdir(parents=True, exist_ok=True)

    from playwright.sync_api import sync_playwright  # noqa: PLC0415

    result: dict = {"url": args.url, "only": sorted(only), "themes": [], "restore": None}
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, args=SHOT_ARGS)

        # ── A) 长对话：同一 context 依次切明暗，拍同一会话同一位置 ----
        if "long" in only:
            ctx, page, console_errors, page_errors = _open_page(browser, args.url, args.wait)
            try:
                for theme in THEMES:
                    rec: dict = {"theme": theme, "shots": []}
                    try:
                        rec["theme_changed"] = gui_theme.set_theme(page, theme)
                        page.wait_for_timeout(900)
                        rec["theme_state"] = gui_theme.read_theme(page)
                        if rec["theme_state"].get("source") != theme:
                            raise RuntimeError(f"主题切换失败：{rec['theme_state']}")
                        if not open_long_session(page):
                            raise RuntimeError("长对话会话未打开（标题提示未命中）")
                        page.wait_for_timeout(500)
                        rec["scroll"] = find_long_frame(page)
                        png = take_png(page, png_dir / f"preview-{theme}-long.png")
                        jpg = out_dir / f"{theme}-long.jpg"
                        rec["shots"].append({**_meta(page, "long", theme, console_errors, page_errors),
                                             **png_to_jpg(png, jpg)})
                    except Exception as exc:  # noqa: BLE001
                        rec["error"] = str(exc)[:300]
                        print(f"[WARN] {theme} long 失败：{exc}")
                    finally:
                        rec["final_theme_state"] = gui_theme.read_theme(page)
                        rec["console_errors"] = list(console_errors)
                        rec["page_errors"] = list(page_errors)
                        console_errors.clear()
                        page_errors.clear()
                        result["themes"].append(rec)
                        for sh in rec.get("shots", []):
                            print(f"[{theme}] {sh['scene']}: {sh['size'][0]}x{sh['size'][1]} "
                                  f"{sh['kb']}KB q{sh['quality']} console={sh['console_errors']}")
            finally:
                result["restore"] = _restore_dark(page)
                ctx.close()

        # ── B) 空态：每个主题**全新 context**（last-session 路由不会带过来）-----
        if "empty" in only:
            for theme in THEMES:
                ctx, page, console_errors, page_errors = _open_page(browser, args.url, args.wait)
                rec = {"theme": theme, "shots": []}
                try:
                    if gui_theme.read_theme(page).get("source") != theme:
                        gui_theme.set_theme(page, theme)
                        page.wait_for_timeout(900)
                    rec["theme_state"] = gui_theme.read_theme(page)
                    hero = page.locator("[data-content-phase='hero']").count() > 0
                    if not hero:  # 兜底：新会话按钮 / Ctrl+Alt+N
                        try:
                            page.get_by_role("button", name="新会话").first.click()
                        except Exception:  # noqa: BLE001
                            page.keyboard.press("Control+Alt+n")
                        page.wait_for_timeout(2200)
                        hero = page.locator("[data-content-phase='hero']").count() > 0
                    rec["hero"] = hero
                    if not hero:
                        print(f"[WARN] {theme} 空态未确认（hero 未出现），仍按当前页截")
                    page.wait_for_timeout(800)
                    png = take_png(page, png_dir / f"preview-{theme}-empty.png")
                    jpg = out_dir / f"{theme}-empty.jpg"
                    rec["shots"].append({**_meta(page, "empty", theme, console_errors, page_errors),
                                         **png_to_jpg(png, jpg)})
                except Exception as exc:  # noqa: BLE001
                    rec["error"] = str(exc)[:300]
                    print(f"[WARN] {theme} empty 失败：{exc}")
                finally:
                    rec["console_errors"] = list(console_errors)
                    rec["page_errors"] = list(page_errors)
                    rec["final_theme_state"] = gui_theme.read_theme(page)
                    result["themes"].append(rec)
                    for sh in rec.get("shots", []):
                        print(f"[{theme}] {sh['scene']}: {sh['size'][0]}x{sh['size'][1]} "
                              f"{sh['kb']}KB q{sh['quality']} hero={rec.get('hero')} "
                              f"console={sh['console_errors']}")
                    ctx.close()

        # ── C) 最终恢复 dark（新 context 校验一次）----
        ctx, page, _, _ = _open_page(browser, args.url, 3000)
        try:
            result["restore_final"] = _restore_dark(page)
        finally:
            ctx.close()
        browser.close()

    import json
    report = png_dir / "capture-preview.json"
    report.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"PNG: {png_dir}\nJPG: {out_dir}\n报告: {report}")
    if (result.get("restore") or {}).get("error") or (result.get("restore_final") or {}).get("error"):
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
