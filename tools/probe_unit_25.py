"""probe: 进 Sekai Viewer「组合剧情」→ 25 时，列剧集并截图。"""
from playwright.sync_api import sync_playwright

OUT_LIST = r"D:\remove\dsh-nightcord-skin\refs\sekai_unit_list_25ji.png"

with sync_playwright() as p:
    b = p.chromium.launch(headless=True)
    page = b.new_page(viewport={"width": 1440, "height": 900})
    page.goto("https://sekai.best/storyreader/unitStory", wait_until="networkidle", timeout=60000)
    page.wait_for_timeout(2000)
    # 找到 25 时 的条目
    target = page.get_by_text("25", exact=False)
    labels = [t.strip() for t in page.locator("a,button,div").all_inner_texts() if "ナイトコード" in t or "25時" in t]
    print("hits:", labels[:5])
    page.get_by_text("25時、ナイトコードで。", exact=False).first.click()
    page.wait_for_timeout(2500)
    print("url:", page.url)
    page.screenshot(path=OUT_LIST)
    # 列剧集链接
    hrefs = page.eval_on_selector_all("a[href]", "els => els.map(e => [e.innerText.trim().slice(0,40), e.getAttribute('href')])")
    for text, href in hrefs:
        if href and "story" in href:
            print(f"{text!r} -> {href}")
    print("saved:", OUT_LIST)
    b.close()
