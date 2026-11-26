"""probe: support.discord.com 帮助文章里的客户端截图（消息流/输入框）。"""
import os
import re

from playwright.sync_api import sync_playwright

OUT = r"D:\remove\dsh-nightcord-skin\refs\discord\_candidates"
PAGES = [
    "https://support.discord.com/hc/en-us/articles/360034561191-Messages-101",
    "https://support.discord.com/hc/en-us/articles/360045138571-Getting-Started-with-Discord",
]

with sync_playwright() as p:
    b = p.chromium.launch(headless=True)
    ctx = b.new_context(viewport={"width": 1440, "height": 1200}, user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36")
    for url in PAGES:
        page = ctx.new_page()
        try:
            page.goto(url, wait_until="domcontentloaded", timeout=60000)
            for _ in range(4):
                page.mouse.wheel(0, 1500)
                page.wait_for_timeout(800)
            imgs = page.eval_on_selector_all("img", "els => els.map(e => [e.currentSrc || e.src, e.naturalWidth, e.naturalHeight])")
            big = [(s, w, h) for s, w, h in imgs if w and w >= 800]
            host = re.sub(r"[^a-z0-9]+", "_", url.split("/")[-1])[:30]
            print(f"[{url}] {len(imgs)} imgs / {len(big)} big")
            for i, (src, w, h) in enumerate(big[:5]):
                print(f"   {w}x{h} {src[:140]}")
                try:
                    resp = ctx.request.get(src, timeout=45000)
                    if resp.ok:
                        path = os.path.join(OUT, f"support_{host}_{i}.png")
                        with open(path, "wb") as f:
                            f.write(resp.body())
                        print(f"      saved {path}")
                except Exception as exc:  # noqa: BLE001
                    print(f"      dl fail {exc}")
        except Exception as exc:  # noqa: BLE001
            print(f"[{url}] FAIL {exc}")
        finally:
            page.close()
    b.close()
