"""probe: 从科技媒体/论坛页面抓 Discord 新版桌面 UI 截图（消息流 + 输入框）。"""
import os
import re
import sys

from playwright.sync_api import sync_playwright

OUT = r"D:\remove\dsh-nightcord-skin\refs\discord\_candidates"
PAGES = [
    "https://www.theverge.com/news/635435/discord-ui-refresh-dark-mode-new-overlay",
    "https://www.engadget.com/gaming/pc/discords-redesigned-pc-app-has-multiple-dark-modes-a-new-overlay-and-more-160019822.html",
    "https://totalfreedom.tf/threads/discords-new-desktop-ui.396/",
]


def main() -> None:
    os.makedirs(OUT, exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch(headless=True)
        ctx = b.new_context(viewport={"width": 1440, "height": 900}, user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36")
        for page_url in PAGES:
            page = ctx.new_page()
            try:
                page.goto(page_url, wait_until="domcontentloaded", timeout=60000)
                page.wait_for_timeout(4000)
                imgs = page.eval_on_selector_all(
                    "img",
                    "els => els.map(e => [e.currentSrc || e.src, e.naturalWidth, e.naturalHeight])",
                )
                big = [(s, w, h) for s, w, h in imgs if w >= 900]
                host = re.sub(r"[^a-z0-9]+", "_", page_url.split("//")[1])[:40]
                print(f"[{page_url}] {len(imgs)} imgs, {len(big)} big")
                for i, (src, w, h) in enumerate(big[:6]):
                    print(f"   {w}x{h} {src[:150]}")
                    try:
                        resp = ctx.request.get(src, timeout=45000)
                        if resp.ok:
                            ext = ".png" if "png" in (resp.headers.get("content-type") or "") else ".jpg"
                            path = os.path.join(OUT, f"{host}_{i}{ext}")
                            with open(path, "wb") as f:
                                f.write(resp.body())
                            print(f"      saved {path}")
                    except Exception as exc:  # noqa: BLE001
                        print(f"      dl fail {exc}")
            except Exception as exc:  # noqa: BLE001
                print(f"[{page_url}] FAIL {exc}")
            finally:
                page.close()
        b.close()


if __name__ == "__main__":
    main()
