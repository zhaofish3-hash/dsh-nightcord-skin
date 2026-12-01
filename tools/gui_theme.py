#!/usr/bin/env python3
"""gui_theme.py — 宿主明暗主题切换 helper（playwright，P2 live 实测路径）。

路径（docs/design-facts.md §P2.1.1，DSH 0.2.2-rc.5 + skin-center 0.4.22 实测）：
  左下角「账号菜单」→ 菜单项「设置」→ 设置左栏「通用设置」→ 右栏「外观」→ 浅色 / 深色
点完立即生效（不用关弹窗），判定看 `html[data-ds-theme-source]` + body 是否带
`data-ds-dark-theme`。

用法（被 dump_tokens.py / gui_shot.py 复用）：
  import gui_theme
  gui_theme.dismiss_welcome(page)
  changed = gui_theme.set_theme(page, "light")   # 切到浅色并校验
  gui_theme.set_theme(page, "dark")              # 用完必须切回深色

注意：主题是服务端保存的全局状态；P2 所有实测/截图跑完必须留在深色。
"""

from __future__ import annotations

THEME_LABELS = {"light": "浅色", "dark": "深色"}

READ_THEME_JS = r"""() => {
  const html = document.documentElement;
  const body = document.body;
  const inline = html.getAttribute('style') || '';
  const m = inline.match(/color-scheme:\s*([^;]+)/);
  return {
    source: html.getAttribute('data-ds-theme-source'),
    inlineColorScheme: m ? m[1].trim() : null,
    darkAttr: body ? body.hasAttribute('data-ds-dark-theme') : null,
    colorScheme: getComputedStyle(html).colorScheme,
    matchDark: matchMedia('(prefers-color-scheme: dark)').matches,
  };
}"""


def read_theme(page) -> dict:
    """读当前宿主主题状态（data-ds-theme-source / body attr / computed color-scheme）。"""
    return page.evaluate(READ_THEME_JS)


def dismiss_welcome(page) -> bool:
    """首次运行欢迎弹窗「继续」：挡住左下角账号菜单，切主题前先关掉。"""
    try:
        btn = page.get_by_role("button", name="继续")
        if btn.count() and btn.first.is_visible():
            btn.first.click()
            page.wait_for_timeout(600)
            return True
    except Exception:  # noqa: BLE001
        pass
    return False


def open_settings(page, settle_ms: int = 1200) -> None:
    """账号菜单 → 设置 → 通用设置（右栏即「外观」区）。"""
    page.get_by_role("button", name="账号菜单").first.click()
    page.wait_for_timeout(700)
    page.get_by_role("menuitem", name="设置", exact=False).first.click()
    page.wait_for_timeout(settle_ms)
    page.get_by_role("button", name="通用设置", exact=False).first.click()
    page.wait_for_timeout(900)


def close_settings(page) -> None:
    try:
        btn = page.get_by_role("button", name="关闭").first
        if btn.is_visible():
            btn.click()
            page.wait_for_timeout(600)
            return
    except Exception:  # noqa: BLE001
        pass
    try:
        page.keyboard.press("Escape")
        page.wait_for_timeout(500)
    except Exception:  # noqa: BLE001
        pass


def set_theme(page, theme: str, log=print) -> bool:
    """切到 light/dark 并校验；已是目标主题则不动。返回是否真的点了切换。

    失败抛 RuntimeError（调用方据此恢复/报错）。
    """
    if theme not in THEME_LABELS:
        raise ValueError(f"theme 必须是 {sorted(THEME_LABELS)}，实际 {theme!r}")
    want_dark = theme == "dark"
    state = read_theme(page)
    if state.get("source") == theme and state.get("darkAttr") == want_dark:
        log(f"     [theme] 已是 {theme}（source={state.get('source')!r}）")
        return False
    log(f"     [theme] 切 {theme}：{state.get('source')!r} → 目标 {theme!r}")
    open_settings(page)
    page.get_by_role("button", name=THEME_LABELS[theme], exact=True).first.click()
    page.wait_for_timeout(1500)
    close_settings(page)
    page.wait_for_timeout(400)
    state = read_theme(page)
    ok = state.get("source") == theme and state.get("darkAttr") == want_dark
    if not ok:
        raise RuntimeError(
            f"切主题失败：期望 {theme}，实际 source={state.get('source')!r} "
            f"darkAttr={state.get('darkAttr')!r} colorScheme={state.get('colorScheme')!r}"
        )
    log(f"     [theme] 已生效 {theme}（html color-scheme={state.get('colorScheme')!r}）")
    return True
