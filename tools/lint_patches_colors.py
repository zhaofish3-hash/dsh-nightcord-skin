#!/usr/bin/env python3
"""lint_patches_colors.py — patches.css 的颜色回收门禁（零依赖，python 3.10+）。

规则（2026-12-03 整改 B5）：
  patches.css 里**属性取值**出现与任一 token 同值（同主题）的裸 hex → 失败。
  判定主题：选择器含 `data-ds-dark-theme` → 按 token 的 dark 值比；否则按 light 值比。
  **跳过 `--*` 声明行**：自定义属性的值必然与某个 token 同值（如 --nc-composer-focus），
  否则这条 lint 会和自己打架（见实施方案 B2/B5）。

白名单 `tools/patches-color-allowlist.txt`：一行一个 hex（#rrggbb / #rrggbbaa），`//` 开头是注释。
  只登记「确实不该换 token」的第三方/派生色（官方像素采样、shiki 语法盘、透明度派生等）。

用法：
  python tools/lint_patches_colors.py                 # 默认 repo 内 skin/patches.css
  python tools/lint_patches_colors.py --css path.css --allowlist path.txt
  python tools/lint_patches_colors.py --verbose       # 连白名单命中一起列出

退出码：0 无违规；1 有违规；2 文件缺失。
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = HERE.parent
DEFAULT_MAP = REPO / "docs" / "token-map.json"
DEFAULT_CSS = REPO / "skin" / "patches.css"
DEFAULT_ALLOWLIST = HERE / "patches-color-allowlist.txt"

RULE_RE = re.compile(r"([^{}]+)\{([^{}]*)\}")
HEX_RE = re.compile(r"#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b")
COMMENT_RE = re.compile(r"/\*[\s\S]*?\*/")


def mask_comments(css: str) -> str:
    """把注释替换成等长空白（保留换行）→ 行号/偏移与原文件一致。"""
    return COMMENT_RE.sub(lambda m: re.sub(r"[^\n]", " ", m.group(0)), css)


def theme_values(token_map: dict) -> dict[str, dict[str, str]]:
    out: dict[str, dict[str, str]] = {"light": {}, "dark": {}}
    for name, entry in token_map["tokens"].items():
        for theme in ("light", "dark"):
            value = str(entry[theme]).lower()
            if HEX_RE.fullmatch(value):
                out[theme].setdefault(value, name)
    return out


def load_allowlist(path: Path) -> tuple[set[str], list[str]]:
    allowed: set[str] = set()
    comments: list[str] = []
    if not path.is_file():
        return allowed, comments
    for raw in path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line:
            continue
        if line.startswith("//"):
            comments.append(line)
            continue
        hexes = HEX_RE.findall(line)
        allowed.update(h.lower() for h in hexes)
    return allowed, comments


def line_of(text: str, offset: int) -> int:
    return text.count("\n", 0, offset) + 1


def lint(css_path: Path, token_map: dict, allowlist: set[str]) -> tuple[list[str], list[str], list[str]]:
    raw = css_path.read_text(encoding="utf-8")
    masked = mask_comments(raw)
    values = theme_values(token_map)
    hits: list[str] = []
    allowed_hits: list[str] = []
    used_allow: set[str] = set()

    for rule in RULE_RE.finditer(masked):
        selector = " ".join(rule.group(1).split())
        theme = "dark" if "data-ds-dark-theme" in selector else "light"
        body = rule.group(2)
        body_start = rule.start(2)
        for decl in re.finditer(r"([A-Za-z-]+)\s*:\s*([^;]+);?", body):
            prop = decl.group(1)
            if prop.startswith("--"):
                continue  # 自定义属性声明行：值天然与 token 同值，跳过（B2/B5 死结）
            value = decl.group(2)
            for hex_match in HEX_RE.finditer(value):
                color = hex_match.group(0).lower()
                token = values[theme].get(color)
                if token is None:
                    continue
                offset = body_start + decl.start(2) + hex_match.start()
                where = f"L{line_of(masked, offset)} {prop}: {color} == {token}（{theme}）"
                if color in allowlist:
                    used_allow.add(color)
                    allowed_hits.append(where)
                else:
                    hits.append(where)
    unused = sorted(allowlist - used_allow)
    return hits, allowed_hits, unused


def main(argv: list[str]) -> int:
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding="utf-8", errors="replace")
        except (AttributeError, ValueError):
            pass
    ap = argparse.ArgumentParser(description="patches.css 颜色回收门禁")
    ap.add_argument("--css", default=str(DEFAULT_CSS))
    ap.add_argument("--map", default=str(DEFAULT_MAP))
    ap.add_argument("--allowlist", default=str(DEFAULT_ALLOWLIST))
    ap.add_argument("--verbose", action="store_true", help="连白名单命中一起列出")
    args = ap.parse_args(argv)

    css_path = Path(args.css).resolve()
    if not css_path.is_file():
        print(f"[FAIL] 找不到 {css_path}")
        return 2
    token_map = json.loads(Path(args.map).read_text(encoding="utf-8"))
    allowlist, comments = load_allowlist(Path(args.allowlist))
    hits, allowed_hits, unused = lint(css_path, token_map, allowlist)

    print(f"patches : {css_path}")
    print(f"白名单  : {len(allowlist)} 条")
    if comments:
        for c in comments:
            print(f"  {c}")
    if args.verbose and allowed_hits:
        print(f"\n白名单命中 {len(allowed_hits)} 处：")
        for item in allowed_hits:
            print(f"  - {item}")
    if unused:
        print(f"\n[WARN] 白名单里 {len(unused)} 条当前未命中（可清）：{unused}")
    if hits:
        print(f"\n[FAIL] {len(hits)} 处裸 hex 与 token 同值，应改走 var()：")
        for item in hits:
            print(f"  - {item}")
        return 1
    print("\n[PASS] 无「与 token 同值的裸 hex」（白名单除外）")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
