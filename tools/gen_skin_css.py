#!/usr/bin/env python3
"""gen_skin_css.py — 由 docs/token-map.json 生成 skin/skin.css（L1 token 层，明暗双主题）。

单一数据源原则：skin.css 不手改，改色只改 docs/token-map.{md,json}，再重跑本脚本。
token-map v2.0 起每条 token 带 `light` / `dark` 双值，生成器产出**单文件双块**：
  - `:root { … }`                     = light（基础块，加载器 clone 到 body）
  - `body[data-ds-dark-theme] { … }`  = dark（覆盖块，只在暗色生效）
校验：
  - token-map.json 的 declaredCount 与 tokens 条数一致（139）；
  - 每条都有 light/dark 两值，颜色一律 #rrggbb/#rrggbbaa（非颜色 token 白名单）；
  - 每个名字都在 contracts/official-tokens-v1.json 的 335 白名单内；
  - 两块各 139 条、名字集合一致；
  - --check 额外做**字节级自检**：render(payload) 与磁盘文件逐字节相等（防手改/格式漂移）。

用法：
  python tools/gen_skin_css.py                  # 生成 skin/skin.css
  python tools/gen_skin_css.py --check          # 只校验现有 skin.css 与 map 一致（非破坏）
  python tools/gen_skin_css.py --out <path>     # 自定义输出
"""

from __future__ import annotations

import argparse
import json
import os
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
DARK_SELECTOR = "body[data-ds-dark-theme]"

HEADER = """/**
 * 25时·Nightcord见。— L1 token layer（明暗双主题）。
 *
 * 由 tools/gen_skin_css.py 从 docs/token-map.json（v2.0）生成，**不要手改**：
 * 改色请改 docs/token-map.md（并由 .team/architect/token_map_gen_v2.py 出 json），再重跑本脚本。
 *
 * 生成式：`:root` = light（{n} 条）+ `body[data-ds-dark-theme]` = dark（{n} 条），共 {total} 条声明；
 * 任何数值改动必须先改 token-map.md。
 *
 * 口径（B+ 双主题）：
 *   - 只声明 contracts/official-tokens-v1.json 335 白名单内名字；{n} 个名字两主题同名同序；
 *   - 加载器（skin-center 0.4.22）：:root 的 alias/specific token 会 reset 到 scope 再 clone 到 body；
 *     body[data-ds-dark-theme] 块经 scope 后只在暗色生效（docs/skin-center-notes.md §3，P2 live 实测）；
 *   - 颜色一律 #rrggbb / #rrggbbaa，无 rgba()/color-mix()/url()/@import；
 *   - 例外：light = dark 同值的 token（代码块/深色浮层/强调透明族）见 docs/token-map.md §0.4；
 *   - 几何不自造 px，全部走官方 token（--dsw-radius-* / --dsw-elevation-*）。
 *
 * 配对文件：skin/patches.css（L3，含 light/dark 分块与 2 个逃逸舱 token）。
 */
"""

BLOCK_RE = re.compile(r"(:root|body\[data-ds-dark-theme\])\s*\{([\s\S]*?)\n\}", re.MULTILINE)
DECL_RE = re.compile(r"(--dsw-[A-Za-z0-9_-]+)\s*:\s*([^;]+);")


def find_token_file(arg: str | None) -> Path:
    candidates: list[Path] = []
    if arg:
        candidates.append(Path(arg).expanduser())
    env = os.environ.get("DSH_OFFICIAL_TOKENS")
    if env:
        candidates.append(Path(env).expanduser())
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
    schema = payload.get("schema") or ""
    if "v2" not in schema:
        errors.append(f"schema 不是 v2（实际 {schema!r}，应含 nightcord-at-25/token-map/v2）")
    declared = payload.get("declaredCount")
    tokens: dict[str, dict] = payload.get("tokens") or {}
    if declared != len(tokens):
        errors.append(f"declaredCount={declared} 与 tokens 条数={len(tokens)} 不一致")
    for token, item in tokens.items():
        if token not in official:
            errors.append(f"白名单外 token: {token}")
        if not isinstance(item, dict):
            errors.append(f"{token} 的值不是 {{light, dark}} 对象")
            continue
        for theme in ("light", "dark"):
            if theme not in item:
                errors.append(f"{token} 缺 {theme} 值")
                continue
            value = item[theme]
            if token in ALLOWED_NON_COLOR:
                continue
            if not isinstance(value, str) or not COLOR_RE.match(value):
                errors.append(f"{token}.{theme} 不是 #rrggbb/#rrggbbaa: {value!r}")
    return errors


def render(payload: dict) -> str:
    tokens: dict[str, dict] = payload["tokens"]
    header = HEADER.format(n=len(tokens), total=len(tokens) * 2)
    light = [f"  {name}: {item['light']};" for name, item in tokens.items()]
    dark = [f"  {name}: {item['dark']};" for name, item in tokens.items()]
    lines = [
        header,
        ":root {",
        "  /* 画布：html/body 保持透明，light 底色由 patches.css 的 body::after 画布层上色 */",
        "  color: #2A2440;",
        "  background-color: transparent;",
        "",
        *light,
        "}",
        "",
        f"{DARK_SELECTOR} {{",
        "  /* 暗色覆盖块（加载器 scope 后 = html[data-dsh-skin] body[data-ds-dark-theme]，只在暗色生效） */",
        "  color: #EDEAF7;",
        "",
        *dark,
        "}",
        "",
    ]
    return "\n".join(lines)


def parse_blocks(css: str) -> dict[str, dict[str, str]]:
    """按块解析 `:root` / `body[data-ds-dark-theme]` 的 --dsw-* 声明（保持出现顺序）。"""
    blocks: dict[str, dict[str, str]] = {}
    for match in BLOCK_RE.finditer(css):
        name, body = match.group(1), match.group(2)
        blocks[name] = {
            token: value.strip() for token, value in DECL_RE.findall(body)
        }
    return blocks


def check_current(out: Path, payload: dict) -> int:
    if not out.is_file():
        print(f"[FAIL] 找不到 {out}")
        return 1
    css = out.read_text(encoding="utf-8")
    tokens: dict[str, dict] = payload["tokens"]
    expected_light = {name: item["light"] for name, item in tokens.items()}
    expected_dark = {name: item["dark"] for name, item in tokens.items()}
    blocks = parse_blocks(css)
    problems: list[str] = []
    if ":root" not in blocks:
        problems.append("缺少 :root（light）块，或块首行不是 `:root {`")
    if DARK_SELECTOR not in blocks:
        problems.append(f"缺少 {DARK_SELECTOR}（dark）块")
    if problems:
        print("[FAIL] skin.css 双块结构不完整：")
        for item in problems:
            print(f"  - {item}")
        return 1

    light, dark = blocks[":root"], blocks[DARK_SELECTOR]
    total = 0
    for label, actual, expected in (
        ("light(:root)", light, expected_light),
        (f"dark({DARK_SELECTOR})", dark, expected_dark),
    ):
        missing = sorted(set(expected) - set(actual))
        extra = sorted(set(actual) - set(expected))
        mismatch = sorted(k for k in set(expected) & set(actual) if expected[k].lower() != actual[k].lower())
        total += len(actual)
        print(f"  {label:<28} {len(actual):>3} 条（期望 {len(expected)}）")
        if missing:
            print(f"    缺失 {len(missing)}: {', '.join(missing)}")
        if extra:
            print(f"    多余 {len(extra)}: {', '.join(extra)}")
        if mismatch:
            print(f"    值不一致 {len(mismatch)}:")
            for token in mismatch:
                print(f"      - {token}: 期望 {expected[token]}，实际 {actual[token]}")
        if missing or extra or mismatch:
            problems.append(f"{label} 与 token-map 不一致（缺 {len(missing)} / 多 {len(extra)} / 值差 {len(mismatch)}）")

    print(f"  两块共 {total} 条声明 / {len(set(light) | set(dark))} 个唯一名")
    if set(light) != set(dark) or len(light) != len(dark):
        problems.append("两块名字集合/条数不一致")
    if len(light) != len(tokens):
        problems.append(f"每块应 {len(tokens)} 条（实际 light {len(light)} / dark {len(dark)}）")

    # 字节级自检（防手改、防格式漂移；--check 只读不写）
    rendered = render(payload).encode("utf-8")
    if rendered != out.read_bytes():
        problems.append("磁盘 skin.css 与 render() 字节不一致（手改或格式漂移）")

    if problems:
        print("[FAIL] skin.css 与 token-map.json 不一致：")
        for item in problems:
            print(f"  - {item}")
        return 1
    print("[PASS] skin.css 双块（light/dark 各 139 条）与 token-map.json 一致，字节可复现")
    return 0


def main(argv: list[str]) -> int:
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding="utf-8", errors="replace")
        except (AttributeError, ValueError):
            pass
    parser = argparse.ArgumentParser(description="由 token-map.json 生成双主题 skin.css")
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
    print(f"[OK] 生成 {out}：{len(payload['tokens'])} 个 token × 2 主题 = {len(payload['tokens']) * 2} 条声明")
    return check_current(out, payload)


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
