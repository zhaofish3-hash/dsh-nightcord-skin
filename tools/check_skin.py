#!/usr/bin/env python3
"""check_skin.py — DSH 纯资产皮肤的静态契约校验（零依赖，python 3.10+）。

校验项（与团队铁律一一对应）：
  1. skin.json：v2 schema 必填字段 / 类型 / 相对路径 / additionalProperties:false；
     `preview` 可选，但出现必须 light+dark 成对、路径合法且文件存在（P2 起）；
  2. skin.css + patches.css 里所有 `--dsw-*` 声明名与
     contracts/official-tokens-v1.json 白名单比对，输出越界清单；
  3. 扫 @import、远程 URL、协议相对 URL、绝对路径、`..` 逃逸、缺失的本地资产；
  4. 皮肤目录白名单：`assets/` 只允自绘资产、`preview/` 只允 4 张商店图（P2 起）；
  5. skin.css 双主题块：`:root`（light）/ `body[data-ds-dark-theme]`（dark）各 N 条、名字集合一致；
  6. 输出 token 计数（声明条数 / 唯一名 / 白名单内数量）。
  7. 画布断言（0.4.1）：patches 的 body::after / body[data-ds-dark-theme]::after 底色
     必须等于 --dsw-alias-bg-base（var() 或同值字面量）。

用法：
  python tools/check_skin.py --skin skin
  python tools/check_skin.py --skin skin --tokens <official-tokens-v1.json> --expected-id nightcord-at-25

退出码：0 通过；1 有 error；2 无法定位白名单文件。
"""

from __future__ import annotations

import argparse
import json
import os
import re
import sys
from pathlib import Path

# ---------------------------------------------------------------- 常量

SKIN_ID_RE = re.compile(r"^[a-z][a-z0-9-]{0,31}$")
SEMVER_RE = re.compile(
    r"^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$"
)
ACCENT_RE = re.compile(r"^#[0-9a-fA-F]{6}$")
REL_PATH_RE = re.compile(r"^(?!/)(?!.*(?:^|/)\.\.(?:/|$))(?!.*://)[A-Za-z0-9._\-/]+$")
TOKEN_DECL_RE = re.compile(r"(--[A-Za-z0-9_-]+)\s*:")
VAR_REF_RE = re.compile(r"var\(\s*(--[A-Za-z0-9_-]+)")
URL_RE = re.compile(r"url\(\s*(['\"]?)(.*?)\1\s*\)", re.IGNORECASE)
CLASS_SUBSTR_RE = re.compile(r"\[class\*?[~|^$]?=")

# Discord 品牌色：一律不用（团队铁律 / refs/discord/README.md）
FORBIDDEN_HEX = {
    "#5865f2": "Discord blurple（品牌色，禁用）",
    "#00a8fc": "Discord 角色名青色（品牌色，禁用）",
}

TOP_ALLOWED = {
    "$schema",
    "skinManifestVersion",
    "id",
    "name",
    "nameEn",
    "version",
    "author",
    "tagline",
    "description",
    "tags",
    "accent",
    "order",
    "license",
    "licenseUrl",
    "noticeUrl",
    "sourceUrl",
    "attribution",
    "preview",
    "requires",
    "contributes",
    "facets",
    # v1 deprecated：允许出现，但只警告
    "package",
    "wiring",
    "bodyAttr",
}
CONTRIBUTES_ALLOWED = {"stylesheet", "patches", "backgroundMedia"}
PREVIEW_ALLOWED = {"light", "dark"}
BACKGROUND_ALLOWED = {"type", "src", "scrim"}
REQUIRED_TOP = ["skinManifestVersion", "id", "name", "nameEn", "version", "author", "contributes"]

# P2：皮肤目录内允许的本地资产（docs/p2-delivery-spec.md §3.4 / §5）
ASSETS_ALLOWED = {"empty-sekai.svg", "nightcord-moon.svg"}
PREVIEW_FILE_RE = re.compile(r"^(light|dark)-(empty|long)\.jpg$")
# skin.css 双主题块（P2 schema；docs/token-map.md §0.3）
THEME_BLOCK_RE = re.compile(
    r"(:root|body\[data-ds-dark-theme\])\s*\{([\s\S]*?)\n\}", re.MULTILINE
)
THEME_DECL_RE = re.compile(r"(--dsw-[A-Za-z0-9_-]+)\s*:\s*[^;]+;")

# 0.4.1（P1-2 最低成本方案）：画布底色必须与 --dsw-alias-bg-base 同源
CANVAS_RULES = (("body::after", "light"), ("body[data-ds-dark-theme]::after", "dark"))
CANVAS_VAR = "var(--dsw-alias-bg-base)"
CANVAS_TOKEN = "--dsw-alias-bg-base"

DEFAULT_TOKEN_CANDIDATES = [
    # 仓库外上游副本（lead 拉取的 skin-center 源码仓库）
    "../_upstream/dsh-skins/contracts/official-tokens-v1.json",
    # 已安装的皮肤中心插件
    "~/.dsh/profiles/desktop/node_modules/@linxin666/dsh-client-ui-skin-center/contracts/official-tokens-v1.json",
]


# ---------------------------------------------------------------- 工具


def load_json(path: Path):
    return json.loads(path.read_text(encoding="utf-8"))


def strip_css_comments(css: str) -> str:
    return re.sub(r"/\*[\s\S]*?\*/", "", css)


def find_token_file(arg: str | None) -> Path | None:
    candidates: list[Path] = []
    if arg:
        candidates.append(Path(arg).expanduser())
    env = os.environ.get("DSH_OFFICIAL_TOKENS")
    if env:
        candidates.append(Path(env).expanduser())
    repo = Path(__file__).resolve().parent.parent
    for rel in DEFAULT_TOKEN_CANDIDATES:
        candidates.append((repo / rel).expanduser())
    for cand in candidates:
        try:
            cand = cand.resolve()
        except OSError:
            continue
        if cand.is_file():
            return cand
    return None


# ---------------------------------------------------------------- manifest


def check_manifest(manifest: dict, skin_dir: Path, expected_id: str | None) -> tuple[list[str], list[str]]:
    errors: list[str] = []
    warnings: list[str] = []

    if not isinstance(manifest, dict):
        return ["manifest: 顶层必须是 JSON 对象"], warnings

    for key in manifest:
        if key not in TOP_ALLOWED:
            errors.append(f"manifest.{key}: 未知字段（additionalProperties:false，会被 fail-closed 整份排除）")
    for key in REQUIRED_TOP:
        if key not in manifest:
            errors.append(f"manifest.{key}: 缺少必填字段")

    if manifest.get("skinManifestVersion") != 2:
        errors.append("manifest.skinManifestVersion: 必须是 2")

    skin_id = manifest.get("id")
    if not isinstance(skin_id, str) or not SKIN_ID_RE.match(skin_id):
        errors.append("manifest.id: 必须匹配 ^[a-z][a-z0-9-]{0,31}$")
    elif expected_id and skin_id != expected_id:
        errors.append(f"manifest.id: 期望 {expected_id!r}，实际 {skin_id!r}")

    for key in ("name", "nameEn", "author"):
        value = manifest.get(key)
        if not isinstance(value, str) or not value.strip():
            errors.append(f"manifest.{key}: 必须是非空字符串")

    version = manifest.get("version")
    if not isinstance(version, str) or not SEMVER_RE.match(version):
        errors.append("manifest.version: 必须是 semver（x.y.z）")

    accent = manifest.get("accent")
    if accent is not None and (not isinstance(accent, str) or not ACCENT_RE.match(accent)):
        errors.append("manifest.accent: 必须是 #rrggbb")

    tags = manifest.get("tags")
    if tags is not None:
        if not isinstance(tags, list) or not all(isinstance(t, str) for t in tags):
            errors.append("manifest.tags: 必须是字符串数组")
        elif len(set(tags)) != len(tags):
            errors.append("manifest.tags: 不能有重复项")

    for deprecated in ("package", "wiring", "bodyAttr"):
        if deprecated in manifest:
            warnings.append(f"manifest.{deprecated}: v1 废弃字段，会被忽略（建议删掉）")

    preview = manifest.get("preview")
    if preview is not None:
        if not isinstance(preview, dict):
            errors.append("manifest.preview: 必须是对象")
        else:
            for key in preview:
                if key not in PREVIEW_ALLOWED:
                    errors.append(f"manifest.preview.{key}: 未知字段")
            for key in ("light", "dark"):
                rel = preview.get(key)
                if not isinstance(rel, str):
                    errors.append(f"manifest.preview.{key}: 必须给相对路径")
                    continue
                if not REL_PATH_RE.match(rel):
                    errors.append(f"manifest.preview.{key}: 非法相对路径 {rel!r}")
                    continue
                if not (skin_dir / rel).is_file():
                    errors.append(f"manifest.preview.{key}: 文件不存在 {rel}")

    contributes = manifest.get("contributes")
    if not isinstance(contributes, dict):
        errors.append("manifest.contributes: 必须是对象")
        return errors, warnings
    for key in contributes:
        if key not in CONTRIBUTES_ALLOWED:
            errors.append(f"manifest.contributes.{key}: 未知字段")
    stylesheet = contributes.get("stylesheet")
    if not isinstance(stylesheet, str):
        errors.append("manifest.contributes.stylesheet: 缺少必填相对路径")
    else:
        if not REL_PATH_RE.match(stylesheet):
            errors.append(f"manifest.contributes.stylesheet: 非法相对路径 {stylesheet!r}")
        elif not (skin_dir / stylesheet).is_file():
            errors.append(f"manifest.contributes.stylesheet: 文件不存在 {stylesheet}")
    patches = contributes.get("patches")
    if patches is not None:
        if not isinstance(patches, str):
            errors.append("manifest.contributes.patches: 必须是字符串")
        elif not REL_PATH_RE.match(patches):
            errors.append(f"manifest.contributes.patches: 非法相对路径 {patches!r}")
        elif not (skin_dir / patches).is_file():
            errors.append(f"manifest.contributes.patches: 文件不存在 {patches}")

    background = contributes.get("backgroundMedia")
    if background is not None:
        if not isinstance(background, dict):
            errors.append("manifest.contributes.backgroundMedia: 必须是对象")
        else:
            for mode, layer in background.items():
                if mode not in ("light", "dark"):
                    errors.append(f"manifest.contributes.backgroundMedia.{mode}: 未知字段")
                    continue
                if not isinstance(layer, dict):
                    errors.append(f"manifest.contributes.backgroundMedia.{mode}: 必须是对象")
                    continue
                for key in layer:
                    if key not in BACKGROUND_ALLOWED:
                        errors.append(f"manifest.contributes.backgroundMedia.{mode}.{key}: 未知字段")
                if layer.get("type") not in ("image", "video"):
                    errors.append(f"manifest.contributes.backgroundMedia.{mode}.type: 必须是 image/video")
                src = layer.get("src")
                if not isinstance(src, str) or not REL_PATH_RE.match(src):
                    errors.append(f"manifest.contributes.backgroundMedia.{mode}.src: 非法相对路径")
                elif not (skin_dir / src).is_file():
                    errors.append(f"manifest.contributes.backgroundMedia.{mode}.src: 文件不存在 {src}")

    facets = manifest.get("facets")
    if facets is not None:
        if not isinstance(facets, dict):
            errors.append("manifest.facets: 必须是对象")
        else:
            for key in facets:
                if key != "client":
                    errors.append(f"manifest.facets.{key}: 未知字段")
            client = facets.get("client")
            if client is not None:
                if not isinstance(client, dict):
                    errors.append("manifest.facets.client: 必须是对象")
                else:
                    for key in client:
                        if key not in ("entry", "apiVersion"):
                            errors.append(f"manifest.facets.client.{key}: 未知字段")
                    entry = client.get("entry")
                    if not isinstance(entry, str) or not REL_PATH_RE.match(entry):
                        errors.append("manifest.facets.client.entry: 非法相对路径")
                    api = client.get("apiVersion")
                    if not isinstance(api, str) or not re.match(
                        r"^x-org\.linxin666\.skin-center/[a-z0-9]+$", api
                    ):
                        errors.append("manifest.facets.client.apiVersion: 必须匹配 x-org.linxin666.skin-center/<tag>")

    requires = manifest.get("requires")
    if requires is not None and not isinstance(requires, dict):
        errors.append("manifest.requires: 必须是对象")

    return errors, warnings


def check_skin_tree(skin_dir: Path) -> tuple[list[str], list[str]]:
    """P2：皮肤目录内 `assets/` 与 `preview/` 的文件白名单（目录可缺省）。

    - assets/ ：只允许自绘可分发素材（当前 = empty-sekai.svg）；
    - preview/：只允许 manifest/README 用的 4 张商店图 light|dark-empty|long.jpg。
    不存在的目录不算错（P1 阶段无 preview/，P2 由 task-9 补图）。
    """
    errors: list[str] = []
    warnings: list[str] = []
    assets = skin_dir / "assets"
    if assets.is_dir():
        files = sorted(p.relative_to(assets).as_posix() for p in assets.rglob("*") if p.is_file())
        extra = [f for f in files if f not in ASSETS_ALLOWED]
        if extra:
            errors.append(f"skin/assets/: 非白名单文件 {extra}（只允 {sorted(ASSETS_ALLOWED)}）")
        elif files:
            warnings.append(f"skin/assets/{len(files)} 个白名单资产：{files}")
    preview = skin_dir / "preview"
    if preview.is_dir():
        files = sorted(p.relative_to(preview).as_posix() for p in preview.rglob("*") if p.is_file())
        bad = [f for f in files if not PREVIEW_FILE_RE.match(f)]
        if bad:
            errors.append(
                f"skin/preview/: 非白名单文件 {bad}（只允 (light|dark)-(empty|long).jpg）"
            )
        else:
            warnings.append(f"skin/preview/{len(files)} 张白名单图：{files}")
    return errors, warnings


def check_theme_blocks(css_path: Path) -> tuple[str, list[str], list[str]]:
    """P2：校验 skin.css 双主题块（`:root`=light / `body[data-ds-dark-theme]`=dark）。

    返回 (摘要, errors, warnings)。两块必须都存在、条数相等、名字集合一致；
    每块内不允许重复声明同一个 token 名。
    """
    errors: list[str] = []
    warnings: list[str] = []
    if not css_path.is_file():
        return "", errors, warnings
    css = strip_css_comments(css_path.read_text(encoding="utf-8"))
    blocks: dict[str, list[str]] = {}
    for match in THEME_BLOCK_RE.finditer(css):
        blocks[match.group(1)] = THEME_DECL_RE.findall(match.group(2))
    if not blocks:
        errors.append(f"{css_path.name}: 未解析到 :root / body[data-ds-dark-theme] 块")
        return "", errors, warnings

    light, dark = blocks.get(":root"), blocks.get("body[data-ds-dark-theme]")
    if light is None:
        errors.append(f"{css_path.name}: 缺少 :root（light）块")
    if dark is None:
        errors.append(f"{css_path.name}: 缺少 body[data-ds-dark-theme]（dark）块")
    if light is None or dark is None:
        return "", errors, warnings

    summary = (
        f"双主题块 light(:root) {len(light)} 条 / dark {len(dark)} 条 / "
        f"唯一名 {len(set(light) | set(dark))}"
    )
    if len(light) != len(dark):
        errors.append(f"{css_path.name}: 两块声明数不一致（light {len(light)} / dark {len(dark)}）")
    if set(light) != set(dark):
        only_light = sorted(set(light) - set(dark))
        only_dark = sorted(set(dark) - set(light))
        errors.append(
            f"{css_path.name}: 两块名字集合不一致（仅 light {only_light} / 仅 dark {only_dark}）"
        )
    for label, decls in (("light", light), ("dark", dark)):
        if len(decls) != len(set(decls)):
            warnings.append(f"{css_path.name}: {label} 块内重复声明 {len(decls) - len(set(decls))} 条")
    return summary, errors, warnings


# ---------------------------------------------------------------- css


def check_canvas_bg(patches_path: Path) -> tuple[str, list[str], list[str]]:
    """0.4.1（P1-2 最低成本方案）：画布底色必须与 --dsw-alias-bg-base 同源。

    `body::after`（light）/ `body[data-ds-dark-theme]::after`（dark）的 background-color
    只允许两种写法：`var(--dsw-alias-bg-base)`，或与该主题 token 值相同的字面量。
    结构收口（把底色搬回 body）留到 live 验过再说，这里先钉住「值不能各写各的」。
    """
    errors: list[str] = []
    warnings: list[str] = []
    if not patches_path.is_file():
        return "", errors, warnings
    map_path = patches_path.resolve().parent.parent / "docs" / "token-map.json"
    if not map_path.is_file():
        warnings.append(f"{patches_path.name}: 找不到 token-map.json，跳过画布断言")
        return "", errors, warnings
    base = json.loads(map_path.read_text(encoding="utf-8"))["tokens"].get(CANVAS_TOKEN)
    if not isinstance(base, dict):
        errors.append(f"{patches_path.name}: token-map 缺 {CANVAS_TOKEN}，无法做画布断言")
        return "", errors, warnings
    css = strip_css_comments(patches_path.read_text(encoding="utf-8"))
    found = 0
    for selector, theme in CANVAS_RULES:
        value = None
        for match in re.finditer(r"([^{}]+)\{([^{}]*)\}", css):
            selectors = [s.strip() for s in match.group(1).split(",")]
            if selector not in selectors:
                continue
            decl = re.search(r"background-color\s*:\s*([^;]+);", match.group(2))
            value = decl.group(1).strip() if decl else None
            break
        if value is None:
            errors.append(f"{patches_path.name}: 找不到 {selector} 的 background-color")
            continue
        found += 1
        if value.replace(" ", "") == CANVAS_VAR:
            continue
        if value.lower() == str(base[theme]).lower():
            continue
        errors.append(
            f"{patches_path.name}: {selector} 的 background-color = {value}，"
            f"应等于 {CANVAS_VAR} 或 {base[theme]}（token {CANVAS_TOKEN} 的 {theme} 值）"
        )
    summary = ""
    if found:
        summary = (
            f"{found} 条画布规则与 {CANVAS_TOKEN} 同源"
            if not errors
            else "画布规则与 token 不同源"
        )
    return summary, errors, warnings


def scan_css(path: Path, skin_dir: Path, official: set[str], is_patches: bool = False) -> tuple[dict, list[str], list[str]]:
    """返回 (统计, errors, warnings)。"""
    errors: list[str] = []
    warnings: list[str] = []
    raw = path.read_text(encoding="utf-8")
    css = strip_css_comments(raw)
    label = path.name

    # @import
    if re.search(r"@import\b", css, re.IGNORECASE):
        errors.append(f"{label}: 出现 @import（皮肤是单文件样式表，加载器会 422）")

    # url() 白名单
    for match in URL_RE.finditer(css):
        target = match.group(2).strip()
        if not target:
            continue
        if re.match(r"^https?://", target, re.IGNORECASE):
            errors.append(f'{label}: 远程 URL "{target}"（只允许皮肤目录内的相对资产，加载器会 422）')
            continue
        if target.startswith("//"):
            errors.append(f'{label}: 协议相对 URL "{target}"（加载器会 422）')
            continue
        if target.startswith("/"):
            errors.append(f'{label}: 绝对路径 "{target}" 逃出皮肤目录（加载器会 422）')
            continue
        if target.startswith("data:"):
            warnings.append(f"{label}: 内联 data: URL（只警告，建议改用 assets/ 文件）")
            continue
        clean = target.split("?", 1)[0].split("#", 1)[0]
        if clean.startswith(".."):
            errors.append(f'{label}: 路径 "{target}" 含 .. 逃逸（加载器会 422）')
            continue
        if not (skin_dir / clean).is_file():
            errors.append(f'{label}: 引用的本地资产不存在 "{target}"')

    # [class*=] 哈希类名
    for match in CLASS_SUBSTR_RE.finditer(css):
        warnings.append(f"{label}: 使用 [class*=...]（依赖 CSS-Modules 哈希，官方重建即碎）")
        break

    # 自做 scope：加载器会强制 scope，自己写会变成双重 scope
    if "data-dsh-skin" in css:
        warnings.append(f"{label}: 出现 data-dsh-skin（加载器负责 scope，皮肤不要自己写）")

    # 品牌色
    lowered = css.lower()
    for hex_value, why in FORBIDDEN_HEX.items():
        if hex_value in lowered:
            errors.append(f"{label}: 出现禁用品牌色 {hex_value} — {why}")

    # 自定义属性声明
    decls = TOKEN_DECL_RE.findall(css)
    dsw_decls = [name for name in decls if name.startswith("--dsw-")]
    non_dsw = [name for name in decls if not name.startswith("--dsw-")]
    outside = sorted({name for name in dsw_decls if name not in official})
    for name in outside:
        if is_patches:
            # 团队目标：“新增 token 名=越界，走 patches.css” —— L3 逃逸舱允许
            # 声明官方现行、但 335 快照未收录的 --dsw-*；必须被看见，但不拦。
            warnings.append(
                f"{label}: 声明白名单外 token {name}（patches.css 属 L3 逃逸舱，允许；"
                "需确认是官方现行名并在 docs/token-map.md 记录）"
            )
        else:
            errors.append(f"{label}: 声明了白名单外的 token {name}（335 白名单以 contracts/official-tokens-v1.json 为准）")

    refs = sorted({name for name in VAR_REF_RE.findall(css) if name.startswith("--dsw-")})
    undeclared_refs = sorted(set(refs) - set(dsw_decls))

    stats = {
        "file": label,
        "declarations": len(dsw_decls),
        "unique": len(set(dsw_decls)),
        "all_tokens": sorted(set(dsw_decls)),
        "outside": outside,
        "non_dsw": sorted(set(non_dsw)),
        "var_refs": len(refs),
        "var_refs_not_declared_here": undeclared_refs,
        "bytes": len(raw.encode("utf-8")),
    }
    return stats, errors, warnings


# ---------------------------------------------------------------- main


def main(argv: list[str]) -> int:
    # Windows 控制台默认 GBK，脚本统一输出 UTF-8，避免中文提示乱码
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding="utf-8", errors="replace")
        except (AttributeError, ValueError):
            pass
    parser = argparse.ArgumentParser(description="DSH 皮肤静态契约校验")
    parser.add_argument("--skin", default="skin", help="皮肤目录（默认 repo 内 skin/）")
    parser.add_argument("--tokens", default=None, help="official-tokens-v1.json 路径")
    parser.add_argument("--expected-id", default="nightcord-at-25", help="期望的皮肤 id（默认 nightcord-at-25）")
    args = parser.parse_args(argv)

    skin_dir = Path(args.skin).resolve()
    if not (skin_dir / "skin.json").is_file():
        print(f"[FAIL] 找不到 {skin_dir / 'skin.json'}")
        return 1

    token_file = find_token_file(args.tokens)
    if token_file is None:
        print("[FAIL] 找不到官方 token 白名单 official-tokens-v1.json（用 --tokens 指定）")
        return 2
    official = set(load_json(token_file).get("tokens", []))
    print(f"skin      : {skin_dir}")
    print(f"tokens    : {token_file}（{len(official)} 条白名单）")

    try:
        manifest = load_json(skin_dir / "skin.json")
    except json.JSONDecodeError as exc:
        print(f"[FAIL] skin.json 不是合法 JSON: {exc}")
        return 1

    errors: list[str] = []
    warnings: list[str] = []
    m_errors, m_warnings = check_manifest(manifest, skin_dir, args.expected_id)
    errors += m_errors
    warnings += m_warnings
    t_errors, t_warnings = check_skin_tree(skin_dir)
    errors += t_errors
    warnings += t_warnings

    contributes = manifest.get("contributes") if isinstance(manifest, dict) else None
    css_files: list[str] = []
    if isinstance(contributes, dict):
        if isinstance(contributes.get("stylesheet"), str):
            css_files.append(contributes["stylesheet"])
        if isinstance(contributes.get("patches"), str):
            css_files.append(contributes["patches"])

    total_decls = 0
    total_unique: set[str] = set()
    patches_rel = contributes.get("patches") if isinstance(contributes, dict) else None
    for rel in css_files:
        css_path = skin_dir / rel
        if not css_path.is_file():
            continue  # manifest 检查里已报
        stats, s_errors, s_warnings = scan_css(
            css_path, skin_dir, official, is_patches=(rel == patches_rel)
        )
        errors += s_errors
        warnings += s_warnings
        total_decls += stats["declarations"]
        total_unique |= set(stats["all_tokens"])
        print(
            f"  {stats['file']:<14} {stats['declarations']:>3} 条 --dsw-* 声明 / "
            f"{stats['unique']:>3} 个唯一名 / {stats['var_refs']} 个 var() 引用 / {stats['bytes']} B"
        )
        if stats["non_dsw"]:
            print(f"    自定义变量（非 --dsw-*，允许）：{', '.join(stats['non_dsw'])}")
        if stats["outside"]:
            print(f"    白名单外：{', '.join(stats['outside'])}")

    print(f"TOTAL     : {total_decls} 条 --dsw-* 声明 / {len(total_unique)} 个唯一名")

    stylesheet = contributes.get("stylesheet") if isinstance(contributes, dict) else None
    if isinstance(stylesheet, str):
        block_summary, b_errors, b_warnings = check_theme_blocks(skin_dir / stylesheet)
        errors += b_errors
        warnings += b_warnings
        if block_summary:
            print(f"主题块    : {block_summary}")

    if isinstance(patches_rel, str):
        canvas_summary, c_errors, c_warnings = check_canvas_bg(skin_dir / patches_rel)
        errors += c_errors
        warnings += c_warnings
        if canvas_summary:
            print(f"画布断言  : {canvas_summary}")

    if warnings:
        print(f"\n[WARN] {len(warnings)} 条")
        for item in warnings:
            print(f"  - {item}")
    if errors:
        print(f"\n[FAIL] {len(errors)} 条 error")
        for item in errors:
            print(f"  - {item}")
        return 1
    print("\n[PASS] 契约校验通过")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
