"""probe: 打开「真夜中のサークル」一集，截图播放器与推进后的画面。"""
import sys

from playwright.sync_api import sync_playwright

EP = sys.argv[1] if len(sys.argv) > 1 else "真夜中のサークル"
OUT = r"D:\remove\dsh-nightcord-skin\refs\sekai"

with sync_playwright() as p:
    b = p.chromium.launch(headless=True)
    page = b.new_page(viewport={"width": 1440, "height": 900})
    page.goto("https://sekai.best/storyreader/unitStory/school_refusal/1", wait_until="networkidle", timeout=60000)
    page.wait_for_timeout(1500)
    page.get_by_text(EP, exact=False).first.click()
    page.wait_for_timeout(4000)
    print("url:", page.url)
    print("text:", page.inner_text("body")[:200].replace("\n", " / "))
    page.screenshot(path=f"{OUT}\\01_player_open.png")
    # 试着推进：点屏幕/空格，各截一张
    for i in range(2, 8):
        page.keyboard.press("Space")
        page.wait_for_timeout(2500)
        page.screenshot(path=f"{OUT}\\0{i}_step.png")
    b.close()
print("done")
