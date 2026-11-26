# WCAG 对比度验收 20261127-045844
- 被测快照：`D:\remove\.team\verifier\reports\round-final/tokens-final.json`  skin='nightcord-at-25' dark=True
- 基线快照：`D:\remove\.team\verifier\tools\..\data\tokens-default-dark.json`
- 阈值：正文 4.5:1；大字/图标/信息性边界 3.0:1
- 汇总：required-fail=0 / pass=40 / observe=2 / skip=0；基线自身 required 违规 3 条；劣化于基线 17 条

## required 失败（无）

## observe（官方默认即不达标/豁免项，只记录）
- `observe.borderL4` 1.22 < 3.0 | 基线 1.92（最重装饰边框（非必要边界））
- `observe.borderL3` 1.12 < 3.0 | 基线 1.67（面板边框（非必要边界））

## 劣化于基线
- `text.primary.base` 17.45 → 17.10（基线 17.45）
- `text.secondary.base` 12.11 → 11.81（基线 12.11）
- `text.tertiary.base` 8.54 → 7.03（基线 8.54）
- `text.onButtonFill` 18.08 → 5.31（基线 18.08）
- `text.link.base` 7.83 → 7.20（基线 7.83）
- `large.stateSuccess` 8.00 → 6.57（基线 8.0）
- `large.stateError` 5.55 → 5.21（基线 5.55）
- `large.stateDone` 6.70 → 6.57（基线 6.7）
- `large.icon` 6.53 → 6.26（基线 6.53）
- `large.focusRing.layer1` 15.03 → 5.42（基线 15.03）
- `large.focusRing.layer2` 13.34 → 5.11（基线 13.34）
- `large.focusRing.base` 17.45 → 5.73（基线 17.45）
- `large.brandOnBase` 17.45 → 3.22（基线 17.45）
- `accent.onBgBase` 5.42 → 3.22（基线 5.42）
- `accent.buttonInfoFill` 7.83 → 3.22（基线 7.83）
- `observe.borderL4` 1.92 → 1.22（基线 1.92）
- `observe.borderL3` 1.67 → 1.12（基线 1.67）

## 全部配对
| id | policy | fg token | bg token | ratio | ≥ | baseline | status |
|---|---|---|---|---|---|---|---|
| `text.primary.base` | required | `--dsw-alias-label-primary` | `--dsw-alias-bg-base` | 17.10 | 4.5 | 17.45 | pass |
| `text.primary.layer1` | required | `--dsw-alias-label-primary` | `--dsw-alias-bg-layer-1` | 16.15 | 4.5 | 15.03 | pass |
| `text.primary.layer2` | required | `--dsw-alias-label-primary` | `--dsw-alias-bg-layer-2` | 15.23 | 4.5 | 13.34 | pass |
| `text.primary.layer3` | required | `--dsw-alias-label-primary` | `--dsw-alias-bg-layer-3` | 14.03 | 4.5 | 11.57 | pass |
| `text.secondary.base` | required | `--dsw-alias-label-secondary` | `--dsw-alias-bg-base` | 11.81 | 4.5 | 12.11 | pass |
| `text.secondary.layer1` | required | `--dsw-alias-label-secondary` | `--dsw-alias-bg-layer-1` | 11.16 | 4.5 | 10.42 | pass |
| `text.tertiary.base` | required | `--dsw-alias-label-tertiary` | `--dsw-alias-bg-base` | 7.03 | 4.5 | 8.54 | pass |
| `text.caption.layer1` | required | `--dsw-alias-label-caption` | `--dsw-alias-bg-layer-1` | 4.87 | 4.5 | 4.24 | pass |
| `text.onButtonFill` | required | `--dsw-alias-label-primary-foreground` | `--dsw-alias-button-primary-fill` | 5.31 | 4.5 | 18.08 | pass |
| `text.link.base` | required | `--dsw-alias-link` | `--dsw-alias-bg-base` | 7.20 | 4.5 | 7.83 | pass |
| `text.link.layer1` | required | `--dsw-alias-link` | `--dsw-alias-bg-layer-1` | 6.80 | 4.5 | 6.75 | pass |
| `text.codeBlock` | required | `--dsw-alias-label-primary` | `--dsw-alias-markdown-code-block` | 16.64 | 4.5 | 16.47 | pass |
| `text.inlineCode` | required | `--dsw-alias-label-primary` | `--dsw-alias-markdown-inline-code` | 16.18 | 4.5 | 13.92 | pass |
| `text.sidebar` | required | `--dsw-alias-label-secondary` | `--dsw-specific-sidebar-fill` | 11.55 | 4.5 | 11.43 | pass |
| `text.sidebarPrimary` | required | `--dsw-alias-label-primary` | `--dsw-specific-sidebar-fill` | 16.73 | 4.5 | 16.47 | pass |
| `text.input` | required | `--dsw-alias-label-primary` | `--dsw-specific-input-major` | 16.15 | 4.5 | 13.34 | pass |
| `text.menu` | required | `--dsw-alias-label-primary` | `--dsw-specific-menu` | 16.15 | 4.5 | 14.28 | pass |
| `text.tooltip` | required | `--dsw-alias-label-primary` | `--dsw-alias-tooltip-bg` | 14.03 | 4.5 | 9.18 | pass |
| `text.toast` | required | `--dsw-alias-toast-label` | `--dsw-alias-toast-bg` | 14.03 | 4.5 | 9.59 | pass |
| `text.menuSurface` | required | `--dsw-alias-label-primary` | `--dsw-menu-surface-fill` | 14.50 | 4.5 | 14.28 | pass |
| `text.hovercard` | required | `--dsw-alias-label-primary` | `--dsw-hovercard-bg` | 15.23 | 4.5 | 13.34 | pass |
| `text.hovercardSecondary` | required | `--dsw-alias-label-secondary` | `--dsw-hovercard-bg` | 10.52 | 4.5 | 9.25 | pass |
| `text.bubble` | required | `--dsw-alias-label-primary` | `--dsw-specific-bubble` | 16.15 | 4.5 | 13.34 | pass |
| `text.bubbleHighlight` | required | `--dsw-alias-label-primary` | `--dsw-specific-bubble-highlight` | 15.23 | 4.5 | 9.18 | pass |
| `large.stateSuccess` | required | `--dsw-alias-state-success-primary` | `--dsw-alias-bg-base` | 6.57 | 3.0 | 8.00 | pass |
| `large.stateError` | required | `--dsw-alias-state-error-primary` | `--dsw-alias-bg-base` | 5.21 | 3.0 | 5.55 | pass |
| `large.stateWarn` | required | `--dsw-alias-state-warn-primary` | `--dsw-alias-bg-base` | 8.52 | 3.0 | 8.49 | pass |
| `large.stateDone` | required | `--dsw-alias-state-done-primary` | `--dsw-alias-bg-base` | 6.57 | 3.0 | 6.70 | pass |
| `large.sidebarNavActive` | required | `--dsw-specific-sidebar-nav-item-active-accent` | `--dsw-specific-sidebar-nav-item-active` | 3.09 | 3.0 | 1.26 | pass |
| `large.icon` | required | `--dsw-alias-label-tertiary` | `--dsw-alias-bg-layer-2` | 6.26 | 3.0 | 6.53 | pass |
| `large.iconOnButton` | required | `--dsw-alias-label-secondary` | `--dsw-alias-button-elevated-fill` | 10.52 | 3.0 | 6.37 | pass |
| `large.focusRing.layer1` | required | `--dsw-focus-ring-color` | `--dsw-alias-bg-layer-1` | 5.42 | 3.0 | 15.03 | pass |
| `large.focusRing.layer2` | required | `--dsw-focus-ring-color` | `--dsw-alias-bg-layer-2` | 5.11 | 3.0 | 13.34 | pass |
| `large.focusRing.base` | required | `--dsw-focus-ring-color` | `--dsw-alias-bg-base` | 5.73 | 3.0 | 17.45 | pass |
| `large.brandOnBase` | required | `--dsw-alias-brand-primary` | `--dsw-alias-bg-base` | 3.22 | 3.0 | 17.45 | pass |
| `accent.onBgBase` | required | `--dsw-alias-brand-primary-new-colorprimary-new-color` | `--dsw-alias-bg-base` | 3.22 | 3.0 | 5.42 | pass |
| `accent.buttonInfoFill` | required | `--dsw-alias-button-info-fill` | `--dsw-alias-bg-base` | 3.22 | 3.0 | 7.83 | pass |
| `accent.sidebarNavAccent` | required | `--dsw-specific-sidebar-nav-item-active-accent` | `--dsw-alias-bg-base` | 3.22 | 3.0 | 1.51 | pass |
| `observe.dimmed` | observe | `--dsw-alias-label-dimmed` | `--dsw-alias-bg-layer-1` | 3.61 | 3.0 | 1.64 | pass |
| `observe.interactiveHover` | observe | `--dsw-alias-label-primary` | `--dsw-alias-interactive-bg-hover-solid` | 14.03 | 4.5 | 11.57 | pass |
| `observe.borderL4` | observe | `--dsw-alias-border-l4` | `--dsw-alias-bg-layer-1` | 1.22 | 3.0 | 1.92 | observe |
| `observe.borderL3` | observe | `--dsw-alias-border-l3` | `--dsw-alias-bg-layer-2` | 1.12 | 3.0 | 1.67 | observe |
