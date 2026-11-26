# -*- coding: utf-8 -*-
"""Probe 4: select workspace -> open session -> dump structure; then probe rightbar."""
import json
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

sys.path.insert(0, r"D:\remove\dsh-nightcord-skin\tools")
import gui_auth  # noqa: E402

URL = "http://127.0.0.1:55626"
OUT = Path(r"D:\remove\_tmp\probe4.json")
SHOT = Path(r"D:\remove\dsh-nightcord-skin\shots")


def dump(page):
    return page.evaluate(
        r"""() => {
          const q = (s) => document.querySelectorAll(s).length;
          return {
            workspaceText: (document.querySelector('[data-slot="sidebar.workspaces"]')||{}).innerText || null,
            sessionTitle: (document.querySelector('[data-dsh-surface="session-header"]')||{}).innerText || null,
            flowKinds: Array.from(new Set(Array.from(document.querySelectorAll('[data-chat-flow-kind]')).map(e=>e.getAttribute('data-chat-flow-kind')))),
            flowCount: document.querySelectorAll('[data-chat-flow-kind]').length,
            preCount: q('pre'), codeCount: q('pre code'), tableCount: q('table'),
            toolCalls: q('[data-slot*="tool"]'),
            rightbarText: (document.querySelector('[data-slot="rightbar"]')||{}).innerText || null,
            rightbarButtons: Array.from(document.querySelectorAll('[data-slot="rightbar"] button')).map(b=>({aria:b.getAttribute('aria-label'), text:(b.innerText||'').trim().slice(0,20)})).slice(0,20),
            composer: (() => {
              const c = document.querySelector('[data-slot="conversation.composer"]');
              if (!c) return null;
              const ed = c.querySelector('[contenteditable="true"], textarea');
              return {tag: ed ? ed.tagName : null, ce: ed ? ed.getAttribute('contenteditable') : null};
            })(),
            sessionRows: Array.from(document.querySelectorAll('[data-slot="sidebar.workspaces.session.row.action"]')).map(r=>(r.innerText||'').trim().replace(/\s+/g,' ').slice(0,40)).slice(0,8),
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
        page.wait_for_timeout(7000)
        btn = page.get_by_role("button", name="继续")
        if btn.count() and btn.first.is_visible():
            btn.first.click()
            page.wait_for_timeout(600)
        data["initial"] = dump(page)

        # click workspace "remove" if present
        ws = page.locator('[data-slot="sidebar.workspaces"] >> text=remove')
        data["wsCount"] = ws.count()
        if ws.count():
            ws.first.click()
            page.wait_for_timeout(2500)
        data["afterWorkspace"] = dump(page)

        rows = page.locator('[data-slot="sidebar.workspaces.session.row.action"]')
        data["rowCount"] = rows.count()
        if rows.count():
            data["rowTexts"] = [rows.nth(i).inner_text().replace("\n", " ")[:50] for i in range(min(6, rows.count()))]
            rows.first.click()
            page.wait_for_timeout(4500)
            data["session"] = dump(page)
            page.screenshot(path=str(SHOT / "_probe-session.png"))
            page.mouse.wheel(0, 4000)
            page.wait_for_timeout(1500)
            data["sessionScrolled"] = dump(page)
            # rightbar: click each button and record
            rb = page.locator('[data-slot="rightbar"] button')
            data["rbCount"] = rb.count()
            if rb.count():
                for i in range(min(rb.count(), 6)):
                    try:
                        rb.nth(i).click()
                        page.wait_for_timeout(1200)
                        d = dump(page)
                        d["clickedIndex"] = i
                        data.setdefault("rbClicks", []).append(d)
                    except Exception as exc:  # noqa: BLE001
                        data.setdefault("rbClicks", []).append({"index": i, "error": str(exc)[:120]})
                page.screenshot(path=str(SHOT / "_probe-rightbar.png"))
        OUT.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
        print(f"saved {OUT}")
        b.close()


if __name__ == "__main__":
    main()
