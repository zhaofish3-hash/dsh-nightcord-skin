"""probe: 打开指定 Discord 帮助中心文章，用页面内 fetch 取大图。"""
import base64
import os
import re
import sys

from playwright.sync_api import sync_playwright

OUT = r"D:\remove\dsh-nightcord-skin\refs\discord\_candidates"
JS = """
async (src) => {
  const r = await fetch(src, {credentials: 'include'});
  if (!r.ok) return null;
  const buf = await r.arrayBuffer();
  const bytes = new Uint8Array(buf);
  let bin = '';
  const CH = 0x8000;
  for (let i = 0; i < bytes.length; i += CH) {
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + CH));
  }
  return btoa(bin);
}
"""

URLS = sys.argv[1:] or [
    "https://support.discord.com/hc/en-us/articles/360034632292-Sending-Messages",
    "https://support.discord.com/hc/en-us/articles/4412085582359-Text-Channels-Text-Chat-In-Voice-Channels",
]

with sync_playwright() as p:
    b = p.chromium.launch(headless=True)
    ctx = b.new_context(viewport={"width": 1440, "height": 1200}, user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131")
    for url in URLS:
        page = ctx.new_page()
        slug = re.sub(r"[^a-z0-9]+", "_", url.split("/")[-1])[:36]
        try:
            page.goto(url, wait_until="domcontentloaded", timeout=60000)
            for _ in range(5):
                page.mouse.wheel(0, 1200)
                page.wait_for_timeout(500)
            imgs = page.eval_on_selector_all(
                "img", "els => els.map(e => [e.currentSrc || e.src, e.naturalWidth, e.naturalHeight])"
            )
            big = [(s, w, h) for s, w, h in imgs if w and w >= 700]
            print(f"[{slug}] {len(imgs)} imgs / {len(big)} big")
            for i, (src, w, h) in enumerate(big):
                try:
                    data = page.evaluate(JS, src)
                    if not data:
                        continue
                    raw = base64.b64decode(data)
                    path = os.path.join(OUT, f"{slug}_{i}.png")
                    with open(path, "wb") as f:
                        f.write(raw)
                    print(f"   [{i}] {w}x{h} -> {path} ({len(raw)}B)")
                except Exception as exc:  # noqa: BLE001
                    print(f"   [{i}] FAIL {exc}")
        except Exception as exc:  # noqa: BLE001
            print(f"[{slug}] FAIL {exc}")
        finally:
            page.close()
    b.close()
