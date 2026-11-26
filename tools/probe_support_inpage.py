"""probe: 用页面内 fetch 取 support.discord.com 的截图（绕过 HTTP 客户端超时）。"""
import base64
import os

from playwright.sync_api import sync_playwright

OUT = r"D:\remove\dsh-nightcord-skin\refs\discord\_candidates"
URL = "https://support.discord.com/hc/en-us/articles/360034561191-Messages-101"

JS = """
async (src) => {
  const r = await fetch(src, {credentials: 'include'});
  if (!r.ok) return null;
  const buf = await r.arrayBuffer();
  let bin = '';
  const bytes = new Uint8Array(buf);
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}
"""

with sync_playwright() as p:
    b = p.chromium.launch(headless=True)
    ctx = b.new_context(viewport={"width": 1440, "height": 1200}, user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131")
    page = ctx.new_page()
    page.goto(URL, wait_until="domcontentloaded", timeout=60000)
    for _ in range(3):
        page.mouse.wheel(0, 1200)
        page.wait_for_timeout(600)
    srcs = page.eval_on_selector_all(
        "img", "els => els.map(e => [e.currentSrc || e.src, e.naturalWidth])"
    )
    big = [(s, w) for s, w in srcs if w and w >= 700]
    print(f"{len(big)} big images")
    for i, (src, w) in enumerate(big):
        try:
            data = page.evaluate(JS, src)
            if not data:
                print(f"  [{i}] fetch not ok: {src[:80]}")
                continue
            raw = base64.b64decode(data)
            path = os.path.join(OUT, f"support_inpage_{i}.png")
            with open(path, "wb") as f:
                f.write(raw)
            print(f"  [{i}] {w}px -> {path} ({len(raw)} bytes)")
        except Exception as exc:  # noqa: BLE001
            print(f"  [{i}] FAIL {exc}")
    b.close()
