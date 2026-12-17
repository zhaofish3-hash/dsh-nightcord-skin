#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""生成 plugin/client.js。

输入（仓库内，唯一事实源）：
  docs/token-map.json          139 个 token × {light, dark}
  skin/skin.css                :root 与暗块里的普通声明 → 兼容层
  skin/patches.css             L3 结构补丁（url(assets/…) 在构建期转 data: URL）
  plugin/src/runtime.js        手写运行时片段（不含 IIFE）
  plugin/src/client/trigger.js      夜聊触发与 NC 命名空间（T06）
  plugin/src/client/store-client.js 夜聊客户端数据层（T08）
  plugin/src/client/page.js         夜聊页面组件（T07）
  plugin/src/client/miku-menu.js    桌宠右键菜单与运行时设置（v1.2 P2）
  plugin/src/client/miku-bubble.js  白Miku 桌宠气泡与通道 SSE（v1.2 P3）
  plugin/src/client/page.css        页面样式原文 → NIGHTCORD_CSS（T09）
  plugin/src/client/assets/         头像 4 张 + 频道图标 → NIGHTCORD_ASSETS（T09）
  plugin/package.json          版本号、包名与 files 清单
输出：
  plugin/client.js             构建产物，勿手改

用法：
  python tools/build_plugin.py                 写文件
  python tools/build_plugin.py --check         只校验是否最新（验收/CI 用）
  python tools/build_plugin.py --strict        缺少 1.1.0 客户端源/资产时直接失败（T13/T14 用）
"""
from __future__ import annotations

import argparse
import base64
import fnmatch
import hashlib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PLUGIN_DIR = ROOT / "plugin"
ASSETS = ROOT / "skin" / "assets"
PATCHES = ROOT / "skin" / "patches.css"
TOKEN_MAP = ROOT / "docs" / "token-map.json"
RUNTIME = PLUGIN_DIR / "src" / "runtime.js"
MANIFEST = PLUGIN_DIR / "package.json"
OUT = PLUGIN_DIR / "client.js"

# 1.1.0 夜聊新增输入（T06–T09 陆续落地；缺失时非 --strict 降级）
CLIENT_DIR = PLUGIN_DIR / "src" / "client"
PAGE_CSS = CLIENT_DIR / "page.css"
CLIENT_ASSETS_DIR = CLIENT_DIR / "assets"
CLIENT_SOURCES = (
    CLIENT_DIR / "trigger.js",
    CLIENT_DIR / "store-client.js",
    CLIENT_DIR / "page.js",
    CLIENT_DIR / "miku-menu.js",
    CLIENT_DIR / "miku-bubble.js",
)
# 宿主侧（T01–T05 陆续落地；目录不存在时只 WARN，不让既有构建失败）
HOST_ENTRY = PLUGIN_DIR / "index.js"
HOST_DIR = PLUGIN_DIR / "src" / "host"

EXPECTED_TOKENS = 139
SIZE_BUDGET = 300 * 1024  # 新增客户端体积上限（字节），见方案 §5 / R11
# 桌宠（并入 1.1.0）：vendored bundle 单独预算、不计入夜聊 300 KB；模型资产不内联、由宿主路由从磁盘读
PET_BUNDLE = PLUGIN_DIR / "src" / "pet" / "pet-bundle.js"
PET_BUNDLE_BUDGET = 2 * 1024 * 1024
PET_BUNDLE_MARKERS = ("Live2DCubismCore", "WhiteMikuPet", "mountWhiteMikuPet")
PET_MODEL_DIR = PLUGIN_DIR / "lib" / "assets" / "model"
PET_MODEL_ENTRY = PET_MODEL_DIR / "v2_21miku_night_t01.model3.json"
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

# ---- 1.1.0 新增校验规则 ----
# page.css：根绝对选择器（行首 body/html/:root/*）
ROOT_SELECTOR = re.compile(r"^[ \t]*(?:body|html|:root|\*)(?=$|[\s,{:.\[>~+#])")
# 新增 client 源：顶层 import/export（行首匹配）、根绝对 fetch、远程 URL 字面量
CLIENT_IMPORT_EXPORT = re.compile(r"^[ \t]*(?:import|export)(?=\s|\{)", re.MULTILINE)
CLIENT_FETCH_ROOT = re.compile(r"fetch\(\s*['\"`]/")
CLIENT_REMOTE_URL = re.compile(r"https?://", re.IGNORECASE)
# page.js：非空 innerHTML 赋值（允许清空为 '' / "" / ``）
INNERHTML_ASSIGN = re.compile(r"innerHTML\s*(\+=|=(?!=))\s*")
# 宿主源：ESM import 说明符只允许 node: 或 ./ 相对路径；禁用 require(
HOST_IMPORT_SPECIFIER = re.compile(
    r"""(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)['"]([^'"]+)['"]"""
)
HOST_REQUIRE_CALL = re.compile(r"\brequire\s*\(")

# 资产内联：固定顺序（键 → 文件名主干），扩展名 → mime
ASSET_ORDER = (
    ("avatar:kanade", "avatar-kanade"),
    ("avatar:mafuyu", "avatar-mafuyu"),
    ("avatar:ena", "avatar-ena"),
    ("avatar:mizuki", "avatar-mizuki"),
    ("channel", "channel"),
)
ASSET_MIME = {
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".svg": "image/svg+xml",
}
# package.json files 覆盖检查时豁免的文件（相对 plugin/）
MANIFEST_FILES_EXEMPT = ("package.json", "client.js")


def die(message: str) -> "NoReturn":
    print(f"[FAIL] {message}", file=sys.stderr)
    raise SystemExit(1)


def warn(message: str) -> None:
    print(f"[WARN] {message}", file=sys.stderr)


def rel(path: Path) -> str:
    try:
        return path.relative_to(ROOT).as_posix()
    except ValueError:
        return path.as_posix()


def line_of(text: str, index: int) -> int:
    return text.count("\n", 0, index) + 1


def utf8_len(text: str) -> int:
    return len(text.encode("utf-8"))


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


# ---------- 1.1.0：页面 CSS / 资产 / 客户端源 / 宿主源 / 清单覆盖 ----------


def load_client_css(strict: bool) -> str:
    """读取 page.css 原文（只校验不改写）；缺失时降级为空串。"""
    if not PAGE_CSS.is_file():
        if strict:
            die(f"--strict：缺少 {rel(PAGE_CSS)}")
        warn(f"缺少 {rel(PAGE_CSS)}，NIGHTCORD_CSS 置为空串")
        return ""
    label = rel(PAGE_CSS)
    raw = PAGE_CSS.read_bytes()
    try:
        css = raw.decode("utf-8")
    except UnicodeDecodeError as error:
        die(f"{label} 不是合法 UTF-8：{error}")
    bare = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    if re.search(r"@import\b", bare, re.IGNORECASE):
        die(f"{label} 含 @import")
    if re.search(r"https?://", bare, re.IGNORECASE):
        die(f"{label} 含远程 URL（http(s)://）")
    if "--dsw-" in bare:
        die(f"{label} 使用了宿主 token（--dsw-），夜聊页必须样式隔离")
    for lineno, line in enumerate(bare.splitlines(), 1):
        if ROOT_SELECTOR.match(line):
            die(f"{label}:{lineno} 含根绝对选择器（body/html/:root/*）：{line.strip()[:60]}")
    assert_balanced_css(css, label)
    return css


def load_client_assets(strict: bool) -> dict[str, str]:
    """按固定顺序内联头像与频道图标为 data URL；缺失则跳过并 WARN。"""
    out: dict[str, str] = {}
    if not CLIENT_ASSETS_DIR.is_dir():
        if strict:
            die(f"--strict：缺少目录 {rel(CLIENT_ASSETS_DIR)}")
        for key, base in ASSET_ORDER:
            warn(f"缺少资产 {base}.*（键 {key}），已跳过")
        return out
    for key, base in ASSET_ORDER:
        candidates = sorted(
            (
                path
                for path in CLIENT_ASSETS_DIR.iterdir()
                if path.is_file() and path.stem == base and path.suffix.lower() in ASSET_MIME
            ),
            key=lambda path: path.name,
        )
        if not candidates:
            if strict:
                die(f"--strict：缺少资产 {base}.*（{rel(CLIENT_ASSETS_DIR)}）")
            warn(f"缺少资产 {base}.*（键 {key}），已跳过")
            continue
        if len(candidates) > 1:
            warn(
                f"资产 {base} 有多个候选（{'、'.join(p.name for p in candidates)}），"
                f"取 {candidates[0].name}"
            )
        path = candidates[0]
        raw = path.read_bytes()
        if not raw:
            die(f"资产 {rel(path)} 为空文件")
        mime = ASSET_MIME[path.suffix.lower()]
        out[key] = f"data:{mime};base64,{base64.b64encode(raw).decode('ascii')}"
    return out


def load_client_source(path: Path, strict: bool) -> str | None:
    """读取并校验新增客户端源；缺失时非 --strict 降级跳过。"""
    if not path.is_file():
        if strict:
            die(f"--strict：缺少 {rel(path)}")
        warn(f"缺少 {rel(path)}，按未实现处理")
        return None
    label = rel(path)
    raw = path.read_bytes()
    if raw.startswith(b"\xef\xbb\xbf"):
        die(f"{label} 带 UTF-8 BOM，请存为无 BOM 的 UTF-8")
    try:
        text = raw.decode("utf-8")
    except UnicodeDecodeError as error:
        die(f"{label} 不是合法 UTF-8：{error}")
    if not text.strip():
        die(f"{label} 为空文件")
    match = CLIENT_IMPORT_EXPORT.search(text)
    if match:
        die(f"{label}:{line_of(text, match.start())} 含顶层 import/export（客户端共享 IIFE 作用域）")
    match = CLIENT_FETCH_ROOT.search(text)
    if match:
        die(
            f"{label}:{line_of(text, match.start())} fetch 使用根绝对路径，"
            "请改用 new URL('nightcord-at-25/…', document.baseURI)"
        )
    match = CLIENT_REMOTE_URL.search(text)
    if match:
        die(f"{label}:{line_of(text, match.start())} 含远程 URL 字面量（{match.group(0)}）")
    if path.name == "page.js":
        for match in INNERHTML_ASSIGN.finditer(text):
            rest = text[match.end():]
            cleared = rest.startswith("''") or rest.startswith('""') or rest.startswith("``")
            if match.group(1) == "+=" or not cleared:
                die(
                    f"{label}:{line_of(text, match.start())} 禁止非空 innerHTML 赋值，"
                    "请用 textContent / createElement"
                )
    return text


def check_host_source(path: Path) -> None:
    label = rel(path)
    try:
        text = path.read_text(encoding="utf-8")
    except UnicodeDecodeError as error:
        die(f"{label} 不是合法 UTF-8：{error}")
    match = HOST_REQUIRE_CALL.search(text)
    if match:
        die(f"{label}:{line_of(text, match.start())} 含 require(，宿主必须使用 ESM import")
    for match in HOST_IMPORT_SPECIFIER.finditer(text):
        spec = match.group(1)
        if not (spec.startswith("node:") or spec.startswith("./")):
            die(
                f"{label}:{line_of(text, match.start())} import 说明符 {spec!r} 不合法"
                "（只允许 node: 内置模块或 ./ 相对路径）"
            )


def check_host() -> None:
    """宿主源检查（两种模式都跑）；host 目录尚未落地时只 WARN。"""
    if not HOST_ENTRY.is_file():
        die(f"缺少宿主入口 {rel(HOST_ENTRY)}")
    check_host_source(HOST_ENTRY)
    if not HOST_DIR.is_dir():
        warn(f"缺少目录 {rel(HOST_DIR)}，跳过宿主模块检查")
        return
    files = sorted(HOST_DIR.glob("*.js"))
    if not files:
        warn(f"{rel(HOST_DIR)} 下暂无 *.js，跳过宿主模块检查")
        return
    for path in files:
        check_host_source(path)


def matches_files_pattern(relative: str, pattern: str) -> bool:
    pat = pattern.strip()
    while pat.startswith("./"):
        pat = pat[2:]
    pat = pat.rstrip("/")
    if not pat:
        return False
    if fnmatch.fnmatchcase(relative, pat):
        return True
    # npm 的 files 里目录名会包含其下所有文件
    return relative.startswith(pat + "/")


def check_manifest_files(manifest: dict) -> None:
    """plugin/ 下除 package.json、client.js 外的运行时文件都必须被 files 覆盖。"""
    patterns = manifest.get("files")
    if not isinstance(patterns, list) or not patterns:
        die("plugin/package.json 缺少 files 清单")
    patterns = [str(pattern) for pattern in patterns]
    missing: list[str] = []
    for path in sorted(PLUGIN_DIR.rglob("*")):
        if not path.is_file():
            continue
        relative = path.relative_to(PLUGIN_DIR).as_posix()
        if relative in MANIFEST_FILES_EXEMPT:
            continue
        if not any(matches_files_pattern(relative, pattern) for pattern in patterns):
            missing.append(relative)
    if missing:
        die("plugin/package.json 的 files 未覆盖运行时文件：" + "、".join(missing))


def load_pet_bundle(strict: bool) -> str:
    """读取桌宠 vendored bundle（不做夜聊源的严格源码校验；只查存在/大小/关键标记/模型资产）。"""
    if not PET_BUNDLE.is_file():
        if strict:
            die(f"--strict：缺少桌宠 bundle {rel(PET_BUNDLE)}")
        warn(f"缺少 {rel(PET_BUNDLE)}，桌宠不打包")
        return ""
    raw = PET_BUNDLE.read_bytes()
    if raw.startswith(b"\xef\xbb\xbf"):
        die(f"{rel(PET_BUNDLE)} 带 UTF-8 BOM")
    try:
        text = raw.decode("utf-8")
    except UnicodeDecodeError as error:
        die(f"{rel(PET_BUNDLE)} 不是合法 UTF-8：{error}")
    size = utf8_len(text)
    if size > PET_BUNDLE_BUDGET:
        die(f"桌宠 bundle {size} 字节超过预算 {PET_BUNDLE_BUDGET} 字节（2 MB）")
    for marker in PET_BUNDLE_MARKERS:
        if marker not in text:
            die(f"{rel(PET_BUNDLE)} 缺少关键标记：{marker}")
    if not PET_MODEL_ENTRY.is_file():
        if strict:
            die(f"--strict：缺少桌宠模型清单 {rel(PET_MODEL_ENTRY)}")
        warn(f"缺少 {rel(PET_MODEL_ENTRY)}，桌宠资源路由将 404")
    return text


def print_size_report(sizes: list[tuple[str, int]], pet_size: int = 0) -> None:
    total = sizes[-1][1]
    print(f"[SIZE] 新增客户端体积明细（预算 {SIZE_BUDGET} 字节 = 300 KB）")
    width = max(len(name) for name, _ in sizes[:-1])
    for name, size in sizes[:-1]:
        print(f"[SIZE]   {name.ljust(width)}  {size:>8} B")
    print(f"[SIZE]   {'合计'.ljust(width)}  {total:>8} B / {SIZE_BUDGET} B（余量 {SIZE_BUDGET - total} B）")
    if pet_size:
        print(f"[SIZE]   桌宠 bundle（vendored，单独预算，不计入上面的 300 KB） {pet_size} B / {PET_BUNDLE_BUDGET} B")


def render(strict: bool = False) -> tuple[str, list[tuple[str, int]], int]:
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    version, package = manifest["version"], manifest["name"]
    runtime = load_runtime()
    tokens = json.dumps(load_tokens(), ensure_ascii=False, indent=2)
    css = json.dumps(load_css() + "\n" + compat_css(), ensure_ascii=False)

    check_host()
    check_manifest_files(manifest)

    nightcord_css = load_client_css(strict)
    nightcord_assets = load_client_assets(strict)
    nightcord_assets_json = json.dumps(nightcord_assets, ensure_ascii=False, indent=2)

    sizes: list[tuple[str, int]] = [
        ("page.css", utf8_len(nightcord_css)),
        ("assets JSON", utf8_len(nightcord_assets_json)),
    ]
    client_parts: list[tuple[Path, str]] = []
    for path in CLIENT_SOURCES:
        text = load_client_source(path, strict)
        if text is None:
            continue
        sizes.append((path.name, utf8_len(text)))
        client_parts.append((path, text))
    total = sum(size for _, size in sizes)
    sizes.append(("合计", total))
    if total > SIZE_BUDGET:
        print_size_report(sizes)
        die(f"新增客户端体积 {total} 字节超过预算 {SIZE_BUDGET} 字节（300 KB）")

    pet_bundle = load_pet_bundle(strict)
    pet_size = utf8_len(pet_bundle)

    lines = [
        "/* 由 tools/build_plugin.py 生成，勿手改。",
        " * 源：docs/token-map.json（139 token）、skin/patches.css、skin/skin.css、",
        " *     plugin/src/runtime.js、plugin/src/client/{trigger,store-client,page,miku-menu,miku-bubble}.js、",
        " *     plugin/src/client/page.css、plugin/src/client/assets/*、",
        " *     plugin/src/pet/pet-bundle.js（vendored，含 Cubism Core，必须在主 IIFE 之外）",
        f" * {package}@{version}",
        " */",
    ]
    if pet_bundle:
        lines += [
            "",
            "/* ---- 桌宠 bundle（vendored：Live2D Cubism Core 原样内联 + PixiJS/live2d + 桌宠代码） ---- */",
            "/* Cubism Core 的 `var Live2DCubismCore` 必须留在顶层（IIFE 之外）才能挂到全局；",
            " * 外层只做浏览器环境守卫与降级保护（Node/vm 测试环境无 atob/WebAssembly 时整段跳过）。 */",
            "if (typeof window !== 'undefined' && typeof document !== 'undefined' && typeof atob === 'function' && typeof WebAssembly !== 'undefined') {",
            "try {",
            pet_bundle.rstrip(),
            "} catch (error) {",
            "  if (typeof console !== 'undefined' && console.warn) console.warn('[dsh-skin-nightcord-at-25] 桌宠 bundle 初始化失败', error);",
            "}",
            "}",
            ";",
        ]
    lines += [
        "",
        "(function () {",
        "  'use strict';",
        f"  const PLUGIN_VERSION = {json.dumps(version)};",
        f"  const TOKENS = {tokens};",
        f"  const PATCHES_CSS = {css};",
        f"  const NIGHTCORD_CSS = {json.dumps(nightcord_css, ensure_ascii=False)};",
        f"  const NIGHTCORD_ASSETS = {nightcord_assets_json};",
        "",
        f"/* ---- {rel(RUNTIME)} ---- */",
        runtime.rstrip(),
    ]
    for path, text in client_parts:
        lines += ["", f"/* ---- {rel(path)} ---- */", text.rstrip()]
    lines += ["})();", ""]
    return "\n".join(lines), sizes, pet_size


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true", help="只校验，不写文件")
    parser.add_argument("--strict", action="store_true", help="缺少 1.1.0 客户端源/资产时直接失败")
    args = parser.parse_args()

    text, sizes, pet_size = render(strict=args.strict)
    if args.check:
        if not OUT.is_file():
            die(f"{OUT} 不存在，先跑一次 build")
        if OUT.read_text(encoding="utf-8") != text:
            die("client.js 与源不一致，跑 python tools/build_plugin.py 重建")
        digest = hashlib.sha256(text.encode("utf-8")).hexdigest()[:12]
        print(f"[OK] client.js 最新（{len(text)} 字符，sha256={digest}）")
        print_size_report(sizes, pet_size)
        return 0

    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(text, encoding="utf-8", newline="\n")
    print(f"[OK] 写入 {OUT}（{len(text)} 字符）")
    print_size_report(sizes, pet_size)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
