# -*- coding: utf-8 -*-
"""One-off DOM exploration: list hrefs, data-* anchors and clickable roles."""
import json
import sys

from playwright.sync_api import sync_playwright

sys.path.insert(0, r"D:\remove\dsh-nightcord-skin\tools")
import gui_auth  # noqa: E402

URL = "http://127.0.0.1:55626"

JS = r"""
() => {
  const links = Array.from(document.querySelectorAll('a[href]')).map(a => ({href: a.getAttribute('href'), text: (a.innerText||'').trim().slice(0,60)}));
  const slots = {};
  for (const el of document.querySelectorAll('*')) {
    for (const a of Array.from(el.attributes)) {
      if (a.name.startsWith('data-slot') || a.name.startsWith('data-pane') || a.name.startsWith('data-surface') || a.name.startsWith('data-dsh-surface')) {
        const k = a.name + '=' + a.value;
        slots[k] = (slots[k] || 0) + 1;
      }
    }
  }
  const buttons = Array.from(document.querySelectorAll('button')).map(b => ({text: (b.innerText||'').trim().slice(0,40), aria: b.getAttribute('aria-label'), title: b.getAttribute('title')})).filter(b => b.text || b.aria);
  const bodyStyle = getComputedStyle(document.body);
  return {links: links.slice(0,40), slots, buttons: buttons.slice(0,60), bodyBg: bodyStyle.backgroundColor, url: location.href};
}
"""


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
        print(json.dumps(page.evaluate(JS), ensure_ascii=False, indent=1))
        b.close()


if __name__ == "__main__":
    main()
