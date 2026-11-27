# -*- coding: utf-8 -*-
"""Screenshot the live DSH Web GUI at 1440x900 after authenticating.

Usage:
  python gui_shot.py <out.png> [--url URL] [--wait MS] [--theme dark]

Reads the GUI URL from argv/--url (default http://127.0.0.1:55626) so nothing is
hard-coded for other machines; the session cookie is derived from the local
DSH credentials file by tools/gui_auth.py.
"""
import argparse
import os
import sys

from playwright.sync_api import sync_playwright

sys.path.insert(0, r"D:\remove\dsh-nightcord-skin\tools")
import gui_auth  # noqa: E402


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("out")
    ap.add_argument("--url", default=os.environ.get("DSH_GUI_URL", "http://127.0.0.1:55626"))
    ap.add_argument("--wait", type=int, default=6000)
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
        try:
            btn = page.get_by_role("button", name="继续")
            if btn.count() and btn.first.is_visible():
                btn.first.click()
                page.wait_for_timeout(600)
        except Exception:
            pass
        page.screenshot(path=args.out)
        probe = page.evaluate(
            "() => ({skin: document.documentElement.getAttribute('data-dsh-skin'),"
            " bodyBg: getComputedStyle(document.body).backgroundColor,"
            " text: getComputedStyle(document.body).color})"
        )
        print(f"saved {args.out}  url={page.url}  title={page.title()}  probe={probe}")
        browser.close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
