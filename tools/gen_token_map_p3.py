# -*- coding: utf-8 -*-
"""P3 · Nightcord 实测色板落地：把 docs/token-map.json 的 dark 值改写为官方紫阶。

⚠️ **P3 一次性脚本，已归档，勿重跑。** 本文件是 token-map 的第二个作者口：重跑会用
P3 当时的 dark 值覆盖整份 token-map，把之后所有手改（如 0.4.1 的 focus 环 #D9CCFF）
抹回去。改色只走 docs/token-map.json（或用 tools/gen_skin_css.py 重生成 skin.css）。

依据（全部为官方画面像素采样，见 docs/design-facts.md §P3.1）：
  P700 #3E365A 侧栏/标题栏/输入条   P600 #4F4869 消息区/选中填充
  P500 #575170 hover 面            P400 #6B6680 浮起层/文件卡/菜单/toast
  P300 #8C86A2 图形专用             P200 #BCB8CC 时间戳/分组标题
  P100 #D7D4E2 正文/成员名          P50  #F1EFF5 标题/选中态文字

用法：
  python tools/gen_token_map_p3.py            # 改写 token-map.json 的 dark 值
  python tools/gen_token_map_p3.py --report   # 只打印 WCAG 实算表，不写盘
"""
import json
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MAP = ROOT / "docs" / "token-map.json"

# ── 角色 → dark 新值 ───────────────────────────────────────────────────────────
# 键 = token-map.json 的 role 字段；值 = 新 dark 值（#rrggbb / #rrggbbaa）
DARK_ROLE = {
    # 面（官方窗口：侧栏/标题栏/输入条 = P700，消息区 = P600）
    "bg-canvas": "#4F4869",
    "bg-canvas / α 40%": "#4F486966",
    "bg-canvas / α 50%": "#4F486980",
    "bg-canvas / α 60%": "#4F486999",
    "bg-canvas / α 65%": "#4F4869A6",
    "bg-canvas / α 80%": "#4F4869CC",
    "bg-wall": "#3E365A",
    "bg-wall / α 95%": "#6B6680F2",
    "bg-1": "#3E365A",
    "bg-1 / α 0%": "#3E365A00",
    "bg-1 / α 90%": "#3E365AE6",
    "bg-2": "#575170",
    "bg-3": "#6B6680",
    "bg-3 / α 90%": "#6B6680E6",
    "bg-4": "#6B6680",
    # 字（官方：正文白、成员名 P100、时间戳 P200、分组标题 P200）
    "ink-1": "#FFFFFF",
    "ink-1 on accent（light: #FFFFFF）": "#FFFFFF",
    "ink-2": "#E4E1EE",
    "ink-3": "#D7D4E2",
    "ink-3 / α 12%": "#D7D4E21F",
    "ink-3 / α 14%": "#D7D4E224",
    "ink-3 / α 18%": "#D7D4E22E",
    "ink-3 / α 1a": "#D7D4E21A",
    "ink-3 / α 30%": "#D7D4E24D",
    "ink-3 / α 3d": "#D7D4E23D",
    "ink-caption": "#C1BDD0",
    "ink-4": "#9C96B2",
    "ink-mid": "#C9C4D8",
    "ink-bluish": "#CBB4E4",
    # 强调（#884499 冻结不变；ink 档按新底色提亮以守住 4.5:1）
    "accent": "#884499",
    "accent-hover": "#9A55B0",
    "accent-ink": "#D9B0E6",
    "accent / α 8%": "#4F4869",
    "accent / α 12%": "#8844991F",
    "accent / α 14%": "#88449924",
    "accent / α 16%": "#88449929",
    "accent / α 18%": "#8844992E",
    "accent / α 20%": "#88449933",
    "accent / α 30%": "#8844994D",
    "accent / α 35%": "#88449959",
    "accent / α 47": "#88449947",
    # 线（官方：线框是这个界面的原生语言；dark 必须用浅色墨，旧的 #2A2440 在暗底上等于隐形）
    "line": "#BCB8CC",
    "line / α 30%": "#BCB8CC4D",
    "line / α 45%": "#BCB8CC73",
    "line / α 60%": "#BCB8CC99",
    "line / α 80%": "#BCB8CCA6",
    "inverted 面上的文字": "#3E365A",
    "inverted 面上的线": "#3E365A",
    "inverted 面上的线 2": "#4F4869",
    "link": "#D2B4F5",
    # 状态（暗底上原值不过 3:1，整体提亮到正文级）
    "error": "#F5AFA3",
    "error / α 14%": "#F5AFA324",
    "error / α 16%": "#F5AFA329",
    "error / α 18%": "#F5AFA32E",
    "success": "#9BCF9E",
    "success / α 14%": "#9BCF9E24",
    "success / α 20%": "#9BCF9E33",
    "warn": "#E2C87E",
    "warn / α 14%": "#E2C87E24",
    "warn / α 20%": "#E2C87E33",
    "warn-label": "#E8D49E",
    # 例外组：两主题同值，**不得改**
    "代码块底（两主题同深，例外）": "#0D0817",
    "自定 #0d0817": "#0D0817",
    "自定 #170e28": "#170E28",
    "自定 #13241c": "#13241C",
    "自定 #182b22": "#182B22",
    "自定 #241419": "#241419",
    "自定 #2b181d": "#2B181D",
    "键盘焦点环（light #9B6BFF / dark #D9CCFF）": "#D9CCFF",  # 0.4.1 起 dark 单独值
    "toast 底（两主题同深，例外）": "#6B6680",
    "toast 文字（深底上的浅字，两主题同值）": "#FFFFFF",
    "tooltip 底（两主题同深，例外）": "#191528",
    "hovercard 底（两主题同深，例外）": "#191528",
    "渐变色标（位置沿用官方，仅换色；角色见说明）": None,   # 保持原值
    "—": None,
}

# ── 个别 token 覆盖（角色分组无法区分语义时）───────────────────────────────
DARK_OVERRIDE = {
    # 官方按下态：黑 12% 叠 P700 = #383151（不是强调色半透明）
    "--dsw-alias-interactive-bg-active": "#383151",
    # 侧栏选中项：官方实测选中填充 = P600 #4F4869
    "--dsw-specific-sidebar-nav-item-active": "#4F4869",
    # 占位文字：官方 P200（对 P700 输入条 4.68:1）
    "--dsw-alias-markdown-placeholder": "#A9A3BE",
    # tooltip 键帽 = 底色，不是线
    "--dsw-alias-tooltip-key-bg": "#4F4869",
    # 官方 toast 底 = P400（暗色主题下不再是「深底」，故 toast 文字提为纯白）
    "--dsw-alias-toast-bg": "#6B6680",
    "--dsw-alias-toast-label": "#FFFFFF",
    "--dsw-alias-tooltip-bg": "#191528",
    "--dsw-hovercard-bg": "#191528",
    "--dsw-menu-surface-fill": "#6B6680E6",
    # 品牌强调文字（对 P600 4.57:1）
    "--dsw-alias-brand-text": "#D9B0E6",
    "--dsw-alias-link": "#D2B4F5",
    "--dsw-alias-markdown-citation": "#D9B0E6",
    "--dsw-alias-label-deep-diving": "#D9B0E6",
    "--dsw-alias-label-deep-diving-shimmer": "#D9B0E6",
    # 文件卡/浮起层 = 官方 P400
    "--dsw-alias-bg-layer-3": "#6B6680",
    "--dsw-alias-bg-layer-4": "#6B6680",
}

# ── light：只改「选中态 = 整条填充」这一条语法（官方 A-03）────────────────
LIGHT_OVERRIDE = {
    "--dsw-alias-interactive-bg-hover": "#E0D9F0",
    "--dsw-specific-sidebar-nav-item-active": "#E0D9F0",
}


def _lum(c):
    def f(v):
        v /= 255.0
        return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
    return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2])


def ratio(fg, bg):
    l1, l2 = _lum(fg), _lum(bg)
    if l1 < l2:
        l1, l2 = l2, l1
    return (l1 + 0.05) / (l2 + 0.05)


def hex2rgb(h):
    h = h.lstrip("#")
    if len(h) == 8:
        h = h[:6]
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def report(m):
    d = {k: v["dark"] for k, v in m["tokens"].items()}
    P700, P600, P400, P500 = "#3E365A", "#4F4869", "#6B6680", "#575170"
    print("=== P3 dark WCAG 实算（门槛：正文 4.5 / UI 3）===")
    rows = [
        ("ink-1 正文", d["--dsw-alias-label-primary"], P600, 4.5),
        ("ink-1 on P700", d["--dsw-alias-label-primary"], P700, 4.5),
        ("ink-2", d["--dsw-alias-label-secondary"], P600, 4.5),
        ("ink-3", d["--dsw-alias-label-tertiary"], P600, 4.5),
        ("ink-caption", d["--dsw-alias-label-caption"], P600, 4.5),
        ("ink-caption on P700", d["--dsw-alias-label-caption"], P700, 4.5),
        ("ink-4 禁用", d["--dsw-alias-label-dimmed"], P600, 3.0),
        ("accent-ink", d["--dsw-alias-brand-text"], P600, 4.5),
        ("link", d["--dsw-alias-link"], P600, 4.5),
        ("error", d["--dsw-alias-label-error"], P600, 4.5),
        ("success", d["--dsw-alias-state-success-primary"], P600, 4.5),
        ("warn", d["--dsw-alias-state-warn-primary"], P600, 4.5),
        ("accent 白字", d["--dsw-alias-label-primary-foreground"], d["--dsw-alias-button-primary-fill"], 4.5),
        ("toast 文字 on P400", d["--dsw-alias-toast-label"], d["--dsw-alias-toast-bg"], 4.5),
        ("tooltip 文字 on P950", "#EDEAF7", d["--dsw-alias-tooltip-bg"], 4.5),
        ("选中填充 vs 侧栏", d["--dsw-alias-interactive-bg-hover"], P700, 1.0),
        ("画布 vs 侧栏", P600, P700, 1.0),
        ("文件卡 P400 vs 画布", P400, P600, 1.0),
        ("hover 面 P500 vs 画布", P500, P600, 1.0),
    ]
    for name, fg, bg, need in rows:
        r = ratio(hex2rgb(fg), hex2rgb(bg))
        flag = "OK " if r >= need else "!! "
        print(f"{flag}{name.ljust(22)} {fg} on {bg} = {r:.2f}:1 (需 {need})")


def main():
    m = json.loads(MAP.read_text(encoding="utf-8"))
    if "--report" in sys.argv:
        report(m)
        return 0
    changed = 0
    for name, t in m["tokens"].items():
        role = t.get("role", "")
        new = DARK_OVERRIDE.get(name, DARK_ROLE.get(role, ""))
        if new and new != t["dark"]:
            t["dark"] = new
            changed += 1
    for name, v in LIGHT_OVERRIDE.items():
        if name in m["tokens"] and m["tokens"][name]["light"] != v:
            m["tokens"][name]["light"] = v
            changed += 1
    m["version"] = "3.0"
    m.setdefault("changelog", [])
    if isinstance(m["changelog"], list):
        m["changelog"].append({
            "version": "3.0",
            "date": "2026-12-01",
            "what": "P3 · dark 色板重铸为官方实测紫阶（P700/P600/P500/P400 + P300/P200/P100/P50）；"
                    "dark 线色改用浅墨（原 #2A2440 在暗底上等于隐形）；选中态改整条填充；"
                    "状态色整体提亮到正文级；light 仅改选中填充。",
            "basis": "docs/design-facts.md §P3.1（官方画面像素采样），tools/gen_token_map_p3.py",
        })
    MAP.write_text(json.dumps(m, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"[P3] token-map.json 已改写 {changed} 处；版本 {m['version']}")
    report(m)
    return 0


if __name__ == "__main__":
    sys.exit(main())
