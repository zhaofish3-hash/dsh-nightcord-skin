"""probe: Discord 官网页面里的客户端界面截图（不装客户端、不登录）。"""
import json
import re
import sys

from playwright.sync_api import sync_playwright

PAGES = [
    "https://discord.com/download",
    "https://discord.com/nitro",
]
OUT_DIR = r"D:\remove\dsh-nightcord-skin\refs\discord"


def main() -> None:
    import os

    os.makedirs(OUT_DIR, exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch(headless=True)
        page = b.new_page(viewport={"width": 1440, "height": 900}, device_scale_factor=2)
        for i, url in enumerate(PAGES, 1):
            try:
                page.goto(url, wait_until="networkidle", timeout=60000)
                page.wait_for_timeout(2500)
                name = re.sub(r"[^a-z0-9]+", "_", url.split("//")[1])
                shot = f"{OUT_DIR}\\page_{i}_{name}.png"
                page.screenshot(path=shot)
                srcs = page.eval_on_selector_all(
                    "img", "els => els.map(e => [e.currentSrc || e.src, e.naturalWidth, e.naturalHeight])"
                )
                print(f"[{i}] {url} -> saved {shot}")
                for src, w, h in srcs:
                    if w and w >= 600:
                        print(f"    img {w}x{h} {src[:140]}")
            except Exception as exc:  # noqa: BLE001
                print(f"[{i}] {url} -> FAIL {exc}")
        b.close()


if __name__ == "__main__":
    main()
