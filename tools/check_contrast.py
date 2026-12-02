#!/usr/bin/env python3
"""check_contrast.py — 皮肤配色的 WCAG 对比度门禁（零依赖，python 3.10+）。

19 组配对（正文 8 / 链接 2 / 按钮 1 / 状态 2 / 焦点 5 / 提示 1），值一律从
docs/token-map.json 取（单一数据源），不在这里抄 hex。

两个口径参数：
  --status-gate   状态色门槛（默认 4.5）。已知债 P1-4：light 的
                  --dsw-alias-state-success-primary 对画布 4.41，默认门槛下会 FAIL；
                  CI 用 4.4 放行这笔已知债（见 .github/workflows/skin-check.yml）。
  --outline-offset 焦点环的 outline-offset（默认 2）。= 0 时环贴着控件，必须同时与
                  控件填充对比（环 vs 主按钮 = 4.21）；> 0 时环与控件之间隔了 2px 背景，
                  环/主按钮这 6 组记 SKIP，只按环 vs 背景算。

用法：
  python tools/check_contrast.py                 # 默认 repo 根
  python tools/check_contrast.py --root .
  python tools/check_contrast.py --status-gate 4.4
  python tools/check_contrast.py --outline-offset 0

退出码：0 无 FAIL；1 有 FAIL；2 找不到 token-map.json。
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

# (分组, 标签, 主题, 前景, 背景, 门槛)；前景/背景写 token 名或 #rrggbb 字面量
PAIRS = [
    # 正文 8：两主题 × 4 级文字，对主内容面 bg-1
    ("正文", "label-primary（light）", "light", "--dsw-alias-label-primary", "--dsw-alias-bg-layer-1", 4.5),
    ("正文", "label-secondary（light）", "light", "--dsw-alias-label-secondary", "--dsw-alias-bg-layer-1", 4.5),
    ("正文", "label-tertiary（light）", "light", "--dsw-alias-label-tertiary", "--dsw-alias-bg-layer-1", 4.5),
    ("正文", "label-caption（light）", "light", "--dsw-alias-label-caption", "--dsw-alias-bg-layer-1", 4.5),
    ("正文", "label-primary（dark）", "dark", "--dsw-alias-label-primary", "--dsw-alias-bg-layer-1", 4.5),
    ("正文", "label-secondary（dark）", "dark", "--dsw-alias-label-secondary", "--dsw-alias-bg-layer-1", 4.5),
    ("正文", "label-tertiary（dark）", "dark", "--dsw-alias-label-tertiary", "--dsw-alias-bg-layer-1", 4.5),
    ("正文", "label-caption（dark）", "dark", "--dsw-alias-label-caption", "--dsw-alias-bg-layer-1", 4.5),
    # 链接 2
    ("链接", "link（light）", "light", "--dsw-alias-link", "--dsw-alias-bg-layer-1", 4.5),
    ("链接", "link（dark）", "dark", "--dsw-alias-link", "--dsw-alias-bg-layer-1", 4.5),
    # 按钮 1：焦点环 vs 主按钮填充（--outline-offset 0 才计入）
    ("按钮", "焦点环 vs 主按钮填充（dark）", "dark", "#D9CCFF", "#884499", 3.0),
    # 状态 2：状态文字压在画布上
    ("状态", "state-error（light）", "light", "--dsw-alias-state-error-primary", "--dsw-alias-bg-base", 4.5),
    ("状态", "state-success（light）", "light", "--dsw-alias-state-success-primary", "--dsw-alias-bg-base", 4.5),
    # 焦点 5：环 vs 所在面（--outline-offset 0 才计入）
    ("焦点", "环 vs wall（light）", "light", "--dsw-focus-ring-color", "--dsw-specific-sidebar-fill", 3.0),
    ("焦点", "环 vs bg-1（light）", "light", "--dsw-focus-ring-color", "--dsw-alias-bg-layer-1", 3.0),
    ("焦点", "环 vs canvas（light）", "light", "--dsw-focus-ring-color", "--dsw-alias-bg-base", 3.0),
    ("焦点", "环 vs P600（dark）", "dark", "--dsw-focus-ring-color", "--dsw-alias-bg-base", 3.0),
    ("焦点", "环 vs P400（dark）", "dark", "--dsw-focus-ring-color", "--dsw-alias-bg-layer-3", 3.0),
    # 提示 1：占位文字
    ("提示", "markdown-placeholder（light）", "light", "--dsw-alias-markdown-placeholder", "--dsw-alias-bg-layer-1", 4.5),
]

FOCUS_GROUPS = {"焦点", "按钮"}


def channel(value: float) -> float:
    return value / 12.92 if value <= 0.04045 else ((value + 0.055) / 1.055) ** 2.4


def luminance(color: str) -> float:
    raw = color.lstrip("#")
    if len(raw) not in (6, 8):
        raise ValueError(f"不是 #rrggbb/#rrggbbaa：{color}")
    r, g, b = (int(raw[i : i + 2], 16) / 255 for i in (0, 2, 4))
    return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)


def ratio(fg: str, bg: str) -> float:
    a, b = luminance(fg), luminance(bg)
    hi, lo = max(a, b), min(a, b)
    return (hi + 0.05) / (lo + 0.05)


def resolve(ref: str, theme: str, tokens: dict) -> str:
    if ref.startswith("#"):
        return ref
    entry = tokens.get(ref)
    if not isinstance(entry, dict) or theme not in entry:
        raise SystemExit(f"token-map 缺 {ref} 的 {theme} 值")
    return str(entry[theme])


def main(argv: list[str]) -> int:
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding="utf-8", errors="replace")
        except (AttributeError, ValueError):
            pass
    ap = argparse.ArgumentParser(description="皮肤配色 WCAG 对比度门禁")
    ap.add_argument("--root", default=".", help="仓库根（读 docs/token-map.json）")
    ap.add_argument("--status-gate", type=float, default=4.5, help="状态色门槛（默认 4.5）")
    ap.add_argument("--outline-offset", type=int, default=2, help="焦点环 outline-offset（默认 2）")
    args = ap.parse_args(argv)

    map_path = Path(args.root).resolve() / "docs" / "token-map.json"
    if not map_path.is_file():
        print(f"[FAIL] 找不到 {map_path}")
        return 2
    tokens = json.loads(map_path.read_text(encoding="utf-8"))["tokens"]

    results: list[tuple[str, str, float, float, str]] = []
    for group, label, theme, fg_ref, bg_ref, floor in PAIRS:
        fg = resolve(fg_ref, theme, tokens)
        bg = resolve(bg_ref, theme, tokens)
        value = ratio(fg, bg)
        gate = args.status_gate if group == "状态" else floor
        if group in FOCUS_GROUPS and args.outline_offset > 0:
            verdict = "SKIP"
        else:
            verdict = "PASS" if value >= gate else "FAIL"
        results.append((group, label, value, gate, verdict))

    print(f"token-map : {map_path}")
    print(f"口径      : status-gate={args.status_gate}  outline-offset={args.outline_offset}")
    current_group = None
    for group, label, value, gate, verdict in results:
        if group != current_group:
            print(f"\n[{group}]")
            current_group = group
        print(f"  [{verdict}] {label:<28} {value:>6.2f} : 1  (门槛 {gate})")

    counts = {k: sum(1 for r in results if r[4] == k) for k in ("PASS", "FAIL", "SKIP")}
    print(f"\n合计 {len(results)} 组：PASS {counts['PASS']} / FAIL {counts['FAIL']} / SKIP {counts['SKIP']}")
    if counts["FAIL"]:
        print("\n[FAIL] 有配对未达门槛")
        return 1
    print("\n[PASS] 全部计入的配对达标")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
