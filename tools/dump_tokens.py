#!/usr/bin/env python3
"""dump_tokens.py — 导出 DSH Web GUI 的 --dsw-* 计算值快照（python playwright）。

用途（START-PROMPT §8 / 底稿 §10 机器可查项）：
  - 基线：默认主题下的 token 值存一份（判「残留默认色」的参照）；
  - 每轮换皮后 dump 一份，用 --baseline 比较，列出「值仍等于基线」的 token（残留清单）；
  - 也可 --diff 两份快照，看哪些 token 变了。

用法：
  python tools/dump_tokens.py --out shots/tokens-baseline.json
  python tools/dump_tokens.py --out shots/tokens-p0-1.json --baseline shots/tokens-baseline.json
  python tools/dump_tokens.py --diff shots/tokens-baseline.json shots/tokens-p0-1.json
  # P2 双主题：无人值守切宿主明暗，抓完自动恢复深色
  python tools/dump_tokens.py --out shots/tokens-p2-dark.json  --theme dark
  python tools/dump_tokens.py --out shots/tokens-p2-light.json --theme light

环境：只用本机 python playwright（没有 node playwright）；chromium 由 playwright 自带。
URL 不硬编码：优先 --url，其次环境变量 DSH_GUI_URL，最后回退 http://127.0.0.1:55626。
本地 Web GUI 需要浏览器会话 cookie，见同目录 gui_auth.py（只在本机内存里派生，不落盘）。
主题切换走设置 UI（见同目录 gui_theme.py，路径 = design-facts §P2.1.1 实测）。
"""

from __future__ import annotations

import argparse
import json
import os
import sys
from datetime import datetime
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

import gui_theme  # noqa: E402

DEFAULT_TOKEN_CANDIDATES = [
    "../_upstream/dsh-skins/contracts/official-tokens-v1.json",
    "~/.dsh/profiles/desktop/node_modules/@linxin666/dsh-client-ui-skin-center/contracts/official-tokens-v1.json",
]

TARGET_SELECTORS = {
    "sidebar": '[data-slot="sidebar"], [data-pane="sidebar"], [data-dsh-surface="sidebar"]',
    "conversation": "[data-conversation-scroll], [data-chat-flow]",
    "header": '[data-slot="conversation.header"] header, header[data-dsh-surface="session-header"]',
    "hero": '[data-phase="hero"]',
    "composer": "[data-composer-card]",
    "details": '[data-slot="details"], [data-pane="details"], [data-dsh-surface="details"]',
    "menu": '[role="menu"]',
}

DUMP_JS = r"""
({tokens, selectors}) => {
  const styleProps = ['color','backgroundColor','borderColor','borderTopColor','boxShadow',
    'borderRadius','fontSize','fontFamily','fontWeight','lineHeight','letterSpacing',
    'backgroundColor','colorScheme','backgroundImage'];
  const readVars = (el) => {
    const cs = getComputedStyle(el);
    const vars = {};
    for (const t of tokens) {
      const v = cs.getPropertyValue(t).trim();
      if (v) vars[t] = v;
    }
    return vars;
  };
  const readStyle = (el) => {
    const cs = getComputedStyle(el);
    const out = {};
    for (const p of styleProps) out[p] = cs[p];
    return out;
  };
  const out = { html: null, body: null, containers: {} };
  if (document.documentElement) {
    out.html = { vars: readVars(document.documentElement), style: readStyle(document.documentElement) };
  }
  if (document.body) {
    out.body = { vars: readVars(document.body), style: readStyle(document.body) };
  }
  for (const [name, selector] of Object.entries(selectors)) {
    const el = document.querySelector(selector);
    out.containers[name] = el ? { selector, tag: el.tagName.toLowerCase(), style: readStyle(el) } : null;
  }
  return {
    url: location.href,
    title: document.title,
    skinId: document.documentElement.getAttribute('data-dsh-skin'),
    darkTheme: document.body.hasAttribute('data-ds-dark-theme'),
    themeSource: document.documentElement.getAttribute('data-ds-theme-source'),
    colorScheme: getComputedStyle(document.documentElement).colorScheme,
    capturedAt: new Date().toISOString(),
    targets: out,
    // 官方 335 token 里在 body 上计算值为空的名字（=皮肤把 token 弄坏了/没声明也没兜底）
    missingBodyTokens: tokens.filter((t) => !(out.body && out.body.vars[t])),
  };
}
"""


def load_json(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def find_token_file(arg: str | None) -> Path | None:
    candidates: list[Path] = []
    if arg:
        candidates.append(Path(arg).expanduser())
    env = os.environ.get("DSH_OFFICIAL_TOKENS")
    if env:
        candidates.append(Path(env).expanduser())
    repo = HERE.parent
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


def flatten(snapshot: dict) -> dict[str, str]:
    """摊平成 {'html/--token': value}，只比 token 值（容器几何不比）。"""
    flat: dict[str, str] = {}
    targets = snapshot.get("targets") or {}
    for scope in ("html", "body"):
        data = targets.get(scope)
        if not isinstance(data, dict):
            continue
        for token, value in (data.get("vars") or {}).items():
            flat[f"{scope}/{token}"] = value
    return flat


def cmd_capture(args) -> int:
    from playwright.sync_api import sync_playwright

    url = args.url or os.environ.get("DSH_GUI_URL") or "http://127.0.0.1:55626"
    token_file = find_token_file(args.tokens)
    if token_file is None:
        print("[FAIL] 找不到 official-tokens-v1.json（用 --tokens 指定）")
        return 2
    tokens = load_json(token_file).get("tokens", [])

    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)

    with sync_playwright() as p:
        browser = p.chromium.launch(
            headless=not args.headed, args=["--disable-lcd-text", "--force-color-profile=srgb"]
        )
        context = browser.new_context(viewport={"width": args.width, "height": args.height})
        authed = False
        if not args.no_auth:
            try:
                import gui_auth  # noqa: PLC0415

                gui_auth.add_auth_cookie(context, url)
                authed = True
            except SystemExit as exc:
                print(f"[WARN] 生成 GUI 会话 cookie 失败：{exc}")
            except Exception as exc:  # noqa: BLE001
                print(f"[WARN] 生成 GUI 会话 cookie 异常：{exc}")
        page = context.new_page()
        page.goto(url, wait_until="domcontentloaded", timeout=args.timeout)
        page.wait_for_timeout(args.wait)
        theme_state = None
        theme_changed = False
        restore_error = None
        try:
            if args.theme != "auto":
                gui_theme.dismiss_welcome(page)
                theme_changed = gui_theme.set_theme(page, args.theme)
                page.wait_for_timeout(700)
            theme_state = gui_theme.read_theme(page)
            if args.theme != "auto" and theme_state.get("source") != args.theme:
                raise RuntimeError(
                    f"宿主主题不是 {args.theme}（实际 source={theme_state.get('source')!r}）"
                )
            if args.shot:
                shot = Path(args.shot)
                shot.parent.mkdir(parents=True, exist_ok=True)
                page.screenshot(path=str(shot))
            snapshot = page.evaluate(DUMP_JS, {"tokens": tokens, "selectors": TARGET_SELECTORS})
        finally:
            # P2 铁律：主题是服务端全局状态，跑完必须回深色（除非显式 --keep-theme）
            if args.theme == "light" and not args.keep_theme:
                try:
                    gui_theme.set_theme(page, "dark")
                except Exception as exc:  # noqa: BLE001
                    restore_error = str(exc)
                    print(f"[FAIL] 恢复深色失败，请手动切回：{exc}")
            browser.close()

    snapshot["meta"] = {
        "url_arg": url,
        "authed_cookie": authed,
        "theme_requested": args.theme,
        "theme_state": theme_state,
        "theme_changed": theme_changed,
        "theme_restored_dark": args.theme == "light" and not args.keep_theme and restore_error is None,
        "token_contract": str(token_file),
        "token_contract_count": len(tokens),
        "captured_by": "tools/dump_tokens.py",
        "argv": sys.argv[1:],
    }
    out.write_text(json.dumps(snapshot, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    targets = snapshot.get("targets") or {}
    found = [k for k, v in (targets.get("containers") or {}).items() if v]
    html_vars = len((targets.get("html") or {}).get("vars") or {})
    body_vars = len((targets.get("body") or {}).get("vars") or {})
    print(f"[OK] {out}")
    print(
        f"     skin={snapshot.get('skinId')!r} darkTheme={snapshot.get('darkTheme')} "
        f"colorScheme={snapshot.get('colorScheme')!r} themeSource={snapshot.get('themeSource')!r}"
    )
    print(f"     html {html_vars} 条 token / body {body_vars} 条 / 容器命中 {len(found)}/{len(TARGET_SELECTORS)}")
    missing = snapshot.get("missingBodyTokens") or []
    if missing:
        # 明确报出来：这类 token 在 body 上计算值为空，说明皮肤声明把它弄成了
        # guaranteed-invalid（典型：:root 上给 --dsw-font-family: inherit，无父可继承）。
        print(f"     [WARN] 官方 token 在 body 上为空 {len(missing)} 条（应为 0）: {', '.join(missing[:8])}"
              + (" …" if len(missing) > 8 else ""))
    else:
        print("     官方 token 缺失数 = 0")
    if not html_vars and not body_vars:
        print("     [WARN] 一条 token 都没读到，检查是否被认证页挡住（gui_auth）或页面未渲染")

    if restore_error:
        print("     [FAIL] 主题未恢复深色（见上）；本次快照仍已写出")

    if args.baseline:
        report = compare_with_baseline(load_json(Path(args.baseline)), snapshot)
        report["missing_official_tokens"] = missing
        report_path = out.with_suffix(".residual.json")
        report_path.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print_residual(report, report_path)
        if missing and args.fail_missing:
            return 1
        ok = not report["residual"] and not restore_error
        return 0 if ok else 1
    if missing and args.fail_missing:
        return 1
    return 0 if not restore_error else 1


def compare_with_baseline(baseline: dict, current: dict) -> dict:
    base_flat = flatten(baseline)
    cur_flat = flatten(current)
    residual = {}
    changed = {}
    for key, value in sorted(cur_flat.items()):
        if key not in base_flat:
            continue
        if base_flat[key] == value:
            residual[key] = value
        else:
            changed[key] = {"from": base_flat[key], "to": value}
    covered = len([k for k in cur_flat if k in base_flat])
    return {
        "baseline_skin": baseline.get("skinId"),
        "current_skin": current.get("skinId"),
        "compared": covered,
        "changed_count": len(changed),
        "residual_count": len(residual),
        "residual": residual,
        "changed": changed,
    }


def print_residual(report: dict, report_path: Path) -> None:
    print(
        f"     与基线对比 {report['compared']} 条：变 {report['changed_count']}，"
        f"仍等于基线 {report['residual_count']}"
    )
    print(f"     明细：{report_path}")
    if report["residual"]:
        print("     残留（值仍等于默认主题）：")
        for key, value in sorted(report["residual"].items()):
            print(f"       - {key}: {value}")


def cmd_diff(args) -> int:
    a, b = load_json(Path(args.diff[0])), load_json(Path(args.diff[1]))
    fa, fb = flatten(a), flatten(b)
    keys = sorted(set(fa) | set(fb))
    changed = []
    for key in keys:
        if fa.get(key) != fb.get(key):
            changed.append({"key": key, "from": fa.get(key), "to": fb.get(key)})
    print(f"{args.diff[0]} → {args.diff[1]}")
    print(f"  并集 {len(keys)} 条，变化 {len(changed)}")
    for item in changed[: args.limit]:
        print(f"  - {item['key']}: {item['from']} → {item['to']}")
    if len(changed) > args.limit:
        print(f"  ...（还有 {len(changed) - args.limit} 条，用 --limit 调整）")
    return 0


def main(argv: list[str]) -> int:
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding="utf-8", errors="replace")
        except (AttributeError, ValueError):
            pass

    parser = argparse.ArgumentParser(description="导出 DSH Web GUI 的 --dsw-* token 计算值快照")
    parser.add_argument("--url", default=None, help="GUI URL（默认 env DSH_GUI_URL 或 http://127.0.0.1:55626）")
    parser.add_argument("--out", default=None, help="快照输出路径（默认 shots/tokens-<时间>.json）")
    parser.add_argument("--tokens", default=None, help="official-tokens-v1.json 路径")
    parser.add_argument("--shot", default=None, help="可选：同时截一张图")
    parser.add_argument("--baseline", default=None, help="基线快照；给了就输出残留清单（有残留则 exit 1）")
    parser.add_argument("--diff", nargs=2, default=None, metavar=("A", "B"), help="比较两份快照，只打印变化")
    parser.add_argument("--limit", type=int, default=40, help="diff 打印上限")
    parser.add_argument("--wait", type=int, default=6000, help="页面加载后等待毫秒")
    parser.add_argument("--timeout", type=int, default=30000, help="goto 超时毫秒")
    parser.add_argument("--width", type=int, default=1440)
    parser.add_argument("--height", type=int, default=900)
    parser.add_argument("--no-auth", action="store_true", help="不附 GUI 会话 cookie（默认附）")
    parser.add_argument(
        "--theme",
        choices=["auto", "dark", "light"],
        default="auto",
        help="先切宿主主题再抓（P2 双主题）；light 抓完自动恢复 dark，默认 auto=不动",
    )
    parser.add_argument("--keep-theme", action="store_true", help="--theme light 抓完不恢复 dark（调试用）")
    parser.add_argument("--fail-missing", action="store_true", help="官方 token 缺失非 0 时 exit 1（CI 用）")
    parser.add_argument("--headed", action="store_true", help="显示窗口（默认 headless）")
    args = parser.parse_args(argv)

    if args.diff:
        return cmd_diff(args)

    if not args.out:
        stamp = datetime.now().strftime("%Y%m%d-%H%M%S")
        args.out = f"shots/tokens-{stamp}.json"
    return cmd_capture(args)


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
