"""probe: 从媒体/百科页面找 Nightcord 界面截图（图片地址清单）。"""
import re
import sys
import urllib.request

UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36"}

PAGES = {
    "4gamer_2021": "https://www.4gamer.net/games/476/G047609/20210729115/",
    "pixiv_dic": "https://dic.pixiv.net/a/%E3%83%8A%E3%82%A4%E3%83%88%E3%82%B3%E3%83%BC%E3%83%89",
}


def fetch(url: str) -> str:
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=45) as r:
        raw = r.read()
    for enc in ("utf-8", "cp932", "shift_jis"):
        try:
            return raw.decode(enc)
        except UnicodeDecodeError:
            continue
    return raw.decode("utf-8", "ignore")


def main() -> None:
    which = sys.argv[1] if len(sys.argv) > 1 else "all"
    for key, url in PAGES.items():
        if which not in ("all", key):
            continue
        try:
            html = fetch(url)
        except Exception as exc:  # noqa: BLE001
            print(f"[{key}] FAIL {exc}")
            continue
        imgs = re.findall(r'<img[^>]+(?:data-src|src)="([^"]+)"', html)
        uniq = []
        for i in imgs:
            if i not in uniq and not i.startswith("data:"):
                uniq.append(i)
        print(f"[{key}] {len(uniq)} imgs")
        for i in uniq[:25]:
            print("   ", i[:160])


if __name__ == "__main__":
    main()
