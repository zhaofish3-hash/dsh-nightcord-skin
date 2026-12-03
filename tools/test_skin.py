#!/usr/bin/env python3
"""test_skin.py — 纯资产皮肤的本地"构建+测试"聚合入口（无构建系统，纯静态+契约）。

一条命令跑完 P2 可机器验证的部分：
  1. tools/check_skin.py：manifest v2 / token 白名单 / URL 白名单 / preview / 双主题块 / 计数；
  2. tools/gen_skin_css.py --check：skin.css 双块与 docs/token-map.json 逐条一致（含字节自检）；
  3. skin.css 双块各 == token-map.tokens（139 条，双向差集空；两块名字集合一致）；
  4. patches.css 的白名单外 token == token-map.patchesExtraTokens（2 条，逃逸舱）；
  5. 禁用写法：rgba()/color-mix()/url()/@import 在 skin/ 里 0 命中；
  6. legacy 19 名不回流（skin/ 里 0 命中）；
  7. patches 规模：规则 ≤48、!important ≤4、[class*=] = 0、dark 覆盖规则 10 条；
  8. skin/ 的 hooks.mjs 契约合规（默认导出 defineSkinHooks、声明 facets.client、
     provenance 哈希与磁盘一致）；assets/ 只允自绘 SVG；preview/ 只允 4 张商店图（可缺省）；
     skin.json 的 preview 可选，出现必须 light+dark 成对；
  9. UTF-8 无 BOM、LF 换行；
 10. 不引用 refs/（内部分析素材不进皮肤）。

用法：python tools/test_skin.py
退出码：0 全过；1 有失败。
"""

from __future__ import annotations

import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = HERE.parent
SKIN = REPO / "skin"
TOKEN_MAP = json.loads((REPO / "docs" / "token-map.json").read_text(encoding="utf-8"))
TOKENS = TOKEN_MAP["tokens"]
EXTRA = TOKEN_MAP.get("patchesExtraTokens", {})
LEGACY = TOKEN_MAP.get("legacyDeleted", [])

THEME_BLOCK_RE = re.compile(r"(:root|body\[data-ds-dark-theme\])\s*\{([\s\S]*?)\n\}", re.MULTILINE)
THEME_DECL_RE = re.compile(r"(--dsw-[A-Za-z0-9_-]+)\s*:\s*[^;]+;")
DARK_RULE_RE = re.compile(r"body\[data-ds-dark-theme\][^{]*\{")

failures: list[str] = []
passes: list[str] = []


def ok(msg: str) -> None:
    passes.append(msg)
    print(f"[PASS] {msg}")


def fail(msg: str) -> None:
    failures.append(msg)
    print(f"[FAIL] {msg}")


def read_css(name: str) -> str:
    path = SKIN / name
    if not path.is_file():
        fail(f"{name} 不存在")
        return ""
    raw = path.read_bytes()
    if raw.startswith(b"\xef\xbb\xbf"):
        fail(f"{name} 带 UTF-8 BOM")
    text = raw.decode("utf-8")
    if "\r\n" in text:
        fail(f"{name} 含 CRLF（要求 LF）")
    return text


def run(cmd: list[str]) -> tuple[int, str]:
    proc = subprocess.run(cmd, cwd=REPO, capture_output=True, text=True, encoding="utf-8", errors="replace")
    return proc.returncode, (proc.stdout or "") + (proc.stderr or "")


def check_subprocess() -> None:
    code, out = run([sys.executable, str(HERE / "check_skin.py"), "--skin", str(SKIN)])
    if code == 0:
        ok("check_skin.py 通过（manifest / token / URL / 计数）")
    else:
        fail(f"check_skin.py 失败（exit {code}）")

    code, out = run([sys.executable, str(HERE / "gen_skin_css.py"), "--check"])
    if code == 0:
        ok("gen_skin_css.py --check 通过（skin.css 与 token-map.json 一致）")
    else:
        fail(f"gen_skin_css.py --check 失败：{out.strip()[-300:]}")


def check_declared_tokens() -> None:
    css = read_css("skin.css")
    stripped = re.sub(r"/\*[\s\S]*?\*/", "", css)
    blocks = {m.group(1): THEME_DECL_RE.findall(m.group(2)) for m in THEME_BLOCK_RE.finditer(stripped)}
    light, dark = blocks.get(":root"), blocks.get("body[data-ds-dark-theme]")
    if light is None or dark is None:
        fail(f"skin.css 缺双主题块（light={light is not None} / dark={dark is not None}）")
        return
    expected = set(TOKENS)
    for label, decls in (("light(:root)", light), ("dark(body[data-ds-dark-theme])", dark)):
        declared = set(decls)
        if declared == expected:
            ok(f"skin.css {label} 声明集合 == token-map（{len(expected)} 个名字，双向差集为空）")
        else:
            missing = sorted(expected - declared)
            extra = sorted(declared - expected)
            fail(f"skin.css {label} 声明集合不一致：缺 {missing}；多 {extra}")
        if len(decls) == TOKEN_MAP["declaredCount"]:
            ok(f"skin.css {label} 声明数 = {TOKEN_MAP['declaredCount']}（token-map declaredCount）")
        else:
            fail(f"skin.css {label} 声明数 = {len(decls)}，期望 {TOKEN_MAP['declaredCount']}")
    total = len(light) + len(dark)
    if total == TOKEN_MAP["declaredCount"] * 2:
        ok(f"skin.css 双块共 {total} 条声明（{TOKEN_MAP['declaredCount']} × 2 主题）")
    else:
        fail(f"skin.css 双块共 {total} 条，期望 {TOKEN_MAP['declaredCount'] * 2}")

    patches = read_css("patches.css")
    pdecl = {
        m.group(1)
        for m in re.finditer(r"(--dsw-[A-Za-z0-9_-]+)\s*:\s*[^;]+;", patches)
    }
    if pdecl == set(EXTRA):
        ok(f"patches.css 白名单外 token == token-map §E（{len(EXTRA)} 条）")
    else:
        fail(f"patches.css 白名单外 token 不一致：实际 {sorted(pdecl)}，期望 {sorted(EXTRA)}")


def check_forbidden() -> None:
    # P1-5 起 patches 允许唯一一个本地资产（相对路径、自绘）；skin.css 仍不许任何 url()
    allowed_urls = {"patches.css": {"assets/empty-sekai.svg", "assets/nightcord-moon.svg"}, "skin.css": set()}
    url_re = re.compile(r"url\(\s*['\"]?([^'\")]+)['\"]?\s*\)", re.IGNORECASE)
    for name in ("skin.css", "patches.css"):
        text = read_css(name)
        if not text:
            continue
        # 注释里写“不要用 rgba()”不算违规：先剥注释再扫
        code = re.sub(r"/\*[\s\S]*?\*/", "", text)
        low = code.lower()
        for pattern in ("rgba(", "color-mix(", "@import"):
            if pattern in low:
                fail(f"{name} 出现禁用写法 {pattern}")
            else:
                ok(f"{name} 无 {pattern}")
        urls = [u.strip() for u in url_re.findall(code)]
        bad = [u for u in urls if u not in allowed_urls[name]]
        if bad:
            fail(f"{name} 出现未允许的 url()：{bad}")
        elif urls:
            ok(f"{name} url() 仅白名单资产：{urls}")
        else:
            ok(f"{name} 无 url()")
        if "refs/" in low:
            fail(f"{name} 引用了 refs/（内部分析素材不进皮肤）")
        else:
            ok(f"{name} 不引用 refs/")
        hit = [token for token in LEGACY if token in code]
        if hit:
            fail(f"{name} 回流 legacy token：{hit}")
        else:
            ok(f"{name} 无 legacy token 回流")


def check_patches_scale() -> None:
    text = read_css("patches.css")
    stripped = re.sub(r"/\*[\s\S]*?\*/", "", text)
    rule_count = stripped.count("{")
    important = stripped.count("!important")
    class_star = stripped.count("[class*=") + len(re.findall(r"\[class[*^$|~]?=", stripped))
    dark_rules = len(DARK_RULE_RE.findall(stripped))
    # 64 = P0 14 + P1 批1 10 + P1 批2 10 + @media 包装 1 − N9 回退 menuitem 1
    #      + P2 双主题新增 12（color-scheme 拆 1 + 画布/详情/tool/滚动条/hero 覆盖 5
    #      + 成员点 dark 4 + shiki 9 色 1 + 代码块文字 1）
    #      + P2.1 修正 2（代码块 banner 语言标签/图标按钮，light 对比度必修）
    #      + P3 母题层新增 13（三色点 3 + hover/press 4 + 分组标题 2 + 字体 1 + 缺口环 1
    #      + 用户轮信号条 dark 1 + 逃逸舱 dark 1）
    #      + P9 三色点按钮化新增 6（按钮本体 1 + dark 1 + :has 让位 1 + hover 1 + focus 1
    #      + 保留的 ::after 装饰 2）
    if rule_count <= 78:
        ok(f"patches.css 规则数 {rule_count} ≤ 78（P2 双主题 + P3 母题层 + P5 图标 + P9 按钮）")
    else:
        fail(f"patches.css 规则数 {rule_count} > 78")
    if important <= 4:
        ok(f"patches.css !important 数 {important} ≤ 4（color-scheme 已去 !important，详情兜底 ×2 抵）")
    else:
        fail(f"patches.css !important 数 {important} > 4")
    if class_star == 0:
        ok("patches.css [class*=] 数 0")
    else:
        fail(f"patches.css 含 {class_star} 个 [class*=] 哈希选择器")
    # public 分发版删掉 P9 按钮规则（0.4.1 C1）→ 15；dev 自用版保留 P9（三色点按钮）→ 16
    has_toggle = "[data-nightcord-theme-toggle]" in stripped
    expected_dark = 16 if has_toggle else 15
    if dark_rules == expected_dark:
        ok(f"patches.css dark 覆盖规则 {dark_rules} 条（§P2.5 10 + §P3 5"
           + (" + §P9 1：按钮本体 dark）" if has_toggle else "；公开版无 P9 按钮规则）"))
    else:
        fail(f"patches.css dark 覆盖规则 {dark_rules} 条，期望 {expected_dark}")


def _relative_luminance(value: str) -> float:
    rgb = [int(value[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    linear = [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in rgb]
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2]


def _contrast_ratio(fg: str, bg: str) -> float:
    light, dark = sorted((_relative_luminance(fg), _relative_luminance(bg)), reverse=True)
    return (light + 0.05) / (dark + 0.05)


def check_question_recommendation_badge() -> None:
    """提问模块的“推荐”徽章曾把文字与背景映射成同一个 #884499。"""
    css = re.sub(r"/\*[\s\S]*?\*/", "", read_css("patches.css"))
    rule = re.search(
        r"\[data-option-line\]\s*>\s*span\s*\+\s*span\s*\{([^}]*)\}",
        css,
    )
    if not rule or "var(--dsw-alias-label-primary-foreground)" not in rule.group(1):
        fail("提问模块推荐徽章未使用 accent 前景色")
        return
    ok("提问模块推荐徽章使用 --dsw-alias-label-primary-foreground")

    bg = TOKENS["--dsw-specific-sidebar-nav-item-active-accent"]
    fg = TOKENS["--dsw-alias-label-primary-foreground"]
    for theme in ("light", "dark"):
        ratio = _contrast_ratio(fg[theme], bg[theme])
        if ratio >= 4.5:
            ok(f"提问模块推荐徽章 {theme} 对比度 {ratio:.2f}:1 ≥ 4.5:1")
        else:
            fail(f"提问模块推荐徽章 {theme} 对比度 {ratio:.2f}:1 < 4.5:1")


def check_skin_dir() -> None:
    manifest = json.loads((SKIN / "skin.json").read_text(encoding="utf-8"))
    if manifest.get("id") == "nightcord-at-25":
        ok("skin.json id = nightcord-at-25")
    else:
        fail(f"skin.json id = {manifest.get('id')!r}")
    if manifest.get("accent") == "#884499":
        ok("skin.json accent = #884499")
    else:
        fail(f"skin.json accent = {manifest.get('accent')!r}")
    preview = manifest.get("preview")
    if preview is None:
        ok("skin.json preview 缺省（P2 起可选，task-9 补空态一对）")
    elif (
        isinstance(preview, dict)
        and isinstance(preview.get("light"), str)
        and isinstance(preview.get("dark"), str)
    ):
        missing = [p for p in (preview["light"], preview["dark"]) if not (SKIN / p).is_file()]
        if missing:
            fail(f"skin.json preview 文件不存在：{missing}")
        else:
            ok(f"skin.json preview 成对且文件存在（light={preview['light']} / dark={preview['dark']}）")
    else:
        fail(f"skin.json preview 必须是含 light+dark 相对路径的对象，实际 {preview!r}")
    manifest_probe = json.loads((SKIN / "skin.json").read_text(encoding="utf-8"))
    has_hooks_facet = bool((manifest_probe.get("facets") or {}).get("client"))
    if not has_hooks_facet and not (SKIN / "hooks.mjs").exists():
        ok("公开版：无 hooks.mjs / facets.client（v0.4.0 分支形态）")
    elif not (SKIN / "hooks.mjs").exists():
        fail("skin/ 缺 hooks.mjs（P9：三色点按钮的受信通道）")
    else:
        ok("skin/ 有 hooks.mjs（P9：三色点按钮）")
        hooks = (SKIN / "hooks.mjs").read_text(encoding="utf-8")
        if "export default function defineSkinHooks" in hooks:
            ok("hooks.mjs 默认导出 defineSkinHooks()")
        else:
            fail("hooks.mjs 未默认导出 defineSkinHooks()")
        if "apply(ctx)" in hooks and "ctx.onCleanup" in hooks:
            ok("hooks.mjs 实现 apply(ctx) 且注册 ctx.onCleanup 回收")
        else:
            fail("hooks.mjs 缺 apply(ctx) 或 ctx.onCleanup")
        # manifest 必须声明 facets.client，且 entry 与磁盘一致
        manifest_obj = json.loads((SKIN / "skin.json").read_text(encoding="utf-8"))
        facet = (manifest_obj.get("facets") or {}).get("client") or {}
        entry = facet.get("entry")
        api = facet.get("apiVersion")
        if entry == "hooks.mjs":
            ok("skin.json 声明 facets.client.entry = hooks.mjs")
        else:
            fail(f"skin.json facets.client.entry 应为 hooks.mjs，实际 {entry!r}")
        if isinstance(api, str) and re.match(r"^x-org\.linxin666\.skin-center/[a-z0-9]+$", api):
            ok(f"skin.json facets.client.apiVersion 合规（{api}）")
        else:
            fail(f"skin.json facets.client.apiVersion 不合规：{api!r}")
        # provenance（宿主 hooks 信任门禁）里的哈希必须与磁盘一致
        prov_path = SKIN / "dsh-market.provenance.json"
        if not prov_path.is_file():
            fail("skin/ 缺 dsh-market.provenance.json（宿主 hooks 信任门禁需要）")
        else:
            prov = json.loads(prov_path.read_text(encoding="utf-8"))
            files = prov.get("files") or {}
            need = {"skin.json", "hooks.mjs"}
            if need <= set(files):
                ok("provenance 钉住 skin.json + hooks.mjs")
            else:
                fail(f"provenance.files 缺 {sorted(need - set(files))}")
            bad = []
            for rel, want in files.items():
                target = SKIN / rel
                if not target.is_file():
                    bad.append(f"{rel}(缺文件)")
                    continue
                got = hashlib.sha256(target.read_bytes()).hexdigest()
                if got != want:
                    bad.append(f"{rel}(哈希不符)")
            if bad:
                fail(f"provenance 哈希与磁盘不一致：{bad}")
            else:
                ok("provenance 哈希与磁盘一致")
    # P1-5：assets/ 只允许自绘空态 SVG（原样拷贝自 ppt-25ji，可分发）
    assets = SKIN / "assets"
    empty_sekai = assets / "empty-sekai.svg"
    if assets.is_dir():
        files = sorted(p.relative_to(assets).as_posix() for p in assets.rglob("*") if p.is_file())
        if files == ["empty-sekai.svg", "nightcord-moon.svg"]:
            ok("skin/assets/ 只含 empty-sekai.svg + nightcord-moon.svg（P1-5 空态母题 / P5 三日月，均自绘可分发）")
        else:
            fail(f"skin/assets/ 文件超出白名单：{files}")
        if empty_sekai.is_file():
            raw = empty_sekai.read_bytes()
            if raw.startswith(b"\xef\xbb\xbf"):
                fail("empty-sekai.svg 带 UTF-8 BOM")
            else:
                ok("empty-sekai.svg 无 BOM（UTF-8）")
            if len(raw) == 17316:
                ok("empty-sekai.svg 17316 B（与 ppt-25ji 源一致）")
            else:
                fail(f"empty-sekai.svg 字节数 {len(raw)} ≠ 17316（应原样拷贝）")
    else:
        fail("skin/assets/ 缺失（P1-5 需要 empty-sekai.svg）")
    # P2：preview/ 可缺省；出现时只允 4 张商店图（light|dark-empty|long.jpg）
    preview_dir = SKIN / "preview"
    if not preview_dir.exists():
        ok("skin/preview/ 缺省（P2 task-9 补图前允许）")
    else:
        files = sorted(p.relative_to(preview_dir).as_posix() for p in preview_dir.rglob("*") if p.is_file())
        bad = [f for f in files if not re.match(r"^(light|dark)-(empty|long)\.jpg$", f)]
        if bad:
            fail(f"skin/preview/ 文件超出白名单：{bad}")
        else:
            ok(f"skin/preview/ 只含白名单商店图（{len(files)} 张）")


def main() -> int:
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding="utf-8", errors="replace")
        except (AttributeError, ValueError):
            pass

    check_skin_dir()
    check_subprocess()
    check_declared_tokens()
    check_forbidden()
    check_patches_scale()
    check_question_recommendation_badge()

    print()
    print(f"结果：{len(passes)} 通过 / {len(failures)} 失败")
    if failures:
        print("失败项：")
        for item in failures:
            print(f"  - {item}")
        return 1
    print("[PASS] 全部本地检查通过")
    return 0


if __name__ == "__main__":
    sys.exit(main())
