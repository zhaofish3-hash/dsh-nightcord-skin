# -*- coding: utf-8 -*-
"""在活页面里预演插件载荷：不装插件，直接注入 client.js 的 PATCHES_CSS + TOKENS。

用途：改 patches.css / token 后，先在这里看效果，不用反复重装插件。
做的事与插件运行时一致：
  1. 建 <style data-plugin-css> 注入 CSS（含构建期生成的 compat）；
  2. 把 139 个 token 按当前明暗写成 body 的 inline 变量（等价 ctx.theme.overrideTokens）；
  3. 给 [data-slot='sidebar'] 盖 data-dsh-surface='sidebar'（等价 stampSidebar）。

用法：
  python tools/preview_plugin.py --client plugin/client.js
  python tools/preview_plugin.py --client plugin/client.js --url http://127.0.0.1:60811 --scheme dark
截图落在 shots/preview-<scheme>[-stamped].png。

注意：这是只读预演，只影响本次 playwright 页面，不改 profile、不装插件。
"""
import argparse
import json
import os
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

import gui_auth  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

ROOT = HERE.parent
SHOTS = ROOT / "shots"

PREVIEW_JS = r"""
([css, tokens, mode, stamp]) => {
  let style = document.querySelector('style[data-plugin-css="nightcord-at-25/patches.css"]');
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('data-plugin-css', 'nightcord-at-25/patches.css');
    style.textContent = css;
    document.head.appendChild(style);
  }
  const body = document.body;
  body.toggleAttribute('data-ds-dark-theme', mode === 'dark');
  for (const [name, pair] of Object.entries(tokens)) body.style.setProperty(name, pair[mode]);

  const sidebar = document.querySelector("[data-slot='sidebar']");
  if (stamp && sidebar && !sidebar.hasAttribute('data-dsh-surface')) {
    sidebar.setAttribute('data-dsh-surface', 'sidebar');
    sidebar.setAttribute('data-nightcord-stamped', 'true');
  }

  const cs = getComputedStyle(body);
  const drag = document.querySelector("[data-window-drag='true']");
  let inline = 0;
  for (const prop of body.style) if (prop.startsWith('--dsw-')) inline += 1;
  return {
    scheme: mode,
    stamped: !!document.querySelector("[data-dsh-surface='sidebar']"),
    inlineTokens: inline,
    rules: style.sheet ? style.sheet.cssRules.length : -1,
    bgBase: cs.getPropertyValue('--dsw-alias-bg-base').trim(),
    sidebarFill: cs.getPropertyValue('--dsw-specific-sidebar-fill').trim(),
    bodyBg: cs.backgroundColor,
    bodyColor: cs.color,
    rootBg: getComputedStyle(document.getElementById('root')).backgroundColor,
    shikiBg: cs.getPropertyValue('--shiki-background').trim(),
    motifContent: drag ? getComputedStyle(drag, '::after').content : null,
  };
}
"""


def load_payload(client: Path):
    text = client.read_text(encoding="utf-8")
    decoder = json.JSONDecoder()
    at = text.index("const TOKENS = ") + len("const TOKENS = ")
    tokens, _ = decoder.raw_decode(text, at)
    at = text.index("const PATCHES_CSS = ") + len("const PATCHES_CSS = ")
    css, _ = decoder.raw_decode(text, at)
    return tokens, css


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--client", default=str(ROOT / "plugin" / "client.js"))
    parser.add_argument("--url", default=os.environ.get("DSH_GUI_URL", "http://127.0.0.1:55626"))
    parser.add_argument("--scheme", choices=["dark", "light"], default="dark")
    args = parser.parse_args()

    client = Path(args.client)
    if not client.is_file():
        raise SystemExit(f"client.js 不存在：{client}（先跑 tools/build_plugin.py）")
    tokens, css = load_payload(client)
    print(f"payload: {len(tokens)} tokens / {len(css)} css chars")

    SHOTS.mkdir(exist_ok=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        context = browser.new_context(viewport={"width": 1440, "height": 900})
        gui_auth.add_auth_cookie(context, args.url)
        page = context.new_page()
        page.goto(args.url, wait_until="domcontentloaded", timeout=60000)
        page.wait_for_selector("[data-slot='sidebar']", timeout=60000)
        page.wait_for_timeout(2500)

        plain = page.evaluate(PREVIEW_JS, [css, tokens, args.scheme, False])
        print("without stamp:", json.dumps(plain, ensure_ascii=False))
        page.screenshot(path=str(SHOTS / f"preview-{args.scheme}.png"))

        stamped = page.evaluate(PREVIEW_JS, [css, tokens, args.scheme, True])
        print("with stamp:   ", json.dumps(stamped, ensure_ascii=False))
        page.screenshot(path=str(SHOTS / f"preview-{args.scheme}-stamped.png"))
        browser.close()

    ok = (stamped["inlineTokens"] == len(tokens)
          and stamped["bodyBg"] == "rgba(0, 0, 0, 0)"
          and stamped["stamped"]
          and plain["motifContent"] in ("none", "normal", None)
          and stamped["motifContent"] not in ("none", "normal", None))
    print("[OK]" if ok else "[CHECK]",
          "motif hidden before stamp / shown after; body bg transparent; token count matches")
    return 0 if ok else 2


if __name__ == "__main__":
    raise SystemExit(main())
