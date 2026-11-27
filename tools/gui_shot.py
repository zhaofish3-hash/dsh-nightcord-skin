# -*- coding: utf-8 -*-
"""Screenshot the live DSH Web GUI at 1440x900 after authenticating.

Usage:
  python gui_shot.py <out.png> [--url URL] [--wait MS] [--theme dark|light]

Reads the GUI URL from argv/--url (default http://127.0.0.1:55626) so nothing is
hard-coded for other machines; the session cookie is derived from the local
DSH credentials file by tools/gui_auth.py.
--theme 走设置 UI 切宿主明暗（tools/gui_theme.py）；light 拍完自动恢复 dark。
"""
import argparse
import os
import sys

from playwright.sync_api import sync_playwright

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gui_auth  # noqa: E402
import gui_theme  # noqa: E402


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("out")
    ap.add_argument("--url", default=os.environ.get("DSH_GUI_URL", "http://127.0.0.1:55626"))
    ap.add_argument("--wait", type=int, default=6000)
    ap.add_argument("--theme", choices=["auto", "dark", "light"], default="auto",
                    help="先切宿主主题再截图；light 拍完自动恢复 dark（默认 auto=不动）")
    ap.add_argument("--keep-theme", action="store_true", help="--theme light 拍完不恢复 dark（调试用）")
    args = ap.parse_args()

    with sync_playwright() as p:
        browser = p.chromium.launch(
            headless=True, args=["--disable-lcd-text", "--force-color-profile=srgb"]
        )
        ctx = browser.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=1)
        gui_auth.add_auth_cookie(ctx, args.url)
        page = ctx.new_page()
        page.goto(args.url, wait_until="domcontentloaded", timeout=30000)
        page.wait_for_timeout(args.wait)
        # dismiss the first-run welcome notice if it is still up
        gui_theme.dismiss_welcome(page)
        restore_error = None
        theme_state = None
        try:
            if args.theme != "auto":
                gui_theme.set_theme(page, args.theme)
                page.wait_for_timeout(700)
            theme_state = gui_theme.read_theme(page)
            if args.theme != "auto" and theme_state.get("source") != args.theme:
                raise RuntimeError(
                    f"宿主主题不是 {args.theme}（实际 {theme_state.get('source')!r}）"
                )
            page.mouse.move(0, 0)
            page.wait_for_timeout(200)
            page.screenshot(path=args.out)
            probe = page.evaluate(
                "() => ({skin: document.documentElement.getAttribute('data-dsh-skin'),"
                " bodyBg: getComputedStyle(document.body).backgroundColor,"
                " text: getComputedStyle(document.body).color})"
            )
            print(f"saved {args.out}  url={page.url}  title={page.title()}  theme={theme_state}  probe={probe}")
        finally:
            if args.theme == "light" and not args.keep_theme:
                try:
                    gui_theme.set_theme(page, "dark")
                except Exception as exc:  # noqa: BLE001
                    restore_error = str(exc)
                    print(f"[FAIL] 恢复深色失败，请手动切回：{exc}")
            browser.close()
    return 1 if restore_error else 0


if __name__ == "__main__":
    raise SystemExit(main())
