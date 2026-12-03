#!/usr/bin/env python3
"""build_setup.py — 生成「带前置插件的一键安装包」。

产物：dist/nightcord-at-25-v<version>-setup.zip，解压后是

    <zip 根>/
      install.cmd          双击运行
      install.ps1          安装脚本
      README-安装.md       说明
      LICENSE / NOTICE     许可与声明
      nightcord-at-25/     皮肤（默认取工作区 skin/，可用 --ref 取某个提交）
      skin-center/         前置插件「皮肤中心」（第三方，Apache-2.0，原样复制）

插件来源：默认自动找本机已安装的 @linxin666/dsh-client-ui-skin-center，
也可以用 --plugin-dir 指定目录。固定时间戳，同样的输入出同样的字节。

分发策略：setup 包是给**别人**用的，所以默认拒绝打包带 hooks 的皮肤
（hooks 依赖自签 provenance，对外分发应由官方市场铸造）。要打纯 CSS 分发版：

    python tools/build_setup.py --ref v0.4.1

自用版确实要带 hooks 时显式放行：

    python tools/build_setup.py --allow-hooks

用法：
    python tools/build_setup.py
    python tools/build_setup.py --ref v0.4.1
    python tools/build_setup.py --plugin-dir "C:\\path\\to\\skin-center" --out dist\\x.zip
"""

from __future__ import annotations

import argparse
import json
import os
import subprocess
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


def collect_from_ref(ref: str) -> tuple[list[tuple[str, bytes]], str]:
    """从 git ref 读该提交下的 skin/ —— 不动工作区，用来复现历史分发版。"""
    r = subprocess.run(["git", "rev-parse", "--verify", f"{ref}^{{commit}}"],
                       cwd=REPO, capture_output=True, text=True)
    if r.returncode != 0:
        raise SystemExit(f"无法解析 git ref：{ref}")
    commit = r.stdout.strip()
    ls = subprocess.run(["git", "ls-tree", "-r", "--name-only", commit, "--", "skin/"],
                        cwd=REPO, capture_output=True, text=True)
    if ls.returncode != 0:
        raise SystemExit(f"读取 {ref} 的 skin/ 失败：{ls.stderr.strip()}")
    out = []
    for path in ls.stdout.splitlines():
        if not path:
            continue
        blob = subprocess.run(["git", "show", f"{commit}:{path}"],
                              cwd=REPO, capture_output=True)
        if blob.returncode != 0:
            raise SystemExit(f"读取 {ref}:{path} 失败")
        out.append((path[len("skin/"):], blob.stdout))
    return out, commit


def render_readme(tpl: bytes, kind: str, count: int, hooks_note: str) -> bytes:
    text = tpl.decode("utf-8")
    text = text.replace("__SKIN_KIND__", kind)
    text = text.replace("__SKIN_COUNT__", str(count))
    text = text.replace("__HOOKS_NOTE__", hooks_note)
    return text.encode("utf-8")


def main() -> int:
    ap = argparse.ArgumentParser(description="生成带前置插件的安装包")
    ap.add_argument("--plugin-dir", help="皮肤中心插件目录（默认自动找本机已装的）")
    ap.add_argument("--out", help="输出路径（默认 dist/<id>-v<version>-setup.zip）")
    ap.add_argument("--ref", help="从 git ref（tag/branch/commit）取 skin/，用于复现纯 CSS 分发版")
    ap.add_argument("--allow-hooks", action="store_true",
                    help="允许打包带 hooks.mjs 的自用版（默认拒绝：分发版不带自签 hooks）")
    args = ap.parse_args()

    if args.ref:
        skin_entries, commit = collect_from_ref(args.ref)
        source = f"git {args.ref} @ {commit[:8]}"
    else:
        skin_entries, commit = [(p.relative_to(SKIN).as_posix(), p.read_bytes())
                                for p in sorted(SKIN.rglob("*")) if p.is_file()], ""
        source = "工作区 skin/"

    manifest = json.loads(dict(skin_entries)["skin.json"].decode("utf-8"))
    version = manifest.get("version", "unknown")
    skin_id = manifest.get("id", "nightcord-at-25")
    has_hooks = bool((manifest.get("facets") or {}).get("client"))
    if has_hooks and not args.allow_hooks:
        raise SystemExit(
            f"skin/ 声明了 facets.client（hooks.mjs）——这是自用形态，不适合作为对外分发包。\n"
            f"  打纯 CSS 分发版：python tools/build_setup.py --ref v0.4.1\n"
            f"  确实要带 hooks（如主线 Release）：加 --allow-hooks，并在发布说明里写明是自签"
        )

    plugin = Path(args.plugin_dir) if args.plugin_dir else find_plugin_dir()
    if not plugin or not (plugin / "package.json").is_file():
        raise SystemExit("找不到皮肤中心插件目录，用 --plugin-dir 指定")
    pkg = json.loads((plugin / "package.json").read_text(encoding="utf-8"))
    if pkg.get("name") != PLUGIN_ID:
        raise SystemExit(f"插件目录不是 {PLUGIN_ID}：{plugin}")

    out = Path(args.out) if args.out else DIST / f"{skin_id}-v{version}-setup.zip"
    out.parent.mkdir(parents=True, exist_ok=True)
    root = f"{skin_id}-v{version}-setup"

    entries: list[tuple[str, bytes]] = [(f"{root}/{skin_id}/{rel}", data) for rel, data in skin_entries]
    for name in ("LICENSE", "NOTICE"):
        src = REPO / name
        if src.is_file():
            entries.append((f"{root}/{name}", src.read_bytes()))
    entries += collect(plugin, f"{root}/skin-center")

    kind = "含受信 hooks.mjs：三色点一键切换明暗（自用版）" if has_hooks else "纯 CSS，无 JS"
    hooks_note = ("三色点也是按钮，点一下在暗/亮之间切换；宿主若拒绝该 hooks，三色点会退回纯装饰，"
                  "换肤改走 DSH 外观设置。") if has_hooks else ""
    for name in ("install.ps1", "install.cmd", "README-安装.md"):
        src = TEMPLATES / name
        if not src.is_file():
            raise SystemExit(f"缺少模板：{src}")
        data = src.read_bytes()
        if name == "README-安装.md":
            data = render_readme(data, kind, len(skin_entries), hooks_note)
        entries.append((f"{root}/{name}", data))

    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for name, data in entries:
            info = zipfile.ZipInfo(name, date_time=ZIP_TS)
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = 0o644 << 16
            z.writestr(info, data)

    # 自校验：条目可读、皮肤清单齐全、插件 manifest 在、README 占位符已替换
    with zipfile.ZipFile(out) as z:
        names = z.namelist()
        assert f"{root}/{skin_id}/skin.json" in names
        assert f"{root}/skin-center/package.json" in names
        assert f"{root}/install.cmd" in names
        readme = z.read(f"{root}/README-安装.md").decode("utf-8")
        assert "__SKIN_" not in readme and "__HOOKS_NOTE__" not in readme, "README 占位符未替换"

    import hashlib

    digest = hashlib.sha256(out.read_bytes()).hexdigest()
    print(f"  打包 → {out}")
    print(f"  来源 {source}：皮肤 v{version}（{len(skin_entries)} 文件，{'带 hooks' if has_hooks else '纯 CSS'}），"
          f"插件 {pkg.get('version')}，共 {len(entries)} 条目")
    print(f"  {out.stat().st_size / 1024:.1f} KB, SHA256 {digest}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
