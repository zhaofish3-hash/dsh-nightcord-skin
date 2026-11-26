# -*- coding: utf-8 -*-
"""Smoke test: drive the live DSH Web GUI with a forged session cookie."""
import json
import sys

from playwright.sync_api import sync_playwright

sys.path.insert(0, r"D:\remove\dsh-nightcord-skin\tools")
import gui_auth  # noqa: E402

URL = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:55626"


def main() -> int:
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        ctx = browser.new_context(viewport={"width": 1440, "height": 900})
        gui_auth.add_auth_cookie(ctx, URL)
        page = ctx.new_page()
        errors = []
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        resp = page.goto(URL, wait_until="domcontentloaded", timeout=30000)
        page.wait_for_timeout(6000)
        info = {
            "status": resp.status if resp else None,
            "url": page.url,
            "title": page.title(),
            "html_attrs": page.evaluate(
                "() => { const a={}; for (const x of document.documentElement.attributes) a[x.name]=x.value; return a; }"
            ),
            "style_tags": page.evaluate(
                "() => Array.from(document.querySelectorAll('style')).map(s => ({id: s.id, attrs: Object.fromEntries(Array.from(s.attributes).map(a=>[a.name,a.value])), len: (s.textContent||'').length})).slice(0,40)"
            ),
            "body_bg": page.evaluate("() => getComputedStyle(document.body).backgroundColor"),
            "root_len": page.evaluate("() => (document.getElementById('root') || document.body).innerHTML.length"),
            "console_errors": errors[:8],
        }
        page.screenshot(path=r"D:\remove\dsh-nightcord-skin\shots\_smoke.png")
        print(json.dumps(info, ensure_ascii=False, indent=2))
        browser.close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
