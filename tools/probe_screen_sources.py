"""probe: 找官方/媒体页面里出现过 Nightcord 画面的静态截图。

两条线索：
1. 4Gamer 2021-07-29 报道（24 小时作业风景直播）里可能带截图。
2. 三丽鸥联动 東雲絵名 ☆4 卡面（pixiv 百科说该卡公开了更鲜艳的 Nightcord 画面）。
"""
import json
import re
import sys

import urllib.request

UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"}
OUT = r"D:\remove\dsh-nightcord-skin\refs"


def get(url: str, timeout: int = 60) -> bytes:
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def probe_4gamer() -> None:
    url = "https://www.4gamer.net/games/476/G047609/20210729115/"
    html = get(url).decode("utf-8", "ignore")
    imgs = re.findall(r'<img[^>]+src="([^"]+)"', html)
    big = [i for i in imgs if "/screenshot/" in i or i.endswith(("jpg", "png", "webp"))]
    print(f"[4gamer] {len(imgs)} imgs, {len(big)} candidates")
    for i in big[:15]:
        print("   ", i)


def probe_cards() -> None:
    url = "https://sekai-world.github.io/sekai-master-db-diff/cards.json"
    data = json.loads(get(url))
    print(f"[cards] total {len(data)}")
    hits = [c for c in data if "サンリオ" in (c.get("name") or "") or "Sanrio" in (c.get("name") or "")]
    print(f"[cards] sanrio hits {len(hits)}")
    for c in hits[:12]:
        print("   ", c.get("id"), c.get("prefix"), c.get("characterId"), c.get("name"), c.get("assetbundleName"))
    with open(rf"{OUT}\..\docs\cards_sanrio_hits.json", "w", encoding="utf-8") as f:
        json.dump(hits, f, ensure_ascii=False, indent=1)


if __name__ == "__main__":
    which = sys.argv[1] if len(sys.argv) > 1 else "all"
    if which in ("4gamer", "all"):
        probe_4gamer()
    if which in ("cards", "all"):
        probe_cards()
