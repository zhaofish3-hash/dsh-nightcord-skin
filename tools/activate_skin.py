#!/usr/bin/env python3
"""activate_skin.py — 切换皮肤中心当前皮肤（POST /api/skin-center/v2/active）。

用法：
  python tools/activate_skin.py nightcord-at-25            # 切到本皮肤
  python tools/activate_skin.py null                      # 回默认主题
  python tools/activate_skin.py nightcord-at-25 --url http://127.0.0.1:55626

cookie 由同目录 gui_auth.py 用本机 ~/.dsh/.credentials.yaml 现算（不落盘、不外发）。
Origin 头必带（服务端校验同源）。
"""

from __future__ import annotations

import argparse
import os
import json
import sys
import urllib.error
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

import gui_auth  # noqa: E402


def main(argv: list[str]) -> int:
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding="utf-8", errors="replace")
        except (AttributeError, ValueError):
            pass

    ap = argparse.ArgumentParser(description="切换皮肤中心当前皮肤")
    ap.add_argument("skin", help="皮肤 id；传 null 回默认主题")
    ap.add_argument("--url", default=os.environ.get("DSH_GUI_URL", "http://127.0.0.1:55626"))
    args = ap.parse_args(argv)

    base = args.url.rstrip("/")
    name, value = gui_auth.cookie_for(base)
    payload = json.dumps({"active": None if args.skin == "null" else args.skin}).encode("utf-8")
    req = urllib.request.Request(
        f"{base}/api/skin-center/v2/active",
        data=payload,
        method="POST",
        headers={
            "Content-Type": "application/json",
            "Origin": base,
            "Cookie": f"{name}={value}",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            body = resp.read().decode("utf-8", "replace")
            print(f"[OK] HTTP {resp.status} active={args.skin!r}")
            if body:
                print(body[:500])
            return 0
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", "replace")
        print(f"[FAIL] HTTP {exc.code}: {detail[:500]}")
        return 1
    except Exception as exc:  # noqa: BLE001
        print(f"[FAIL] {exc}")
        return 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
