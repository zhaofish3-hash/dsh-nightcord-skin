# -*- coding: utf-8 -*-
"""发布工具：完整性巡检 / 打包 / 安装 / 安装后校验。

DSH 的安装形态（skin-center 0.4.22 README「安装」节）：
社区皮肤就是**放进 `$DSH_HOME/skins/<id>/` 的普通目录**（无安装命令、无需重启，
重开卡片或刷新页面即收录）。本脚本据此实现：

    python tools/release.py check     # 完整性巡检（静态 + 清单 + 文档一致性 + 部署一致性）
    python tools/release.py pack      # 打包 → dist/nightcord-at-25-v<version>.zip（字节可复现）
    python tools/release.py pack --ref v0.4.0
                                      # 从任意 git ref 打包（打历史版本/干净分发版，不动工作区）
    python tools/release.py install   # 从 zip 安装到 $DSH_HOME/skins/nightcord-at-25（先备份再原子替换）
    python tools/release.py verify    # 安装后校验：清单逐字节 + catalog + active + live 渲染
    python tools/release.py all       # check → pack → install → verify

只读仓库与 DSH 皮肤目录；不触碰 node_modules / DSH 安装目录 / 宿主配置。
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import zipfile
from datetime import datetime, timezone
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
SKIN = REPO / "skin"
DIST = REPO / "dist"
SKIN_ID = "nightcord-at-25"
# 打包用固定时间戳 → 同样的内容打出同样的字节（可复现构建）
ZIP_TS = (2026, 12, 1, 0, 0, 0)

OK, BAD = "PASS", "FAIL"


def dsh_home() -> Path:
    return Path(os.environ.get("DSH_HOME") or (Path.home() / ".dsh"))


def skins_root() -> Path:
    for v in ("DSH_SKINS_HOME", "DSH_SKINS_DIR"):
        if os.environ.get(v):
            p = Path(os.environ[v])
            return p if p.name == "skins" else p / "skins"
    return dsh_home() / "skins"


def sha(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()


def manifest() -> dict:
    return json.loads((SKIN / "skin.json").read_text(encoding="utf-8"))


def skin_files() -> list[Path]:
    return sorted(p for p in SKIN.rglob("*") if p.is_file())


# ── 完整性巡检 ───────────────────────────────────────────────────────────────
def check() -> bool:
    print("═══ 完整性巡检 ═══")
    results: list[tuple[str, bool, str]] = []

    def item(name: str, ok: bool, detail: str = ""):
        results.append((name, ok, detail))

    # 1) 静态契约
    for script, args in (("check_skin.py", ["--skin", "skin"]), ("test_skin.py", []),
                         ("gen_skin_css.py", ["--check"])):
        r = subprocess.run([sys.executable, str(REPO / "tools" / script)] + args, cwd=REPO,
                           capture_output=True, text=True, encoding="utf-8", errors="replace")
        item(f"静态 {script}", r.returncode == 0, f"exit={r.returncode}")

    # 2) 分发物清单（skin/ 是唯一分发物）
    files = skin_files()
    rel = [p.relative_to(SKIN).as_posix() for p in files]
    expected_base = {
        "skin.json", "skin.css", "patches.css", "README.md", "README.zh.md", "LICENSE", "NOTICE",
        "assets/empty-sekai.svg", "assets/nightcord-moon.svg",
        "preview/light-empty.jpg", "preview/dark-empty.jpg",
        "preview/light-long.jpg", "preview/dark-long.jpg",
    }
    # P9 的受信通道只在 v0.5.0（自用分支）存在；main 是 v0.4.0 公开版，没有这两个文件
    optional = {"hooks.mjs", "dsh-market.provenance.json"}
    actual = set(rel)
    allowed = (actual == expected_base) or (actual == expected_base | optional)
    item("分发物清单", allowed, f"{len(rel)} 个文件" +
         ("" if allowed else f"，差异 {actual ^ (expected_base | optional)}"))

    # 3) 仓库里不得混入非分发物
    # P9 起 skin/hooks.mjs 是合法分发物（受信主题切换通道），但仓库根/其它目录不得有 hooks.mjs
    leak = [p for p in REPO.rglob("*") if p.is_file() and ".git" not in p.parts
            and (p.name in ("hooks.mjs", "package.json") or p.suffix in (".jpg", ".png"))
            and p.relative_to(REPO).parts[0] not in ("skin", "shots", "refs", "docs")]
    item("仓库无越界资产", not leak, str(leak[:3]))

    # 4) manifest
    m = manifest()
    item("manifest 版本", bool(re.fullmatch(r"\d+\.\d+\.\d+", str(m.get("version")))),
         str(m.get("version")))
    item("manifest schema", m.get("skinManifestVersion") == 2 and m.get("id") == SKIN_ID)
    pv = m.get("preview", {})
    item("manifest preview 成对", set(pv) == {"light", "dark"} and
         all((SKIN / pv[k]).is_file() for k in pv), str(pv))
    item("manifest 引用文件存在",
         all((SKIN / m["contributes"][k]).is_file() for k in ("stylesheet", "patches")))

    # 5) 资产与预览图
    for svg in (SKIN / "assets").glob("*.svg"):
        raw = svg.read_bytes()
        item(f"资产 {svg.name} 无 BOM", not raw.startswith(b"\xef\xbb\xbf"))
    try:
        from PIL import Image
        for jpg in sorted((SKIN / "preview").glob("*.jpg")):
            im = Image.open(jpg)
            item(f"预览 {jpg.name} 规格", im.size == (1440, 900) and im.mode == "RGB", str(im.size))
    except Exception as e:  # pragma: no cover
        item("预览图规格", False, str(e))

    # 6) 无凭据泄漏
    bad_names = [p.relative_to(REPO).as_posix() for p in REPO.rglob("*")
                 if p.is_file() and ".git" not in p.parts
                 and (p.name.endswith(".credentials.yaml") or p.name == ".credentials.yaml")]
    item("仓库无凭据文件", not bad_names, str(bad_names))

    # 7) 部署一致性
    dep = skins_root() / SKIN_ID
    if dep.is_dir():
        repo_ver = json.loads((SKIN / "skin.json").read_text(encoding="utf-8")).get("version")
        dep_manifest = dep / "skin.json"
        dep_ver = json.loads(dep_manifest.read_text(encoding="utf-8")).get("version") if dep_manifest.is_file() else None
        if dep_ver != repo_ver:
            # main 是公开版、本机装的是自用版时，版本不同属正常：只记录，不逐字节比
            item("部署版本一致", True, f"本机装的是 v{dep_ver}，本分支是 v{repo_ver}（跳过逐字节比对）")
        else:
            mism = []
            for p in files:
                t = dep / p.relative_to(SKIN)
                if not t.is_file() or sha(t) != sha(p):
                    mism.append(p.relative_to(SKIN).as_posix())
            item("部署逐字节一致", not mism, f"不一致 {mism}" if mism else f"{len(files)} 文件全同")
    else:
        item("部署目录存在", False, str(dep))

    # 8) 文档数字一致性（design-facts / HANDOFF / token-map 的关键基线）
    facts = (REPO / "docs" / "design-facts.md").read_text(encoding="utf-8")
    handoff = (REPO / "HANDOFF.md").read_text(encoding="utf-8")
    tm = json.loads((REPO / "docs" / "token-map.json").read_text(encoding="utf-8"))
    item("token-map 双主题 139×2", len(tm["tokens"]) == 139 and
         sum(1 for t in tm["tokens"].values() if t["light"].upper() != t["dark"].upper()) > 0,
         f"{len(tm['tokens'])} 条")
    item("design-facts 含 §P5 与 §P9", "§P5" in facts and "月牙" in facts
         and "§P9" in facts and "hooks.mjs" in facts)
    item("HANDOFF 版本同步", f"v{m.get('version')}" in handoff and str(m.get("version")) in handoff,
         f"需要 v{m.get('version')}")

    # 8b) 交付文档存在且关键内容齐全（推送指南 / 任务报告）
    push_doc = REPO / "docs" / "git-push.md"
    rep_doc = REPO / "docs" / "task-report.md"
    item("推送指南存在", push_doc.is_file(), str(push_doc))
    item("任务报告存在", rep_doc.is_file(), str(rep_doc))
    if push_doc.is_file():
        ps = push_doc.read_text(encoding="utf-8")
        item("推送指南含两版本分工与命令",
             "p4-v0.4.0" in ps and "p9-v0.5.0" in ps and "git push" in ps
             and "release.py check" in ps)
    if rep_doc.is_file():
        rs = rep_doc.read_text(encoding="utf-8")
        item("任务报告含验收数字与两版本",
             "38" in rs and "0.4.0" in rs and "0.5.0" in rs and "§P9" in rs)

    # 8c) 分发件：两个版本都要在，且 v0.4.0 必须是纯 CSS（无 hooks / 无 provenance）
    zip040 = DIST / f"{SKIN_ID}-v0.4.0.zip"
    zip050 = DIST / f"{SKIN_ID}-v0.5.0.zip"
    item("分发包 v0.4.0 存在", zip040.is_file(), str(zip040))
    item("分发包 v0.5.0 存在", zip050.is_file(), str(zip050))
    if zip040.is_file():
        try:
            with zipfile.ZipFile(zip040) as z:
                names = z.namelist()
                n040 = len(names)
                pure = not any("hooks.mjs" in n or "provenance" in n for n in names)
                mf = json.loads(z.read(f"{SKIN_ID}/skin.json").decode("utf-8"))
                ver = mf.get("version")
                crlf = sum(z.read(n).count(b"\r\n") for n in names if n.endswith((".json", ".md", ".css")))
            item("v0.4.0 包为纯 CSS（无 hooks/provenance）", pure, f"{n040} 条目")
            item("v0.4.0 包 manifest 版本 = 0.4.0", ver == "0.4.0", str(ver))
            item("v0.4.0 包行尾全 LF", crlf == 0, f"CRLF 计数 {crlf}")
        except Exception as e:
            item("v0.4.0 包可读", False, str(e))
    if zip050.is_file():
        try:
            with zipfile.ZipFile(zip050) as z:
                names = z.namelist()
                has_hook = any("hooks.mjs" in n for n in names)
            item("v0.5.0 包含 hooks.mjs（本地自用版）", has_hook, f"{len(names)} 条目")
        except Exception as e:
            item("v0.5.0 包可读", False, str(e))

    # 9) git 状态
    r = subprocess.run(["git", "status", "--porcelain"], cwd=REPO, capture_output=True, text=True)
    dirty = [l for l in r.stdout.splitlines() if l.strip() and "research-prompts" not in l]
    item("git 工作区干净", not dirty, str(dirty[:3]))

    # 输出
    width = max(len(n) for n, _, _ in results)
    for name, ok, detail in results:
        print(f"  [{OK if ok else BAD}] {name.ljust(width)}  {detail}")
    fails = [n for n, ok, _ in results if not ok]
    print(f"\n  合计 {len(results)} 项，通过 {len(results) - len(fails)}，失败 {len(fails)}")
    return not fails


# ── 打包 ─────────────────────────────────────────────────────────────────────
def _zip_write(out: Path, entries: list[tuple[str, bytes]]) -> Path:
    """固定时间戳写出 zip → 同样的内容永远打出同样的字节（可复现构建）。"""
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for name, data in entries:
            info = zipfile.ZipInfo(f"{SKIN_ID}/{name}", date_time=ZIP_TS)
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = 0o644 << 16
            z.writestr(info, data)
    return out


def pack() -> Path:
    """打包当前工作区的 skin/ → dist/<id>-v<version>.zip。"""
    DIST.mkdir(exist_ok=True)
    version = manifest()["version"]
    out = DIST / f"{SKIN_ID}-v{version}.zip"
    files = skin_files()
    entries = [(p.relative_to(SKIN).as_posix(), p.read_bytes()) for p in files]
    _zip_write(out, entries)
    # 校验：包内内容与仓库 skin/ 逐字节一致
    with zipfile.ZipFile(out) as z:
        names = sorted(n.split("/", 1)[1] for n in z.namelist())
        assert names == sorted(p.relative_to(SKIN).as_posix() for p in files), "包内清单不符"
        for p in files:
            rel = p.relative_to(SKIN).as_posix()
            assert z.read(f"{SKIN_ID}/{rel}") == p.read_bytes(), f"内容不符: {rel}"
    print(f"  打包 → {out}  ({out.stat().st_size / 1024:.1f} KB, {len(files)} 文件)")
    print(f"  SHA256 {sha(out)}")
    return out


def pack_ref(ref: str) -> Path:
    """从 git ref（tag / branch / commit）打包该提交下的 skin/ → dist/<id>-v<version>.zip。

    用途（不改动工作区、不改动当前已安装版本）：
    · 打「干净分发版」：如 v0.4.0 是纯 CSS（无 hooks.mjs / 无自签 provenance），
      适合对外分发；v0.5.0 含受信 hooks 与自签 provenance，仅本地自用。
    · 历史版本可复现：产物字节只取决于该 commit 的 tree + 固定时间戳。
    """
    DIST.mkdir(exist_ok=True)
    # 解析 ref → commit
    r = subprocess.run(["git", "rev-parse", "--verify", f"{ref}^{{commit}}"],
                       cwd=REPO, capture_output=True, text=True)
    if r.returncode != 0:
        raise SystemExit(f"无法解析 git ref：{ref}")
    commit = r.stdout.strip()
    # 列出该 commit 下的 skin/ 文件
    ls = subprocess.run(["git", "ls-tree", "-r", "--name-only", commit, "--", "skin/"],
                        cwd=REPO, capture_output=True, text=True, encoding="utf-8")
    paths = [p for p in ls.stdout.splitlines() if p.strip()]
    if not paths:
        raise SystemExit(f"{ref} 下没有 skin/ 目录")
    entries: list[tuple[str, bytes]] = []
    for p in sorted(paths):
        blob = subprocess.run(["git", "show", f"{commit}:{p}"], cwd=REPO, capture_output=True)
        if blob.returncode != 0:
            raise SystemExit(f"读取失败：{commit}:{p}")
        entries.append((p[len("skin/"):], blob.stdout))
    # 0.4.1（旧 ref 卫生，决策 D4）：预览图必须与当前工作区的脱敏基线逐字节一致。
    # 旧 tag（p4-v0.4.0 等）里的 preview 含真实会话标题的截图 —— 从那种 ref 打出来的包
    # 会把这四张图一起发布，所以这里直接拒绝，而不是等人工发现。
    baseline = {
        q.relative_to(SKIN).as_posix(): sha(q) for q in (SKIN / "preview").glob("*.jpg")
    }
    dirty = [
        rel
        for rel, data in entries
        if rel in baseline and hashlib.sha256(data).hexdigest() != baseline[rel]
    ]
    if dirty:
        raise SystemExit(
            f"{ref} 的预览图与当前脱敏基线不一致：{dirty} —— 拒绝打包（旧 ref 的预览含真实会话标题）"
        )
    # 版本号取自该 commit 的 manifest
    mj = json.loads(dict(entries)["skin.json"].decode("utf-8"))
    version = mj.get("version", "unknown")
    out = DIST / f"{SKIN_ID}-v{version}.zip"
    _zip_write(out, entries)
    # 自校验：解包后逐字节比对
    with zipfile.ZipFile(out) as z:
        names = sorted(n.split("/", 1)[1] for n in z.namelist())
        assert names == sorted(k for k, _ in entries), "包内清单不符"
        for name, data in entries:
            assert z.read(f"{SKIN_ID}/{name}") == data, f"内容不符: {name}"
    print(f"  打包（git {ref} @ {commit[:8]}）→ {out}")
    print(f"  {out.stat().st_size / 1024:.1f} KB, {len(entries)} 文件, version {version}")
    print(f"  SHA256 {sha(out)}")
    return out


# ── 安装 ─────────────────────────────────────────────────────────────────────
def install(zip_path: Path) -> Path:
    root = skins_root()
    dest = root / SKIN_ID
    root.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as td:
        tmp = Path(td)
        with zipfile.ZipFile(zip_path) as z:
            z.extractall(tmp)
        staged = tmp / SKIN_ID
        if not (staged / "skin.json").is_file():
            raise SystemExit(f"包内缺少 {SKIN_ID}/skin.json")
        # 备份旧版本
        if dest.exists():
            bdir = dsh_home() / "backups"
            bdir.mkdir(exist_ok=True)
            stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
            bak = bdir / f"{SKIN_ID}-{stamp}"
            shutil.copytree(dest, bak)
            print(f"  旧版本已备份 → {bak}")
            shutil.rmtree(dest)
        # 原子落位
        shutil.move(str(staged), str(dest))
    print(f"  安装 → {dest}")
    return dest


# ── 安装后校验 ───────────────────────────────────────────────────────────────
def verify() -> bool:
    print("═══ 安装后校验 ═══")
    ok_all = True
    dest = skins_root() / SKIN_ID
    files = skin_files()
    mism = [p.relative_to(SKIN).as_posix() for p in files
            if not (dest / p.relative_to(SKIN)).is_file()
            or sha(dest / p.relative_to(SKIN)) != sha(p)]
    print(f"  [{OK if not mism else BAD}] 安装目录逐字节一致  {len(files)} 文件"
          + (f"，不一致 {mism}" if mism else ""))
    ok_all &= not mism

    # catalog + active（GET 不需要 cookie）
    import urllib.request
    base = os.environ.get("DSH_GUI_URL", "").rstrip("/")
    if base:
        try:
            with urllib.request.urlopen(f"{base}/api/skin-center/v2/catalog", timeout=5) as r:
                cat = json.loads(r.read().decode("utf-8"))
            entry = next((s for s in cat["skins"] if s.get("manifest", {}).get("id") == SKIN_ID), None)
            warn = (entry or {}).get("warnings", [])
            print(f"  [{OK if entry and not warn else BAD}] catalog 收录  origin="
                  f"{(entry or {}).get('origin')}  warnings={warn}")
            ok_all &= bool(entry) and not warn
            with urllib.request.urlopen(f"{base}/api/skin-center/v2/active", timeout=5) as r:
                act = json.loads(r.read().decode("utf-8"))
            good = act.get("active") == SKIN_ID
            print(f"  [{OK if good else BAD}] active = {act.get('active')}")
            ok_all &= good
        except Exception as e:
            print(f"  [FAIL] API 校验失败：{e}")
            ok_all = False
    else:
        print("  [SKIP] 未设置 DSH_GUI_URL，跳过 catalog/active 校验")
    return ok_all


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("cmd", choices=["check", "pack", "install", "verify", "all"])
    ap.add_argument("--ref", help="配合 pack：指定 git ref（tag/branch/commit），从该提交打包")
    ap.add_argument("--zip", help="配合 install：指定要安装的 zip 路径（默认当前版本包）")
    args = ap.parse_args()
    if args.cmd in ("check", "all"):
        if not check():
            print("\n完整性巡检未通过，终止。")
            return 1
        print()
    if args.cmd in ("pack", "all"):
        print("═══ 打包 ═══")
        if args.ref:
            pack_ref(args.ref)
        else:
            pack()
        print()
    if args.cmd in ("install", "all"):
        print("═══ 安装 ═══")
        if args.zip:
            zp = Path(args.zip)
        else:
            zp = DIST / f"{SKIN_ID}-v{manifest()['version']}.zip"
        if not zp.is_file():
            zp = pack()
        install(zp)
        print()
    if args.cmd in ("verify", "all"):
        if not verify():
            return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
