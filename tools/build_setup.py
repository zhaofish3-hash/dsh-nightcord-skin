#!/usr/bin/env python3
"""build_setup.py — 生成「带前置插件的一键安装包」。

产物：dist/nightcord-at-25-v<version>-setup.zip，解压后是

    <zip 根>/
      install.cmd          双击运行
      install.ps1          安装脚本
      README-安装.md       说明
      LICENSE / NOTICE     许可与声明
      nightcord-at-25/     皮肤（仓库 skin/ 当前分支）
      skin-center/         前置插件「皮肤中心」（第三方，Apache-2.0，原样复制）

插件来源：默认自动找本机已安装的 @linxin666/dsh-client-ui-skin-center，
也可以用 --plugin-dir 指定目录。固定时间戳，同样的输入出同样的字节。

用法：
    python tools/build_setup.py
    python tools/build_setup.py --plugin-dir "C:\\path\\to\\skin-center" --out dist\\x.zip
"""

from __future__ import annotations

import argparse
import json
import os
import sys
import zipfile
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
SKIN = REPO / "skin"
TEMPLATES = REPO / "release-templates"
DIST = REPO / "dist"
PLUGIN_ID = "@linxin666/dsh-client-ui-skin-center"
ZIP_TS = (1980, 1, 1, 0, 0, 0)


def dsh_home() -> Path:
    return Path(os.environ.get("DSH_HOME") or (Path.home() / ".dsh"))


def find_plugin_dir() -> Path | None:
    """在本机各 profile 里找已安装的皮肤中心。"""
    roots = [dsh_home() / "profiles"]
    for root in roots:
        if not root.is_dir():
            continue
        for prof in sorted(p for p in root.iterdir() if p.is_dir()):
            cand = prof / "node_modules" / "@linxin666" / "dsh-client-ui-skin-center"
            if (cand / "package.json").is_file():
                return cand
    return None


def collect(root: Path, prefix: str) -> list[tuple[str, bytes]]:
    out = []
    for p in sorted(root.rglob("*")):
        if p.is_file():
            out.append((prefix + "/" + p.relative_to(root).as_posix(), p.read_bytes()))
    return out


def main() -> int:
    ap = argparse.ArgumentParser(description="生成带前置插件的安装包")
    ap.add_argument("--plugin-dir", help="皮肤中心插件目录（默认自动找本机已装的）")
    ap.add_argument("--out", help="输出路径（默认 dist/<id>-v<version>-setup.zip）")
    args = ap.parse_args()

    manifest = json.loads((SKIN / "skin.json").read_text(encoding="utf-8"))
    version = manifest.get("version", "unknown")
    skin_id = manifest.get("id", "nightcord-at-25")

    plugin = Path(args.plugin_dir) if args.plugin_dir else find_plugin_dir()
    if not plugin or not (plugin / "package.json").is_file():
        raise SystemExit("找不到皮肤中心插件目录，用 --plugin-dir 指定")
    pkg = json.loads((plugin / "package.json").read_text(encoding="utf-8"))
    if pkg.get("name") != PLUGIN_ID:
        raise SystemExit(f"插件目录不是 {PLUGIN_ID}：{plugin}")

    out = Path(args.out) if args.out else DIST / f"{skin_id}-v{version}-setup.zip"
    out.parent.mkdir(parents=True, exist_ok=True)
    root = f"{skin_id}-v{version}-setup"

    entries: list[tuple[str, bytes]] = []
    entries += collect(SKIN, f"{root}/{skin_id}")
    for name in ("LICENSE", "NOTICE"):
        src = REPO / name
        if src.is_file():
            entries.append((f"{root}/{name}", src.read_bytes()))
    entries += collect(plugin, f"{root}/skin-center")
    for name in ("install.ps1", "install.cmd", "README-安装.md"):
        src = TEMPLATES / name
        if not src.is_file():
            raise SystemExit(f"缺少模板：{src}")
        entries.append((f"{root}/{name}", src.read_bytes()))

    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for name, data in entries:
            info = zipfile.ZipInfo(name, date_time=ZIP_TS)
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = 0o644 << 16
            z.writestr(info, data)

    # 自校验：条目可读、皮肤清单齐全、插件 manifest 在
    with zipfile.ZipFile(out) as z:
        names = z.namelist()
        assert f"{root}/{skin_id}/skin.json" in names
        assert f"{root}/skin-center/package.json" in names
        assert f"{root}/install.cmd" in names

    import hashlib

    digest = hashlib.sha256(out.read_bytes()).hexdigest()
    print(f"  打包 → {out}")
    print(f"  {out.stat().st_size / 1024:.1f} KB, {len(entries)} 条目, 皮肤 v{version}, 插件 {pkg.get('version')}")
    print(f"  SHA256 {digest}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
