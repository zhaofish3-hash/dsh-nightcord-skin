#!/usr/bin/env python3
"""gen_skin_css.py — 由 docs/token-map.json 生成 skin/skin.css（L1 token 层）。

单一数据源原则：skin.css 不手改，改色只改 docs/token-map.{md,json}，再重跑本脚本。
生成结果固定为单 `:root` 块（dark-only，matrix 做法），并校验：
  - token-map.json 的 declaredCount 与 tokens 条数一致；
  - 每个 token 都在 contracts/official-tokens-v1.json 的 335 白名单内；
  - 颜色一律 #rrggbb/#rrggbbaa（非颜色 token 白名单：字体/阴影/模糊/渐变）。

用法：
  python tools/gen_skin_css.py                  # 生成 skin/skin.css
  python tools/gen_skin_css.py --check          # 只校验现有 skin.css 与 map 一致
  python tools/gen_skin_css.py --out <path>     # 自定义输出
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
DEFAULT_OUT = REPO / "skin" / "skin.css"
TOKEN_FILE_CANDIDATES = [
    REPO.parent / "_upstream" / "dsh-skins" / "contracts" / "official-tokens-v1.json",
    Path.home()
    / ".dsh"
    / "profiles"
    / "desktop"
    / "node_modules"
    / "@linxin666"
    / "dsh-client-ui-skin-center"
    / "contracts"
    / "official-tokens-v1.json",
]

ALLOWED_NON_COLOR = {
    "--dsw-font-family",
    "--dsw-mask-blur",
    "--dsw-shadow-lv1",
    "--dsw-shadow-lv2",
    "--dsw-shadow-lv3",
    "--dsw-shadow-lv1-blur",
    "--dsw-linear-gradient-think",
    "--dsw-linear-think-select",
    # 渐变 stops：值不是单个颜色，按 gradient 写法保留（token-map v1.1 增补）
    "--dsw-gradient-onboarding-blue-stops",
    "--dsw-gradient-onboarding-cyan-stops",
    "--dsw-gradient-onboarding-violet-stops",
}
COLOR_RE = re.compile(r"^#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$")

HEADER = """/**
 * 25时·Nightcord见。— L1 token layer（dark-only）。
 *
 * 由 tools/gen_skin_css.py 从 docs/token-map.json 生成，**不要手改**：
 * 改色请改 docs/token-map.md（并重跑 .team/architect/token_map_gen.py 出 json），再重跑本脚本。
 *
 * 生成式：按 docs/token-map.md v{version} 转录（机器副本 docs/token-map.json），{declared} 条；
 * 任何数值改动必须先改 token-map.md。
 *
 * 口径（B+）：
 *   - 只声明 contracts/official-tokens-v1.json 335 白名单内的名字；
 *   - {declared} 条 = 底座 observatory 白名单内 {base} 条 + 补齐 {supplement} 条；
 *   - 底座 19 个 legacy 名不声明（现行 shell 0 引用，见 token-map §D）；
 *   - 2 个白名单外但官方现行的名字走 patches.css（见 token-map §E）；
 *   - 单 :root 块 = dark-only，不写 body[data-ds-dark-theme] 块；
 *   - 颜色一律 #rrggbb / #rrggbbaa，无 rgba()/color-mix()/url()/@import；
 *   - 几何不自造 px，全部走官方 token（--dsw-radius-* / --dsw-elevation-*）。
 *
 * 配对文件：skin/patches.css（L3，只放 token 覆盖不到的结构与 2 个逃逸舱 token）。
 */
"""


def find_token_file(arg: str | None) -> Path:
    candidates = [Path(arg).expanduser()] if arg else []
    candidates += TOKEN_FILE_CANDIDATES
    for cand in candidates:
        try:
            if cand.is_file():
                return cand
        except OSError:
            continue
    raise SystemExit("[FAIL] 找不到 official-tokens-v1.json（用 --tokens 指定）")


def load_map(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def validate(payload: dict, official: set[str]) -> list[str]:
    errors: list[str] = []
    tokens: dict[str, str] = payload.get("tokens") or {}
    declared = payload.get("declaredCount")
    if declared != len(tokens):
        errors.append(f"declaredCount={declared} 与 tokens 条数={len(tokens)} 不一致")
    for token, value in tokens.items():
        if token not in official:
            errors.append(f"白名单外 token: {token}")
        if token in ALLOWED_NON_COLOR:
            continue
        if not COLOR_RE.match(value):
            errors.append(f"{token} 的值不是 #rrggbb/#rrggbbaa: {value!r}")
    return errors


def render(payload: dict) -> str:
    tokens: dict[str, str] = payload["tokens"]
    header = HEADER.format(
        version=payload.get("version", "?"),
        declared=payload.get("declaredCount", len(tokens)),
        base=payload.get("baseWhitelistedCount", payload.get("baseRetainedCount", "?")),
        supplement=payload.get("supplementCount", "?"),
    )
    lines = [header, ":root {"]
    lines.append("  /* 画布：body/html 保持透明，底色由 patches.css 的 body::after 画布层上色 */")
    lines.append("  color: #EDEAF7;")
    lines.append("  background-color: transparent;")
    lines.append("")
    for token, value in tokens.items():
        lines.append(f"  {token}: {value};")
    lines.append("}")
    lines.append("")
    return "\n".join(lines)


def check_current(out: Path, payload: dict) -> int:
    if not out.is_file():
        print(f"[FAIL] 找不到 {out}")
        return 1
    css = out.read_text(encoding="utf-8")
    declared = {}
    for match in re.finditer(r"(--dsw-[A-Za-z0-9_-]+)\s*:\s*([^;]+);", css):
        declared[match.group(1)] = match.group(2).strip()
    expected = payload["tokens"]
    missing = sorted(set(expected) - set(declared))
    extra = sorted(set(declared) - set(expected))
    mismatch = sorted(k for k in set(expected) & set(declared) if expected[k].lower() != declared[k].lower())
    print(f"{out}: {len(declared)} 条声明（期望 {len(expected)}）")
    if missing:
        print(f"  缺失 {len(missing)}: {', '.join(missing)}")
    if extra:
        print(f"  多余 {len(extra)}: {', '.join(extra)}")
    if mismatch:
        print(f"  值不一致 {len(mismatch)}:")
        for token in mismatch:
            print(f"    - {token}: 期望 {expected[token]}，实际 {declared[token]}")
    ok = not (missing or extra or mismatch) and len(declared) == len(expected)
    print("[PASS] skin.css 与 token-map.json 一致" if ok else "[FAIL] skin.css 与 token-map.json 不一致")
    return 0 if ok else 1


def main(argv: list[str]) -> int:
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding="utf-8", errors="replace")
        except (AttributeError, ValueError):
            pass
    parser = argparse.ArgumentParser(description="由 token-map.json 生成 skin.css")
    parser.add_argument("--map", default=str(DEFAULT_MAP))
    parser.add_argument("--tokens", default=None)
    parser.add_argument("--out", default=str(DEFAULT_OUT))
    parser.add_argument("--check", action="store_true", help="只校验现有 skin.css 与 map 一致")
    args = parser.parse_args(argv)

    out = Path(args.out)
    payload = load_map(Path(args.map))
    official = set(json.loads(find_token_file(args.tokens).read_text(encoding="utf-8"))["tokens"])

    if args.check:
        return check_current(out, payload)

    errors = validate(payload, official)
    if errors:
        print(f"[FAIL] token-map 校验失败 {len(errors)} 条：")
        for item in errors:
            print(f"  - {item}")
        return 1

    css = render(payload)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(css, encoding="utf-8", newline="\n")
    print(f"[OK] 生成 {out}：{len(payload['tokens'])} 条 token 声明（白名单内）")
    return check_current(out, payload)


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
