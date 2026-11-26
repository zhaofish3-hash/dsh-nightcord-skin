"""probe: 从 Wikimedia Commons / 维基百科找自由许可的 Discord 客户端截图。"""
import json
import sys
import urllib.parse
import urllib.request

UA = {"User-Agent": "dsh-skin-ref/1.0 (research; contact: local)"}
API = "https://commons.wikimedia.org/w/api.php"


def api(params: dict) -> dict:
    params = {**params, "format": "json"}
    url = f"{API}?{urllib.parse.urlencode(params)}"
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=45) as r:
        return json.loads(r.read().decode("utf-8"))


def search(term: str, limit: int = 20) -> None:
    data = api({"action": "query", "list": "search", "srsearch": term, "srnamespace": "6", "srlimit": str(limit)})
    hits = data.get("query", {}).get("search", [])
    print(f"[search] {term!r} -> {len(hits)} files")
    titles = [h["title"] for h in hits]
    if not titles:
        return
    info = api(
        {
            "action": "query",
            "titles": "|".join(titles),
            "prop": "imageinfo",
            "iiprop": "url|size|extmetadata",
            "iiurlwidth": "1400",
        }
    )
    for page in info.get("query", {}).get("pages", {}).values():
        ii = (page.get("imageinfo") or [{}])[0]
        w, h = ii.get("width"), ii.get("height")
        print(f"   {page['title']} | {w}x{h} | {ii.get('thumburl') or ii.get('url')}")


if __name__ == "__main__":
    terms = sys.argv[1:] or ["Discord screenshot", "Discord client interface", "Discord chat"]
    for t in terms:
        try:
            search(t)
        except Exception as exc:  # noqa: BLE001
            print(f"[{t}] FAIL {exc}")
