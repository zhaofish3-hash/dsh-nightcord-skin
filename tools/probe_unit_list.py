"""probe: 进「剧情回放 → 组合剧情」，看能否列到 25 时，并停在可截图状态。"""
import sys
from playwright.sync_api import sync_playwright

OUT = sys.argv[1] if len(sys.argv) > 1 else r"D:\remove\dsh-nightcord-skin\refs\probe_unit_list.png"

with sync_playwright() as p:
    b = p.chromium.launch(headless=True)
    page = b.new_page(viewport={"width": 1440, "height": 900})
    page.goto("https://sekai.best/storyreader", wait_until="networkidle", timeout=60000)
    page.wait_for_timeout(1500)
    page.get_by_text("组合剧情", exact=True).first.click()
    page.wait_for_timeout(2500)
    print("url:", page.url)
    print("text_head:", page.inner_text("body")[:300].replace("\n", " / "))
    page.screenshot(path=OUT)
    b.close()
print("saved:", OUT)
