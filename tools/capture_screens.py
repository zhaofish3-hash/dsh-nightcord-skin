# -*- coding: utf-8 -*-
"""Capture the P0 acceptance screens (底稿 §10 前 8 屏) at 1440x900.

Screens:
  1 empty session (hero)        2 long conversation        3 code block
  4 composer (focus/multiline)  5 sidebar (selected)       6 right sidebar
  7 settings -> skin panel      8 popover menu (model selector)

Usage:
  python capture_screens.py --iter 2 [--only 1,2,7] [--url ...]

Saves shots/p0-<n>-dark-<iter>.png + shots/p0-capture-<iter>.json.
Auth: tools/gui_auth.py (same-origin session cookie derived from local creds).
"""
import argparse
import json
import sys
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import gui_auth  # noqa: E402

SHOTS = HERE.parent / "shots"
CODE_SESSION_HINTS = ["复用PPTX工作流工具包评估", "人格创建影响与harness文档总结"]
PARK_MOUSE = (760, 140)  # empty spot so hover tooltips do not pollute shots


def dismiss_welcome(page):
    try:
        btn = page.get_by_role("button", name="继续")
        if btn.count() and btn.first.is_visible():
            btn.first.click()
            page.wait_for_timeout(600)
            return True
    except Exception:
        pass
    return False


def park(page, press_escape=True):
    page.mouse.move(*PARK_MOUSE)
    page.wait_for_timeout(300)
    if press_escape:
        try:
            page.keyboard.press("Escape")
        except Exception:
            pass
        page.wait_for_timeout(250)


def js_click(page, js: str) -> bool:
    try:
        return bool(page.evaluate(js))
    except Exception:
        return False


def shot(page, n, it, name, press_escape=True):
    park(page, press_escape)
    path = SHOTS / f"p0-{n}-dark-{it}.png"
    page.screenshot(path=str(path))
    return name, str(path)


def open_session(page, hint):
    try:
        loc = page.get_by_text(hint, exact=False)
        if loc.count():
            loc.first.click()
            page.wait_for_timeout(4500)
            return True
    except Exception:
        pass
    return False


def dump_state(page):
    return page.evaluate(
        r"""() => ({
          skin: document.documentElement.getAttribute('data-dsh-skin'),
          sessionTitle: (document.querySelector('[data-dsh-surface="session-header"]')||{}).innerText || null,
          pre: document.querySelectorAll('pre').length,
          flow: document.querySelectorAll('[data-chat-flow-kind]').length,
          bodyBg: getComputedStyle(document.body).backgroundColor,
        })"""
    )


def open_settings(page) -> bool:
    # the UI advertises Ctrl+Alt+, as the settings shortcut
    for combo in ("Control+Alt+Comma", "Control+Alt+,"):
        try:
            page.keyboard.press(combo)
            page.wait_for_timeout(1500)
            if page.evaluate("() => !!document.querySelector('[role=\"dialog\"]')"):
                return True
        except Exception:
            pass
    if js_click(page, "() => { const el=document.querySelector('[data-slot=\"settings.launcher\"]'); if (el) { el.click(); return true } return false }"):
        page.wait_for_timeout(800)
        if js_click(page, "() => { const els=[...document.querySelectorAll('button,[role=\"menuitem\"],div,span')]; const el=els.find(e=>(e.innerText||'').trim()==='设置' && e.offsetParent!==null); if (el) { el.click(); return true } return false }"):
            page.wait_for_timeout(1600)
            return True
    return False


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--url", default="http://127.0.0.1:55626")
    ap.add_argument("--iter", default="1")
    ap.add_argument("--only", default="")
    ap.add_argument("--wait", type=int, default=6000)
    args = ap.parse_args()
    only = {s.strip() for s in args.only.split(",") if s.strip()}
    it = args.iter
    report = {"iter": it, "capturedAt": time.strftime("%Y-%m-%dT%H:%M:%S%z"), "shots": [], "state": {}}

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        ctx = browser.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=1)
        gui_auth.add_auth_cookie(ctx, args.url)
        page = ctx.new_page()
        page.goto(args.url, wait_until="domcontentloaded", timeout=30000)
        page.wait_for_timeout(args.wait)
        dismiss_welcome(page)
        report["state"]["hero"] = dump_state(page)

        def want(n):
            return not only or str(n) in only

        # 1. empty session / hero
        if want(1):
            report["shots"].append(shot(page, 1, it, "empty session"))

        # 2 + 5: long conversation / sidebar selected
        opened = None
        if want(2) or want(3) or want(4) or want(5):
            opened = open_session(page, CODE_SESSION_HINTS[0]) or None
        if opened:
            report["state"]["session"] = dump_state(page)
            if want(2):
                report["shots"].append(shot(page, 2, it, "long conversation"))
            if want(5):
                report["shots"].append(shot(page, 5, it, "sidebar selected"))
            if want(3):
                if page.evaluate("() => document.querySelectorAll('pre').length") == 0:
                    open_session(page, CODE_SESSION_HINTS[1])
                report["state"]["codeSession"] = dump_state(page)
                loc = page.locator("pre").first
                if loc.count():
                    try:
                        loc.scroll_into_view_if_needed(timeout=5000)
                        page.wait_for_timeout(900)
                    except Exception:
                        pass
                report["shots"].append(shot(page, 3, it, "code block"))
            if want(4):
                try:
                    page.locator('[data-slot="conversation.composer"] [contenteditable="true"]').first.click()
                    page.keyboard.type("25:00 — ")
                    page.keyboard.press("Shift+Enter")
                    page.keyboard.type("空房间里只剩呼吸声。")
                    page.wait_for_timeout(700)
                except Exception as exc:  # noqa: BLE001
                    report["state"]["composerError"] = str(exc)[:200]
                report["shots"].append(shot(page, 4, it, "composer focused"))
                try:
                    page.keyboard.press("Control+A")
                    page.keyboard.press("Delete")
                except Exception:
                    pass

        # 6. right sidebar (browser panel)
        if want(6):
            clicked = False
            for label in ("分栏", "新标签页", "全屏"):
                if js_click(
                    page,
                    "() => { const els=[...document.querySelectorAll('button')];"
                    f" const el=els.find(e=>(e.getAttribute('aria-label')||'')==='{label}');"
                    " if (el) { el.click(); return true } return false }",
                ):
                    page.wait_for_timeout(2500)
                    clicked = True
                    break
            report["state"]["rightbarClicked"] = clicked
            report["shots"].append(shot(page, 6, it, "right sidebar", press_escape=False))

        # 7. settings -> skin panel
        if want(7):
            ok = open_settings(page)
            report["state"]["settingsOpened"] = ok
            if ok:
                # click the 皮肤 nav item inside the dialog
                js_click(
                    page,
                    "() => { const d=document.querySelector('[role=\"dialog\"]'); if(!d) return false;"
                    " const els=[...d.querySelectorAll('button,[role=\"tab\"],div,span,a')];"
                    " const el=els.find(e=>(e.innerText||'').trim()==='皮肤' && e.offsetParent!==null);"
                    " if (el) { el.click(); return true } return false }",
                )
                page.wait_for_timeout(2200)
                # scroll the dialog's tallest scroll container to the bottom (skin cards live there)
                js_click(
                    page,
                    r"""() => {
                      const d=document.querySelector('[role="dialog"]');
                      if (!d) return false;
                      const cands=[...d.querySelectorAll('*')].filter(e=>e.scrollHeight>e.clientHeight+40 && e.clientHeight>200);
                      cands.sort((a,b)=>b.scrollHeight-a.scrollHeight);
                      const sc=cands[0];
                      if (sc) { sc.scrollTop=sc.scrollHeight; return true; }
                      return false;
                    }""",
                )
                page.wait_for_timeout(1200)
                # also try to bring the nightcord card itself into view
                js_click(
                    page,
                    r"""() => {
                      const els=[...document.querySelectorAll('*')];
                      const el=els.find(e=>(e.innerText||'').includes('Nightcord at 25:00') && e.offsetParent!==null);
                      if (el) { el.scrollIntoView({block:'center'}); return true } return false
                    }""",
                )
                page.wait_for_timeout(1000)
            report["shots"].append(shot(page, 7, it, "settings skin panel", press_escape=False))
            report["state"]["settingsText"] = page.evaluate(
                "() => { const d=document.querySelector('[role=\"dialog\"]'); return d ? d.innerText.slice(0,3000) : null; }"
            )
            try:
                page.keyboard.press("Escape")
                page.wait_for_timeout(700)
            except Exception:
                pass

        # 8. popover menu (composer model selector, fallback: account popover)
        if want(8):
            opened_menu = False
            try:
                page.locator('[data-slot="conversation.input.model"]').first.click(force=True, timeout=6000)
                page.wait_for_timeout(1600)
                opened_menu = bool(page.evaluate("() => !!document.querySelector('[role=\"menu\"], [data-slot*=\"menu\"], [data-radix-popper-content-wrapper]')"))
            except Exception as exc:  # noqa: BLE001
                report["state"]["modelMenuError"] = str(exc)[:180]
            if not opened_menu:
                opened_menu = js_click(
                    page,
                    "() => { const el=document.querySelector('[data-slot=\"settings.launcher\"]');"
                    " if (el) { el.click(); return true } return false }",
                )
                page.wait_for_timeout(1200)
                report["state"]["usedAccountPopover"] = True
            report["state"]["menuOpened"] = opened_menu
            report["state"]["menuInfo"] = page.evaluate(
                r"""() => {
                  const cands = [document.querySelector('[role="menu"]'),
                                 document.querySelector('[data-radix-popper-content-wrapper]'),
                                 document.querySelector('[data-slot="settings.launcher"]')?.closest('[class]')?.parentElement];
                  const m = cands.find(Boolean);
                  if (!m) return null;
                  const cs = getComputedStyle(m);
                  return {text: (m.innerText||'').slice(0,400), bg: cs.backgroundColor, backdrop: cs.backdropFilter,
                          menuSurfaceFill: getComputedStyle(document.body).getPropertyValue('--dsw-menu-surface-fill').trim()};
                }"""
            )
            report["shots"].append(shot(page, 8, it, "popover menu", press_escape=False))

        report["state"]["final"] = dump_state(page)
        (SHOTS / f"p0-capture-{it}.json").write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
        print(json.dumps({"shots": [s[1] for s in report["shots"]], "state": report["state"]}, ensure_ascii=False, indent=1))
        browser.close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
