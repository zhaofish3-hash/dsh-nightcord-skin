#!/usr/bin/env python3
"""pack_plugin.py — 把 plugin/ 打成可分发的插件 zip。

产物：dist/nightcord-at-25-plugin-v<version>.zip，条目形如 plugin/client.js（保留目录前缀，
解压后是一个完整的插件目录，直接丢进 profile 的 node_modules 即可）。

固定时间戳与压缩参数 → 同样的输入永远出同样的字节。
`--check` 只比对不写盘：dist 里的包是否与当前 plugin/ 一致（CI 可跑）。

用法：
    python tools/pack_plugin.py
    python tools/pack_plugin.py --check
"""

from __future__ import annotations

import argparse
import hashlib
import json
import sys
import zipfile
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
PLUGIN = REPO / "plugin"
DIST = REPO / "dist"
ZIP_TS = (1980, 1, 1, 0, 0, 0)
PREFIX = "plugin"


def entries() -> list[tuple[str, bytes]]:
    out = []
    for p in sorted(PLUGIN.rglob("*")):
        if p.is_file():
            out.append((f"{PREFIX}/{p.relative_to(PLUGIN).as_posix()}", p.read_bytes()))
    return out


def build(out: Path, items: list[tuple[str, bytes]]) -> str:
    out.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for name, data in items:
            info = zipfile.ZipInfo(name, date_time=ZIP_TS)
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = 0o644 << 16
            z.writestr(info, data)
    return hashlib.sha256(out.read_bytes()).hexdigest()


def main() -> int:
    ap = argparse.ArgumentParser(description="打包 plugin/ 为插件 zip")
    ap.add_argument("--out", help="输出路径（默认 dist/<skin>-plugin-v<version>.zip）")
    ap.add_argument("--check", action="store_true", help="只校验 dist 里的包是否过期")
    args = ap.parse_args()

    pkg = json.loads((PLUGIN / "package.json").read_text(encoding="utf-8"))
    name, version = pkg["name"], pkg["version"]
    # 发布资产名沿用 nightcord-at-25-plugin-v<version>.zip（与既有 Release 一致）
    stem = name[len("dsh-skin-"):] if name.startswith("dsh-skin-") else name
    out = Path(args.out) if args.out else DIST / f"{stem}-plugin-v{version}.zip"
    items = entries()

    if args.check:
        if not out.is_file():
            print(f"[FAIL] 缺少 {out}（先跑 python tools/pack_plugin.py）")
            return 1
        with zipfile.ZipFile(out) as z:
            names = z.namelist()
            stale = [n for n, data in items if n not in names or z.read(n) != data]
            extra = sorted(set(names) - {n for n, _ in items})
        if stale or extra:
            print(f"[FAIL] {out.name} 与 plugin/ 不一致")
            for n in stale[:5]:
                print(f"   内容过期/缺失: {n}")
            for n in extra[:5]:
                print(f"   多余条目: {n}")
            return 1
        print(f"[OK] {out.name} 与 plugin/ 一致（{len(names)} 条目）")
        return 0

    digest = build(out, items)
    with zipfile.ZipFile(out) as z:
        names = z.namelist()
        assert f"{PREFIX}/package.json" in names
        assert f"{PREFIX}/client.js" in names
        assert f"{PREFIX}/docs/DETAIL.md" in names
    print(f"  打包 → {out}")
    print(f"  {out.stat().st_size / 1024:.1f} KB, {len(names)} 条目, {name} v{version}")
    print(f"  SHA256 {digest}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
