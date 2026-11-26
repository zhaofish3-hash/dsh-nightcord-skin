# -*- coding: utf-8 -*-
"""Probe: open the settings dialog and dump its navigation text."""
import json
import sys

from playwright.sync_api import sync_playwright

sys.path.insert(0, r"D:\remove\dsh-nightcord-skin\tools")
import gui_auth  # noqa: E402

URL = "http://127.0.0.1:55626"


def main():
    with sync_playwright() as p:
        b = p.chromium.launch(headless=True)
        ctx = b.new_context(viewport={"width": 1440, "height": 900})
        gui_auth.add_auth_cookie(ctx, URL)
        page = ctx.new_page()
        page.goto(URL, wait_until="domcontentloaded", timeout=30000)
        page.wait_for_timeout(6000)
        try:
            btn = page.get_by_role("button", name="继续")
            if btn.count() and btn.first.is_visible():
                btn.first.click()
                page.wait_for_timeout(800)
        except Exception:
            pass
        # open settings
        page.locator('[data-slot="settings.launcher"]').first.click()
        page.wait_for_timeout(2500)
        page.screenshot(path=r"D:\remove\dsh-nightcord-skin\shots\_probe-settings.png")
        info = page.evaluate(
            r"""() => {
              const out = {dialogs: [], slots: [], text: ''};
              for (const d of document.querySelectorAll('[role="dialog"], [data-slot*="settings"]')) {
                out.dialogs.push({tag: d.tagName, slot: d.getAttribute('data-slot'), role: d.getAttribute('role'), text: (d.innerText||'').slice(0, 800)});
              }
              const names = new Set();
              for (const el of document.querySelectorAll('[role="dialog"] *')) {
                const a = el.getAttribute('data-slot');
                if (a) names.add(a);
              }
              out.slots = Array.from(names).slice(0, 80);
              out.text = (document.body.innerText || '').slice(0, 2500);
              return out;
            }"""
        )
        print(json.dumps(info, ensure_ascii=False, indent=1)[:6000])
        b.close()


if __name__ == "__main__":
    main()
