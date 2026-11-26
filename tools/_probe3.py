# -*- coding: utf-8 -*-
"""Probe 3: session click, conversation structure, right sidebar tabs, composer."""
import json
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

sys.path.insert(0, r"D:\remove\dsh-nightcord-skin\tools")
import gui_auth  # noqa: E402

URL = "http://127.0.0.1:55626"
OUT = Path(r"D:\remove\_tmp\probe3.json")
SHOT = Path(r"D:\remove\dsh-nightcord-skin\shots")


def dump(page, tag):
    return page.evaluate(
        r"""() => {
          const q = (s) => document.querySelectorAll(s).length;
          const first = (s) => document.querySelector(s);
          return {
            sessionTitle: (document.querySelector('[data-dsh-surface="session-header"]')||{}).innerText || null,
            flowKinds: Array.from(new Set(Array.from(document.querySelectorAll('[data-chat-flow-kind]')).map(e=>e.getAttribute('data-chat-flow-kind')))),
            flowCount: document.querySelectorAll('[data-chat-flow-kind]').length,
            preCount: q('pre'), codeCount: q('pre code'), tableCount: q('table'),
            messageRows: q('[data-slot*="message"]'), toolCalls: q('[data-slot*="tool"]'),
            rightbarText: (document.querySelector('[data-slot="rightbar"]')||{}).innerText || null,
            rightbarButtons: Array.from(document.querySelectorAll('[data-slot="rightbar"] button, [data-slot="rightbar"] [role="button"]')).map(b=>({aria:b.getAttribute('aria-label'), text:(b.innerText||'').trim().slice(0,20), slot:b.getAttribute('data-slot')})).slice(0,20),
            composer: (() => {
              const c = document.querySelector('[data-slot="conversation.composer"]');
              if (!c) return null;
              const ed = c.querySelector('[contenteditable="true"], textarea');
              return {tag: ed ? ed.tagName : null, ce: ed ? ed.getAttribute('contenteditable') : null, text: (c.innerText||'').slice(0,120)};
            })(),
            sessionRows: Array.from(document.querySelectorAll('[data-slot="sidebar.workspaces.session.row.action"]')).map(r=>(r.innerText||'').trim().replace(/\s+/g,' ').slice(0,50)).slice(0,10),
          };
        }"""
    )


def main():
    data = {}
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
            page.wait_for_timeout(500)
        data["hero"] = dump(page, "hero")

        # open the first session row (newest)
        rows = page.locator('[data-slot="sidebar.workspaces.session.row.action"]')
        data["rowCount"] = rows.count()
        if rows.count():
            data["rowTexts"] = [rows.nth(i).inner_text().replace("\n", " ")[:60] for i in range(min(5, rows.count()))]
            rows.first.click()
            page.wait_for_timeout(4000)
            data["session"] = dump(page, "session")
            page.screenshot(path=str(SHOT / "_probe-session.png"))
            # scroll to bottom
            page.mouse.wheel(0, 3000)
            page.wait_for_timeout(1500)
            data["sessionScrolled"] = dump(page, "session-scrolled")
            page.screenshot(path=str(SHOT / "_probe-session-scrolled.png"))
        OUT.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
        print(f"saved {OUT}")
        b.close()


if __name__ == "__main__":
    main()
