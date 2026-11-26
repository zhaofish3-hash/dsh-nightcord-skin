#!/usr/bin/env python3
"""classify_residual.py — 把 dump_tokens.py 的 residual.json 分类统计。

用途：P0 判据要求「颜色语义残留 = 0」。本脚本把「仍等于默认主题」的 token 分成：
  - color    ：335 白名单内、名字含颜色语义 → 必须为 0（implementation-plan §2.2 规则）
  - noncolor ：字体/圆角/缓动/宽度/模糊/渐变写法等等非颜色项 → 允许残留
  - unknown  ：白名单外且未归类 → 列出待人工判断

用法：python tools/classify_residual.py shots/tokens-nightcord-4.residual.json
退出码：color > 0 时 1。
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = HERE.parent
TOKEN_FILE_CANDIDATES = [
    REPO.parent / "_upstream" / "dsh-skins" / "contracts" / "official-tokens-v1.json",
]

COLOR_SEMANTIC = re.compile(
    r"bg-|label-|border-|state-|button-|brand-|markdown-|interactive-|scrollbar-|"
    r"toast-|tooltip-|link|illustration|code-diff|file-diff|hovercard|menu-|"
    r"settings-|switch-|turn-trigger|focus-ring|bg-layer|gradient-|shadow-|card-fill"
)
NONCOLOR = re.compile(
    r"font-|radius|corner-shape|backdrop-filter|blur|width|height|ease|duration|"
    r"transition|line-height|size|weight|style|elevation|mask-blur|focus-ring-width"
)


def load_tokens() -> set[str]:
    for cand in TOKEN_FILE_CANDIDATES:
        if cand.is_file():
            return set(json.loads(cand.read_text(encoding="utf-8"))["tokens"])
    raise SystemExit("[FAIL] 找不到 official-tokens-v1.json")


def category(scope_token: str, official: set[str]) -> str:
    token = scope_token.split("/", 1)[1]
    if token not in official:
        return "unknown"
    # 先判非颜色：字体/圆角/宽度/模糊等名字里可能同时含颜色语义词（如 font-markdown-*），
    # 必须优先归 noncolor，否则会被误判成颜色残留。
    if NONCOLOR.search(token):
        return "noncolor"
    if COLOR_SEMANTIC.search(token):
        return "color"
    return "unknown"


def main(argv: list[str]) -> int:
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding="utf-8", errors="replace")
        except (AttributeError, ValueError):
            pass
    if len(argv) != 1:
        print("用法：python tools/classify_residual.py <residual.json>")
        return 2
    payload = json.loads(Path(argv[0]).read_text(encoding="utf-8"))
    official = load_tokens()
    residual: dict[str, str] = payload.get("residual") or {}

    buckets: dict[str, list[tuple[str, str]]] = {"color": [], "noncolor": [], "unknown": []}
    for scope_token, value in residual.items():
        buckets[category(scope_token, official)].append((scope_token, value))

    print(f"文件：{argv[0]}")
    print(f"比较 {payload.get('compared')} / 变化 {payload.get('changed_count')} / 残留 {len(residual)}")
    print()
    for name in ("color", "noncolor", "unknown"):
        items = buckets[name]
        print(f"[{name}] {len(items)} 条")
        if name == "noncolor":
            # 按类目计数，方便给 Lead / verifier 汇报
            groups: dict[str, int] = {}
            for scope_token, _value in items:
                token = scope_token.split("/", 1)[1]
                if token.startswith("--dsw-font-"):
                    key = "字体/字阶 font-*"
                elif "radius" in token:
                    key = "圆角 radius-*"
                elif "backdrop-filter" in token:
                    key = "弹层 backdrop-filter"
                elif "corner-shape" in token:
                    key = "corner-shape"
                elif "focus-ring-width" in token:
                    key = "focus-ring-width"
                elif "elevation" in token or "mask-blur" in token or "blur" in token:
                    key = "阴影/模糊"
                elif "width" in token or "height" in token:
                    key = "尺寸 width/height"
                else:
                    key = "其他非颜色"
                groups[key] = groups.get(key, 0) + 1
            for key in sorted(groups):
                print(f"    · {key}: {groups[key]}")
        for scope_token, value in items:
            print(f"  - {scope_token} = {value}")
        print()

    if buckets["color"]:
        print(f"[FAIL] 颜色语义残留 {len(buckets['color'])} 条（P0 判据要求 0）")
        return 1
    print("[PASS] 颜色语义残留 0")
    if buckets["unknown"]:
        print(f"[WARN] 未归类 {len(buckets['unknown'])} 条，需人工判断是否算颜色残留")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
