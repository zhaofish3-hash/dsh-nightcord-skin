#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""生成 plugin/client.js。

输入（仓库内，唯一事实源）：
  docs/token-map.json     139 个 token × {light, dark}
  skin/skin.css           :root 与暗块里的普通声明 → 兼容层
  skin/patches.css        L3 结构补丁（url(assets/…) 在构建期转 data: URL）
  plugin/src/runtime.js   手写运行时片段（不含 IIFE）
  plugin/package.json     版本号与包名
输出：
  plugin/client.js        构建产物，勿手改

用法：
  python tools/build_plugin.py           写文件
  python tools/build_plugin.py --check   只校验是否最新（验收/CI 用）
"""
from __future__ import annotations

import argparse
import base64
import hashlib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "skin" / "assets"
PATCHES = ROOT / "skin" / "patches.css"
TOKEN_MAP = ROOT / "docs" / "token-map.json"
RUNTIME = ROOT / "plugin" / "src" / "runtime.js"
MANIFEST = ROOT / "plugin" / "package.json"
OUT = ROOT / "plugin" / "client.js"

EXPECTED_TOKENS = 139
HEX = re.compile(r"^#[0-9A-Fa-f]{6}([0-9A-Fa-f]{2})?$")
ASSET_URL = re.compile(r'url\(\s*["\']?assets/([A-Za-z0-9._-]+)["\']?\s*\)')
REMOTE_URL = re.compile(r'url\(\s*["\']?\s*(?:https?:)?//', re.IGNORECASE)
REQUIRED_RUNTIME_MARKERS = (
    "__ModuleLoader__",
    "data-dsh-surface",
    "data-nightcord-stamped",
    "data-nightcord-plugin-toggle",
)
# 139 条里 9 条不是单一颜色（blur 的 10px、三档阴影、think 渐变、onboarding 色标列表），
# 所以只做「值形态」校验：非空、单行、不含会破坏 CSS 的值；首个色值以 # 开头时必须是合法 hex。
FORBIDDEN_IN_VALUE = ("\n", "\r", ";", "}", "!important")
# token 名集合的指纹：只校验条数挡不住「换名」，这里钉死这 139 个名字。
PINNED_TOKEN_NAMES_SHA256 = "3b188333ce8bafc83382db888245e7b33d6b04d2692ef2042d70e3eda831e8f2"

# 加载器会把 skin.css :root 的非 token 声明克隆到 body；插件要自己复刻（见 §2.5）。
SKIN_CSS = ROOT / "skin" / "skin.css"


def die(message: str) -> "NoReturn":
    print(f"[FAIL] {message}", file=sys.stderr)
    raise SystemExit(1)


def load_tokens() -> dict[str, dict[str, str]]:
    data = json.loads(TOKEN_MAP.read_text(encoding="utf-8"))
    source = data.get("tokens")
    if not isinstance(source, dict):
        die("token-map.json 缺少 tokens")
    if len(source) != EXPECTED_TOKENS:
        die(f"token 数应为 {EXPECTED_TOKENS}，实际 {len(source)}")
    out: dict[str, dict[str, str]] = {}
    for name, entry in source.items():
        if not name.startswith("--dsw-"):
            die(f"非法 token 名：{name}")
        pair: dict[str, str] = {}
        for kind in ("light", "dark"):
            value = entry.get(kind)
            if not isinstance(value, str) or not value.strip():
                die(f"{name} 缺少 {kind} 值")
            if any(fragment in value for fragment in FORBIDDEN_IN_VALUE):
                die(f"{name} 的 {kind} 值含非法片段：{value!r}")
            head = re.split(r"[\s,]", value.strip())[0]
            if head.startswith("#") and not HEX.match(head):
                die(f"{name} 的 {kind} 值首个色值不合法：{value!r}")
            pair[kind] = value
        out[name] = pair
    digest = hashlib.sha256("\n".join(sorted(out)).encode("utf-8")).hexdigest()
    if digest != PINNED_TOKEN_NAMES_SHA256:
        die(f"token 名集合变了（sha256={digest}），确认是有意改动再更新 PINNED_TOKEN_NAMES_SHA256")
    return out


def inline_assets(css: str) -> str:
    def replace(match: re.Match[str]) -> str:
        name = match.group(1)
        path = ASSETS / name
        if not path.is_file():
            die(f"缺失资产：{path}")
        raw = path.read_bytes()
        mime = "image/svg+xml" if name.endswith(".svg") else "application/octet-stream"
        return f'url("data:{mime};base64,{base64.b64encode(raw).decode("ascii")}")'

    return ASSET_URL.sub(replace, css)


def assert_balanced_css(css: str, label: str) -> None:
    """去掉注释和字符串后再数花括号，避免注释里的示例干扰判断。"""
    bare = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    bare = re.sub(r"\"(?:\\.|[^\"\\])*\"|'(?:\\.|[^'\\])*'", "", bare)
    if bare.count("{") != bare.count("}"):
        die(f"{label} 花括号不配平，浏览器会静默丢规则")


def load_runtime() -> str:
    runtime = RUNTIME.read_text(encoding="utf-8")
    for marker in REQUIRED_RUNTIME_MARKERS:
        if marker not in runtime:
            die(f"runtime.js 缺少必要标记：{marker}")
    return runtime


def load_css() -> str:
    css = PATCHES.read_text(encoding="utf-8")
    bare = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    if "data-dsh-skin" in bare:
        die("patches.css 含皮肤中心 scope 选择器，插件版不能用")
    if re.search(r"@import\b", bare, re.IGNORECASE) or REMOTE_URL.search(bare):
        die("patches.css 含远程引用")
    css = inline_assets(css)
    if re.search(r'url\(\s*["\']?assets/', css):
        die("仍有未内联的 assets 引用")
    assert_balanced_css(css, "patches.css")
    return css


def block_declarations(css: str, selector: str) -> list[str]:
    """取一个规则块里的普通声明（自定义属性走 token 通道，跳过）。"""
    match = re.search(re.escape(selector) + r"\s*\{([^}]*)\}", css)
    if not match:
        die(f"skin.css 里找不到 {selector} 块")
    body = re.sub(r"/\*.*?\*/", "", match.group(1), flags=re.S)
    out = []
    for line in body.splitlines():
        line = line.strip()
        if not line or line.startswith("--") or ":" not in line:
            continue
        out.append(line if line.endswith(";") else line + ";")
    return out


def compat_css() -> str:
    """复刻加载器的两类代劳：追加两条规则 + 把 skin.css :root 的非 token 声明克隆到 body。"""
    skin = SKIN_CSS.read_text(encoding="utf-8")
    light = block_declarations(skin, ":root")
    dark = block_declarations(skin, "body[data-ds-dark-theme]")
    if not light:
        die("skin.css :root 里没有普通声明，兼容层会空")
    blocks = [
        "/* 1-2. 皮肤中心加载器无条件追加的两条 */",
        '[id="root"] { background: transparent; }',
        "body { --shiki-background: var(--dsw-alias-markdown-code-block); }",
        "/* 3. skin.css :root 的非 token 声明（加载器会克隆到 body） */",
        "body {\n  " + "\n  ".join(light) + "\n}",
    ]
    if dark:
        blocks += [
            "/* 4. skin.css 暗色块的正文色 */",
            "body[data-ds-dark-theme] {\n  " + "\n  ".join(dark) + "\n}",
        ]
    css = "\n".join(blocks) + "\n"
    assert_balanced_css(css, "compat.css")
    return css


def render() -> str:
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    version, package = manifest["version"], manifest["name"]
    runtime = load_runtime()
    tokens = json.dumps(load_tokens(), ensure_ascii=False, indent=2)
    css = json.dumps(load_css() + "\n" + compat_css(), ensure_ascii=False)
    return (
        "/* 由 tools/build_plugin.py 生成，勿手改。\n"
        " * 源：docs/token-map.json（139 token）、skin/patches.css、plugin/src/runtime.js\n"
        f" * {package}@{version}\n"
        " */\n"
        "(function () {\n"
        "  'use strict';\n"
        f"  const PLUGIN_VERSION = {json.dumps(version)};\n"
        f"  const TOKENS = {tokens};\n"
        f"  const PATCHES_CSS = {css};\n\n"
        f"{runtime.rstrip()}\n"
        "})();\n"
    )


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true", help="只校验，不写文件")
    args = parser.parse_args()

    text = render()
    if args.check:
        if not OUT.is_file():
            die(f"{OUT} 不存在，先跑一次 build")
        if OUT.read_text(encoding="utf-8") != text:
            die("client.js 与源不一致，跑 python tools/build_plugin.py 重建")
        digest = hashlib.sha256(text.encode("utf-8")).hexdigest()[:12]
        print(f"[OK] client.js 最新（{len(text)} 字符，sha256={digest}）")
        return 0

    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(text, encoding="utf-8", newline="\n")
    print(f"[OK] 写入 {OUT}（{len(text)} 字符）")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
