"""probe: 在 Sekai Viewer 首页找「剧情回放」入口并打印可用路由。"""
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    b = p.chromium.launch(headless=True)
    page = b.new_page(viewport={"width": 1440, "height": 900})
    page.goto("https://sekai.best/", wait_until="networkidle", timeout=60000)
    page.wait_for_timeout(2000)
    hrefs = page.eval_on_selector_all("a[href]", "els => els.map(e => [e.innerText.trim(), e.getAttribute('href')])")
    for text, href in hrefs:
        if href and ("story" in href or "剧情" in (text or "")):
            print(f"{text!r} -> {href}")
    b.close()
