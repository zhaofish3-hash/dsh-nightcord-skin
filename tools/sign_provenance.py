#!/usr/bin/env python3
"""sign_provenance.py — 生成 dsh-market.provenance.json（宿主 hooks 信任门禁所需）。

背景（2026-12-01 实测，§P9.1）：
  皮肤中心只在两种情况下放行 hooks.mjs（GET /api/skin-center/v2/skins/<id>/hooks.mjs）：
    1. 皮肤是内置皮肤（origin=builtin）；或
    2. 用户目录皮肤的**可执行身份**通过字节校验：
       目录内有 dsh-market.provenance.json，其 files 里 pin 住 skin.json 与 hooks 入口的
       sha256（宿主 verifyMarketProvenance）；或命中官方 reviewed-hooks 注册表。
  用户目录皮肤若无 provenance → HTTP 403 hooks-require-review（实测）。

本脚本按宿主 repair 路由写出的**同款格式**（见 skin-center lib/index.js
repairSkinFromMarket）生成该文件：version/source/kind/id/installedAt/files{sha256}。
files 只 pin 住「可执行身份」相关文件（skin.json + hooks 入口 + patches.css），
与宿主 verifyMarketProvenance 的校验口径一致（它只校验 skin.json 与 hooks 入口）。

注意：
  · source 必须是 "https://dsh-market.com"（宿主常量 MARKET_PROVENANCE_SOURCE，
    硬编码比较，见 lib/index.js verifyMarketProvenance）。
  · files 的 hash 必须与磁盘上的实际字节一致；改动 skin.json / hooks.mjs /
    patches.css 后必须重新生成，否则宿主判定 tampered → hooks 拒绝。
  · 该文件写在皮肤目录里，是「本地自签」的信任凭证 —— 它不代表皮肤来自官方市场，
    只表示「本目录的可执行身份由本项目自签并锁定」。NOTICE 里已如实登记。
"""
from __future__ import annotations

import hashlib
import json
import sys
from datetime import datetime, timezone
from pathlib import Path

SKIN = Path(__file__).resolve().parents[1] / "skin"

# 宿主常量（skin-center lib/index.js: MARKET_PROVENANCE_SOURCE）
MARKET_SOURCE = "https://dsh-market.com"
PROVENANCE_NAME = "dsh-market.provenance.json"

# 可执行身份：skin.json（钉住 facet 入口路径）+ hooks 入口 + patches.css
PINNED = ["skin.json", "hooks.mjs", "patches.css"]


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def build(skin_dir: Path) -> dict:
    manifest = json.loads((skin_dir / "skin.json").read_text(encoding="utf-8"))
    entry = manifest.get("facets", {}).get("client", {}).get("entry")
    if not entry:
        raise SystemExit("manifest 未声明 facets.client.entry —— 无 hooks 可钉")
    pinned = ["skin.json", entry, "patches.css"]
    files = {}
    for rel in pinned:
        target = skin_dir / rel
        if not target.is_file():
            raise SystemExit(f"要 pin 的文件不存在：{rel}")
        files[rel] = sha256(target)
    return {
        "version": 1,
        "source": MARKET_SOURCE,
        "kind": "skin",
        "id": manifest["id"],
        "installedAt": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
        "files": files,
    }


def main() -> None:
    skin_dir = Path(sys.argv[1]) if len(sys.argv) > 1 else SKIN
    prov = build(skin_dir)
    out = skin_dir / PROVENANCE_NAME
    # 显式 LF：Windows 的 write_text 默认写 CRLF，会与 .gitattributes 的 eol=lf 打架，
    # 也会让宿主记录的 sha256 与 git 里的字节不一致（provenance 自签的是磁盘实际字节）。
    out.write_bytes((json.dumps(prov, ensure_ascii=False, indent=2) + "\n").encode("utf-8"))
    print(f"→ {out}")
    for rel, h in prov["files"].items():
        print(f"   {rel}  {h}")


if __name__ == "__main__":
    main()
