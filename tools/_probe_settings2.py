# -*- coding: utf-8 -*-
"""Probe 2: open Settings dialog (via the account popover) and list its nav items."""
import json
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

sys.path.insert(0, r"D:\remove\dsh-nightcord-skin\tools")
import gui_auth  # noqa: E402

URL = "http://127.0.0.1:55626"
OUT = Path(r"D:\remove\_tmp\probe_settings2.json")


def main():
    with sync_playwright() as p:
        b = p.chromium.launch(headless=True)
        ctx = b.new_context(viewport={"width": 1440, "height": 900})
        gui_auth.add_auth_cookie(ctx, URL)
        page = ctx.new_page()
        page.goto(URL, wait_until="domcontentloaded", timeout=30000)
        page.wait_for_timeout(6000)
        btn = page.get_by_role("button", name="继续")
        if btn.count() and btn.first.is_visible():
            btn.first.click()
            page.wait_for_timeout(600)
        page.locator('[data-slot="settings.launcher"]').first.click()
        page.wait_for_timeout(800)
        page.get_by_text("设置", exact=True).last.click()
        page.wait_for_timeout(2500)
        page.screenshot(path=r"D:\remove\dsh-nightcord-skin\shots\_probe-settings2.png")
        info = page.evaluate(
            r"""() => {
              const dlg = document.querySelector('[role="dialog"]');
              const navs = [];
              for (const el of document.querySelectorAll('[role="dialog"] [data-slot]')) navs.push(el.getAttribute('data-slot'));
              const texts = Array.from(document.querySelectorAll('[role="dialog"] button, [role="dialog"] [role="tab"], [role="dialog"] [data-slot*="nav"]'))
                .map(e => (e.innerText||'').trim()).filter(Boolean);
              return {
                dialogFound: !!dlg,
                dialogText: dlg ? (dlg.innerText || '').slice(0, 4000) : '',
                navs: Array.from(new Set(navs)).slice(0, 120),
                texts: texts.slice(0, 80),
                bodyHasSkin: (document.body.innerText || '').includes('皮肤'),
              };
            }"""
        )
        OUT.write_text(json.dumps(info, ensure_ascii=False, indent=2), encoding="utf-8")
        print(f"saved {OUT}; dialog={info['dialogFound']} hasSkinWord={info['bodyHasSkin']}")
        b.close()


if __name__ == "__main__":
    main()
