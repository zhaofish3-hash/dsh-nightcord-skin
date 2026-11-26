"""probe: sekai.best 剧情页能否渲染并截图（只验证管线，不判断内容）。"""
import sys
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else "https://sekai.best/story/event/112/1"
OUT = sys.argv[2] if len(sys.argv) > 2 else r"D:\remove\dsh-nightcord-skin\refs\probe_sekai_story.png"

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.goto(URL, wait_until="networkidle", timeout=60000)
    page.wait_for_timeout(4000)
    print("title:", page.title())
    print("url:", page.url)
    print("body_len:", len(page.inner_text("body")))
    page.screenshot(path=OUT, full_page=False)
    browser.close()
print("saved:", OUT)
