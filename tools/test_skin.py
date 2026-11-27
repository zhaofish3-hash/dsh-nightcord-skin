#!/usr/bin/env python3
"""test_skin.py — 纯资产皮肤的本地"构建+测试"聚合入口（无构建系统，纯静态+契约）。

一条命令跑完 P0 可机器验证的部分：
  1. tools/check_skin.py：manifest v2 / token 白名单 / URL 白名单 / 计数；
  2. tools/gen_skin_css.py --check：skin.css 与 docs/token-map.json 逐条一致；
  3. skin.css 声明集合 == token-map.tokens（136 条，双向差集空）；
  4. patches.css 的白名单外 token == token-map.patchesExtraTokens（2 条）；
  5. 禁用写法：rgba()/color-mix()/url()/@import 在 skin/ 里 0 命中；
  6. legacy 19 名不回流（skin/ 里 0 命中）；
  7. patches 规模：规则 ≤12、!important ≤4、[class*=] = 0；
  8. skin/ 不含 hooks.mjs / assets / preview，skin.json 不含 preview；
  9. UTF-8 无 BOM、LF 换行；
 10. 不引用 refs/（内部分析素材不进皮肤）。

用法：python tools/test_skin.py
退出码：0 全过；1 有失败。
"""

from __future__ import annotations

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
    declared = {
        m.group(1)
        for m in re.finditer(r"(--dsw-[A-Za-z0-9_-]+)\s*:\s*[^;]+;", css)
    }
    expected = set(TOKENS)
    if declared == expected:
        ok(f"skin.css 声明集合 == token-map（{len(expected)} 条，双向差集为空）")
    else:
        missing = sorted(expected - declared)
        extra = sorted(declared - expected)
        fail(f"skin.css 声明集合不一致：缺 {missing}；多 {extra}")
    if len(declared) == TOKEN_MAP["declaredCount"]:
        ok(f"skin.css 声明数 = {TOKEN_MAP['declaredCount']}（token-map declaredCount）")
    else:
        fail(f"skin.css 声明数 = {len(declared)}，期望 {TOKEN_MAP['declaredCount']}")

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
    allowed_urls = {"patches.css": {"assets/empty-sekai.svg"}, "skin.css": set()}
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
    # 35 = P0 14 + P1 批1 10 + P1 批2 10 + @media 包装 1；N9 收尾回退 menuitem 过渡规则 −1 → 34
    if rule_count <= 34:
        ok(f"patches.css 规则数 {rule_count} ≤ 34（P0 14 + P1 批1 10 + 批2 10 + @media 包装 1 − N9 回退 menuitem 1）")
    else:
        fail(f"patches.css 规则数 {rule_count} > 34")
    if important <= 4:
        ok(f"patches.css !important 数 {important} ≤ 4")
    else:
        fail(f"patches.css !important 数 {important} > 4")
    if class_star == 0:
        ok("patches.css [class*=] 数 0")
    else:
        fail(f"patches.css 含 {class_star} 个 [class*=] 哈希选择器")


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
    if "preview" not in manifest:
        ok("skin.json 无 preview（P0 不写占位图）")
    else:
        fail("skin.json 含 preview（P0 不写占位图）")
    if not (SKIN / "hooks.mjs").exists():
        ok("skin/ 无 hooks.mjs（css-only）")
    else:
        fail("skin/ 出现 hooks.mjs")
    # P1-5：assets/ 只允许自绘空态 SVG（原样拷贝自 ppt-25ji，可分发）
    assets = SKIN / "assets"
    empty_sekai = assets / "empty-sekai.svg"
    if assets.is_dir():
        files = sorted(p.relative_to(assets).as_posix() for p in assets.rglob("*") if p.is_file())
        if files == ["empty-sekai.svg"]:
            ok("skin/assets/ 只含 empty-sekai.svg（P1-5 空态母题，自绘可分发）")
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
    if not (SKIN / "preview").exists():
        ok("skin/ 无 preview/")
    else:
        fail("skin/ 出现 preview/")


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
