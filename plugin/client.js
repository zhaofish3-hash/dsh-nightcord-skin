/* 由 tools/build_plugin.py 生成，勿手改。
 * 源：docs/token-map.json（139 token）、skin/patches.css、skin/skin.css、
 *     plugin/src/runtime.js、plugin/src/client/{trigger,store-client,page}.js、
 *     plugin/src/client/page.css、plugin/src/client/assets/*
 * dsh-skin-nightcord-at-25@1.1.0
 */
(function () {
  'use strict';
  const PLUGIN_VERSION = "1.1.0";
  const TOKENS = {
  "--dsw-alias-bg-base": {
    "light": "#F5F5F9",
    "dark": "#4F4869"
  },
  "--dsw-alias-bg-layer-1": {
    "light": "#FAF9FD",
    "dark": "#3E365A"
  },
  "--dsw-alias-bg-layer-2": {
    "light": "#FFFFFF",
    "dark": "#575170"
  },
  "--dsw-alias-bg-layer-3": {
    "light": "#FFFFFF",
    "dark": "#6B6680"
  },
  "--dsw-alias-bg-module-platform": {
    "light": "#FAF9FD",
    "dark": "#3E365A"
  },
  "--dsw-alias-bg-overlay": {
    "light": "#EFEDF5F2",
    "dark": "#6B6680F2"
  },
  "--dsw-alias-bg-mask-1": {
    "light": "#2A2440CC",
    "dark": "#4F4869CC"
  },
  "--dsw-alias-bg-mask-2": {
    "light": "#2A244099",
    "dark": "#4F486999"
  },
  "--dsw-alias-bg-mask-3": {
    "light": "#2A244066",
    "dark": "#4F486966"
  },
  "--dsw-alias-bg-mask-drop": {
    "light": "#2A244080",
    "dark": "#4F486980"
  },
  "--dsw-alias-bg-mask-photo": {
    "light": "#2A2440A6",
    "dark": "#4F4869A6"
  },
  "--dsw-alias-bg-multi-select": {
    "light": "#8844994D",
    "dark": "#8844994D"
  },
  "--dsw-alias-bg-skeleton": {
    "light": "#2A24401F",
    "dark": "#D7D4E21F"
  },
  "--dsw-alias-label-primary": {
    "light": "#2A2440",
    "dark": "#FFFFFF"
  },
  "--dsw-alias-label-secondary": {
    "light": "#4A4362",
    "dark": "#E4E1EE"
  },
  "--dsw-alias-label-tertiary": {
    "light": "#6A6284",
    "dark": "#D7D4E2"
  },
  "--dsw-alias-label-caption": {
    "light": "#6F6787",
    "dark": "#C1BDD0"
  },
  "--dsw-alias-label-dimmed": {
    "light": "#857E9B",
    "dark": "#9C96B2"
  },
  "--dsw-alias-label-primary-dimmed": {
    "light": "#3D3556",
    "dark": "#C9C4D8"
  },
  "--dsw-alias-label-primary-foreground": {
    "light": "#FFFFFF",
    "dark": "#FFFFFF"
  },
  "--dsw-alias-label-primary-inverted": {
    "light": "#F5F5F9",
    "dark": "#3E365A"
  },
  "--dsw-alias-label-primary-bluish": {
    "light": "#5B4A80",
    "dark": "#CBB4E4"
  },
  "--dsw-alias-brand-text": {
    "light": "#7E3F91",
    "dark": "#D9B0E6"
  },
  "--dsw-alias-markdown-placeholder": {
    "light": "#6F6787",
    "dark": "#A9A3BE"
  },
  "--dsw-alias-border-l1": {
    "light": "#2A24404D",
    "dark": "#BCB8CC4D"
  },
  "--dsw-alias-border-l2": {
    "light": "#2A244073",
    "dark": "#BCB8CC73"
  },
  "--dsw-alias-border-l2-darkmode-thin": {
    "light": "#2A24404D",
    "dark": "#BCB8CC4D"
  },
  "--dsw-alias-border-l3": {
    "light": "#2A244099",
    "dark": "#BCB8CC99"
  },
  "--dsw-alias-border-l4": {
    "light": "#2A2440CC",
    "dark": "#BCB8CCA6"
  },
  "--dsw-alias-border-inverted": {
    "light": "#FFFFFF",
    "dark": "#3E365A"
  },
  "--dsw-alias-border-inverted2": {
    "light": "#F5F5F9",
    "dark": "#4F4869"
  },
  "--dsw-alias-button-primary-fill": {
    "light": "#884499",
    "dark": "#884499"
  },
  "--dsw-alias-button-primary-hover": {
    "light": "#9A55B0",
    "dark": "#9A55B0"
  },
  "--dsw-alias-button-primary-dimmed": {
    "light": "#88449959",
    "dark": "#88449959"
  },
  "--dsw-alias-button-ghost-active-border": {
    "light": "#8844994D",
    "dark": "#8844994D"
  },
  "--dsw-alias-button-ghost-active-fill": {
    "light": "#8844991F",
    "dark": "#8844991F"
  },
  "--dsw-alias-button-ghost-active-hover": {
    "light": "#8844992E",
    "dark": "#8844992E"
  },
  "--dsw-alias-button-info-fill": {
    "light": "#884499",
    "dark": "#884499"
  },
  "--dsw-alias-button-info-hover": {
    "light": "#9A55B0",
    "dark": "#9A55B0"
  },
  "--dsw-alias-button-contrast-fill": {
    "light": "#2A2440",
    "dark": "#FFFFFF"
  },
  "--dsw-alias-button-elevated-fill": {
    "light": "#FFFFFF",
    "dark": "#575170"
  },
  "--dsw-alias-button-floating-fill": {
    "light": "#FFFFFF",
    "dark": "#575170"
  },
  "--dsw-alias-button-floating-hover": {
    "light": "#F1EFF6",
    "dark": "#6B6680"
  },
  "--dsw-alias-button-tool-bar-fill": {
    "light": "#FFFFFF",
    "dark": "#3E365A"
  },
  "--dsw-alias-button-tool-bar-fill-invisible": {
    "light": "#FFFFFF00",
    "dark": "#3E365A00"
  },
  "--dsw-alias-button-tool-bar-hover": {
    "light": "#F1EFF6",
    "dark": "#6B6680"
  },
  "--dsw-specific-bubble": {
    "light": "#FAF9FD",
    "dark": "#3E365A"
  },
  "--dsw-specific-bubble-highlight": {
    "light": "#FFFFFF",
    "dark": "#575170"
  },
  "--dsw-specific-input-major": {
    "light": "#FAF9FD",
    "dark": "#3E365A"
  },
  "--dsw-specific-login-input": {
    "light": "#FAF9FD",
    "dark": "#3E365A"
  },
  "--dsw-specific-menu": {
    "light": "#FAF9FD",
    "dark": "#3E365A"
  },
  "--dsw-specific-selector": {
    "light": "#FFFFFF",
    "dark": "#575170"
  },
  "--dsw-specific-sidebar-fill": {
    "light": "#EFEDF5",
    "dark": "#3E365A"
  },
  "--dsw-specific-sidebar-nav-item-active": {
    "light": "#E0D9F0",
    "dark": "#4F4869"
  },
  "--dsw-specific-sidebar-nav-item-active-accent": {
    "light": "#884499",
    "dark": "#884499"
  },
  "--dsw-specific-tip": {
    "light": "#8844991F",
    "dark": "#8844991F"
  },
  "--dsw-hovercard-bg": {
    "light": "#1B1030",
    "dark": "#191528"
  },
  "--dsw-alias-markdown-code-block": {
    "light": "#0D0817",
    "dark": "#0D0817"
  },
  "--dsw-alias-markdown-code-block-banner": {
    "light": "#170E28",
    "dark": "#170E28"
  },
  "--dsw-alias-markdown-code-segment-selected": {
    "light": "#1B1030",
    "dark": "#575170"
  },
  "--dsw-alias-markdown-code-segment-unselected": {
    "light": "#9C93B82E",
    "dark": "#D7D4E22E"
  },
  "--dsw-alias-markdown-inline-code": {
    "light": "#88449929",
    "dark": "#88449929"
  },
  "--dsw-alias-markdown-tag": {
    "light": "#88449933",
    "dark": "#88449933"
  },
  "--dsw-alias-markdown-citation": {
    "light": "#7E3F91",
    "dark": "#D9B0E6"
  },
  "--dsw-alias-state-business-primary": {
    "light": "#884499",
    "dark": "#884499"
  },
  "--dsw-alias-state-business-tertiary": {
    "light": "#88449929",
    "dark": "#88449929"
  },
  "--dsw-alias-state-error-primary": {
    "light": "#B04A3E",
    "dark": "#F5AFA3"
  },
  "--dsw-alias-state-error-secondary": {
    "light": "#B04A3E2E",
    "dark": "#F5AFA32E"
  },
  "--dsw-alias-state-success-primary": {
    "light": "#4E7D52",
    "dark": "#9BCF9E"
  },
  "--dsw-alias-state-success-secondary": {
    "light": "#4E7D5233",
    "dark": "#9BCF9E33"
  },
  "--dsw-alias-state-success-tertiary": {
    "light": "#4E7D5224",
    "dark": "#9BCF9E24"
  },
  "--dsw-alias-state-warn-primary": {
    "light": "#8A6E2F",
    "dark": "#E2C87E"
  },
  "--dsw-alias-state-warn-secondary": {
    "light": "#8A6E2F33",
    "dark": "#E2C87E33"
  },
  "--dsw-alias-state-warn-tertiary": {
    "light": "#8A6E2F24",
    "dark": "#E2C87E24"
  },
  "--dsw-alias-state-warn-label": {
    "light": "#7A611F",
    "dark": "#E8D49E"
  },
  "--dsw-alias-toast-bg": {
    "light": "#241838",
    "dark": "#6B6680"
  },
  "--dsw-alias-tooltip-bg": {
    "light": "#241838",
    "dark": "#191528"
  },
  "--dsw-alias-interactive-bg-hover": {
    "light": "#E0D9F0",
    "dark": "#4F4869"
  },
  "--dsw-alias-interactive-bg-active": {
    "light": "#88449924",
    "dark": "#383151"
  },
  "--dsw-alias-interactive-bg-hover-accent": {
    "light": "#88449924",
    "dark": "#88449924"
  },
  "--dsw-alias-interactive-bg-hover-danger": {
    "light": "#B04A3E29",
    "dark": "#F5AFA329"
  },
  "--dsw-alias-interactive-bg-hover-solid": {
    "light": "#F1EFF6",
    "dark": "#6B6680"
  },
  "--dsw-alias-scrollbar-bg-l1": {
    "light": "#2A24401A",
    "dark": "#D7D4E21A"
  },
  "--dsw-alias-scrollbar-bg-l2": {
    "light": "#2A244024",
    "dark": "#D7D4E224"
  },
  "--dsw-alias-scrollbar-hover-l1": {
    "light": "#2A24403D",
    "dark": "#D7D4E23D"
  },
  "--dsw-alias-scrollbar-hover-l2": {
    "light": "#2A24404D",
    "dark": "#D7D4E24D"
  },
  "--dsw-alias-brand-primary": {
    "light": "#884499",
    "dark": "#884499"
  },
  "--dsw-alias-brand-primary-invert": {
    "light": "#F5F5F9",
    "dark": "#4F4869"
  },
  "--dsw-alias-brand-primary-new-colorprimary-new-color": {
    "light": "#884499",
    "dark": "#884499"
  },
  "--dsw-menu-surface-fill": {
    "light": "#FFFFFFE6",
    "dark": "#6B6680E6"
  },
  "--dsw-gradient-onboarding-blue-stops": {
    "light": "#C3A6D8 18.75%, #B98BC9 51.78%, #E4D0EC 86.252%, #C3A6D8",
    "dark": "#6B3E7E 18.75%, #884499 51.78%, #B98BC9 86.252%, #6B3E7E"
  },
  "--dsw-gradient-onboarding-cyan-stops": {
    "light": "#D6C1E4 21.154%, #C3A6D8 50.954%, #B49FD0 85.326%, #D6C1E4",
    "dark": "#4A2C5A 21.154%, #6B3E7E 50.954%, #9C93B8 85.326%, #4A2C5A"
  },
  "--dsw-gradient-onboarding-violet-stops": {
    "light": "#DCC9E8 33.102%, #C3A6D8 50.954%, #B49FD0 85.326%, #DCC9E8",
    "dark": "#3B2350 33.102%, #6B3E7E 50.954%, #B49FD0 85.326%, #3B2350"
  },
  "--dsw-alias-code-diff-added": {
    "light": "#4E7D5224",
    "dark": "#9BCF9E24"
  },
  "--dsw-alias-code-diff-deleted": {
    "light": "#B04A3E24",
    "dark": "#F5AFA324"
  },
  "--dsw-alias-file-diff-added-bg": {
    "light": "#EAF4EC",
    "dark": "#13241C"
  },
  "--dsw-alias-file-diff-added-gutter": {
    "light": "#E3F0E6",
    "dark": "#182B22"
  },
  "--dsw-alias-file-diff-added-marker": {
    "light": "#4E7D52",
    "dark": "#9BCF9E"
  },
  "--dsw-alias-file-diff-deleted-bg": {
    "light": "#FBEAEA",
    "dark": "#241419"
  },
  "--dsw-alias-file-diff-deleted-gutter": {
    "light": "#F7E0DE",
    "dark": "#2B181D"
  },
  "--dsw-alias-file-diff-deleted-marker": {
    "light": "#B04A3E",
    "dark": "#F5AFA3"
  },
  "--dsw-alias-illustration-background": {
    "light": "#FFFFFF",
    "dark": "#575170"
  },
  "--dsw-alias-illustration-backing": {
    "light": "#F1EFF6",
    "dark": "#6B6680"
  },
  "--dsw-alias-illustration-detail": {
    "light": "#6A6284",
    "dark": "#D7D4E2"
  },
  "--dsw-alias-illustration-inset": {
    "light": "#FAF9FD",
    "dark": "#3E365A"
  },
  "--dsw-alias-illustration-shadow": {
    "light": "#2A244026",
    "dark": "#4F486966"
  },
  "--dsw-alias-illustration-surface": {
    "light": "#F1EFF6",
    "dark": "#6B6680"
  },
  "--dsw-alias-bg-document-preview": {
    "light": "#FFFFFF",
    "dark": "#575170"
  },
  "--dsw-alias-bg-document-selection": {
    "light": "#88449933",
    "dark": "#88449933"
  },
  "--dsw-alias-label-document-preview": {
    "light": "#4A4362",
    "dark": "#E4E1EE"
  },
  "--dsw-alias-menu-group-header-fill": {
    "light": "#FAF9FDE6",
    "dark": "#3E365AE6"
  },
  "--dsw-alias-menu-icon": {
    "light": "#4A4362",
    "dark": "#E4E1EE"
  },
  "--dsw-alias-settings-card-fill": {
    "light": "#FAF9FD",
    "dark": "#3E365A"
  },
  "--dsw-alias-settings-card-stroke": {
    "light": "#2A244029",
    "dark": "#BCB8CC"
  },
  "--dsw-alias-switch-thumb": {
    "light": "#FFFFFF",
    "dark": "#FFFFFF"
  },
  "--dsw-alias-onboarding-accent": {
    "light": "#884499",
    "dark": "#884499"
  },
  "--dsw-alias-onboarding-card-fill": {
    "light": "#FFFFFF",
    "dark": "#575170"
  },
  "--dsw-alias-onboarding-checkbox-border": {
    "light": "#884499",
    "dark": "#884499"
  },
  "--dsw-alias-onboarding-secondary-fill": {
    "light": "#FAF9FD",
    "dark": "#3E365A"
  },
  "--dsw-alias-label-error": {
    "light": "#B04A3E",
    "dark": "#F5AFA3"
  },
  "--dsw-alias-label-deep-diving": {
    "light": "#7E3F91",
    "dark": "#D9B0E6"
  },
  "--dsw-alias-label-deep-diving-shimmer": {
    "light": "#7E3F91",
    "dark": "#D9B0E6"
  },
  "--dsw-alias-label-shimmer": {
    "light": "#4A4362",
    "dark": "#E4E1EE"
  },
  "--dsw-alias-link": {
    "light": "#6B4FB8",
    "dark": "#D2B4F5"
  },
  "--dsw-alias-bg-layer-4": {
    "light": "#FFFFFF",
    "dark": "#6B6680"
  },
  "--dsw-alias-state-done-primary": {
    "light": "#4E7D52",
    "dark": "#9BCF9E"
  },
  "--dsw-alias-state-idle-primary": {
    "light": "#857E9B",
    "dark": "#9C96B2"
  },
  "--dsw-alias-toast-label": {
    "light": "#EDEAF7",
    "dark": "#FFFFFF"
  },
  "--dsw-alias-tooltip-key-bg": {
    "light": "#3B3352",
    "dark": "#4F4869"
  },
  "--dsw-alias-turn-trigger-bg": {
    "light": "#F1EEF7",
    "dark": "#0D0817"
  },
  "--dsw-alias-turn-trigger-bg-hover": {
    "light": "#88449924",
    "dark": "#88449924"
  },
  "--dsw-focus-ring-color": {
    "light": "#9B6BFF",
    "dark": "#D9CCFF"
  },
  "--dsw-mask-blur": {
    "light": "10px",
    "dark": "10px"
  },
  "--dsw-shadow-lv1": {
    "light": "0 1px 2px #2A244014",
    "dark": "0 1px 2px #00000059"
  },
  "--dsw-shadow-lv2": {
    "light": "0 4px 12px #2A24401A",
    "dark": "0 4px 12px #00000066"
  },
  "--dsw-shadow-lv3": {
    "light": "0 12px 32px #2A244024",
    "dark": "0 12px 32px #00000080"
  },
  "--dsw-shadow-lv1-blur": {
    "light": "3px",
    "dark": "3px"
  },
  "--dsw-linear-gradient-think": {
    "light": "linear-gradient(90deg, #8844994D 0%, #8844991F 100%)",
    "dark": "linear-gradient(90deg, #8844994D 0%, #8844991F 100%)"
  },
  "--dsw-linear-think-select": {
    "light": "#88449947",
    "dark": "#88449947"
  }
};
  const PATCHES_CSS = "/**\n * 25时·Nightcord见。— L3 patches（明暗双主题）。\n *\n * 只放 L1 token 覆盖不到的东西。加载器会把每条选择器强制 scope 到\n * html[data-dsh-skin=\"nightcord-at-25\"]，所以这里一律写“未加 scope”的裸选择器。\n *\n * 双主题写法（docs/design-facts.md §P2.5；P2 live 实测）：\n *   - 基础块 = light（裸选择器，加载器 clone 到 body）；\n *   - 覆盖块 = dark（选择器前加 body[data-ds-dark-theme]，紧跟基础块之后；\n *     经 loader scope 后只在暗色生效，特异度高于基础块）；\n *   - `var(--dsw-…)` 的规则一行不用改（token 已双值，见 skin.css 两块）。\n *\n * 纪律（docs/design-facts.md §2.1 / §5；P1 起含 §P1 / §P1.7 P1-1..P1-15；P2 起含 §P2.5）：\n *   - 不写 [class*=] 哈希类名，只用官方语义锚点（data-slot / data-pane /\n *     data-dsh-surface / data-chat-flow-kind / data-composer-card / data-presented-file /\n *     data-content-phase / data-message-bubble / data-row-key / data-code-wrap 等）；\n *   - 不自造 px 几何，几何走 token（--dsw-radius-* / --dsw-elevation-*）；\n *   - 颜色只用 #rrggbb/#rrggbbaa，不用 rgba()/color-mix()（P1-5 唯一例外 = 本地 SVG url）；\n *   - 每个非 token 数值都必须能回指 docs/design-facts.md §5 / §P1.7 / §P2.5。\n */\n\n/* ── 1. 原生控件配色：跟随宿主主题，不用 !important（§P2.1.4 / §P2.5 #1）\n   宿主每个主题都把 color-scheme 写进 <html> inline style（dark/light 实测），\n   作者样式表非 !important 的声明让位 inline → 实际值自然跟随主题；这两行只是\n   「宿主 inline 缺失」时的兜底。dark-only 版的 `dark !important` 会压过宿主浅色主题\n   （P0 基线实测），P2 已去掉。 */\n:root {\n  color-scheme: light;\n}\n\nbody[data-ds-dark-theme] {\n  color-scheme: dark;\n}\n\n/* ── 2. 画布：light = 开灯的顶光；dark 覆盖块紧随其后（§P2.5 #2 / §P2.2）\n   body::after 固定层画底色 + 唯一一层顶光。light 底色 #F5F5F9 = 用户拍板 light 基调；\n   顶光更白（#FCFBFF→#F7F6FA→#F5F5F9），同 dark 的形状参数（120% 80% at 50% -8%）。\n   注意：必须写 body::after 而不是 html ... body::after —— scope 后 html 不是自己的后代。 */\nbody::after {\n  content: '';\n  position: fixed;\n  inset: 0;\n  z-index: -1;\n  pointer-events: none;\n  /* 0.4.1：底色与渐变末端都走 --dsw-alias-bg-base（live 实测 body 祖先可解析到 ::after），\n     不再写死 #F5F5F9 —— 与 token 同值的硬编码由 tools/lint_patches_colors.py 兜住。 */\n  background-color: var(--dsw-alias-bg-base);\n  background-image: radial-gradient(120% 80% at 50% -8%, #FCFBFF 0%, #F7F6FA 38%, var(--dsw-alias-bg-base) 72%);\n  background-repeat: no-repeat;\n  background-size: 100% 100%;\n}\n\nbody[data-ds-dark-theme]::after {\n  /* P3：暗色画布换成官方实测紫阶（§P3.1）。实测：消息区 #4F4869、侧栏/标题栏/输入条 #3E365A。\n     画布 = 主区（消息区色 P600），侧栏由 --dsw-specific-sidebar-fill 单独刷 P700。\n     顶光形状与 light 侧一致（120% 80% at 50% -8%），只换色。 */\n  /* 0.4.1：画布色走 --dsw-alias-bg-base（live 实测解析成功），中间 stop 与底色同源。 */\n  background-color: var(--dsw-alias-bg-base);\n  background-image: radial-gradient(120% 80% at 50% -8%, #544d70 0%, var(--dsw-alias-bg-base) 38%, #453e63 72%);\n}\n\n/* ── 3. 用户开壁纸时让出画布（加载器自己打 data-we-wallpaper / data-dsh-backdrop-active）\n   依据：design-facts §4.2「壁纸让路」，值 = transparent（0 alpha）。\n   两主题同构；放在 dark 覆盖块之后，同特异度下后写者胜 → 壁纸主题下画布不回头。 */\nbody[data-we-wallpaper]::after,\nbody[data-dsh-backdrop-active]::after {\n  background-color: transparent;\n  background-image: none;\n}\n\n/* ── 4. 侧栏 = 墙，比主区暗半档\n   依据：token-map §A5 --dsw-specific-sidebar-fill 双值（light #EFEDF5 / dark #0B0814）；\n   1px 分隔线 = token-map §A3 border-l1（线宽 1px 见 design-facts §5 #10）。\n   token 已双值，本规则不改（§P2.5 #4）。\n   !important：与 observatory 一致的防御性写法（宿主引擎历史上会锁 background-color）。\n   data-pane 是旧 shell 方言：当前 0.2.2-rc.5 live DOM 无命中，保留作旧版兼容（规则惰性）。 */\n[data-slot='sidebar'] > *,\n[data-dsh-surface='sidebar'],\n[data-pane='sidebar'] {\n  background-color: var(--dsw-specific-sidebar-fill) !important;\n  box-shadow: inset -1px 0 0 var(--dsw-alias-border-l1);\n}\n\n/* ── 5. 右侧详情面：兜底铺画布 85%（仅当宿主掉默认色时生效）\n   依据：§P2.5 #5 —— light `#F5F5F9D9`（light canvas 85%）/ dark `#07050CD9`（dark canvas 85%）。\n   P3：dark canvas 已换成官方紫 #4F4869 → 同步换成 #4F4869D9（否则详情面会退回近黑，与新画布脱节）。\n   !important：与 observatory 一致的防御性写法；data-pane='details' 是旧 shell 方言，\n   当前 0.2.2-rc.5 live DOM 无命中，保留作旧版兼容（规则惰性）。 */\nbody [data-slot='details'],\nbody [data-slot='details'] > *,\nbody [data-dsh-surface='details'],\nbody [data-pane='details'] {\n  background-color: #f5f5f9d9 !important;\n}\n\nbody[data-ds-dark-theme] [data-slot='details'],\nbody[data-ds-dark-theme] [data-slot='details'] > *,\nbody[data-ds-dark-theme] [data-dsh-surface='details'],\nbody[data-ds-dark-theme] [data-pane='details'] {\n  background-color: #4f4869d9 !important;\n}\n\n/* ── 6. 已交付文件卡（presented-file）：组件 CSS 里两处字面量绕过了 token，必须用 patches 接：\n   · 卡片底 rgb(33,33,35) = 官方中性灰 #212123，在紫画布上像一块灰砖 → 浮起面；\n   · 文件类型图标 #4176E6 = P0 判据点名要清的「默认蓝」→ link 紫。\n   P3：官方文件卡底 = P400 #6B6680（实测 A-02：#6B6682 采样）→ 改走 --dsw-alias-bg-layer-3\n   （P3 已把 bg-layer-3 定为 P400；bg-layer-2 是 P500 卡片面）。图标仍走 --dsw-alias-link。\n   依据：Lead 实测（2026-11-27）+ design-facts §P3.1 色板 + §P3.4 文件卡条。\n   只用 data-* 语义锚点，不碰哈希类名；内联 svg 的 path 走 currentColor，只改 color。 */\nbody [data-presented-file='true'] {\n  background-color: var(--dsw-alias-bg-layer-3);\n}\nbody [data-presented-file='true'] svg {\n  color: var(--dsw-alias-link);\n}\n\n/* ── 7. tool / context 行：给一点底，但比正文低\n   依据：§P2.5 #7 —— 同角色「极淡一层」：light `#2A24400F`（墨 6%：浅底上白 50% 不可见）\n   / dark `#1B103080`（bg-2 50%）。\n   P3：dark 底色体系整体换成官方紫阶，原 #1B103080 在 P600 画布上是一条「黑带」，\n   与「凹面 = 比主面深半档」的规则相反 → 改用 P700 #3E365A 50%（凹面比画布深半档）。 */\nbody [data-chat-flow-kind='tool-call'],\nbody [data-chat-flow-kind='context'] {\n  background-color: #2a24400f;\n}\n\nbody[data-ds-dark-theme] [data-chat-flow-kind='tool-call'],\nbody[data-ds-dark-theme] [data-chat-flow-kind='context'] {\n  background-color: #3e365a80;\n}\n\n/* ── 8. 文本选区：强调色 30%\n   依据：design-facts §1.4 / §5 #5 `#8844994D`（30%）。两主题同值（§P2.5 #8：\n   同 alpha 档落在浅底上合成 #D8C2DF，ink-1 上 8.91:1，不用另造第二套）。\n   0.4.1：改走 --dsw-alias-bg-multi-select（两主题都是 #8844994D，等价回收）。 */\nbody ::selection {\n  background-color: var(--dsw-alias-bg-multi-select);\n}\n\n/* ── 9. 滚动条：light 用墨 40%、dark 用 ink-3 40%（§P2.5 #9：浅底上浅灰看不见）\n   依据：design-facts §1.2 / §5 #6；light `#2A244066` / dark `#9C93B866`，同 alpha 档。\n   P3：dark 的 ink-3 换成官方 P100 #D7D4E2 → 滚动条跟着换 #D7D4E866（否则还是旧灰紫）。\n   0.4.1 决策：light 的 #2A244066 保持字面量、不换 --dsw-alias-bg-mask-3 —— 语义是\n   「墨 40% 滚动条」而非遮罩，换 token 只是碰巧等价；已在 tools/patches-color-allowlist.txt 登记。 */\nbody * {\n  scrollbar-color: #2a244066 transparent;\n}\n\nbody[data-ds-dark-theme] * {\n  scrollbar-color: #d7d4e866 transparent;\n}\n\n/* ── 10. 输入卡的可编辑面保持透明，整张卡读作一块\n   依据：design-facts §3.3 / §5 #8（透明，【自定，无像素依据】）。两主题同（§P2.5 #10）。 */\nbody [data-input-scroll] {\n  background-color: transparent;\n}\n\n/* ── 11. 助手轮不加底色：这是“空房间”的关键\n   依据：design-facts §3.4 / §5 #8（底稿 §2.3-3：信息密度低于默认）。两主题同（§P2.5 #11）。 */\nbody [data-chat-flow-kind='assistant-step'] {\n  background-color: transparent;\n}\n\n/* ── 12. Windows 桌面端画框兜底：官方外壳把 [data-dsh-frame] 刷成不透明侧栏色，\n   会盖住画布；只把底色置透明，不动任何几何。两主题同（§P2.5 #12）。\n   依据：design-facts §4.2（observatory 同款纯结构规则）；!important 为防御性写法\n   （宿主桌面端会强制刷不透明底）。data-dsh-frame 当前 shell live DOM 无命中，\n   保留给桌面端/旧 shell 兼容（规则惰性）。 */\nbody [data-phase],\nbody [data-dsh-frame] {\n  background-color: transparent !important;\n}\n\n/* ── 13. 白名单快照（335）外、rc.5 现行 shell 在用的 2 个名字。\n   依据：docs/token-map.md §E；architect 在 app.asar 实测现行 shell 消费。\n   skin.css 只许写 335 白名单内名字，所以这两个走 patches.css，避免残留官方默认蓝。\n   §P2.5 #13：两主题同值不改 —— hovercard/toast 两主题都是深底（官方标签/正文是静态浅色，\n   见 token-map §0.4 dark-overlays）。\n   P3：dark 主题下 toast 底改成官方 P400 #6B6680（§P3.1），于是 toast 上的「动作」文字\n   在 P400 上只有 1.84:1 → 必须提为纯白；tooltip / hovercard 仍是深底（官方 tooltip = P950）。 */\nbody {\n  --dsw-alias-hovercard-bg: #1b1030;\n  --dsw-alias-toast-action: #b98bc9;\n}\n\nbody[data-ds-dark-theme] {\n  --dsw-alias-hovercard-bg: #191528;\n  --dsw-alias-toast-action: #ffffff;\n}\n\n/* ══ P1 细节层（L3，只动 patches，不新增 token 名）══════════════════════════\n   数值依据：docs/design-facts.md **§P1（v2.1+）**。P1 设计数值全部有 §P1.7 出处\n   （P1-1..P1-11）；定位/形状常数（0/50%/100%/-50%/50% 圆角）属实现机制，\n   见 §P1.7 **P1-12 豁免行**。\n   DOM 锚点均为 live 实测（0.2.2-rc.5），不用哈希类名。\n   P2：以下 P1 规则里凡是 `var(--dsw-…)` 的一律不改（token 已双值，§P2.5 第 14/15/19 条）；\n   只有 18（hero 底纹 opacity）、17（成员点 4 色）、22（shiki 前景）三处直给值走双主题。 */\n\n/* ── 14. P1-1 25:00 时钟母题（§P1.1 / §P1.7 P1-1..P1-4、P1-11）\n   live DOM 实测：官方插槽 [data-slot='conversation.session.header.corner'] 是\n   display:contents（无盒，::before 不生成），真正有盒的是外层 flex 容器\n   [data-conversation-header-corner]（包着「展开右栏」按钮）→ 时钟挂这层。\n   绝对定位排在按钮左侧、不参与 flex 布局（否则会把按钮顶进负 margin 区）。\n   颜色走 token（§P2.5 #14 不改：light caption 5.05:1）。 */\nbody [data-conversation-header-corner] {\n  position: relative;\n}\n\nbody [data-conversation-header-corner]::before {\n  content: '25:00';\n  position: absolute;\n  right: 100%;\n  top: 50%;\n  transform: translateY(-50%);\n  margin-right: 8px; /* 与按钮间距 8px：§P1.7 P1-11【自定，宿主 8px 阶梯】 */\n  font-size: 12px; /* §P1.7 P1-1【有据】宿主 xxs-12 */\n  line-height: 16px; /* §P1.7 P1-2【自定候选】；有据替代 = 18px */\n  letter-spacing: 0.08em; /* §P1.7 P1-3【采样+自定】 */\n  font-variant-numeric: tabular-nums;\n  color: var(--dsw-alias-label-caption); /* 双值：light #6F6787 / dark #857BA0，§P1.7 P1-4 / token-map §A2 */\n  white-space: nowrap;\n  pointer-events: none;\n}\n\n/* ── 15. P1-2 输入卡底缘 1px 静默线（§P1.2 / §P1.7 P1-5..P1-6）\n   锚点 live 实测：卡片本体 [data-composer-card='true']（宿主 radius 28px = --dsw-radius-panel）。\n   只加 border-bottom、不整圈（28px 圆角是宿主的）；**不写 box-shadow**，\n   宿主原有的 --dsw-elevation-soft 三层柔影原样保留（实测 computed 不变）。\n   线/focus 都走 token（§P2.5 #15）；0.4.1 起 focus 色改用自开的 --nc-composer-focus\n   （见下），不再复用焦点环 token。\n   P3（§P3.3）：官方输入条圆角实测 10px（--nc-r-md），宿主 28px 太「胶囊」；\n   宿主圆角 token 阶梯里没有 10px，最近的是 --dsw-radius-md = 12px → 取它（几何走 token，不自造 px）。\n   柔影保留（宿主组件阴影，Nightcord 的扁平感来自「无投影的输入条」，但宿主卡片阴影是宿主组件样式，\n   §R2 纪律「不覆盖宿主 box-shadow，除非有实测依据」→ 保留；改由底色差承担层次：\n   P3 后输入卡底 = bg-layer-1 = P700 #3E365A，与主区 P600 有 1.31:1 的色差）。 */\nbody [data-composer-card='true'] {\n  border-bottom: 1px solid var(--dsw-alias-border-l1); /* 双值，§P1.7 P1-5 */\n  border-radius: var(--dsw-radius-md); /* P3-3：12px（官方 10px 的 token 最近档） */\n}\n\n/* 0.4.1（评审 P1-1 的连带项）：输入卡 focus 色拆出独立变量，不复用 --dsw-focus-ring-color。\n   为什么单开 --nc-* 命名空间：焦点环是「键盘焦点」语义，dark 已改 #D9CCFF；\n   输入卡底缘线是「静默线亮一档」的装饰语义，两主题都该留 #9B6BFF —— 两者只是碰巧同值，\n   共用会让 dark 的输入卡凭空亮一道近白紫边。check_skin.py 只校验 --dsw-*，不拦 --nc-*。 */\nbody {\n  --nc-composer-focus: #9B6BFF;\n}\n\nbody [data-composer-card='true']:focus-within {\n  /* fix 轮（review M1）：底稿 §7.2 的 #884499 对卡片底只有 3.04:1，\n     贴 3:1 无余量 → 改用辅助紫 #9B6BFF；\n     0.4.1 实测：对 dark 输入卡底 P700 #3E365A 3.16:1、light 卡片底 bg-1 #FAF9FD 3.37:1，过 1.4.11 的 3:1。\n     §P1.7 P1-6（fix 轮）+ design-facts §P1.2 / §P10 同步。 */\n  border-bottom-color: var(--nc-composer-focus);\n}\n\n/* ── 16. P1-3 用户轮左缘 2px 信号条（§P1.3 / §P1.7 P1-7）\n   锚点：用户轮内的消息气泡 [data-message-bubble]（live DOM 实测存在、稳定 data-* 锚点）。\n   取舍说明：直接挂在整轮 [data-chat-flow-kind='user'] 上时，实测该块含超长用户消息\n   （最高 9822px）、且用户气泡右对齐，2px 竖线会悬在左侧空白沟里、与气泡脱开\n   （对比图 shots/p1-user-turn-alt-flow.png）；改挂气泡左缘后线与内容贴合\n   （shots/p1-user-turn.png），Lead 拍板采用气泡版。\n   用 inset box-shadow 而不是 border-left：线画在气泡内、不占布局，避免宽度抖动（§P1.3）；\n   2px/#884499 来自底稿 §7.2 原文；§P2.5 #16：light 对 bg-1 6.01:1，两主题同值不改。\n   P3（§P3.4）：dark 画布换成官方紫后，#884499 对输入卡底 P700 只有 1.78:1（几乎看不见）\n   → dark 改用本皮肤自己的 accent-ink 档 #D9B0E6（对 P700 6.01:1，色相仍是强调紫，\n   不引入新色相，符合视觉系统 §1.1 的「不引入新色相」约束）。light 保持 #884499 不变。\n   0.4.1：两值改走 token（light --dsw-alias-brand-primary = #884499 / dark\n   --dsw-alias-brand-text = #D9B0E6，同名同值）。 */\nbody [data-chat-flow-kind='user'] [data-message-bubble] {\n  box-shadow: inset 2px 0 0 var(--dsw-alias-brand-primary);\n}\n\nbody[data-ds-dark-theme] [data-chat-flow-kind='user'] [data-message-bubble] {\n  box-shadow: inset 2px 0 0 var(--dsw-alias-brand-text);\n}\n\n/* ── 17. P1-4 成员身份「点」（§P1.4 / §P1.7 P1-8）\n   锚点 live 实测：会话行 [data-row-key^='session:']（行高 32px，padding-left 9px），\n   圆点绝对定位在行内左缘、不占 flex 布局、不改行高。\n   分配口径 = 按会话 UUID 末位十六进制做「稳定哈希」分 4 组（不按模型/不按列表序，\n   同一会话颜色稳定；README 需注明这是装饰映射、非角色归属）。\n   **注意：这不是角色归属，只是把四个成员色当识别点用。**\n   P2（§P2.5 #17 / §P2.6-1，Lead 拍板 A）：light 基础块 = 同色相压深 variant\n   （原色在浅底 1.87–3.73:1，2 色不过非文本 3:1）；dark 覆盖块 = 原 4 色。\n   后缀分组 4-7 / 8-b / c-f 两主题都不变（否则同会话颜色会变）。 */\nbody [data-row-key^='session:'] {\n  position: relative;\n}\n\nbody [data-row-key^='session:']::before {\n  content: '';\n  position: absolute;\n  left: 0;\n  top: 50%;\n  transform: translateY(-50%);\n  width: 4px; /* §P1.7 P1-8 */\n  height: 4px;\n  border-radius: 50%;\n  background-color: #b14a70; /* light 奏，§P2.6-1 方案 A */\n  pointer-events: none;\n}\n\n/* light 稳定哈希：UUID 末位 0-3 / 4-7 / 8-b / c-f 四组各一色（组内均匀，不随渲染顺序变） */\nbody [data-row-key^='session:'][data-row-key$='4']::before,\nbody [data-row-key^='session:'][data-row-key$='5']::before,\nbody [data-row-key^='session:'][data-row-key$='6']::before,\nbody [data-row-key^='session:'][data-row-key$='7']::before {\n  background-color: #6b6bb8; /* light 真冬 */\n}\n\nbody [data-row-key^='session:'][data-row-key$='8']::before,\nbody [data-row-key^='session:'][data-row-key$='9']::before,\nbody [data-row-key^='session:'][data-row-key$='a']::before,\nbody [data-row-key^='session:'][data-row-key$='b']::before {\n  background-color: #a67a3f; /* light 绘名 */\n}\n\nbody [data-row-key^='session:'][data-row-key$='c']::before,\nbody [data-row-key^='session:'][data-row-key$='d']::before,\nbody [data-row-key^='session:'][data-row-key$='e']::before,\nbody [data-row-key^='session:'][data-row-key$='f']::before {\n  background-color: #b26b9b; /* light 瑞希 */\n}\n\n/* dark 覆盖：官方动画侧的成员描边色（A-08/A-09：ぷちセカ#05 的六边形头像框）\n   瑞希 #E58BAE（粉）／絵名 #C0A16B（土黄）／真冬 #B9A8D6（淡紫）／K #AB6B8E（玫瑰）。\n   K 的实测值 #AB6B8E 在 P700 侧栏上只有 2.78:1（看不清楚）→ 同色相提亮到 #DE95B4（4.82:1）。\n   四色对 P700 侧栏：4.82 / 5.12 / 4.55 / 4.59，均过非文本 3:1（§P3.5）。\n   后缀分组与 light 完全一致（否则同会话颜色会变）。 */\nbody[data-ds-dark-theme] [data-row-key^='session:']::before {\n  background-color: #de95b4; /* dark 奏(K)，官方玫瑰提亮 */\n}\n\nbody[data-ds-dark-theme] [data-row-key^='session:'][data-row-key$='4']::before,\nbody[data-ds-dark-theme] [data-row-key^='session:'][data-row-key$='5']::before,\nbody[data-ds-dark-theme] [data-row-key^='session:'][data-row-key$='6']::before,\nbody[data-ds-dark-theme] [data-row-key^='session:'][data-row-key$='7']::before {\n  background-color: #b9a8d6; /* dark 真冬，官方淡紫 */\n}\n\nbody[data-ds-dark-theme] [data-row-key^='session:'][data-row-key$='8']::before,\nbody[data-ds-dark-theme] [data-row-key^='session:'][data-row-key$='9']::before,\nbody[data-ds-dark-theme] [data-row-key^='session:'][data-row-key$='a']::before,\nbody[data-ds-dark-theme] [data-row-key^='session:'][data-row-key$='b']::before {\n  background-color: #c0a16b; /* dark 绘名，官方土黄 */\n}\n\nbody[data-ds-dark-theme] [data-row-key^='session:'][data-row-key$='c']::before,\nbody[data-ds-dark-theme] [data-row-key^='session:'][data-row-key$='d']::before,\nbody[data-ds-dark-theme] [data-row-key^='session:'][data-row-key$='e']::before,\nbody[data-ds-dark-theme] [data-row-key^='session:'][data-row-key$='f']::before {\n  background-color: #e58bae; /* dark 瑞希，官方粉 */\n}\n\n\n/* ══ P1 第二批（task-15，commit 50eee43）：空态母题 + hero 25:00 + 微动效 ══════\n   数值依据：design-facts v2.3（§P1.8/§P1.9/§P1.10、§P1.7 P1-13..15）；机制常数见 P1-12。\n   前置验证（live）：loader css-safety 允许 url(\"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxOTIwIiBoZWlnaHQ9IjEwODAiIHZpZXdCb3g9IjAgMCAxOTIwIDEwODAiPjxkZWZzPjxsaW5lYXJHcmFkaWVudCBpZD0iYmciIHgxPSIwLjEiIHkxPSIwIiB4Mj0iMC45IiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjRjRGMkZBIiBzdG9wLW9wYWNpdHk9IjEiLz48c3RvcCBvZmZzZXQ9IjAuNTUiIHN0b3AtY29sb3I9IiNFNEUwRUUiIHN0b3Atb3BhY2l0eT0iMSIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iI0NGQzlERSIgc3RvcC1vcGFjaXR5PSIxIi8+PC9saW5lYXJHcmFkaWVudD48cmFkaWFsR3JhZGllbnQgaWQ9InZvaWQiIGN4PSIwLjUiIGN5PSIwLjQ4IiByPSIwLjM2Ij48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiNGRkZGRkYiIHN0b3Atb3BhY2l0eT0iMC45NSIvPjxzdG9wIG9mZnNldD0iMC41NSIgc3RvcC1jb2xvcj0iI0ZGRkZGRiIgc3RvcC1vcGFjaXR5PSIwLjQiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiNGRkZGRkYiIHN0b3Atb3BhY2l0eT0iMCIvPjwvcmFkaWFsR3JhZGllbnQ+PC9kZWZzPjxyZWN0IHg9IjAiIHk9IjAiIHdpZHRoPSIxOTIwIiBoZWlnaHQ9IjEwODAiIGZpbGw9InVybCgjYmcpIi8+PGxpbmUgeDE9IjAiIHkxPSIwIiB4Mj0iMCIgeTI9IjEwODAiIHN0cm9rZT0iIzhGODZBOCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMTIwIiB5MT0iMCIgeDI9IjEyMCIgeTI9IjEwODAiIHN0cm9rZT0iIzhGODZBOCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMjQwIiB5MT0iMCIgeDI9IjI0MCIgeTI9IjEwODAiIHN0cm9rZT0iIzhGODZBOCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMzYwIiB5MT0iMCIgeDI9IjM2MCIgeTI9IjEwODAiIHN0cm9rZT0iIzhGODZBOCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iNDgwIiB5MT0iMCIgeDI9IjQ4MCIgeTI9IjEwODAiIHN0cm9rZT0iIzhGODZBOCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iNjAwIiB5MT0iMCIgeDI9IjYwMCIgeTI9IjEwODAiIHN0cm9rZT0iIzhGODZBOCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iNzIwIiB5MT0iMCIgeDI9IjcyMCIgeTI9IjEwODAiIHN0cm9rZT0iIzhGODZBOCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iODQwIiB5MT0iMCIgeDI9Ijg0MCIgeTI9IjEwODAiIHN0cm9rZT0iIzhGODZBOCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iOTYwIiB5MT0iMCIgeDI9Ijk2MCIgeTI9IjEwODAiIHN0cm9rZT0iIzhGODZBOCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMTA4MCIgeTE9IjAiIHgyPSIxMDgwIiB5Mj0iMTA4MCIgc3Ryb2tlPSIjOEY4NkE4IiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjEiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIxMjAwIiB5MT0iMCIgeDI9IjEyMDAiIHkyPSIxMDgwIiBzdHJva2U9IiM4Rjg2QTgiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjEzMjAiIHkxPSIwIiB4Mj0iMTMyMCIgeTI9IjEwODAiIHN0cm9rZT0iIzhGODZBOCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMTQ0MCIgeTE9IjAiIHgyPSIxNDQwIiB5Mj0iMTA4MCIgc3Ryb2tlPSIjOEY4NkE4IiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjEiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIxNTYwIiB5MT0iMCIgeDI9IjE1NjAiIHkyPSIxMDgwIiBzdHJva2U9IiM4Rjg2QTgiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjE2ODAiIHkxPSIwIiB4Mj0iMTY4MCIgeTI9IjEwODAiIHN0cm9rZT0iIzhGODZBOCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMTgwMCIgeTE9IjAiIHgyPSIxODAwIiB5Mj0iMTA4MCIgc3Ryb2tlPSIjOEY4NkE4IiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjEiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIxOTIwIiB5MT0iMCIgeDI9IjE5MjAiIHkyPSIxMDgwIiBzdHJva2U9IiM4Rjg2QTgiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjAiIHkxPSIwIiB4Mj0iMTkyMCIgeTI9IjAiIHN0cm9rZT0iIzhGODZBOCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMCIgeTE9IjEyMCIgeDI9IjE5MjAiIHkyPSIxMjAiIHN0cm9rZT0iIzhGODZBOCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMCIgeTE9IjI0MCIgeDI9IjE5MjAiIHkyPSIyNDAiIHN0cm9rZT0iIzhGODZBOCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMCIgeTE9IjM2MCIgeDI9IjE5MjAiIHkyPSIzNjAiIHN0cm9rZT0iIzhGODZBOCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMCIgeTE9IjQ4MCIgeDI9IjE5MjAiIHkyPSI0ODAiIHN0cm9rZT0iIzhGODZBOCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMCIgeTE9IjYwMCIgeDI9IjE5MjAiIHkyPSI2MDAiIHN0cm9rZT0iIzhGODZBOCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMCIgeTE9IjcyMCIgeDI9IjE5MjAiIHkyPSI3MjAiIHN0cm9rZT0iIzhGODZBOCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMCIgeTE9Ijg0MCIgeDI9IjE5MjAiIHkyPSI4NDAiIHN0cm9rZT0iIzhGODZBOCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMCIgeTE9Ijk2MCIgeDI9IjE5MjAiIHkyPSI5NjAiIHN0cm9rZT0iIzhGODZBOCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMCIgeTE9IjEwODAiIHgyPSIxOTIwIiB5Mj0iMTA4MCIgc3Ryb2tlPSIjOEY4NkE4IiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjEiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxyZWN0IHg9IjAiIHk9IjAiIHdpZHRoPSIxOTIwIiBoZWlnaHQ9IjEwODAiIGZpbGw9InVybCgjdm9pZCkiLz48bGluZSB4MT0iNzMwLjcxIiB5MT0iOTMyLjY1IiB4Mj0iNzU2LjIiIHkyPSI5MzIuNjUiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xNCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9Ijc0My40NSIgeTE9IjkxOS45IiB4Mj0iNzQzLjQ1IiB5Mj0iOTQ1LjM5IiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMTQiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIxNjA3Ljg3IiB5MT0iNjY1LjU0IiB4Mj0iMTYyMC41NSIgeTI9IjY2NS41NCIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjI3IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMTYxNC4yMSIgeTE9IjY1OS4yMSIgeDI9IjE2MTQuMjEiIHkyPSI2NzEuODgiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4yNyIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjUyMC42MSIgeTE9IjM2MS40MyIgeDI9IjUzOS40IiB5Mj0iMzYxLjQzIiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMjEiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSI1MzAiIHkxPSIzNTIuMDQiIHgyPSI1MzAiIHkyPSIzNzAuODIiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4yMSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjI4Ni4yNyIgeTE9IjcxMS43NCIgeDI9IjMxMS41OSIgeTI9IjcxMS43NCIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjE5IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMjk4LjkzIiB5MT0iNjk5LjA5IiB4Mj0iMjk4LjkzIiB5Mj0iNzI0LjQiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xOSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjE0NjUuNjUiIHkxPSI2NTQuOTgiIHgyPSIxNDkwLjg1IiB5Mj0iNjU0Ljk4IiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMTMiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIxNDc4LjI1IiB5MT0iNjQyLjM4IiB4Mj0iMTQ3OC4yNSIgeTI9IjY2Ny41OCIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjEzIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iNzA0LjQ0IiB5MT0iNTExLjg0IiB4Mj0iNzE4LjEiIHkyPSI1MTEuODQiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4yOCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjcxMS4yNyIgeTE9IjUwNS4wMSIgeDI9IjcxMS4yNyIgeTI9IjUxOC42NyIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjI4IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMTE4OC43NSIgeTE9IjE3MC4zNyIgeDI9IjEyMTAuMDciIHkyPSIxNzAuMzciIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xNyIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjExOTkuNDEiIHkxPSIxNTkuNzEiIHgyPSIxMTk5LjQxIiB5Mj0iMTgxLjAzIiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMTciIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSI0MDMuNjUiIHkxPSIyMjguMDYiIHgyPSI0MjMuMDIiIHkyPSIyMjguMDYiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xMSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjQxMy4zNCIgeTE9IjIxOC4zNyIgeDI9IjQxMy4zNCIgeTI9IjIzNy43NCIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjExIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMTA2NCIgeTE9IjU1My43MyIgeDI9IjEwNzguMDMiIHkyPSI1NTMuNzMiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4yNiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjEwNzEuMDIiIHkxPSI1NDYuNzIiIHgyPSIxMDcxLjAyIiB5Mj0iNTYwLjc1IiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMjYiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIxMzguNzkiIHkxPSIyMzguMzEiIHgyPSIxNjMuODYiIHkyPSIyMzguMzEiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xNCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjE1MS4zMyIgeTE9IjIyNS43NyIgeDI9IjE1MS4zMyIgeTI9IjI1MC44NCIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjE0IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iODE3LjE0IiB5MT0iNTk0LjgyIiB4Mj0iODM2LjExIiB5Mj0iNTk0LjgyIiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMTkiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSI4MjYuNjIiIHkxPSI1ODUuMzMiIHgyPSI4MjYuNjIiIHkyPSI2MDQuMyIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjE5IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iOTYxLjg3IiB5MT0iNTI0LjEyIiB4Mj0iOTc0Ljc5IiB5Mj0iNTI0LjEyIiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMjUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSI5NjguMzMiIHkxPSI1MTcuNjYiIHgyPSI5NjguMzMiIHkyPSI1MzAuNTgiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4yNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjU2OC41NSIgeTE9IjEyMy45MiIgeDI9IjU4Ny4wOCIgeTI9IjEyMy45MiIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjI1IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iNTc3LjgxIiB5MT0iMTE0LjY1IiB4Mj0iNTc3LjgxIiB5Mj0iMTMzLjE5IiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMjUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIxMTc2LjkxIiB5MT0iNTAwLjY2IiB4Mj0iMTE5Ni41NiIgeTI9IjUwMC42NiIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjE0IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMTE4Ni43MyIgeTE9IjQ5MC44MyIgeDI9IjExODYuNzMiIHkyPSI1MTAuNDgiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xNCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjExNjEuMjgiIHkxPSI0MDIuNDIiIHgyPSIxMTc0LjMiIHkyPSI0MDIuNDIiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjExNjcuNzkiIHkxPSIzOTUuOTEiIHgyPSIxMTY3Ljc5IiB5Mj0iNDA4LjkzIiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMTIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIyMjkuOTYiIHkxPSI3MDkuNzQiIHgyPSIyNTYuMDgiIHkyPSI3MDkuNzQiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4yNCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjI0My4wMiIgeTE9IjY5Ni42OCIgeDI9IjI0My4wMiIgeTI9IjcyMi44IiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMjQiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSI0NTIuNjgiIHkxPSIyMTUuMzIiIHgyPSI0NzkuODkiIHkyPSIyMTUuMzIiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xNyIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjQ2Ni4yOCIgeTE9IjIwMS43MiIgeDI9IjQ2Ni4yOCIgeTI9IjIyOC45MyIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjE3IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMzYzLjM0IiB5MT0iNjA1LjcyIiB4Mj0iMzg1LjI0IiB5Mj0iNjA1LjcyIiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjM3NC4yOSIgeTE9IjU5NC43NyIgeDI9IjM3NC4yOSIgeTI9IjYxNi42NyIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSI4NjUuNDYiIHkxPSIzNTkuNDciIHgyPSI4ODUuMzgiIHkyPSIzNTkuNDciIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xOCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9Ijg3NS40MiIgeTE9IjM0OS41MSIgeDI9Ijg3NS40MiIgeTI9IjM2OS40MyIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjE4IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMTI3MC4zMSIgeTE9IjQ5Mi40IiB4Mj0iMTI4Ny45OSIgeTI9IjQ5Mi40IiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMjgiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIxMjc5LjE1IiB5MT0iNDgzLjU2IiB4Mj0iMTI3OS4xNSIgeTI9IjUwMS4yNCIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjI4IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMjY1LjU0IiB5MT0iNzc1LjE3IiB4Mj0iMjg0LjIxIiB5Mj0iNzc1LjE3IiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMjQiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIyNzQuODgiIHkxPSI3NjUuODMiIHgyPSIyNzQuODgiIHkyPSI3ODQuNSIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjI0IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMTMxNS41NCIgeTE9IjYwMC44NSIgeDI9IjEzMzcuMyIgeTI9IjYwMC44NSIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjE0IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMTMyNi40MiIgeTE9IjU4OS45NyIgeDI9IjEzMjYuNDIiIHkyPSI2MTEuNzMiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xNCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjEwMC4xOSIgeTE9Ijc2Ni44MiIgeDI9IjExNi4zMyIgeTI9Ijc2Ni44MiIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjEyIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMTA4LjI2IiB5MT0iNzU4Ljc1IiB4Mj0iMTA4LjI2IiB5Mj0iNzc0Ljg5IiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMTIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIxNTAxLjc3IiB5MT0iNjIzLjciIHgyPSIxNTE0LjI5IiB5Mj0iNjIzLjciIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xOSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjE1MDguMDMiIHkxPSI2MTcuNDQiIHgyPSIxNTA4LjAzIiB5Mj0iNjI5Ljk2IiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMTkiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIzNTkuNzEiIHkxPSI4NzYuMDQiIHgyPSIzNzYuMDUiIHkyPSI4NzYuMDQiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4yNyIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjM2Ny44OCIgeTE9Ijg2Ny44NyIgeDI9IjM2Ny44OCIgeTI9Ijg4NC4yIiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMjciIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIxMTQ4LjgiIHkxPSIxNTIuMDYiIHgyPSIxMTY3LjM0IiB5Mj0iMTUyLjA2IiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMjciIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIxMTU4LjA3IiB5MT0iMTQyLjc5IiB4Mj0iMTE1OC4wNyIgeTI9IjE2MS4zNCIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjI3IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMTMwNC43OCIgeTE9IjIyMi41MSIgeDI9IjEzMjIuNjYiIHkyPSIyMjIuNTEiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjEzMTMuNzIiIHkxPSIyMTMuNTYiIHgyPSIxMzEzLjcyIiB5Mj0iMjMxLjQ1IiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMTUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIyMzIuODEiIHkxPSI2MjYuMTciIHgyPSIyNTUuOTMiIHkyPSI2MjYuMTciIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xNCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjI0NC4zNyIgeTE9IjYxNC42MSIgeDI9IjI0NC4zNyIgeTI9IjYzNy43MyIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjE0IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMTAzOC4xNCIgeTE9Ijg3Mi4yOCIgeDI9IjEwNjQuNDIiIHkyPSI4NzIuMjgiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xMyIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjEwNTEuMjgiIHkxPSI4NTkuMTQiIHgyPSIxMDUxLjI4IiB5Mj0iODg1LjQyIiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMTMiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIyMDMuMjMiIHkxPSI5MTkuMzgiIHgyPSIyMjAuNDYiIHkyPSI5MTkuMzgiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xMyIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjIxMS44NCIgeTE9IjkxMC43NyIgeDI9IjIxMS44NCIgeTI9IjkyNy45OSIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjEzIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMTQ3NC4yNCIgeTE9IjMyMy4wNiIgeDI9IjE0OTcuNzIiIHkyPSIzMjMuMDYiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4yMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjE0ODUuOTgiIHkxPSIzMTEuMzIiIHgyPSIxNDg1Ljk4IiB5Mj0iMzM0LjgxIiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSI1ODYuNzUiIHkxPSI1MDQuMTUiIHgyPSI2MDMuMzgiIHkyPSI1MDQuMTUiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4yNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjU5NS4wNyIgeTE9IjQ5NS44NCIgeDI9IjU5NS4wNyIgeTI9IjUxMi40NyIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjI1IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iNTY2Ljk4IiB5MT0iMzMxLjkxIiB4Mj0iNTkyLjciIHkyPSIzMzEuOTEiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjU3OS44NCIgeTE9IjMxOS4wNSIgeDI9IjU3OS44NCIgeTI9IjM0NC43NyIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjE1IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iODQyLjQxIiB5MT0iNTU0LjY0IiB4Mj0iODU0LjQ0IiB5Mj0iNTU0LjY0IiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMTUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSI4NDguNDMiIHkxPSI1NDguNjIiIHgyPSI4NDguNDMiIHkyPSI1NjAuNjUiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjEzNzkuOTgiIHkxPSI5ODIuNzEiIHgyPSIxMzk3LjQ1IiB5Mj0iOTgyLjcxIiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMTkiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIxMzg4LjcxIiB5MT0iOTczLjk4IiB4Mj0iMTM4OC43MSIgeTI9Ijk5MS40NSIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjE5IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMTcxLjM5IiB5MT0iNTI5LjAxIiB4Mj0iMTg5LjE0IiB5Mj0iNTI5LjAxIiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMTkiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIxODAuMjYiIHkxPSI1MjAuMTQiIHgyPSIxODAuMjYiIHkyPSI1MzcuODkiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xOSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjU5Mi4yNiIgeTE9IjM2OC44MyIgeDI9IjYxOC44NyIgeTI9IjM2OC44MyIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjI0IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iNjA1LjU2IiB5MT0iMzU1LjUzIiB4Mj0iNjA1LjU2IiB5Mj0iMzgyLjE0IiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMjQiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSI3MDcuMjkiIHkxPSIxNDQuNTEiIHgyPSI3MjAuMTIiIHkyPSIxNDQuNTEiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjcxMy43MSIgeTE9IjEzOC4xIiB4Mj0iNzEzLjcxIiB5Mj0iMTUwLjkzIiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMTIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIyOTkuNDQiIHkxPSI2MTYuMDMiIHgyPSIzMTkuNzgiIHkyPSI2MTYuMDMiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjMwOS42MSIgeTE9IjYwNS44NyIgeDI9IjMwOS42MSIgeTI9IjYyNi4yIiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMTIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIxNjEzLjk1IiB5MT0iNjk2Ljc0IiB4Mj0iMTYzNy4zIiB5Mj0iNjk2Ljc0IiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMjYiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIxNjI1LjYzIiB5MT0iNjg1LjA2IiB4Mj0iMTYyNS42MyIgeTI9IjcwOC40MiIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjI2IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iNjE4LjU1IiB5MT0iOTEwLjYiIHgyPSI2NDYuMTciIHkyPSI5MTAuNiIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjI2IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iNjMyLjM2IiB5MT0iODk2Ljc5IiB4Mj0iNjMyLjM2IiB5Mj0iOTI0LjQxIiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMjYiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIxNDYuNzkiIHkxPSI4NjIuNzIiIHgyPSIxNzQuNTQiIHkyPSI4NjIuNzIiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjE2MC42NiIgeTE9Ijg0OC44NSIgeDI9IjE2MC42NiIgeTI9Ijg3Ni41OSIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjEyIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMTU5Ni45NCIgeTE9IjgzMC4wOCIgeDI9IjE2MDkuNDYiIHkyPSI4MzAuMDgiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4yMyIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjE2MDMuMiIgeTE9IjgyMy44MyIgeDI9IjE2MDMuMiIgeTI9IjgzNi4zNCIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjIzIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMTQxMC4wNiIgeTE9Ijc2OS4zNyIgeDI9IjE0MjIuOTgiIHkyPSI3NjkuMzciIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4yNyIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjE0MTYuNTIiIHkxPSI3NjIuOTEiIHgyPSIxNDE2LjUyIiB5Mj0iNzc1LjgzIiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMjciIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIxOTYuNjQiIHkxPSIxNTcuODkiIHgyPSIyMjMuNzkiIHkyPSIxNTcuODkiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xOSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjIxMC4yMSIgeTE9IjE0NC4zMiIgeDI9IjIxMC4yMSIgeTI9IjE3MS40NyIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjE5IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMzgzLjAyIiB5MT0iNDQzLjE1IiB4Mj0iNDA0Ljk5IiB5Mj0iNDQzLjE1IiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMTUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIzOTQuMDEiIHkxPSI0MzIuMTYiIHgyPSIzOTQuMDEiIHkyPSI0NTQuMTQiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjU0IiB5MT0iNTQiIHgyPSIxMjQiIHkyPSI1NCIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjI1IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iNTQiIHkxPSI1NCIgeDI9IjU0IiB5Mj0iMTI0IiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMjUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIxODY2IiB5MT0iNTQiIHgyPSIxNzk2IiB5Mj0iNTQiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4yNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjE4NjYiIHkxPSI1NCIgeDI9IjE4NjYiIHkyPSIxMjQiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4yNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjU0IiB5MT0iMTAyNiIgeDI9IjEyNCIgeTI9IjEwMjYiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4yNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjU0IiB5MT0iMTAyNiIgeDI9IjU0IiB5Mj0iOTU2IiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMjUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIxODY2IiB5MT0iMTAyNiIgeDI9IjE3OTYiIHkyPSIxMDI2IiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMjUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIxODY2IiB5MT0iMTAyNiIgeDI9IjE4NjYiIHkyPSI5NTYiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4yNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PC9zdmc+\") 相对路径；\n   assets 端点 200 image/svg+xml；:has() 经 loader scope 后生效。 */\n\n/* ── 18. P1-5 空态母题底纹（hero 层）\n   素材：skin/assets/empty-sekai.svg（自绘可分发，原样拷贝，SHA256 67682FE8…E745D）\n   依据：design-facts §P1.8 / §P1.7 P1-14（dark opacity .08【自定】）。\n   P2（§P2.5 #18 / §P2.7-3，Lead 拍板 .30）：light 基础块 opacity .30 —— 浅色 SVG 在浅底\n   .08 对底 1.02 不可见；.30 线稿对底 1.50、hero 25:00 仍 4.98。dark 覆盖块回 .08。\n   铺法：center/cover（contain 缩放 .604 → 1160×652、上下各留 104px 空带，会读成贴图；\n   cover 缩放 .796 → 1529×860 满幅、横向裁 369px，见 §P1.8 换算）。\n   层级：hero 建独立 stacking context（isolation:isolate），::before z-index:-1 垫在内容之下\n   （符合 §P1.12 豁免：position/isolation/z-index/inset/background-* 均属实现机制）。 */\nbody [data-content-phase='hero'] {\n  position: relative;\n  isolation: isolate;\n}\n\nbody [data-content-phase='hero']::before {\n  content: '';\n  position: absolute;\n  inset: 0;\n  z-index: -1;\n  background: url(\"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxOTIwIiBoZWlnaHQ9IjEwODAiIHZpZXdCb3g9IjAgMCAxOTIwIDEwODAiPjxkZWZzPjxsaW5lYXJHcmFkaWVudCBpZD0iYmciIHgxPSIwLjEiIHkxPSIwIiB4Mj0iMC45IiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjRjRGMkZBIiBzdG9wLW9wYWNpdHk9IjEiLz48c3RvcCBvZmZzZXQ9IjAuNTUiIHN0b3AtY29sb3I9IiNFNEUwRUUiIHN0b3Atb3BhY2l0eT0iMSIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iI0NGQzlERSIgc3RvcC1vcGFjaXR5PSIxIi8+PC9saW5lYXJHcmFkaWVudD48cmFkaWFsR3JhZGllbnQgaWQ9InZvaWQiIGN4PSIwLjUiIGN5PSIwLjQ4IiByPSIwLjM2Ij48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiNGRkZGRkYiIHN0b3Atb3BhY2l0eT0iMC45NSIvPjxzdG9wIG9mZnNldD0iMC41NSIgc3RvcC1jb2xvcj0iI0ZGRkZGRiIgc3RvcC1vcGFjaXR5PSIwLjQiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiNGRkZGRkYiIHN0b3Atb3BhY2l0eT0iMCIvPjwvcmFkaWFsR3JhZGllbnQ+PC9kZWZzPjxyZWN0IHg9IjAiIHk9IjAiIHdpZHRoPSIxOTIwIiBoZWlnaHQ9IjEwODAiIGZpbGw9InVybCgjYmcpIi8+PGxpbmUgeDE9IjAiIHkxPSIwIiB4Mj0iMCIgeTI9IjEwODAiIHN0cm9rZT0iIzhGODZBOCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMTIwIiB5MT0iMCIgeDI9IjEyMCIgeTI9IjEwODAiIHN0cm9rZT0iIzhGODZBOCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMjQwIiB5MT0iMCIgeDI9IjI0MCIgeTI9IjEwODAiIHN0cm9rZT0iIzhGODZBOCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMzYwIiB5MT0iMCIgeDI9IjM2MCIgeTI9IjEwODAiIHN0cm9rZT0iIzhGODZBOCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iNDgwIiB5MT0iMCIgeDI9IjQ4MCIgeTI9IjEwODAiIHN0cm9rZT0iIzhGODZBOCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iNjAwIiB5MT0iMCIgeDI9IjYwMCIgeTI9IjEwODAiIHN0cm9rZT0iIzhGODZBOCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iNzIwIiB5MT0iMCIgeDI9IjcyMCIgeTI9IjEwODAiIHN0cm9rZT0iIzhGODZBOCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iODQwIiB5MT0iMCIgeDI9Ijg0MCIgeTI9IjEwODAiIHN0cm9rZT0iIzhGODZBOCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iOTYwIiB5MT0iMCIgeDI9Ijk2MCIgeTI9IjEwODAiIHN0cm9rZT0iIzhGODZBOCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMTA4MCIgeTE9IjAiIHgyPSIxMDgwIiB5Mj0iMTA4MCIgc3Ryb2tlPSIjOEY4NkE4IiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjEiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIxMjAwIiB5MT0iMCIgeDI9IjEyMDAiIHkyPSIxMDgwIiBzdHJva2U9IiM4Rjg2QTgiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjEzMjAiIHkxPSIwIiB4Mj0iMTMyMCIgeTI9IjEwODAiIHN0cm9rZT0iIzhGODZBOCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMTQ0MCIgeTE9IjAiIHgyPSIxNDQwIiB5Mj0iMTA4MCIgc3Ryb2tlPSIjOEY4NkE4IiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjEiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIxNTYwIiB5MT0iMCIgeDI9IjE1NjAiIHkyPSIxMDgwIiBzdHJva2U9IiM4Rjg2QTgiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjE2ODAiIHkxPSIwIiB4Mj0iMTY4MCIgeTI9IjEwODAiIHN0cm9rZT0iIzhGODZBOCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMTgwMCIgeTE9IjAiIHgyPSIxODAwIiB5Mj0iMTA4MCIgc3Ryb2tlPSIjOEY4NkE4IiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjEiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIxOTIwIiB5MT0iMCIgeDI9IjE5MjAiIHkyPSIxMDgwIiBzdHJva2U9IiM4Rjg2QTgiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjAiIHkxPSIwIiB4Mj0iMTkyMCIgeTI9IjAiIHN0cm9rZT0iIzhGODZBOCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMCIgeTE9IjEyMCIgeDI9IjE5MjAiIHkyPSIxMjAiIHN0cm9rZT0iIzhGODZBOCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMCIgeTE9IjI0MCIgeDI9IjE5MjAiIHkyPSIyNDAiIHN0cm9rZT0iIzhGODZBOCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMCIgeTE9IjM2MCIgeDI9IjE5MjAiIHkyPSIzNjAiIHN0cm9rZT0iIzhGODZBOCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMCIgeTE9IjQ4MCIgeDI9IjE5MjAiIHkyPSI0ODAiIHN0cm9rZT0iIzhGODZBOCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMCIgeTE9IjYwMCIgeDI9IjE5MjAiIHkyPSI2MDAiIHN0cm9rZT0iIzhGODZBOCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMCIgeTE9IjcyMCIgeDI9IjE5MjAiIHkyPSI3MjAiIHN0cm9rZT0iIzhGODZBOCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMCIgeTE9Ijg0MCIgeDI9IjE5MjAiIHkyPSI4NDAiIHN0cm9rZT0iIzhGODZBOCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMCIgeTE9Ijk2MCIgeDI9IjE5MjAiIHkyPSI5NjAiIHN0cm9rZT0iIzhGODZBOCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMCIgeTE9IjEwODAiIHgyPSIxOTIwIiB5Mj0iMTA4MCIgc3Ryb2tlPSIjOEY4NkE4IiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjEiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxyZWN0IHg9IjAiIHk9IjAiIHdpZHRoPSIxOTIwIiBoZWlnaHQ9IjEwODAiIGZpbGw9InVybCgjdm9pZCkiLz48bGluZSB4MT0iNzMwLjcxIiB5MT0iOTMyLjY1IiB4Mj0iNzU2LjIiIHkyPSI5MzIuNjUiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xNCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9Ijc0My40NSIgeTE9IjkxOS45IiB4Mj0iNzQzLjQ1IiB5Mj0iOTQ1LjM5IiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMTQiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIxNjA3Ljg3IiB5MT0iNjY1LjU0IiB4Mj0iMTYyMC41NSIgeTI9IjY2NS41NCIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjI3IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMTYxNC4yMSIgeTE9IjY1OS4yMSIgeDI9IjE2MTQuMjEiIHkyPSI2NzEuODgiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4yNyIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjUyMC42MSIgeTE9IjM2MS40MyIgeDI9IjUzOS40IiB5Mj0iMzYxLjQzIiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMjEiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSI1MzAiIHkxPSIzNTIuMDQiIHgyPSI1MzAiIHkyPSIzNzAuODIiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4yMSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjI4Ni4yNyIgeTE9IjcxMS43NCIgeDI9IjMxMS41OSIgeTI9IjcxMS43NCIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjE5IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMjk4LjkzIiB5MT0iNjk5LjA5IiB4Mj0iMjk4LjkzIiB5Mj0iNzI0LjQiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xOSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjE0NjUuNjUiIHkxPSI2NTQuOTgiIHgyPSIxNDkwLjg1IiB5Mj0iNjU0Ljk4IiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMTMiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIxNDc4LjI1IiB5MT0iNjQyLjM4IiB4Mj0iMTQ3OC4yNSIgeTI9IjY2Ny41OCIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjEzIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iNzA0LjQ0IiB5MT0iNTExLjg0IiB4Mj0iNzE4LjEiIHkyPSI1MTEuODQiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4yOCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjcxMS4yNyIgeTE9IjUwNS4wMSIgeDI9IjcxMS4yNyIgeTI9IjUxOC42NyIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjI4IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMTE4OC43NSIgeTE9IjE3MC4zNyIgeDI9IjEyMTAuMDciIHkyPSIxNzAuMzciIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xNyIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjExOTkuNDEiIHkxPSIxNTkuNzEiIHgyPSIxMTk5LjQxIiB5Mj0iMTgxLjAzIiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMTciIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSI0MDMuNjUiIHkxPSIyMjguMDYiIHgyPSI0MjMuMDIiIHkyPSIyMjguMDYiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xMSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjQxMy4zNCIgeTE9IjIxOC4zNyIgeDI9IjQxMy4zNCIgeTI9IjIzNy43NCIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjExIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMTA2NCIgeTE9IjU1My43MyIgeDI9IjEwNzguMDMiIHkyPSI1NTMuNzMiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4yNiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjEwNzEuMDIiIHkxPSI1NDYuNzIiIHgyPSIxMDcxLjAyIiB5Mj0iNTYwLjc1IiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMjYiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIxMzguNzkiIHkxPSIyMzguMzEiIHgyPSIxNjMuODYiIHkyPSIyMzguMzEiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xNCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjE1MS4zMyIgeTE9IjIyNS43NyIgeDI9IjE1MS4zMyIgeTI9IjI1MC44NCIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjE0IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iODE3LjE0IiB5MT0iNTk0LjgyIiB4Mj0iODM2LjExIiB5Mj0iNTk0LjgyIiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMTkiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSI4MjYuNjIiIHkxPSI1ODUuMzMiIHgyPSI4MjYuNjIiIHkyPSI2MDQuMyIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjE5IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iOTYxLjg3IiB5MT0iNTI0LjEyIiB4Mj0iOTc0Ljc5IiB5Mj0iNTI0LjEyIiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMjUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSI5NjguMzMiIHkxPSI1MTcuNjYiIHgyPSI5NjguMzMiIHkyPSI1MzAuNTgiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4yNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjU2OC41NSIgeTE9IjEyMy45MiIgeDI9IjU4Ny4wOCIgeTI9IjEyMy45MiIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjI1IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iNTc3LjgxIiB5MT0iMTE0LjY1IiB4Mj0iNTc3LjgxIiB5Mj0iMTMzLjE5IiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMjUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIxMTc2LjkxIiB5MT0iNTAwLjY2IiB4Mj0iMTE5Ni41NiIgeTI9IjUwMC42NiIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjE0IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMTE4Ni43MyIgeTE9IjQ5MC44MyIgeDI9IjExODYuNzMiIHkyPSI1MTAuNDgiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xNCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjExNjEuMjgiIHkxPSI0MDIuNDIiIHgyPSIxMTc0LjMiIHkyPSI0MDIuNDIiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjExNjcuNzkiIHkxPSIzOTUuOTEiIHgyPSIxMTY3Ljc5IiB5Mj0iNDA4LjkzIiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMTIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIyMjkuOTYiIHkxPSI3MDkuNzQiIHgyPSIyNTYuMDgiIHkyPSI3MDkuNzQiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4yNCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjI0My4wMiIgeTE9IjY5Ni42OCIgeDI9IjI0My4wMiIgeTI9IjcyMi44IiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMjQiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSI0NTIuNjgiIHkxPSIyMTUuMzIiIHgyPSI0NzkuODkiIHkyPSIyMTUuMzIiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xNyIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjQ2Ni4yOCIgeTE9IjIwMS43MiIgeDI9IjQ2Ni4yOCIgeTI9IjIyOC45MyIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjE3IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMzYzLjM0IiB5MT0iNjA1LjcyIiB4Mj0iMzg1LjI0IiB5Mj0iNjA1LjcyIiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjM3NC4yOSIgeTE9IjU5NC43NyIgeDI9IjM3NC4yOSIgeTI9IjYxNi42NyIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSI4NjUuNDYiIHkxPSIzNTkuNDciIHgyPSI4ODUuMzgiIHkyPSIzNTkuNDciIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xOCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9Ijg3NS40MiIgeTE9IjM0OS41MSIgeDI9Ijg3NS40MiIgeTI9IjM2OS40MyIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjE4IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMTI3MC4zMSIgeTE9IjQ5Mi40IiB4Mj0iMTI4Ny45OSIgeTI9IjQ5Mi40IiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMjgiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIxMjc5LjE1IiB5MT0iNDgzLjU2IiB4Mj0iMTI3OS4xNSIgeTI9IjUwMS4yNCIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjI4IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMjY1LjU0IiB5MT0iNzc1LjE3IiB4Mj0iMjg0LjIxIiB5Mj0iNzc1LjE3IiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMjQiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIyNzQuODgiIHkxPSI3NjUuODMiIHgyPSIyNzQuODgiIHkyPSI3ODQuNSIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjI0IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMTMxNS41NCIgeTE9IjYwMC44NSIgeDI9IjEzMzcuMyIgeTI9IjYwMC44NSIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjE0IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMTMyNi40MiIgeTE9IjU4OS45NyIgeDI9IjEzMjYuNDIiIHkyPSI2MTEuNzMiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xNCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjEwMC4xOSIgeTE9Ijc2Ni44MiIgeDI9IjExNi4zMyIgeTI9Ijc2Ni44MiIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjEyIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMTA4LjI2IiB5MT0iNzU4Ljc1IiB4Mj0iMTA4LjI2IiB5Mj0iNzc0Ljg5IiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMTIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIxNTAxLjc3IiB5MT0iNjIzLjciIHgyPSIxNTE0LjI5IiB5Mj0iNjIzLjciIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xOSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjE1MDguMDMiIHkxPSI2MTcuNDQiIHgyPSIxNTA4LjAzIiB5Mj0iNjI5Ljk2IiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMTkiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIzNTkuNzEiIHkxPSI4NzYuMDQiIHgyPSIzNzYuMDUiIHkyPSI4NzYuMDQiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4yNyIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjM2Ny44OCIgeTE9Ijg2Ny44NyIgeDI9IjM2Ny44OCIgeTI9Ijg4NC4yIiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMjciIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIxMTQ4LjgiIHkxPSIxNTIuMDYiIHgyPSIxMTY3LjM0IiB5Mj0iMTUyLjA2IiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMjciIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIxMTU4LjA3IiB5MT0iMTQyLjc5IiB4Mj0iMTE1OC4wNyIgeTI9IjE2MS4zNCIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjI3IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMTMwNC43OCIgeTE9IjIyMi41MSIgeDI9IjEzMjIuNjYiIHkyPSIyMjIuNTEiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjEzMTMuNzIiIHkxPSIyMTMuNTYiIHgyPSIxMzEzLjcyIiB5Mj0iMjMxLjQ1IiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMTUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIyMzIuODEiIHkxPSI2MjYuMTciIHgyPSIyNTUuOTMiIHkyPSI2MjYuMTciIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xNCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjI0NC4zNyIgeTE9IjYxNC42MSIgeDI9IjI0NC4zNyIgeTI9IjYzNy43MyIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjE0IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMTAzOC4xNCIgeTE9Ijg3Mi4yOCIgeDI9IjEwNjQuNDIiIHkyPSI4NzIuMjgiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xMyIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjEwNTEuMjgiIHkxPSI4NTkuMTQiIHgyPSIxMDUxLjI4IiB5Mj0iODg1LjQyIiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMTMiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIyMDMuMjMiIHkxPSI5MTkuMzgiIHgyPSIyMjAuNDYiIHkyPSI5MTkuMzgiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xMyIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjIxMS44NCIgeTE9IjkxMC43NyIgeDI9IjIxMS44NCIgeTI9IjkyNy45OSIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjEzIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMTQ3NC4yNCIgeTE9IjMyMy4wNiIgeDI9IjE0OTcuNzIiIHkyPSIzMjMuMDYiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4yMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjE0ODUuOTgiIHkxPSIzMTEuMzIiIHgyPSIxNDg1Ljk4IiB5Mj0iMzM0LjgxIiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSI1ODYuNzUiIHkxPSI1MDQuMTUiIHgyPSI2MDMuMzgiIHkyPSI1MDQuMTUiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4yNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjU5NS4wNyIgeTE9IjQ5NS44NCIgeDI9IjU5NS4wNyIgeTI9IjUxMi40NyIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjI1IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iNTY2Ljk4IiB5MT0iMzMxLjkxIiB4Mj0iNTkyLjciIHkyPSIzMzEuOTEiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjU3OS44NCIgeTE9IjMxOS4wNSIgeDI9IjU3OS44NCIgeTI9IjM0NC43NyIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjE1IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iODQyLjQxIiB5MT0iNTU0LjY0IiB4Mj0iODU0LjQ0IiB5Mj0iNTU0LjY0IiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMTUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSI4NDguNDMiIHkxPSI1NDguNjIiIHgyPSI4NDguNDMiIHkyPSI1NjAuNjUiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjEzNzkuOTgiIHkxPSI5ODIuNzEiIHgyPSIxMzk3LjQ1IiB5Mj0iOTgyLjcxIiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMTkiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIxMzg4LjcxIiB5MT0iOTczLjk4IiB4Mj0iMTM4OC43MSIgeTI9Ijk5MS40NSIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjE5IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMTcxLjM5IiB5MT0iNTI5LjAxIiB4Mj0iMTg5LjE0IiB5Mj0iNTI5LjAxIiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMTkiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIxODAuMjYiIHkxPSI1MjAuMTQiIHgyPSIxODAuMjYiIHkyPSI1MzcuODkiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xOSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjU5Mi4yNiIgeTE9IjM2OC44MyIgeDI9IjYxOC44NyIgeTI9IjM2OC44MyIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjI0IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iNjA1LjU2IiB5MT0iMzU1LjUzIiB4Mj0iNjA1LjU2IiB5Mj0iMzgyLjE0IiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMjQiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSI3MDcuMjkiIHkxPSIxNDQuNTEiIHgyPSI3MjAuMTIiIHkyPSIxNDQuNTEiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjcxMy43MSIgeTE9IjEzOC4xIiB4Mj0iNzEzLjcxIiB5Mj0iMTUwLjkzIiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMTIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIyOTkuNDQiIHkxPSI2MTYuMDMiIHgyPSIzMTkuNzgiIHkyPSI2MTYuMDMiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjMwOS42MSIgeTE9IjYwNS44NyIgeDI9IjMwOS42MSIgeTI9IjYyNi4yIiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMTIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIxNjEzLjk1IiB5MT0iNjk2Ljc0IiB4Mj0iMTYzNy4zIiB5Mj0iNjk2Ljc0IiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMjYiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIxNjI1LjYzIiB5MT0iNjg1LjA2IiB4Mj0iMTYyNS42MyIgeTI9IjcwOC40MiIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjI2IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iNjE4LjU1IiB5MT0iOTEwLjYiIHgyPSI2NDYuMTciIHkyPSI5MTAuNiIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjI2IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iNjMyLjM2IiB5MT0iODk2Ljc5IiB4Mj0iNjMyLjM2IiB5Mj0iOTI0LjQxIiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMjYiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIxNDYuNzkiIHkxPSI4NjIuNzIiIHgyPSIxNzQuNTQiIHkyPSI4NjIuNzIiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjE2MC42NiIgeTE9Ijg0OC44NSIgeDI9IjE2MC42NiIgeTI9Ijg3Ni41OSIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjEyIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMTU5Ni45NCIgeTE9IjgzMC4wOCIgeDI9IjE2MDkuNDYiIHkyPSI4MzAuMDgiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4yMyIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjE2MDMuMiIgeTE9IjgyMy44MyIgeDI9IjE2MDMuMiIgeTI9IjgzNi4zNCIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjIzIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMTQxMC4wNiIgeTE9Ijc2OS4zNyIgeDI9IjE0MjIuOTgiIHkyPSI3NjkuMzciIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4yNyIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjE0MTYuNTIiIHkxPSI3NjIuOTEiIHgyPSIxNDE2LjUyIiB5Mj0iNzc1LjgzIiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMjciIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIxOTYuNjQiIHkxPSIxNTcuODkiIHgyPSIyMjMuNzkiIHkyPSIxNTcuODkiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xOSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjIxMC4yMSIgeTE9IjE0NC4zMiIgeDI9IjIxMC4yMSIgeTI9IjE3MS40NyIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjE5IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iMzgzLjAyIiB5MT0iNDQzLjE1IiB4Mj0iNDA0Ljk5IiB5Mj0iNDQzLjE1IiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMTUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIzOTQuMDEiIHkxPSI0MzIuMTYiIHgyPSIzOTQuMDEiIHkyPSI0NTQuMTQiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4xNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjU0IiB5MT0iNTQiIHgyPSIxMjQiIHkyPSI1NCIgc3Ryb2tlPSIjNkI2MjgwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1vcGFjaXR5PSIwLjI1IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48bGluZSB4MT0iNTQiIHkxPSI1NCIgeDI9IjU0IiB5Mj0iMTI0IiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMjUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIxODY2IiB5MT0iNTQiIHgyPSIxNzk2IiB5Mj0iNTQiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4yNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjE4NjYiIHkxPSI1NCIgeDI9IjE4NjYiIHkyPSIxMjQiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4yNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjU0IiB5MT0iMTAyNiIgeDI9IjEyNCIgeTI9IjEwMjYiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4yNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjU0IiB5MT0iMTAyNiIgeDI9IjU0IiB5Mj0iOTU2IiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMjUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIxODY2IiB5MT0iMTAyNiIgeDI9IjE3OTYiIHkyPSIxMDI2IiBzdHJva2U9IiM2QjYyODAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMjUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxsaW5lIHgxPSIxODY2IiB5MT0iMTAyNiIgeDI9IjE4NjYiIHkyPSI5NTYiIHN0cm9rZT0iIzZCNjI4MCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC4yNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PC9zdmc+\") center/cover no-repeat;\n  opacity: .30; /* light（§P2.5 #18） */\n  pointer-events: none;\n}\n\nbody[data-ds-dark-theme] [data-content-phase='hero']::before {\n  opacity: .12; /* dark（P3：画布由近黑换成官方紫 P600，原 .08 已读不出来；.12 保留「空 SEKAI」的雾感） */\n}\n\n/* ── 19. P1-5 hero 标题（§P1.8 / §P5.2）\n   锚点：标题容器 div:has(> span > [data-slot='conversation.hero.brand.mark'])\n   （live 实测 headline > span.fishHitbox > slot.brand.mark；:has() 经过 loader scope 后仍生效）。\n   **P5 变更**：这一行原本承载「25:00」时钟（P1-5），现改为**官方窗口标题原文**\n   「25時、ナイトコードで」——官方标题栏就是这行字，P1 的 25:00 本就是它的替身；\n   改后标题与 P3 的「静止缺口环」同框，与官方母题一致。\n   位置：不再绝对定位到标题下方，而是作为标题行的 flex 项，与左侧图标（现为三日月）并排居中。\n   字阶沿用宿主标题行计算值 26px / 32px（颜色 inherit → 随主题），字重取官方标题的粗体 600。\n   P1 的 hero 25:00 数值随本条作废（design-facts §P5.2 记偏差）。 */\nbody div:has(> span > [data-slot='conversation.hero.brand.mark']) {\n  position: relative;\n}\n\nbody div:has(> span > [data-slot='conversation.hero.brand.mark'])::after {\n  content: '25時、ナイトコードで';\n  font-size: 26px;\n  line-height: 32px;\n  font-weight: 600; /* 官方标题为粗体（视觉系统 §3：15px/600） */\n  color: inherit; /* 跟随宿主标题色（dark #FFFFFF / light 墨紫） */\n  white-space: nowrap;\n  pointer-events: none;\n}\n\n/* ── 20. hero 页隐藏会话头部的 25:00（避免与宿主「展开底部面板」浮层按钮重叠）\n   live 实测：hero 页 header 只有 [data-dsh-bottom-toggle] 的 dockFallback 浮层\n   （absolute top:11px left:1364px，28×28）刚好占住标题栏右侧空位，与头部时钟重叠；\n   hero 自己的 25:00 已放标题下方（§19），所以 hero 页头部时钟隐藏。两主题同（§P2.5 #20）。 */\nbody:has([data-content-phase='hero']) [data-conversation-header-corner]::before {\n  display: none;\n}\n\n/* ── 21. P1-8 微动效：hover 只做颜色渐隐，不缩放/不发光/不位移\n   P3：时长档改成官方四档里的 hover 档 80ms + 官方缓动 cubic-bezier(.2,0,0,1)\n   （视觉系统 §5：四档 = 40 按下 / 80 hover / 160 状态 / 240 位移；进入用快起稳停）。\n   原 120ms ease-out 是 P1 自定值（§P1.9 / §P1.7 P1-15），P3 按官方档位替换。\n   只动 background-color / background-image / box-shadow / color；数值回指 §P1.9 / §P1.7 P1-15。\n   N9 实测（P1 第二批尾巴）：transition 是「整体替换」而非叠加，全局 `body button` 会盖掉\n   宿主按钮自己的动效——[data-dsh-bottom-toggle] 的 `background/color .3s cubic-bezier(.4,0,.2,1)`\n   被压成 120ms ease-out（按压反馈曲线被换）。故作用范围收窄为「会话行 + composer 按钮」：\n   · 侧栏会话行（含行内 slot/title 文本）：宿主无过渡 → 皮肤补 80ms（行过渡保留）；\n   · composer 输入卡内按钮（[data-composer-card='true']，官方 data-* 锚点，live 实测 4 个：\n     加文件/访问模式/选模型/发送）：其中 3 个宿主无过渡（`all 0s`）→ 皮肤补 120ms；\n     发送按钮宿主的 `background-color .1s ease` 会被统一为 `120ms ease-out`（同为颜色渐隐，\n     100→120ms 差异小，属皮肤动效口径；若不接受此替换，只能整体去掉 button 规则）；\n   · composer 之外一律不碰：bottom-toggle（宿主 `.3s cubic-bezier(.4,0,.2,1)`）、\n     侧栏/头部/右栏（宿主 `all 0s`）、turn-process（宿主 `color .1s`）等按钮回到各自宿主默认。\n   菜单项不做：[role='menuitem'] 规则已回退（design-facts v2.4「菜单项动效未做」；菜单项本身\n   也是 <button>，实测宿主 menu item 无 transition = `all 0s`，归宿主默认）。\n   矩阵证据（有/无规则两列 computed + CSSOM deleteRule）：.team/builder/p1b-n9.md、n9-matrix.json。 */\nbody [data-row-key^='session:'],\nbody [data-row-key^='session:'] span {\n  transition:\n    background-color 80ms cubic-bezier(.2,0,0,1),\n    background-image 80ms cubic-bezier(.2,0,0,1),\n    box-shadow 80ms cubic-bezier(.2,0,0,1),\n    color 80ms cubic-bezier(.2,0,0,1);\n}\n\nbody [data-composer-card='true'] button {\n  transition:\n    background-color 120ms ease-out,\n    border-color 120ms ease-out,\n    color 120ms ease-out;\n}\n\n/* 无障碍：系统要求减少动态时直接关掉过渡（architect §P1.9 建议） */\n@media (prefers-reduced-motion: reduce) {\n  body [data-row-key^='session:'],\n  body [data-row-key^='session:'] span,\n  body [data-composer-card='true'] button {\n    transition: none;\n  }\n}\n\n/* ══ P2 代码块层（L3；§P2.2.7 方案 B / §P2.5 #22–24）══════════════════════════\n   口径：代码块两主题同深底 #0D0817（token 双值同 dark），读作「房间里的屏幕」。\n   于是 light 主题下：代码块文字/语法色不能继承 body 的墨紫字与官方 light 语法盘，\n   必须在 patches 里钉成官方 dark 值（数值依据 token-map §G.4，7.97–13.38:1 全达标）。 */\n\n/* ── 22. P1-6 shiki 前景补值（审计发现：皮肤态 --shiki-foreground 为空）\n   根因同 font-family：官方把它声明在 :root，皮肤根 token reset 后变 invalid（live 实测 \"\"）。\n   P2（§P2.5 #22）改为钉死 #EDEAF7：代码块两主题同深底，light 的 label-primary 是墨紫，\n   放暗代码块上不可读；两主题同值。 */\nbody {\n  --shiki-foreground: #EDEAF7;\n}\n\n/* ── 23. 官方 dark shiki 语法 9 色钉死（§P2.5 #23；两主题同值）\n   方案 B：两主题统一用官方 dark 语法色 —— 官方 light 语法色在浅底上 7/9 <4.5:1，\n   自造 9 色违背 P1「语法色不映射」决定（§P1.10）。值 = token-map §G.4 官方 dark 9 色，\n   在 #0D0817 上 7.97–13.38:1 全达标。语法语义仍归第三方 shiki，皮肤只提供变量值。 */\nbody {\n  --shiki-token-constant: #4dabf7;\n  --shiki-token-string: #69db7c;\n  --shiki-token-string-expression: #8ce99a;\n  --shiki-token-comment: #adb5bd;\n  --shiki-token-keyword: #faa2c1;\n  --shiki-token-parameter: #ffa94d;\n  --shiki-token-function: #b197fc;\n  --shiki-token-punctuation: #ced4da;\n  --shiki-token-link: #74c0fc;\n}\n\n/* ── 24. 代码块文字色钉死 #EDEAF7（§P2.5 #24；live 实测 plain pre 会继承 body 色）\n   light 主题下若不钉，代码块会变「墨紫字 + 深底」不可读（p2-light-code-crop.png 前/后）。\n   锚点 [data-code-wrap='true'] live 实测存在；下面 pre/code 两层兜住 shiki 直接渲染的节点。\n   两主题同值。 */\nbody [data-code-wrap='true'],\nbody [data-code-wrap='true'] pre,\nbody [data-code-wrap='true'] code {\n  color: #EDEAF7;\n}\n\n/* ── 25. P2 修正：代码块 banner（语言标签 + 换行/复制按钮）—— light 对比度必修\n   问题（P2 验收实测）：banner 底与代码块同为深色（wrap #0D0817 / banner token #170E28），\n   但 light 下宿主的 label-tertiary / label-secondary 是墨紫（#6A6284 / #4A4362），\n   语言标签对底仅 3.47:1、按钮图标 2.13:1 → 11px 文字/图标不可读（dark 下宿主给浅色 6.84/11.5 无此问题）。\n   锚点：`[data-code-block-banner='true']`（0.2.2-rc.5 live 实测语义属性，非哈希类名）；\n   只改 banner 内文字/图标颜色，**不进入 [data-code-block-content]**，shiki 9 色（inline style）不受影响。\n   两主题同值：标签 #EDEAF7（对 #0D0817 = 16.64:1）、图标按钮 #C9C2DC（11.5:1）；dark 下标签较原\n   #9C93B8（6.84）更亮，属本次修正的既定偏差（记入 .team/builder/p2.md）。\n   退化安全：宿主若改结构/去掉该属性，规则不命中 → 回退宿主色，仅对比度回落，不影响布局与语法色。 */\nbody [data-code-wrap='true'] [data-code-block-banner='true'],\nbody [data-code-wrap='true'] [data-code-block-banner='true'] span {\n  color: #EDEAF7;\n}\n\nbody [data-code-wrap='true'] [data-code-block-banner='true'] button {\n  color: #C9C2DC;\n}\n\n\n/* ══ P3 Nightcord 视觉母题层（L3；§P3.2–§P3.6）════════════════════════════\n   上游事实源：Nightcord界面考古清单.md（A-01/A-02/A-03/A-05/A-07、B-04/B-05、D-02/D-04/E-01）\n   + 2026-11-28 视觉系统规范 §1.2（hover/选中语法）、§1.3（三色点）、§2（几何）、§3（字体）、\n   §4.2/§4.7（侧栏分组 / 空态）、§5（动效四档）。\n   宿主依赖（0.2.2-rc.5 live 实测，§P3.7）：[data-dsh-surface='sidebar']、[data-window-drag='true']、\n   [data-sidebar-workspace-header]、[data-row-key^='session:']、[data-composer-card='true']、\n   [data-content-phase='hero']、[data-slot='conversation.hero.brand.mark']。\n   双主题写法同前：基础块 = light，紧随其后 body[data-ds-dark-theme] 覆盖块 = dark。 */\n\n/* ── 26. P3-1 标题栏三色圆点（Nightcord 的招牌母题）→ P9 升级为可点击按钮\n   实测（A-01 / D-04，官方画面像素采样）：窗口标题栏右上角三颗实心点，\n   青 #47ECFF（x940–944）、黄 #FFDD55（x954–959）、品红 #FF54A9（x969–973），y8–14\n   → 直径 ≈6–7px、间距 ≈15px、右缘留白 ≈15px。\n   构图（官方）：标题在左、点在右 —— 本机落位在侧栏 logoRow（app 标题所在行），\n   右端在品牌名与折叠按钮之间，与官方构图等价（§P3.1 理由）。\n\n   ── P9 变更：三色点从「纯装饰」升级为「一键切换宿主明暗主题」的按钮\n   为什么必须用 JS 而不是纯 CSS（2026-12-01 live 实测，§P9.1）：\n     · 宿主明暗是**服务端持久化状态**（`ui-theme` 设置命名空间），宿主渲染成\n       `html[data-ds-theme-source]` + `body[data-ds-dark-theme]`；CSS 改不了属性。\n     · 宿主自带的外观开关在设置模态里（`button.Iwzhua_themeCube`，文案「浅色/深色」），\n       但模态关闭时那两个按钮**被卸载**（实测：关闭后匹配按钮数 = 0）→ CSS 无法搬用。\n     · 壳层里也没有可复用的持久状态载体（实测 0 details / 0 dialog / 0 popover /\n       0 radio / 0 anchor[href^=\"#\"]）→ 没有纯 CSS 开关可挂。\n     → 按钮的行为必须由 JS 承担，走皮肤契约的受信逃逸舱 hooks.mjs（skin/hooks.mjs）。\n\n   画法分工（保持视觉零改动）：\n     · 三颗点的**像素仍由 CSS 画**（radial-gradient 三层），不引 asset、不改尺寸盒；\n     · hooks.mjs 只注入一个**透明的真实 <button>** 作为可聚焦/可点击/可朗读的载体，\n       覆盖在三色点同一几何位置（right:36px / top:50% / 27×7）；\n     · hooks 未就绪（hooks 被门禁拒绝 / 皮肤未激活）时，::after 伪元素继续担任装饰，\n       视觉与 P3 完全一致 → 纯 CSS 降级路径不丢母题。\n\n   色彩：dark = 官方原值（这三颗点本来就长在深紫底上）；\n         light = 官方原值在浅底上黄点仅 1.21:1（等于看不见）→ 同色相压深三档，\n         保持 ≥3:1（§P3.1.3）：青 #0090A8 / 黄 #A87A00 / 品红 #C4307C。 */\nbody [data-dsh-surface='sidebar'] [data-window-drag='true'] {\n  position: relative;\n}\n\nbody [data-dsh-surface='sidebar'] [data-window-drag='true']::after {\n  content: '';\n  position: absolute;\n  right: 36px; /* 距侧栏折叠按钮 8px（按钮占 x244–272） */\n  top: 50%;\n  transform: translateY(-50%);\n  width: 27px;\n  height: 7px;\n  pointer-events: none; /* 装饰件：点击穿透（P9 之前纯装饰，见 §P9.1） */\n  /* light = 「房间开了灯」：官方原值在浅底上黄点仅 1.21:1（等于看不见）\n     → 同色相压深三档，保持 ≥3:1（§P3.1.3）：青 #0090A8 / 黄 #A87A00 / 品红 #C4307C */\n  background-image:\n    radial-gradient(circle 3.5px at 3.5px 50%, #0090a8 0 3.5px, transparent 3.6px),\n    radial-gradient(circle 3.5px at 13.5px 50%, #a87a00 0 3.5px, transparent 3.6px),\n    radial-gradient(circle 3.5px at 23.5px 50%, #c4307c 0 3.5px, transparent 3.6px);\n}\n\nbody[data-ds-dark-theme] [data-dsh-surface='sidebar'] [data-window-drag='true']::after {\n  /* dark = 官方原值（这三颗点本来就长在深紫底上） */\n  background-image:\n    radial-gradient(circle 3.5px at 3.5px 50%, #47ecff 0 3.5px, transparent 3.6px),\n    radial-gradient(circle 3.5px at 13.5px 50%, #ffdd55 0 3.5px, transparent 3.6px),\n    radial-gradient(circle 3.5px at 23.5px 50%, #ff54a9 0 3.5px, transparent 3.6px);\n}\n\n/* ── 26b. P9 三色点按钮载体（hooks.mjs 注入的真实 <button>）\n   hooks 就绪时：按钮接管三色点（自身画点、吃掉点击、承担焦点与朗读）；\n   宿主的 ::after 装饰同步隐藏，避免两层点重叠。\n   几何与 §26 的 ::after 完全一致（right:36px / top:50% / 27×7）→ 零位移。\n   命中区：按钮盒只有 7px 高（就是三颗点），点不准 → 用 ::before 向外扩到 39×21，\n   伪元素上的点击仍派发给按钮本体（浏览器行为），视觉盒完全不变。\n   焦点环：走 token --dsw-focus-ring-color（0.4.1 起 light #9B6BFF / dark #D9CCFF）。 */\nbody [data-nightcord-theme-toggle] {\n  position: absolute;\n  right: 36px;\n  top: 50%;\n  transform: translateY(-50%);\n  width: 27px;\n  height: 7px;\n  margin: 0;\n  padding: 0;\n  border: 0;\n  background-color: transparent;\n  background-image:\n    radial-gradient(circle 3.5px at 3.5px 50%, #0090a8 0 3.5px, transparent 3.6px),\n    radial-gradient(circle 3.5px at 13.5px 50%, #a87a00 0 3.5px, transparent 3.6px),\n    radial-gradient(circle 3.5px at 23.5px 50%, #c4307c 0 3.5px, transparent 3.6px);\n  background-repeat: no-repeat;\n  cursor: pointer;\n  transition: filter 80ms ease-out; /* 官方 hover 档 80ms（视觉系统 §5） */\n}\n\n/* 命中区扩展：向外 6px（左右）/ 7px（上下）→ 39×21 的可点范围，视觉不变 */\nbody [data-nightcord-theme-toggle]::before {\n  content: '';\n  position: absolute;\n  inset: -7px -6px;\n}\n\nbody[data-ds-dark-theme] [data-nightcord-theme-toggle] {\n  background-image:\n    radial-gradient(circle 3.5px at 3.5px 50%, #47ecff 0 3.5px, transparent 3.6px),\n    radial-gradient(circle 3.5px at 13.5px 50%, #ffdd55 0 3.5px, transparent 3.6px),\n    radial-gradient(circle 3.5px at 23.5px 50%, #ff54a9 0 3.5px, transparent 3.6px);\n}\n\n/* 宿主装饰让位给按钮（hooks 就绪时） */\nbody [data-dsh-surface='sidebar'] [data-window-drag='true']:has([data-nightcord-theme-toggle])::after {\n  content: none;\n}\n\n/* hover：点微微发亮（官方母题保持静止，这里只给交互反馈，不改形状） */\nbody [data-nightcord-theme-toggle]:hover {\n  filter: brightness(1.18);\n}\n\n/* 焦点环：走 token，light #9B6BFF（3.05–3.37）/ dark #D9CCFF（3.66–7.46），过 3:1 */\nbody [data-nightcord-theme-toggle]:focus-visible {\n  outline: 2px solid var(--dsw-focus-ring-color);\n  outline-offset: 2px;\n}\n\n/* ── 27. P3-2 侧栏行交互语法：hover 给「框」、选中给「面」\n   官方（视觉系统 §1.2 + A-03/E-01）：hover = 底 #443C5F（白 3% 叠 P700）+ 1px 内描边白 20%；\n   press = 底 #383151（黑 12% 叠 P700）+ 描边白 30%；选中 = **整条填充** #4F4869，**不做左侧色条**。\n   「选中=填充」由 token --dsw-alias-interactive-bg-hover 承担（P3 已改为 #4F4869；宿主\n   .sessionRow._selectedFill 用的就是它，见 §P3.7）。\n   hover/press 一律用 background-image（渐变）而不是 background-color：渐变叠在 background-color\n   之上 → 选中行的填充不会被 hover 覆盖（官方：选中行 hover 仍保持填充），也不与宿主抢\n   background-color。宿主对会话行**没有**任何 hover 规则（live 实测）→ 这套语法完全由皮肤提供。 */\nbody [data-row-key^='session:']:hover,\nbody [data-row-key^='workspace:']:hover {\n  background-image: linear-gradient(#2a24400a, #2a24400a); /* light：墨 4% */\n  box-shadow: inset 0 0 0 1px #2a244014; /* light：墨 8% 内描边 */\n}\n\nbody[data-ds-dark-theme] [data-row-key^='session:']:hover,\nbody[data-ds-dark-theme] [data-row-key^='workspace:']:hover {\n  background-image: linear-gradient(#edeaf708, #edeaf708); /* 白 3% 叠 P700 = 官方 #443C5F */\n  box-shadow: inset 0 0 0 1px #edeaf733; /* 白 20% 内描边 */\n}\n\nbody [data-row-key^='session:']:active,\nbody [data-row-key^='workspace:']:active {\n  background-image: linear-gradient(#2a244014, #2a244014); /* light：墨 8% */\n  box-shadow: inset 0 0 0 1px #2a24402e; /* light：墨 18% */\n  transition-duration: 40ms; /* 官方按下档 40ms（视觉系统 §5） */\n}\n\nbody[data-ds-dark-theme] [data-row-key^='session:']:active,\nbody[data-ds-dark-theme] [data-row-key^='workspace:']:active {\n  background-image: linear-gradient(#0000001f, #0000001f); /* 黑 12% 叠 P700 = 官方 #383151 */\n  box-shadow: inset 0 0 0 1px #edeaf74d; /* 白 30% */\n  transition-duration: 40ms;\n}\n\n/* ── 28. P3-3 分组标题语法：半角「>」前缀 + 字距 .10em\n   实测（B-04 / A-03）：官方分组标题原样是「> ボイスチャット」「> オフライン」——\n   前缀是**半角 > 字符**，不是旋转三角（视觉系统 §4.2 明确「不换旋转三角」）；\n   字距 .10em（§3：全站唯一允许拉开字距之处）。\n   落位：宿主侧栏唯一的分组标题锚点 [data-sidebar-workspace-header]（live 实测：其第一个\n   子元素就是标题 span）。前缀用 ::before 纯文本注入，不改宿主 DOM、不改宿主文案。 */\nbody [data-sidebar-workspace-header] > span:first-child {\n  font-size: 12px; /* 官方 11px / 600；本机侧栏 280px，取同档可读的 12px（§P3.4） */\n  font-weight: 600;\n  letter-spacing: 0.10em;\n  color: var(--dsw-alias-label-caption); /* 双值；官方分组标题是灰紫调 */\n}\n\nbody [data-sidebar-workspace-header] > span:first-child::before {\n  content: '> '; /* 半角 > + 空格，与官方同构 */\n}\n\n/* ── 29. P3-4 字体与排版：官方 Noto Sans 系 + 0.02em 字距 + tabular-nums\n   实测（视觉系统 §3）：官方字体栈 \"Noto Sans JP\",\"Hiragino Sans\",\"Yu Gothic UI\",\"Meiryo\",sans-serif；\n   正文 14/24、字距 .02em；时间戳/文件副行必须 tabular-nums（否则「昨日 6:18」在列表里抖动）；\n   禁止把 -apple-system 放首位（会抢先命中拉丁字形、破坏日文节奏）。\n   本机字体实测（PowerShell InstalledFontCollection）：Noto Sans JP / Noto Sans SC / Yu Gothic UI /\n   Meiryo UI / Microsoft YaHei UI 均已安装 → 官方栈可原样落地，无需外部字体文件（皮肤零远程资源）。\n   中文优先 Noto Sans SC（本机 UI 是中文；JP 字形与简体混排会花），日文回落 Noto Sans JP。\n   宿主全站字体由 --dsw-font-family 驱动（live 实测 body 的 font-family 即其取值）→ 改变量即可。 */\nbody {\n  --dsw-font-family: 'Noto Sans SC', 'Noto Sans JP', 'Yu Gothic UI', 'Microsoft YaHei UI', 'Meiryo UI', sans-serif;\n  --dsh-font-family-text-default: 'Noto Sans SC', 'Noto Sans JP', 'Yu Gothic UI', 'Microsoft YaHei UI', 'Meiryo UI', sans-serif;\n  font-family: var(--dsw-font-family);\n  letter-spacing: 0.02em; /* 官方正文档 */\n  font-variant-numeric: tabular-nums; /* 官方：时间戳/副行必须等宽数字 */\n}\n\n/* ── 30. P3-5 空态母题：静止的「缺口环」\n   实测（A-07 / 视觉系统 §4.7）：官方空状态用一枚**静止不转**的缺口环（直径 60px、线宽 4px、\n   两道弧、opacity .20）。本机 hero 有宿主自己的标题与占位文案，只补几何母题：\n   环浮在标题上方 24px（官方空态里环就在文字上方）。\n   画法：圆形 + 上/下描边着色、左右透明 → 恰好是「双弧缺口环」，与官方加载环同一几何；\n   静止不转、无动画（官方画像是静态循环，D-05）。 */\nbody div:has(> span > [data-slot='conversation.hero.brand.mark'])::before {\n  content: '';\n  position: absolute;\n  left: 50%;\n  bottom: calc(100% + 24px); /* 官方：环与文字之间 24px */\n  transform: translateX(-50%);\n  width: 60px; /* 官方实测 60px */\n  height: 60px;\n  border: 4px solid transparent; /* 官方线宽 4px */\n  border-top-color: var(--dsw-alias-label-caption);\n  border-bottom-color: var(--dsw-alias-label-caption);\n  border-radius: 50%;\n  opacity: .20; /* 官方：静止、极淡 */\n  pointer-events: none;\n}\n\n/* ── 31. P4-1 侧栏字标：把宿主的品牌字标换成「nightcord」（原位替换）\n   来源判定（live 实测，DSH 0.2.2-rc.5，tools/_p4_brand_recon.py）：\n   · 侧栏顶栏 logoRow = div[data-dsh-surface='sidebar'] [data-window-drag='true']（官方锚点），\n     其第一个 <button> 是「品牌 / 新建会话」按钮：aria-label=\"新建会话\"、aria-keyshortcuts=\"Control+Alt+N\"；\n   · 可见的「DeepSeek HARNESS」**不是文本节点**（brandTextNodes = []），而是 <svg> 矢量字标\n     （span[data-slot='sidebar.brand.name'] 内 <svg width=\"156\" height=\"24\">）→ CSS 无法「改字」，\n     只能「藏图 + 生成字」；\n   · 官方语义槽位可用，无需哈希类名：data-slot='sidebar.brand.name'（字标）/ 'sidebar.brand.mark'（鲸鱼标）。\n   做法与还原度：\n   · 字标槽在宿主里是 inline style `display: contents`（内联样式，作者表压不过 → 不改它的 display，\n     保持宿主布局模型；display:contents 元素的 ::after 由父级 flex 行承载，位置与原 svg 完全一致）；\n   · 槽内 <svg> display:none（隐藏矢量字标；原字标 156px 的占位随之消失，\n     故字标行整体宽度由 185px 收为 121px——字变短的自然结果，行内其余元素位置不变）；\n   · ::after 生成 'nightcord'，字阶沿用原字标槽的计算值：18px / line-height 24px / 600 /\n     letter-spacing 0.72px / color:inherit（dark = #FFFFFF，light = #2A2440，随宿主主题自动切换）；\n   · 位置：字标槽原本位于 x=45（鲸鱼标 24px + 间距之后），::after 从同一位置起排 → 起始位置不变；\n   · 鲸鱼标（data-slot='sidebar.brand.mark'）按需求**不动**。\n   可访问性：整个字标在 aria-hidden=\"true\" 的 brandIdentity 内 → 生成文本同样不进无障碍树；\n   按钮的 aria-label / 快捷键不变 → 无功能回归。 */\nbody [data-slot='sidebar.brand.name'] > svg {\n  display: none;\n}\n\nbody [data-slot='sidebar.brand.name']::after {\n  content: 'nightcord';\n  font-size: 18px;\n  font-weight: 600;\n  letter-spacing: 0.72px;\n  line-height: 24px;\n  color: inherit; /* 跟随宿主主题：dark #FFFFFF / light #2A2440 */\n  font-family: var(--dsw-font-family);\n}\n\n/* ── 32. P5-1 三日月图标：把两处宿主鲸鱼标换成自绘三日月\n   落点（live 实测，DSH 0.2.2-rc.5）：\n   ① 侧栏品牌标 data-slot='sidebar.brand.mark' → <svg> 24×17.66（鲸鱼 path）；\n   ② hero 标题标 data-slot='conversation.hero.brand.mark' → <svg class=\"…fish\"> 34×25（同一份鲸鱼 artwork）。\n   两者都是**矢量图**而非文本 → 做法是「path 置空 + 让原 svg 元素当 mask 容器」：\n   · svg path { fill:none; stroke:none } → 鲸鱼不可见（作者 CSS 规则优先于 path 的呈现属性）；\n   · svg 元素自身 background-color: currentColor + mask: url(\"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNSAyNSIgd2lkdGg9IjI1IiBoZWlnaHQ9IjI1Ij48ZGVmcz48bWFzayBpZD0ibmMtbW9vbiI+PHJlY3Qgd2lkdGg9IjI1IiBoZWlnaHQ9IjI1IiBmaWxsPSIjMDAwMDAwIi8+PGNpcmNsZSBjeD0iMTIuNSIgY3k9IjEyLjUiIHI9IjEyLjMiIGZpbGw9IiNmZmZmZmYiLz48Y2lyY2xlIGN4PSIxNS43IiBjeT0iMTIuNSIgcj0iOS4xNSIgZmlsbD0iIzAwMDAwMCIvPjwvbWFzaz48L2RlZnM+PGNpcmNsZSBjeD0iMTIuNSIgY3k9IjEyLjUiIHI9IjEyLjMiIGZpbGw9IiNmZmZmZmYiIG1hc2s9InVybCgjbmMtbW9vbikiLz48Y2lyY2xlIGN4PSIxMS41NSIgY3k9IjEyLjUiIHI9IjEuMTUiIGZpbGw9IiNmZmZmZmYiLz48Y2lyY2xlIGN4PSIxOS44NSIgY3k9IjEyLjUiIHI9IjEuMTUiIGZpbGw9IiNmZmZmZmYiLz48L3N2Zz4K\")\n     → 用自绘三日月做遮罩，颜色取 currentColor（dark #FFFFFF / light 墨紫 → 自动跟随主题）。\n   资产 assets/nightcord-moon.svg：**自绘**（本项目，几何见 design-facts §P5.1）：\n   viewBox 0 0 24 18，两段 r=8 圆弧相减得蛾眉月，开口朝右（与官方频道行月牙图标同向，\n   承接视觉系统 §1「月牙 / 缺口」母题）。不改宿主 svg 的尺寸盒 → 布局零位移。 */\nbody [data-slot='sidebar.brand.mark'] > svg,\nbody [data-slot='conversation.hero.brand.mark'] > svg {\n  background-color: currentColor;\n  -webkit-mask: url(\"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNSAyNSIgd2lkdGg9IjI1IiBoZWlnaHQ9IjI1Ij48ZGVmcz48bWFzayBpZD0ibmMtbW9vbiI+PHJlY3Qgd2lkdGg9IjI1IiBoZWlnaHQ9IjI1IiBmaWxsPSIjMDAwMDAwIi8+PGNpcmNsZSBjeD0iMTIuNSIgY3k9IjEyLjUiIHI9IjEyLjMiIGZpbGw9IiNmZmZmZmYiLz48Y2lyY2xlIGN4PSIxNS43IiBjeT0iMTIuNSIgcj0iOS4xNSIgZmlsbD0iIzAwMDAwMCIvPjwvbWFzaz48L2RlZnM+PGNpcmNsZSBjeD0iMTIuNSIgY3k9IjEyLjUiIHI9IjEyLjMiIGZpbGw9IiNmZmZmZmYiIG1hc2s9InVybCgjbmMtbW9vbikiLz48Y2lyY2xlIGN4PSIxMS41NSIgY3k9IjEyLjUiIHI9IjEuMTUiIGZpbGw9IiNmZmZmZmYiLz48Y2lyY2xlIGN4PSIxOS44NSIgY3k9IjEyLjUiIHI9IjEuMTUiIGZpbGw9IiNmZmZmZmYiLz48L3N2Zz4K\") center / contain no-repeat;\n  mask: url(\"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNSAyNSIgd2lkdGg9IjI1IiBoZWlnaHQ9IjI1Ij48ZGVmcz48bWFzayBpZD0ibmMtbW9vbiI+PHJlY3Qgd2lkdGg9IjI1IiBoZWlnaHQ9IjI1IiBmaWxsPSIjMDAwMDAwIi8+PGNpcmNsZSBjeD0iMTIuNSIgY3k9IjEyLjUiIHI9IjEyLjMiIGZpbGw9IiNmZmZmZmYiLz48Y2lyY2xlIGN4PSIxNS43IiBjeT0iMTIuNSIgcj0iOS4xNSIgZmlsbD0iIzAwMDAwMCIvPjwvbWFzaz48L2RlZnM+PGNpcmNsZSBjeD0iMTIuNSIgY3k9IjEyLjUiIHI9IjEyLjMiIGZpbGw9IiNmZmZmZmYiIG1hc2s9InVybCgjbmMtbW9vbikiLz48Y2lyY2xlIGN4PSIxMS41NSIgY3k9IjEyLjUiIHI9IjEuMTUiIGZpbGw9IiNmZmZmZmYiLz48Y2lyY2xlIGN4PSIxOS44NSIgY3k9IjEyLjUiIHI9IjEuMTUiIGZpbGw9IiNmZmZmZmYiLz48L3N2Zz4K\") center / contain no-repeat;\n}\n\nbody [data-slot='sidebar.brand.mark'] > svg path,\nbody [data-slot='conversation.hero.brand.mark'] > svg path {\n  fill: none;\n  stroke: none;\n}\n\n/* ── 33. P5-2 hero 标题文案替换（探索未至之境 / 预览版 → 25時、ナイトコードで）\n   宿主 hero 标题行结构（live 实测）：div.WOwLGG_headline（display:flex, gap 12px 10px）\n   = [span.fishHitbox（内含 brand.mark 槽位 → 鱼标）] + [span.titleGroup（文本「探索未至之境」+「预览版」徽章）]。\n   做法：把**不含** brand.mark 槽位的那个子元素整块隐藏（文本与徽章一起消失），\n        标题文字由 §19 的 ::after 生成（官方标题原文「25時、ナイトコードで」）。\n   选择器只认官方语义槽位，不写哈希类名：\n   「有 brand.mark 的 span 留下、其余隐藏」→ 宿主若换结构，最多退回原标题，不会错位。 */\nbody div:has(> span > [data-slot='conversation.hero.brand.mark']) > span:not(:has([data-slot='conversation.hero.brand.mark'])) {\n  display: none;\n}\n\n/* ── 34. 提问模块「推荐」徽章：文字不能与 accent 背景同色\n   宿主徽章规则（live 实测，DSH 0.2.2-rc.5）：\n     background = --dsw-specific-sidebar-nav-item-active-accent\n     color      = --dsw-alias-button-info-fill\n   Nightcord 的这两个 token 都是 #884499，于是「推荐」二字被背景吃掉。\n   只覆盖徽章文字为 accent 上的前景色；背景、圆角、字号仍归宿主。\n   选择器认官方 data-option-line 语义锚点：第二个 span 才是可选徽章，\n   不写 CSS-Modules 哈希类名；没有徽章时不会误伤选项标题。 */\n[data-option-line] > span + span {\n  color: var(--dsw-alias-label-primary-foreground);\n}\n\n/* 1-2. 皮肤中心加载器无条件追加的两条 */\n[id=\"root\"] { background: transparent; }\nbody { --shiki-background: var(--dsw-alias-markdown-code-block); }\n/* 3. skin.css :root 的非 token 声明（加载器会克隆到 body） */\nbody {\n  color: #2A2440;\n  background-color: transparent;\n}\n/* 4. skin.css 暗色块的正文色 */\nbody[data-ds-dark-theme] {\n  color: #EDEAF7;\n}\n";
  const NIGHTCORD_CSS = "/* Nightcord 夜聊室页面样式（T09 · 参考图重做版）\n   约束：所有选择器以 .nc-root 为根；只使用 --nc-* 局部变量；不读写宿主 --dsw-* token；\n   固定暗色（凌晨一点的房间）；布局全部 flex，消息流不使用绝对定位；不引远程资源。\n   配色与排布取自 discord-clone.html（--panel / --chat / --line / --text / --muted / --ph / --ico）。\n   字体：按拍板口径**不内嵌 woff2 子集**——克隆稿子集按日文用字裁剪，不含中文字形，\n   保留会导致中日文混排字体不一致；统一走系统字体栈（体积同时减少约 98 KB）。\n*/\n\n.nc-root {\n  --nc-out: #0f0b13;\n  --nc-panel: #3c3656;\n  --nc-chat: #4d4865;\n  --nc-line: #504a6a;\n  --nc-text: #ffffff;\n  --nc-label: #e9e9ef;\n  /* 次要文字与占位符在参考图原色（#9a95a6 / #8b8699）下只有 2.97:1 / 3.22:1，\n     不达 WCAG 4.5:1；这里取同色相的提亮值（chat 4.62:1 / panel 6.06:1 / 5.08:1） */\n  --nc-muted: #c0bbce;\n  --nc-ph: #b0abbe;\n  --nc-ico: #b3b0bd;\n  --nc-accent: #c9b8ff;\n  --nc-danger: #ff9a9a;\n  --nc-danger-bg: #4a2430;\n  --nc-font: \"gg sans\", \"Nunito Sans\", \"Noto Sans JP\", \"Yu Gothic UI\", \"Hiragino Sans\",\n    \"Meiryo\", \"Microsoft YaHei\", \"PingFang SC\", \"Segoe UI\", system-ui, sans-serif;\n  position: relative;\n  display: flex;\n  height: 100%;\n  min-height: 0;\n  overflow: hidden;\n  container-type: inline-size;\n  box-sizing: border-box;\n  font-family: var(--nc-font);\n  font-size: 16px;\n  line-height: 1.5;\n  color: var(--nc-text);\n  background: var(--nc-chat);\n  -webkit-font-smoothing: antialiased;\n}\n\n.nc-root *,\n.nc-root *::before,\n.nc-root *::after {\n  box-sizing: border-box;\n}\n\n.nc-root [hidden] {\n  display: none !important;\n}\n\n/* ---------- 侧栏：服务器名 / 频道胶囊 / 成员 / 清空 ---------- */\n\n.nc-root .nc-sidebar {\n  flex: 0 0 300px;\n  display: flex;\n  flex-direction: column;\n  min-width: 0;\n  padding: 21px 20px 16px;\n  background: var(--nc-panel);\n  box-shadow: inset 0 1px 0 rgba(0, 0, 0, 0.3);\n  overflow: hidden;\n}\n\n.nc-root .nc-server {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  min-width: 0;\n  padding: 0 8px;\n  font-size: 16px;\n  line-height: 19px;\n  color: var(--nc-text);\n  white-space: nowrap;\n}\n\n.nc-root .nc-server-name {\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n\n.nc-root .nc-server-chev {\n  flex: 0 0 auto;\n  width: 11px;\n  height: 6px;\n  opacity: 0.5;\n}\n\n.nc-root .nc-server-chev::before {\n  content: \"\";\n  display: block;\n  width: 9px;\n  height: 9px;\n  margin-top: -3px;\n  border-right: 1.6px solid var(--nc-text);\n  border-bottom: 1.6px solid var(--nc-text);\n  transform: rotate(45deg);\n}\n\n.nc-root .nc-rule {\n  flex: 0 0 auto;\n  height: 1px;\n  margin: 22px 0 14px;\n  background: rgba(0, 0, 0, 0.16);\n}\n\n.nc-root .nc-channel {\n  display: flex;\n  align-items: center;\n  gap: 12px;\n  min-width: 0;\n  height: 34px;\n  padding: 0 14px;\n  border-radius: 8px;\n  background: var(--nc-chat);\n}\n\n.nc-root .nc-channel-icon {\n  width: 23px;\n  height: 23px;\n  flex: 0 0 23px;\n  object-fit: contain;\n}\n\n.nc-root .nc-channel-title {\n  font-size: 15px;\n  font-weight: 700;\n  color: var(--nc-text);\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n\n.nc-root .nc-members {\n  list-style: none;\n  margin: 14px 0 0;\n  padding: 0;\n  display: flex;\n  flex-direction: column;\n  gap: 10px;\n  min-height: 0;\n  overflow-y: auto;\n}\n\n.nc-root .nc-member {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  min-width: 0;\n  height: 32px;\n  padding: 0 8px;\n  color: var(--nc-label);\n}\n\n.nc-root .nc-member-name {\n  font-size: 15px;\n  line-height: 32px;\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n\n.nc-root .nc-avatar {\n  width: 32px;\n  height: 32px;\n  flex: 0 0 32px;\n  border-radius: 50%;\n  object-fit: cover;\n  background: var(--nc-line);\n}\n\n.nc-root .nc-clear {\n  margin-top: auto;\n  width: 100%;\n  padding: 8px 10px;\n  border: 0;\n  border-radius: 8px;\n  background: transparent;\n  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.11);\n  color: var(--nc-label);\n  font: inherit;\n  font-size: 13px;\n  cursor: pointer;\n}\n\n.nc-root .nc-clear:hover {\n  background: var(--nc-chat);\n}\n\n.nc-root .nc-clear-armed {\n  background: var(--nc-danger-bg);\n  box-shadow: inset 0 0 0 1px var(--nc-danger);\n  color: #ffe4e4;\n}\n\n/* ---------- 主区：头部 / 消息流 / 横幅 / 输入 ---------- */\n\n.nc-root .nc-main {\n  flex: 1 1 auto;\n  min-width: 0;\n  min-height: 0;\n  display: flex;\n  flex-direction: column;\n  background: var(--nc-chat);\n}\n\n.nc-root .nc-header {\n  flex: 0 0 auto;\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  height: 56px;\n  padding: 0 20px;\n  background: var(--nc-panel);\n  box-shadow: inset 0 -1px 0 rgba(255, 255, 255, 0.055), 0 1px 0 rgba(0, 0, 0, 0.28);\n}\n\n.nc-root .nc-header-icon {\n  width: 24px;\n  height: 24px;\n  flex: 0 0 24px;\n  object-fit: contain;\n}\n\n.nc-root .nc-header-title {\n  font-size: 16px;\n  font-weight: 700;\n  color: var(--nc-text);\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n\n.nc-root .nc-back {\n  flex: 0 0 auto;\n  margin-left: auto;\n  padding: 6px 12px;\n  border: 0;\n  border-radius: 8px;\n  background: transparent;\n  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.11);\n  color: var(--nc-label);\n  font: inherit;\n  font-size: 13px;\n  cursor: pointer;\n}\n\n.nc-root .nc-back:hover {\n  background: var(--nc-chat);\n}\n\n.nc-root .nc-messages {\n  flex: 1 1 auto;\n  min-height: 0;\n  overflow-y: auto;\n  display: flex;\n  flex-direction: column;\n  gap: 18px;\n  padding: 18px 26px 20px;\n  background: var(--nc-chat);\n  scrollbar-color: var(--nc-line) transparent;\n}\n\n.nc-root .nc-empty {\n  margin: auto;\n  color: var(--nc-muted);\n  font-size: 14px;\n  text-align: center;\n}\n\n.nc-root .nc-msg {\n  display: flex;\n  align-items: flex-start;\n  gap: 13px;\n  min-width: 0;\n}\n\n.nc-root .nc-msg .nc-avatar {\n  width: 38px;\n  height: 38px;\n  flex-basis: 38px;\n}\n\n.nc-root .nc-msg-body {\n  min-width: 0;\n  max-width: 100%;\n}\n\n.nc-root .nc-msg-head {\n  display: flex;\n  align-items: baseline;\n  gap: 7px;\n  height: 19px;\n  font-size: 16px;\n  line-height: 19px;\n  font-weight: 700;\n  color: var(--nc-text);\n  white-space: nowrap;\n}\n\n.nc-root .nc-msg-time {\n  font-size: 12px;\n  font-weight: 400;\n  color: var(--nc-muted);\n}\n\n.nc-root .nc-msg-text {\n  margin-top: -4px;\n  font-size: 16px;\n  line-height: 28px;\n  color: var(--nc-text);\n  white-space: pre-wrap;\n  overflow-wrap: anywhere;\n}\n\n/* 用户消息与角色消息同为行式，仅靠昵称色区分（不用气泡） */\n\n.nc-root .nc-msg-user .nc-msg-name {\n  color: var(--nc-accent);\n}\n\n/* 用户头像占位：本期无 DSH 登录用户头像，留稳定钩子（见 NC.page.setUserAvatar） */\n\n.nc-root .nc-avatar-empty {\n  position: relative;\n  overflow: hidden;\n  background: var(--nc-line);\n}\n\n.nc-root .nc-avatar-empty::before {\n  content: \"\";\n  position: absolute;\n  left: 50%;\n  top: 22%;\n  width: 38%;\n  height: 38%;\n  margin-left: -19%;\n  border-radius: 50%;\n  background: var(--nc-muted);\n}\n\n.nc-root .nc-avatar-empty::after {\n  content: \"\";\n  position: absolute;\n  left: 50%;\n  top: 68%;\n  width: 74%;\n  height: 46%;\n  margin-left: -37%;\n  border-radius: 50% 50% 0 0;\n  background: var(--nc-muted);\n}\n\n/* ---------- 正在输入 ---------- */\n\n.nc-root .nc-typing {\n  align-self: flex-start;\n  display: inline-flex;\n  align-items: center;\n  gap: 8px;\n  margin-left: 51px;\n  padding: 6px 12px;\n  border-radius: 12px;\n  background: var(--nc-panel);\n  color: var(--nc-muted);\n  font-size: 12px;\n}\n\n.nc-root .nc-typing-text {\n  font-size: 12px;\n  white-space: nowrap;\n}\n\n.nc-root .nc-typing-dots {\n  display: inline-flex;\n  align-items: center;\n  gap: 3px;\n}\n\n.nc-root .nc-typing-dots i {\n  width: 4px;\n  height: 4px;\n  border-radius: 50%;\n  background: var(--nc-muted);\n  animation: nc-bounce 1.2s infinite ease-in-out;\n}\n\n.nc-root .nc-typing-dots i:nth-child(2) {\n  animation-delay: 0.15s;\n}\n\n.nc-root .nc-typing-dots i:nth-child(3) {\n  animation-delay: 0.3s;\n}\n\n@keyframes nc-bounce {\n  0%,\n  80%,\n  100% {\n    opacity: 0.35;\n    transform: translateY(0);\n  }\n  40% {\n    opacity: 1;\n    transform: translateY(-3px);\n  }\n}\n\n/* ---------- 求助资源块 / 错误横幅 ---------- */\n\n.nc-root .nc-care {\n  margin-left: 51px;\n  padding: 10px 14px;\n  border-left: 4px solid var(--nc-accent);\n  border-radius: 8px;\n  background: var(--nc-panel);\n  color: var(--nc-text);\n  font-size: 13px;\n  line-height: 1.6;\n  white-space: pre-wrap;\n  overflow-wrap: anywhere;\n}\n\n.nc-root .nc-banner {\n  flex: 0 0 auto;\n  padding: 8px 26px;\n  background: var(--nc-danger-bg);\n  border-top: 1px solid var(--nc-danger);\n  color: #ffe4e4;\n  font-size: 13px;\n  overflow-wrap: anywhere;\n}\n\n/* ---------- 输入区（参考图：圆角输入盒 + 右侧图标） ---------- */\n\n.nc-root .nc-composer {\n  flex: 0 0 auto;\n  display: flex;\n  align-items: flex-end;\n  gap: 6px;\n  min-height: 38px;\n  margin: 0 30px 18px;\n  padding: 6px 8px 6px 16px;\n  border-radius: 8px;\n  background: var(--nc-panel);\n  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.11);\n}\n\n.nc-root .nc-input {\n  flex: 1 1 auto;\n  min-width: 0;\n  min-height: 26px;\n  max-height: 110px;\n  margin: 0;\n  padding: 0;\n  border: 0;\n  outline: 0;\n  resize: none;\n  background: transparent;\n  color: var(--nc-text);\n  font: inherit;\n  font-size: 16px;\n  line-height: 26px;\n}\n\n.nc-root .nc-input::placeholder {\n  color: var(--nc-ph);\n}\n\n.nc-root .nc-input:disabled {\n  opacity: 0.65;\n  cursor: not-allowed;\n}\n\n.nc-root .nc-icon-btn {\n  flex: 0 0 auto;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 28px;\n  height: 28px;\n  padding: 0;\n  border: 0;\n  border-radius: 6px;\n  background: transparent;\n  cursor: pointer;\n}\n\n.nc-root .nc-icon-btn:hover {\n  background: rgba(255, 255, 255, 0.08);\n}\n\n.nc-root .nc-send::before {\n  content: \"\";\n  width: 0;\n  height: 0;\n  border-left: 10px solid var(--nc-ico);\n  border-top: 6px solid transparent;\n  border-bottom: 6px solid transparent;\n}\n\n.nc-root .nc-stop::before {\n  content: \"\";\n  width: 10px;\n  height: 10px;\n  border-radius: 2px;\n  background: var(--nc-danger);\n}\n\n.nc-root .nc-icon-btn:disabled {\n  opacity: 0.55;\n  cursor: not-allowed;\n}\n\n.nc-root button:focus-visible {\n  outline: 2px solid var(--nc-accent);\n  outline-offset: 2px;\n}\n\n/* 输入框自身不描边：焦点态统一由输入盒外框（:focus-within）表达，避免双层描边 */\n.nc-root .nc-input:focus-visible {\n  outline: 0;\n}\n\n.nc-root .nc-composer:focus-within {\n  box-shadow: inset 0 0 0 1px var(--nc-accent);\n}\n\n/* ---------- 桌宠空位（本期恒为空、不挡点击；位置尺寸属对外约定，勿改） ---------- */\n\n.nc-root .nc-pet-slot,\n.nc-root #nc-pet-slot {\n  position: absolute;\n  right: 16px;\n  bottom: 84px;\n  width: 220px;\n  height: 260px;\n  pointer-events: none;\n  z-index: 20;\n}\n\n/* ---------- 窄容器：侧栏收成 64 px 只留头像 ---------- */\n\n@container (max-width: 720px) {\n  .nc-root .nc-sidebar {\n    flex-basis: 64px;\n    align-items: center;\n    padding: 16px 8px;\n  }\n\n  .nc-root .nc-server-name,\n  .nc-root .nc-channel-title,\n  .nc-root .nc-member-name {\n    display: none;\n  }\n\n  .nc-root .nc-server,\n  .nc-root .nc-channel,\n  .nc-root .nc-member {\n    justify-content: center;\n    padding-left: 0;\n    padding-right: 0;\n  }\n\n  .nc-root .nc-channel {\n    width: 100%;\n  }\n\n  .nc-root .nc-clear {\n    padding: 6px 4px;\n    font-size: 11px;\n    white-space: normal;\n  }\n\n  .nc-root .nc-messages {\n    padding: 16px 14px 18px;\n  }\n\n  .nc-root .nc-composer {\n    margin: 0 14px 14px;\n  }\n\n  .nc-root .nc-typing,\n  .nc-root .nc-care {\n    margin-left: 0;\n  }\n}\n\n/* ---------- 减少动态效果 ---------- */\n\n@media (prefers-reduced-motion: reduce) {\n  .nc-root .nc-typing-dots i {\n    animation: none;\n  }\n}\n";
  const NIGHTCORD_ASSETS = {
  "avatar:kanade": "data:image/png;base64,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",
  "avatar:mafuyu": "data:image/png;base64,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",
  "avatar:ena": "data:image/png;base64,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",
  "avatar:mizuki": "data:image/png;base64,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",
  "channel": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA2NCA2NCIgd2lkdGg9IjY0IiBoZWlnaHQ9IjY0IiByb2xlPSJpbWciIGFyaWEtbGFiZWw9Im5pZ2h0Y29yZCI+CiAgPCEtLSDlvIDlj6PmnIjniZnvvJrlpJblnIbvvIhyMzDvvIzlnIblv4MgMzIsMzLvvIzlm5vlkajnlZkgMu+8jOaVtOWchuWcqOinhuWPo+WGheS4jeijgeWIh++8ieWHj+WOu+WGheWchu+8iOi2iuWHuuWkluWchiDihpIg5Y+z5L6n5byA5Y+j44CB5LiK5LiL5bCW6KeS77yJ44CCCiAgICAgICDlh6DkvZXlj5boh6rlj4LogIPnqL8gbV9r77yIPSBhdmF0YXIta2FuYWRlLnBuZ++8jDc2w5c3NiDlrozmlbTmnIjniZnvvInlj4zlnIbmi5/lkIjvvIzlsJbop5LokL3lnKjlhbblj7Pkvqflrp7pmYXmlq3lvIDlpITvvIxJb1UgMC45Mjc044CCCiAgICAgICDkuKTnnLzngrnokL3lnKjlhoXlnIbmmpfljLrlhoXjgILorr7orqHnm67moIfvvJoyM3B477yI5L6n5qCP6IO25ZuK77yJLyAyNHB477yI6IGK5aSp5Yy65aS06YOo77yJ5LiL6L2u5buT5riF5pmw44CCIC0tPgogIDxwYXRoIGZpbGw9IiNmZmZmZmYiIGQ9Ik02MC41NCAyMi43NEEzMC4wMCAzMC4wMCAwIDEgMCA1OS45NyA0Mi44NEEyMi40NCAyMi40NCAwIDEgMSA2MC41NCAyMi43NFoiLz4KICA8Y2lyY2xlIGN4PSIzMS40NCIgY3k9IjMyLjA1IiByPSIzLjg1IiBmaWxsPSIjZmZmZmZmIi8+CiAgPGNpcmNsZSBjeD0iNDcuNjgiIGN5PSIzMi4wNyIgcj0iMy43MiIgZmlsbD0iI2ZmZmZmZiIvPgo8L3N2Zz4K"
};

/* ---- plugin/src/runtime.js ---- */
/* 手写运行时。构建脚本 tools/build_plugin.py 会把它拼进 plugin/client.js，
 * 并在作用域里提供 PLUGIN_VERSION / TOKENS / PATCHES_CSS。 */

const PLUGIN_ID = 'dsh-skin-nightcord-at-25';
const TOKEN_SOURCE = PLUGIN_ID;
const STYLE_MARK = 'nightcord-at-25/patches.css';
/* 皮肤中心激活时给 <html> 打 data-dsh-skin，未激活时 removeAttribute；
 * data-dsh-custom-theme 是同一套「自定义视觉」选择器里的另一个标记，一起盯。 */
const ACTIVE_VISUAL_ATTRS = ['data-dsh-skin', 'data-dsh-custom-theme'];
const SURFACE_ATTR = 'data-dsh-surface';
const STAMP_ATTR = 'data-nightcord-stamped';
const SIDEBAR_ROW = "[data-dsh-surface='sidebar'] [data-window-drag='true']";
const COLLAPSE_BUTTON = "[data-sidebar-toggle='true']";
const TOGGLE_ATTR = 'data-nightcord-theme-toggle';
/* 皮肤中心 hooks 也会创建同名按钮；这个私有标记只认插件自己创建的节点。 */
const OWN_TOGGLE_ATTR = 'data-nightcord-plugin-toggle';
const OWN_TOGGLE_SELECTOR = `[${OWN_TOGGLE_ATTR}]`;

/** 任何皮肤/自定义视觉正在画，就整体让位，避免双画布。 */
function foreignSkinActive() {
  const root = document.documentElement;
  return ACTIVE_VISUAL_ATTRS.some((name) => root.hasAttribute(name));
}

/** 皮肤中心给 shell 盖的章，插件自己补一个最小集（patches.css 的母题规则只认它）。 */
function stampSidebar() {
  const sidebar = document.querySelector("[data-slot='sidebar']");
  if (!sidebar) return null;
  if (!sidebar.hasAttribute(SURFACE_ATTR)) {
    sidebar.setAttribute(SURFACE_ATTR, 'sidebar');
    sidebar.setAttribute(STAMP_ATTR, 'true');   // 只摘自己盖的章
  }
  return sidebar;
}

/* ---------- 1. 139 个 token ---------- */
function mountTokens(ctx) {
  if (typeof ctx.theme?.overrideTokens !== 'function') {
    console.warn(`[${PLUGIN_ID}] 宿主没有 theme.overrideTokens，跳过 token 覆盖`);
    return () => {};
  }
  return ctx.theme.overrideTokens(TOKEN_SOURCE, TOKENS);
}

/* ---------- 2. patches.css + compat 四条（资产已内联） ---------- */
function mountStyle() {
  const style = document.createElement('style');
  style.setAttribute('data-plugin-css', STYLE_MARK);
  style.textContent = PATCHES_CSS;
  document.head.appendChild(style);
  return () => style.remove();
}

/* ---------- 3. 三色点：一键切明暗 ---------- */
function mountToggle(ctx) {
  const doc = document;
  const scheme = () => ctx.theme.getTheme().active.colorScheme;

  const sync = (button) => {
    const dark = scheme() === 'dark';
    button.setAttribute('aria-label', dark ? '切换到浅色主题' : '切换到深色主题');
    button.title = dark ? '切换到浅色主题 (Switch to light)' : '切换到深色主题 (Switch to dark)';
    button.dataset.theme = scheme();
  };

  const onClick = (event) => {
    event.preventDefault();
    const next = scheme() === 'dark' ? 'light' : 'dark';
    try {
      ctx.theme.setTheme(next);
    } catch (error) {
      console.warn(`[${PLUGIN_ID}] 切换主题失败`, error);
    }
  };

  let observer = null;
  let offTheme = null;
  let cleaned = false;

  /* 只清理插件自己的按钮：皮肤中心 hooks 的同名按钮必须原样留下。 */
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    if (observer) observer.disconnect();
    if (typeof offTheme === 'function') offTheme();
    for (const button of doc.querySelectorAll(OWN_TOGGLE_SELECTOR)) {
      button.removeEventListener('click', onClick);
      button.remove();
    }
    for (const element of doc.querySelectorAll(`[${STAMP_ATTR}]`)) {
      element.removeAttribute(STAMP_ATTR);
      element.removeAttribute(SURFACE_ATTR);
    }
  };

  const place = () => {
    stampSidebar();                                          // 先盖章，锚点与母题规则都靠它
    const row = doc.querySelector(SIDEBAR_ROW);
    if (!row) return;                                       // 侧栏还没挂载，等下一次 DOM 变化
    /* 皮肤中心按钮可能先于我们出现；不重复创建，也不删除它。
     * 它撤掉后 body 观察器会再次调用 place()。 */
    if (doc.querySelector(`[${TOGGLE_ATTR}]`)) return;
    const button = doc.createElement('button');
    button.type = 'button';
    button.setAttribute(TOGGLE_ATTR, 'true');
    button.setAttribute(OWN_TOGGLE_ATTR, 'true');
    button.className = 'nightcord-theme-toggle';
    sync(button);
    button.addEventListener('click', onClick);
    const collapse = row.querySelector(COLLAPSE_BUTTON);
    if (collapse) row.insertBefore(button, collapse);
    else row.appendChild(button);
  };

  try {
    /* 观察整个 body（body 尚未出现时退到 documentElement）：侧栏可能晚挂载，
     * 也可能整块被替换；同时监听语义属性，避免锚点后补但无子节点变化。 */
    observer = new MutationObserver(() => {
      if (!doc.querySelector(OWN_TOGGLE_SELECTOR)) place();
    });
    observer.observe(doc.body || doc.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-slot', SURFACE_ATTR, 'data-window-drag'],
    });

    /* 不维护按钮集合：节点被 React 换掉后不会留下悬空引用；
     * 主题事件也只同步插件自己的按钮，不碰皮肤中心同名节点。 */
    offTheme = ctx.on('theme/change', () => {
      for (const button of doc.querySelectorAll(OWN_TOGGLE_SELECTOR)) sync(button);
    });

    place();
  } catch (error) {
    cleanup();
    throw error;
  }

  return cleanup;
}

/* ---------- 装配：任何一步失败都回滚已成功的资源 ---------- */
function mount(ctx, require) {
  const disposers = [];
  try {
    disposers.push(mountTokens(ctx));
    disposers.push(mountStyle());
    disposers.push(mountToggle(ctx));
  } catch (error) {
    for (let i = disposers.length - 1; i >= 0; i -= 1) {
      try { disposers[i](); } catch (cleanupError) { console.warn(`[${PLUGIN_ID}] 回滚失败`, cleanupError); }
    }
    throw error;
  }

  /* 夜聊室（1.1.0）：皮肤挂好之后再尝试挂载；任何失败只告警，不影响皮肤。 */
  try {
    const disposeNc = typeof mountNightcord === 'function' ? mountNightcord(ctx, require) : null;
    if (typeof disposeNc === 'function') disposers.push(disposeNc);
  } catch (error) {
    console.warn(`[${PLUGIN_ID}] nightcord 未启用`, error);
  }

  let disposed = false;
  return () => {
    if (disposed) return;
    disposed = true;
    for (let i = disposers.length - 1; i >= 0; i -= 1) {
      try { disposers[i](); } catch (error) { console.warn(`[${PLUGIN_ID}] 清理失败`, error); }
    }
  };
}

/* ---------- 入口 ---------- */
window.__ModuleLoader__.load({
  id: PLUGIN_ID,
  factory(require) {
    return {
      inject: ['theme'],
      apply(ctx) {
        let unmount = null;

        /* 冲突闸门：皮肤中心激活时让位；它撤掉后自动接管。
         * 用属性观察而不是启动时判一次，是因为谁先加载不确定。 */
        let warned = false;
        const settle = () => {
          if (foreignSkinActive()) {
            if (unmount) {
              const dispose = unmount;
              unmount = null;
              dispose();
            }
            if (!warned) {
              warned = true;
              console.warn(`[${PLUGIN_ID}] 其它皮肤/自定义视觉已激活，插件让位；请只启用一个主题插件`);
            }
            return;
          }
          warned = false;
          if (!unmount) {
            try {
              unmount = mount(ctx, require);
            } catch (error) {
              /* mount 已自行回滚；保留 unmount=null，下一次相关 DOM 变化可重试。 */
              console.warn(`[${PLUGIN_ID}] 挂载失败，已回滚`, error);
            }
          }
        };

        ctx.effect(() => {
          const observer = new MutationObserver(settle);
          observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ACTIVE_VISUAL_ATTRS,
          });
          settle();
          return () => {
            observer.disconnect();
            if (unmount) {
              const dispose = unmount;
              unmount = null;
              dispose();
            }
          };
        }, `${PLUGIN_ID}: 装配与冲突闸门`);
      },
    };
  },
});

/* ---- plugin/src/client/trigger.js ---- */
/* trigger.js —— 夜聊室客户端触发 watcher（T06）
 * 与 runtime.js / store-client.js / page.js 共享同一个 IIFE 作用域：无 import/export、无轮询定时器。
 * 原则：只订阅、不轮询、只跃迁进入、不跟用户抢面板；任何失败都降级为「没有这个功能」，不影响皮肤。
 */

const NC = {
  ROUTE: 'nightcord-at-25',
  panelMounted: false,
  /* 构建脚本（T11）在 IIFE 顶部注入 const NIGHTCORD_ASSETS = { 'avatar:kanade': 'data:…', …, channel: 'data:…' } */
  ASSETS: (typeof NIGHTCORD_ASSETS !== 'undefined')
    ? { avatar: (id) => NIGHTCORD_ASSETS['avatar:' + id] || '', channel: NIGHTCORD_ASSETS.channel || '' }
    : { avatar: () => '', channel: '' }
  // store-client.js（T08）会挂：NC.client = { attach, detach, send, stop, clear, _bind, state }
  // page.js（T07）会挂：NC.CHARACTERS、NC.STRINGS、NC.page = { create }
};

function ncWarn(message, error) {
  try {
    if (error) console.warn('[dsh-skin-nightcord-at-25] ' + message, error);
    else console.warn('[dsh-skin-nightcord-at-25] ' + message);
  } catch (e) {
    // ignore
  }
}

/** 面板 id 归一化：null/undefined/空串 视为原生会话页 */
function ncNormalizePanel(id) {
  if (id === null || id === undefined || id === '' || id === 'conversation') return 'conversation';
  return String(id);
}

/**
 * 挂载夜聊室：先异步检查宿主开关，再可选注入 slots/layout/sessions 并启动 watcher。
 * @param {any} ctx
 * @param {Function} [require] 模块加载器提供的 require（用于取 baseline 的 react）
 * @returns {() => void} 幂等 dispose
 */
function mountNightcord(ctx, require) {
  let disposed = false;
  let activeDispose = null;

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    try {
      if (typeof activeDispose === 'function') activeDispose();
    } catch (error) {
      ncWarn('nightcord 清理失败', error);
    }
    activeDispose = null;
  };

  try {
    if (typeof fetch !== 'function' || typeof document === 'undefined' || !document.baseURI) {
      return dispose;
    }
    const configUrl = new URL('nightcord-at-25/config', document.baseURI).toString();
    Promise.resolve()
      .then(() => fetch(configUrl, { credentials: 'same-origin' }))
      .then((res) => (res && res.ok ? res.json() : null))
      .then((json) => {
        if (disposed) return;
        if (!json || json.enabled !== true) return;
        const cleanup = ncActivate(ctx, require, () => disposed);
        if (typeof cleanup === 'function') activeDispose = cleanup;
      })
      .catch((error) => {
        ncWarn('nightcord 开关检查失败（视为关闭）', error);
      });
  } catch (error) {
    ncWarn('nightcord 未启用', error);
  }
  return dispose;
}

/**
 * 开关打开后启动：可选注入服务 → 注册 main 面板 → 订阅 sessions / panelInfo → 状态机。
 * @returns {() => void} 清理函数（幂等）
 */
function ncActivate(ctx, require, isDisposed) {
  if (!ctx || typeof ctx.inject !== 'function') return () => {};
  let cleanupFromInject = () => {};

  try {
    const ret = ctx.inject(['slots', 'layout', 'sessions'], (scope) => {
      if (isDisposed()) return () => {};
      const cleanup = ncStart(scope, require, isDisposed);
      cleanupFromInject = cleanup;
      return cleanup;
    });
    return () => {
      try {
        if (typeof cleanupFromInject === 'function') cleanupFromInject();
      } catch (error) {
        ncWarn('nightcord 清理失败', error);
      }
      cleanupFromInject = () => {};
      try {
        if (typeof ret === 'function') ret();
      } catch (error) {
        ncWarn('nightcord 注入清理失败', error);
      }
    };
  } catch (error) {
    ncWarn('nightcord 服务注入失败', error);
    return () => {};
  }
}

function ncStart(scope, require, isDisposed) {
  const slots = scope && scope.slots;
  const layout = scope && scope.layout;
  const sessions = scope && scope.sessions;
  if (!slots || !layout || !sessions) return () => {};

  const React = (() => {
    if (typeof require !== 'function') return null;
    try {
      return require('react') || null;
    } catch (error) {
      ncWarn('require("react") 失败', error);
      return null;
    }
  })();
  if (!React || typeof React.createElement !== 'function' || typeof React.useRef !== 'function' || typeof React.useEffect !== 'function') {
    ncWarn('缺少 React 运行时，夜聊室不激活');
    return () => {};
  }
  if (typeof slots.inject !== 'function' || typeof slots.register !== 'function') {
    ncWarn('slots 服务不完整，夜聊室不激活');
    return () => {};
  }

  const panelInfo = layout.panelInfo;
  const sessionList = sessions.list;
  if (!panelInfo || typeof panelInfo.getSnapshot !== 'function' || !sessionList || typeof sessionList.getSnapshot !== 'function') {
    ncWarn('layout/sessions 服务不完整，夜聊室不激活');
    return () => {};
  }

  let cleaned = false;
  let registered = false;
  let offSessions = null;
  let offPanel = null;
  let disposeSlot = null;
  let attached = false;
  let attachedSessionId = null;
  let evaluating = false;
  let pending = false;
  let lastSessionId = null;
  let lastPreset = null;
  let lastPanel = ncNormalizePanel(panelInfo.getSnapshot().activePanelId);
  const exited = new Set();

  const getActivePanel = () => {
    try {
      const snap = panelInfo.getSnapshot();
      return ncNormalizePanel(snap ? snap.activePanelId : null);
    } catch (error) {
      return 'conversation';
    }
  };

  const currentRow = () => {
    let list = null;
    try {
      list = sessionList.getSnapshot();
    } catch (error) {
      list = null;
    }
    const byId = (list && list.byId) || {};
    let row = null;
    const values = Object.values(byId);
    for (let i = 0; i < values.length; i += 1) {
      const r = values[i];
      if (r && r.retainedBy && (r.retainedBy.mainView || 0) > 0) {
        row = r;
        break;
      }
    }
    const seen = new Set();
    while (row && (row.origin === 'subagent' || row.origin === 'side') && row.parentId && !seen.has(row.id)) {
      seen.add(row.id);
      row = byId[row.parentId] || null;
    }
    return row || null;
  };

  const currentSessionId = () => {
    const row = currentRow();
    return row && row.id ? String(row.id) : null;
  };

  const currentPreset = () => {
    const row = currentRow();
    return row && row.projectionValues ? row.projectionValues.agentPreset : null;
  };

  const isPanelRegistered = () => {
    if (registered) return true;
    try {
      if (typeof layout.hasMainPanel === 'function') return !!layout.hasMainPanel('nightcord');
    } catch (error) {
      return false;
    }
    return false;
  };

  const selectPanelSafe = (id) => {
    if (isDisposed() || cleaned) return false;
    try {
      if (typeof layout.selectPanel !== 'function') return false;
      if (id === 'nightcord' && !isPanelRegistered()) return false;
      layout.selectPanel(id);
      return true;
    } catch (error) {
      ncWarn('selectPanel 失败', error);
      return false;
    }
  };

  const leaveToConversation = () => {
    if (getActivePanel() !== 'nightcord') return;
    if (selectPanelSafe(null)) lastPanel = 'conversation';
  };

  const enterPanel = () => {
    if (!isPanelRegistered()) return;
    if (getActivePanel() === 'nightcord') return;
    if (selectPanelSafe('nightcord')) lastPanel = 'nightcord';
  };

  const syncClient = () => {
    const panel = getActivePanel();
    const client = NC.client;
    if (panel === 'nightcord') {
      const sid = currentSessionId();
      const preset = currentPreset();
      if (!attached || attachedSessionId !== sid) {
        attached = true;
        attachedSessionId = sid;
        try {
          if (client && typeof client.attach === 'function') client.attach({ sessionId: sid, preset: preset });
        } catch (error) {
          ncWarn('NC.client.attach 失败', error);
        }
      }
    } else if (attached) {
      attached = false;
      attachedSessionId = null;
      try {
        if (client && typeof client.detach === 'function') client.detach();
      } catch (error) {
        ncWarn('NC.client.detach 失败', error);
      }
    }
  };

  const evaluateOnce = () => {
    if (isDisposed() || cleaned) return;
    const row = currentRow();
    const sid = row && row.id ? String(row.id) : null;
    const preset = row && row.projectionValues ? row.projectionValues.agentPreset : null;
    const panel = getActivePanel();

    if (sid !== lastSessionId) {
      if (lastSessionId !== null) exited.delete(lastSessionId);
      lastSessionId = sid;
      lastPreset = preset;
      if (sid) {
        if (preset === 'chat' && !exited.has(sid)) enterPanel();
        else if (preset !== 'chat' && panel === 'nightcord') leaveToConversation();
      }
    } else if (preset !== lastPreset) {
      const prevPreset = lastPreset;
      lastPreset = preset;
      if (sid) {
        if (preset === 'chat' && prevPreset !== 'chat' && !exited.has(sid)) enterPanel();
        else if (preset !== 'chat' && panel === 'nightcord') leaveToConversation();
      }
    }

    // 面板变化：从 nightcord 变为其它面板 → 视为用户主动离开，不拽回
    const nowPanel = getActivePanel();
    if (nowPanel !== lastPanel) {
      const prev = lastPanel;
      lastPanel = nowPanel;
      if (prev === 'nightcord' && nowPanel !== 'nightcord' && lastSessionId) {
        exited.add(lastSessionId);
      }
    }
    syncClient();
  };

  const schedule = () => {
    if (isDisposed() || cleaned) return;
    if (evaluating) {
      pending = true;
      return;
    }
    evaluating = true;
    try {
      let guard = 0;
      do {
        pending = false;
        evaluateOnce();
        guard += 1;
      } while (pending && guard < 8);
    } catch (error) {
      ncWarn('nightcord 状态机异常', error);
    } finally {
      evaluating = false;
    }
  };

  /* ---------------- 面板组件 ---------------- */

  function NightcordPanel() {
    const hostRef = React.useRef(null);
    React.useEffect(() => {
      const container = hostRef.current;
      let page = null;
      if (container && NC.page && typeof NC.page.create === 'function') {
        try {
          page = NC.page.create(container, {
            onSend: (text) => {
              if (NC.client && typeof NC.client.send === 'function') NC.client.send(text);
            },
            onStop: () => {
              if (NC.client && typeof NC.client.stop === 'function') NC.client.stop();
            },
            onBack: () => {
              if (typeof NC.exitToConversation === 'function') NC.exitToConversation();
            },
            onClear: () => {
              if (NC.client && typeof NC.client.clear === 'function') NC.client.clear();
            },
          });
          NC.currentPage = page;
          if (NC.client && typeof NC.client._bind === 'function') {
            NC.client._bind({ page: page, onExit: NC.exitToConversation });
          }
        } catch (error) {
          ncWarn('创建夜聊页面失败', error);
          page = null;
        }
      }
      NC.panelMounted = true;
      return () => {
        NC.panelMounted = false;
        try {
          if (NC.client && typeof NC.client.detach === 'function') NC.client.detach();
        } catch (error) {
          ncWarn('NC.client.detach 失败', error);
        }
        try {
          if (page && typeof page.destroy === 'function') page.destroy();
        } catch (error) {
          ncWarn('销毁夜聊页面失败', error);
        }
        if (NC.currentPage === page) NC.currentPage = null;
      };
    }, []);
    return React.createElement('div', {
      ref: hostRef,
      className: 'nc-mount',
      style: { height: '100%', minHeight: 0 },
    });
  }

  /* ---------------- 注册面板 ---------------- */

  try {
    const ret = slots.inject('main', () => {
      try {
        const disposeEntry = slots.register({ name: 'main', key: 'nightcord' }, NightcordPanel);
        registered = true;
        NC.panelMounted = true;
        return () => {
          registered = false;
          NC.panelMounted = false;
          try {
            if (typeof disposeEntry === 'function') disposeEntry();
          } catch (error) {
            ncWarn('注销夜聊面板失败', error);
          }
        };
      } catch (error) {
        ncWarn('注册夜聊面板失败', error);
        return () => {};
      }
    });
    if (typeof ret === 'function') disposeSlot = ret;
  } catch (error) {
    ncWarn('注册夜聊面板失败', error);
    return () => {};
  }

  /* ---------------- 订阅 ---------------- */

  try {
    if (typeof sessionList.subscribe === 'function') {
      const off = sessionList.subscribe(() => schedule());
      if (typeof off === 'function') offSessions = off;
    }
  } catch (error) {
    ncWarn('订阅 sessions 失败', error);
  }
  try {
    if (typeof panelInfo.subscribe === 'function') {
      const off = panelInfo.subscribe(() => schedule());
      if (typeof off === 'function') offPanel = off;
    }
  } catch (error) {
    ncWarn('订阅 panelInfo 失败', error);
  }

  /* 供页面「返回普通对话」按钮与 T08 调用 */
  const exitToConversation = () => {
    const sid = currentSessionId();
    if (sid) exited.add(sid);
    leaveToConversation();
  };
  NC.exitToConversation = exitToConversation;

  // 启动时立即评估一次（已在 chat 会话中则直接进入）
  schedule();

  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    try {
      if (typeof offSessions === 'function') offSessions();
    } catch (error) {
      // ignore
    }
    try {
      if (typeof offPanel === 'function') offPanel();
    } catch (error) {
      // ignore
    }
    offSessions = null;
    offPanel = null;
    if (attached) {
      attached = false;
      attachedSessionId = null;
      try {
        if (NC.client && typeof NC.client.detach === 'function') NC.client.detach();
      } catch (error) {
        // ignore
      }
    }
    try {
      if (typeof disposeSlot === 'function') disposeSlot();
    } catch (error) {
      // ignore
    }
    disposeSlot = null;
    registered = false;
    NC.panelMounted = false;
    if (NC.exitToConversation === exitToConversation) NC.exitToConversation = undefined;
  };
  return cleanup;
}

/* ---- plugin/src/client/store-client.js ---- */
/* store-client.js —— 夜聊室客户端数据层（T08）
 * 页面（page.js）不直接联网，触发（trigger.js）只负责何时进入/退出；本模块夹在中间：
 *   拉取/渲染记录、POST 发送、消费 SSE 增量、SSE 不可用时回退 250 ms 轮询、停止/清空/错误横幅。
 * 约定：与 runtime.js / trigger.js / page.js 共享同一 IIFE 作用域；无 import/export、无依赖；统一用 fetch 流解析事件。
 * 所有请求 URL 都相对 document.baseURI 构造（兼容 dsh-app:// 与反向代理目录前缀），不写根绝对路径。
 * 不做任何直接 DOM 操作，只调用 NC.page API 与 NC.STRINGS。
 */

(function () {
  'use strict';

  var POLL_INTERVAL_MS = 250;
  var HELLO_TIMEOUT_MS = 5000;
  var SSE_RETRY_DELAYS = [500, 1000];

  /* ---------------- 模块内状态 ---------------- */

  var page = null;
  var onExit = null;
  var generation = 0;
  var attached = false;
  var sessionId = null;
  var mode = 'idle'; // 'idle' | 'sse' | 'poll'
  var busy = false;
  var lastSeq = 0;
  var recordWasEmpty = true;
  var recordSig = '';
  var sseAbort = null;
  var sseRetries = 0;
  var helloTimeoutId = null;
  var retryTimeoutId = null;
  var pollTimerId = null;
  var requestControllers = [];

  function warn(message, error) {
    try {
      if (error) console.warn('[dsh-skin-nightcord-at-25] ' + message, error);
      else console.warn('[dsh-skin-nightcord-at-25] ' + message);
    } catch (e) {
      // ignore
    }
  }

  function str(key, fallback) {
    var table = NC && NC.STRINGS ? NC.STRINGS : null;
    if (table && table[key] !== undefined && table[key] !== null) return String(table[key]);
    return fallback || '';
  }

  /* ---------------- URL 与请求 ---------------- */

  function ncClientUrl(path, params) {
    var base = (typeof document !== 'undefined' && document.baseURI) ? document.baseURI : undefined;
    var url = new URL('nightcord-at-25/' + path, base);
    if (params) {
      for (var key in params) {
        if (!Object.prototype.hasOwnProperty.call(params, key)) continue;
        var value = params[key];
        if (value === undefined || value === null || value === '') continue;
        url.searchParams.set(key, String(value));
      }
    }
    return url.toString();
  }

  function abortRequests() {
    for (var i = 0; i < requestControllers.length; i += 1) {
      try {
        requestControllers[i].abort();
      } catch (e) {
        // ignore
      }
    }
    requestControllers.length = 0;
  }

  function ncFetch(path, options, myGen) {
    var opts = options || {};
    var controller = typeof AbortController === 'function' ? new AbortController() : null;
    if (controller) requestControllers.push(controller);
    var url = ncClientUrl(path, opts.params);
    var init = {
      method: opts.method || 'GET',
      credentials: 'same-origin',
      headers: { accept: 'application/json' }
    };
    if (controller) init.signal = controller.signal;
    if (opts.body !== undefined) {
      init.headers['content-type'] = 'application/json';
      init.body = JSON.stringify(opts.body);
    }
    return Promise.resolve()
      .then(function () { return fetch(url, init); })
      .then(function (res) {
        return Promise.resolve()
          .then(function () { return res.json(); })
          .catch(function () { return null; })
          .then(function (data) {
            if (controller) {
              var idx = requestControllers.indexOf(controller);
              if (idx >= 0) requestControllers.splice(idx, 1);
            }
            if (myGen !== undefined && myGen !== generation) return { stale: true };
            if (!res || !res.ok) {
              return {
                ok: false,
                status: res ? res.status : 0,
                error: (data && data.error) || ('HTTP_' + (res ? res.status : 0)),
                data: data
              };
            }
            return { ok: true, status: res.status, data: data };
          });
      })
      .catch(function (err) {
        if (controller) {
          var idx = requestControllers.indexOf(controller);
          if (idx >= 0) requestControllers.splice(idx, 1);
        }
        if (myGen !== undefined && myGen !== generation) return { stale: true };
        if (controller && controller.signal.aborted) return { aborted: true };
        if (err && err.name === 'AbortError') return { aborted: true };
        return { ok: false, status: 0, error: 'NETWORK' };
      });
  }

  /* ---------------- 记录签名与渲染 ---------------- */

  function turnsOf(record) {
    return record && Array.isArray(record.turns) ? record.turns : [];
  }

  function lastTurnOf(record) {
    var turns = turnsOf(record);
    return turns.length > 0 ? turns[turns.length - 1] : null;
  }

  function signatureOf(record) {
    if (!record) return 'null';
    var turns = turnsOf(record);
    var last = turns.length > 0 ? turns[turns.length - 1] : null;
    var lineCount = 0;
    var roundCount = 0;
    if (last && Array.isArray(last.rounds)) {
      roundCount = last.rounds.length;
      for (var i = 0; i < last.rounds.length; i += 1) {
        var r = last.rounds[i];
        lineCount += r && Array.isArray(r.lines) ? r.lines.length : 0;
      }
    }
    return [
      record.updatedAt || '',
      turns.length,
      last ? (last.id || '') : '',
      last ? (last.status || '') : '',
      roundCount,
      lineCount
    ].join('|');
  }

  function renderRecord(record) {
    recordSig = signatureOf(record);
    if (page && typeof page.render === 'function') page.render(record);
  }

  function quietBanner(reason) {
    var quiet = str('quiet', '房间安静了');
    var why = reasonText(reason);
    var text = why ? quiet + ' · ' + why : quiet;
    return text;
  }

  function reasonText(reason) {
    var code = String(reason === null || reason === undefined ? '' : reason).toLowerCase();
    if (code === 'timeout') return str('errTimeout', '');
    if (code === 'auth') return str('errAuth', '');
    if (code === 'quota') return str('errQuota', '');
    if (code === 'network') return str('errNetwork', '');
    if (code === 'no_model') return str('errNoModel', '');
    return str('errGeneric', '');
  }

  function applyTurnToPage(status, reason) {
    if (!page) return;
    if (typeof page.setTyping === 'function') page.setTyping(null);
    if (typeof page.setTurn === 'function') page.setTurn(status, reason);
    if ((status === 'failed' || (status === 'aborted' && reason !== 'user')) && typeof page.setBanner === 'function') {
      page.setBanner(quietBanner(reason));
    }
  }

  function refreshRecord(myGen) {
    return ncFetch('record', { params: { sessionId: sessionId } }, myGen).then(function (res) {
      if (!res || res.stale || res.aborted || myGen !== generation || !attached) return;
      if (!res.ok) return;
      var record = res.data && res.data.record ? res.data.record : null;
      renderRecord(record);
    });
  }

  /* ---------------- SSE 解析 ---------------- */

  function parseSseBlock(raw) {
    var lines = String(raw).split('\n');
    var eventName = 'message';
    var dataLines = [];
    for (var i = 0; i < lines.length; i += 1) {
      var line = lines[i];
      if (!line || line.charAt(0) === ':') continue;
      var colon = line.indexOf(':');
      var field = colon < 0 ? line : line.slice(0, colon);
      var value = colon < 0 ? '' : line.slice(colon + 1);
      if (value.charAt(0) === ' ') value = value.slice(1);
      if (field === 'event') eventName = value;
      else if (field === 'data') dataLines.push(value);
    }
    if (dataLines.length === 0) return null;
    var data = null;
    try {
      data = JSON.parse(dataLines.join('\n'));
    } catch (err) {
      warn('SSE 事件解析失败', err);
      return null;
    }
    return { event: eventName, data: data };
  }

  function handleEvent(evt, myGen) {
    if (myGen !== generation || !attached) return;
    var p = evt && evt.data && typeof evt.data === 'object' ? evt.data : {};
    var seq = typeof p.seq === 'number' ? p.seq : null;
    var prevMax = lastSeq;

    if (evt.event === 'hello') {
      if (seq !== null) lastSeq = Math.max(lastSeq, seq);
      if (p.running === true && !busy) {
        busy = true;
        if (page && typeof page.setTurn === 'function') page.setTurn('running');
      }
      if (mode !== 'sse' && seq !== null && seq < prevMax) refreshRecord(myGen);
      mode = 'sse';
      return;
    }
    if (evt.event === 'ping') {
      if (seq !== null) lastSeq = Math.max(lastSeq, seq);
      return;
    }
    if (seq !== null) lastSeq = Math.max(lastSeq, seq);
    if (evt.event === 'typing') {
      if (page && typeof page.setTyping === 'function') page.setTyping(p.speaker || null);
      return;
    }
    if (evt.event === 'line') {
      if (page) {
        if (typeof page.setTyping === 'function') page.setTyping(null);
        if (typeof page.appendLine === 'function') page.appendLine(p.turnId, p.round, p.line);
      }
      return;
    }
    if (evt.event === 'care') {
      if (page && typeof page.showCare === 'function') page.showCare(p.turnId);
      return;
    }
    if (evt.event === 'turn') {
      busy = false;
      applyTurnToPage(p.status, p.reason);
      refreshRecord(myGen);
    }
  }

  /* ---------------- 轮询回退 ---------------- */

  function stopPolling() {
    if (pollTimerId !== null) {
      clearInterval(pollTimerId);
      pollTimerId = null;
    }
  }

  function syncFromPolledRecord(record) {
    var last = lastTurnOf(record);
    if (!last) return;
    if (last.status === 'running') {
      if (!busy) {
        busy = true;
        if (page && typeof page.setTurn === 'function') page.setTurn('running');
      }
      return;
    }
    if (busy) {
      busy = false;
      applyTurnToPage(last.status, last.reason);
    }
  }

  function startPolling(myGen) {
    if (myGen !== generation || !attached) return;
    stopPolling();
    mode = 'poll';
    var tick = function () {
      if (myGen !== generation || !attached || mode !== 'poll') return;
      ncFetch('record', { params: { sessionId: sessionId } }, myGen).then(function (res) {
        if (!res || res.stale || res.aborted || myGen !== generation || !attached) return;
        if (!res.ok) return;
        var record = res.data && res.data.record ? res.data.record : null;
        var sig = signatureOf(record);
        if (sig !== recordSig) renderRecord(record);
        syncFromPolledRecord(record);
      });
    };
    pollTimerId = setInterval(tick, POLL_INTERVAL_MS);
    tick();
  }

  /* ---------------- SSE 连接 / 重连 ---------------- */

  function clearSseTimers() {
    if (helloTimeoutId !== null) {
      clearTimeout(helloTimeoutId);
      helloTimeoutId = null;
    }
    if (retryTimeoutId !== null) {
      clearTimeout(retryTimeoutId);
      retryTimeoutId = null;
    }
  }

  function scheduleReconnect(myGen) {
    if (myGen !== generation || !attached) return;
    clearSseTimers();
    if (mode === 'sse') mode = 'idle'; // 断线后先离开 sse 态，便于重连 hello 时检测 seq 回退
    if (sseRetries < SSE_RETRY_DELAYS.length) {
      var delay = SSE_RETRY_DELAYS[sseRetries];
      sseRetries += 1;
      retryTimeoutId = setTimeout(function () {
        retryTimeoutId = null;
        connectSse(myGen);
      }, delay);
      return;
    }
    sseRetries = 0;
    startPolling(myGen);
  }

  function connectSse(myGen) {
    if (myGen !== generation || !attached) return;
    var controller = typeof AbortController === 'function' ? new AbortController() : null;
    sseAbort = controller;
    var gotHello = false;
    var closedByUs = false;

    clearSseTimers();
    helloTimeoutId = setTimeout(function () {
      helloTimeoutId = null;
      if (gotHello || myGen !== generation || !attached) return;
      closedByUs = true;
      if (controller) {
        try { controller.abort(); } catch (e) { /* ignore */ }
      }
    }, HELLO_TIMEOUT_MS);

    var url = ncClientUrl('events', { sessionId: sessionId });
    var init = {
      credentials: 'same-origin',
      headers: { accept: 'text/event-stream' }
    };
    if (controller) init.signal = controller.signal;

    Promise.resolve()
      .then(function () { return fetch(url, init); })
      .then(function (res) {
        if (myGen !== generation || !attached) {
          if (controller) { try { controller.abort(); } catch (e) { /* ignore */ } }
          return null;
        }
        if (!res || !res.ok || !res.body || typeof res.body.getReader !== 'function') {
          throw new Error('sse unavailable');
        }
        var reader = res.body.getReader();
        var decoder = new TextDecoder();
        var buffer = '';

        function pump() {
          return reader.read().then(function (chunk) {
            if (myGen !== generation || !attached) {
              try { reader.cancel(); } catch (e) { /* ignore */ }
              return null;
            }
            if (chunk && chunk.done) return 'done';
            if (chunk && chunk.value !== undefined) {
              buffer += decoder.decode(chunk.value, { stream: true });
              var boundary = buffer.indexOf('\n\n');
              while (boundary >= 0) {
                var raw = buffer.slice(0, boundary);
                buffer = buffer.slice(boundary + 2);
                var evt = parseSseBlock(raw);
                if (evt) {
                  if (evt.event === 'hello') {
                    gotHello = true;
                    if (helloTimeoutId !== null) {
                      clearTimeout(helloTimeoutId);
                      helloTimeoutId = null;
                    }
                    sseRetries = 0;
                  }
                  handleEvent(evt, myGen);
                }
                boundary = buffer.indexOf('\n\n');
              }
            }
            return pump();
          });
        }
        return pump();
      })
      .then(function (outcome) {
        if (myGen !== generation || !attached) return;
        if (helloTimeoutId !== null) {
          clearTimeout(helloTimeoutId);
          helloTimeoutId = null;
        }
        if (closedByUs) {
          scheduleReconnect(myGen);
          return;
        }
        // 流意外结束（或连接失败）
        if (outcome !== 'done') scheduleReconnect(myGen);
        else scheduleReconnect(myGen);
      })
      .catch(function (err) {
        if (myGen !== generation || !attached) return;
        if (helloTimeoutId !== null) {
          clearTimeout(helloTimeoutId);
          helloTimeoutId = null;
        }
        if (closedByUs || (controller && controller.signal.aborted)) {
          scheduleReconnect(myGen);
          return;
        }
        warn('SSE 连接失败', err);
        scheduleReconnect(myGen);
      });
  }

  /* ---------------- 生命周期 ---------------- */

  function resetState() {
    attached = false;
    mode = 'idle';
    busy = false;
    lastSeq = 0;
    recordSig = '';
    sseRetries = 0;
  }

  function detach() {
    generation += 1;
    attached = false;
    mode = 'idle';
    busy = false;
    clearSseTimers();
    stopPolling();
    if (sseAbort) {
      try { sseAbort.abort(); } catch (e) { /* ignore */ }
      sseAbort = null;
    }
    abortRequests();
  }

  function attach(options) {
    var opts = options || {};
    var sid = opts.sessionId ? String(opts.sessionId) : null;

    generation += 1;
    var myGen = generation;
    detachInternalOnly();
    resetState();
    sessionId = sid;
    recordWasEmpty = true;

    if (!sid) {
      attached = false;
      return;
    }
    attached = true;

    ncFetch('record', { params: { sessionId: sid } }, myGen).then(function (res) {
      if (!res || res.stale || res.aborted || myGen !== generation || !attached) return;
      if (res.ok) {
        var record = res.data && res.data.record ? res.data.record : null;
        recordWasEmpty = turnsOf(record).length === 0;
        renderRecord(record);
        var last = lastTurnOf(record);
        if (last && last.status === 'running') {
          busy = true;
          if (page && typeof page.setTurn === 'function') page.setTurn('running');
        }
      } else if (res.status === 400) {
        if (page && typeof page.setBanner === 'function') page.setBanner(str('errGeneric', ''));
      }
      connectSse(myGen);
    });
  }

  /* attach 内部清理：不递增 generation（刚递增过），只清理旧连接/定时器/请求 */
  function detachInternalOnly() {
    clearSseTimers();
    stopPolling();
    if (sseAbort) {
      try { sseAbort.abort(); } catch (e) { /* ignore */ }
      sseAbort = null;
    }
    abortRequests();
  }

  /* ---------------- 动作 ---------------- */

  function send(text) {
    var clean = String(text === null || text === undefined ? '' : text).trim();
    if (!clean || busy || !attached || !sessionId) return Promise.resolve();
    var myGen = generation;
    busy = true;
    var body = { sessionId: sessionId, text: clean };
    if (recordWasEmpty) {
      body.fingerprint = { firstUserText: clean, sessionCreatedAt: null };
      recordWasEmpty = false;
    }
    return ncFetch('turn', { method: 'POST', body: body }, myGen).then(function (res) {
      if (!res || res.stale || res.aborted || myGen !== generation || !attached) return;
      if (res.ok) {
        if (page && typeof page.setTurn === 'function') page.setTurn('running');
        return refreshRecord(myGen);
      }
      if (res.status === 409) {
        busy = true;
        if (page && typeof page.setTurn === 'function') page.setTurn('running');
        return refreshRecord(myGen);
      }
      busy = false;
      if (page) {
        if (typeof page.setTurn === 'function') page.setTurn('done');
        if (typeof page.setBanner === 'function') {
          if (res.status === 503) page.setBanner(str('errNoModel', ''));
          else if (res.status === 400) page.setBanner(str('errGeneric', ''));
          else page.setBanner(str('errNetwork', ''));
        }
      }
    });
  }

  function stop() {
    if (!attached || !sessionId) return Promise.resolve();
    var myGen = generation;
    return ncFetch('stop', { method: 'POST', body: { sessionId: sessionId } }, myGen).then(function (res) {
      if (!res || res.stale || res.aborted || myGen !== generation || !attached) return;
      if (!res.ok) {
        if (page && typeof page.setBanner === 'function') page.setBanner(str('errNetwork', ''));
      }
    });
  }

  function clear() {
    if (busy) {
      if (page && typeof page.setBanner === 'function') {
        page.setBanner(str('busyClear', str('errGeneric', '')));
      }
      return Promise.resolve();
    }
    if (!attached || !sessionId) return Promise.resolve();
    var myGen = generation;
    return ncFetch('record', { method: 'DELETE', params: { sessionId: sessionId } }, myGen).then(function (res) {
      if (!res || res.stale || res.aborted || myGen !== generation || !attached) return;
      if (res.ok) {
        recordWasEmpty = true;
        lastSeq = 0;
        renderRecord(null);
        return;
      }
      if (page && typeof page.setBanner === 'function') {
        if (res.status === 409) page.setBanner(str('busyClear', str('errGeneric', '')));
        else page.setBanner(str('errNetwork', ''));
      }
    });
  }

  function bind(refs) {
    var r = refs || {};
    if (r.page) page = r.page;
    if (r.onExit) onExit = r.onExit;
  }

  /* ---------------- 导出到 NC.client ---------------- */

  var client = {
    attach: attach,
    detach: detach,
    send: send,
    stop: stop,
    clear: clear,
    _bind: bind
  };
  Object.defineProperty(client, 'state', {
    enumerable: true,
    get: function () {
      return {
        sessionId: sessionId,
        attached: attached,
        mode: mode,
        busy: busy,
        lastSeq: lastSeq
      };
    }
  });

  NC.client = client;
})();

/* ---- plugin/src/client/page.js ---- */
/* page.js —— 夜聊页面组件（T07 · 参考图重做版）
 * 纯手写 JS：无模块语法、无依赖、不发请求、无轮询定时器。
 * 共享 IIFE 作用域：NC 由 trigger.js 定义（静态预览/单测时由外部提供最小 NC = {}）。
 * 所有用户/模型文本只经 textContent 写入；DOM 结构与类名见 docs/tasks/README.md §3.7 与 T07。
 * 排布取自参考图（discord-clone.html）：侧栏 = 服务器名 + 频道胶囊 + 成员列表；消息一律行式
 * （头像 + 昵称 + 时间 + 文本），用户消息不再用右对齐气泡，仅靠昵称色区分。
 */
(function () {
  'use strict';

  NC.CHARACTERS = [
    { id: 'kanade', name: '宵崎奏', avatar: 'kanade' },
    { id: 'mafuyu', name: '朝比奈真冬', avatar: 'mafuyu' },
    { id: 'ena', name: '东云绘名', avatar: 'ena' },
    { id: 'mizuki', name: '晓山瑞希', avatar: 'mizuki' }
  ];

  var DEFAULT_STRINGS = {
    channelTitle: 'nightcord',
    channelSub: '25時、ナイトコードで。',
    placeholder: '说点什么…',
    placeholderBusy: '她们正在说话…',
    send: '发送',
    stop: '停止',
    back: '返回普通对话',
    clear: '清空记录',
    clearConfirm: '再点一次确认清空',
    busyClear: '还在生成中，先停止再清空',
    empty: '这里只有你们五个人。',
    typing: '{name}正在输入…',
    care: '如果你现在真的很难受：先找身边信任的人说说话；如果情况紧急，请联系当地心理援助热线或专业机构。你不是一个人。',
    errTimeout: '等太久了，她们没接上话',
    errAuth: '模型鉴权失败，检查一下 DSH 的模型配置',
    errQuota: '模型额度用完了',
    errNetwork: '网络没连上',
    errNoModel: '没有可用的模型，先在 DSH 里选一个默认模型',
    errGeneric: '这次没接上',
    quiet: '房间安静了',
    retryHint: '再发一次试试',
    /* 重做版新增：行式用户消息需要昵称与「今天」时间前缀 */
    userName: '你',
    today: '今天'
  };

  NC.STRINGS = Object.assign({}, DEFAULT_STRINGS);

  var CHAR_BY_ID = {};
  for (var ci = 0; ci < NC.CHARACTERS.length; ci += 1) {
    CHAR_BY_ID[NC.CHARACTERS[ci].id] = NC.CHARACTERS[ci];
  }

  var CLEAR_CONFIRM_MS = 3000;
  var NEAR_BOTTOM_PX = 80;
  var LINE_HEIGHT_PX = 26;
  var MAX_INPUT_LINES = 4;

  function str(key) {
    var table = NC.STRINGS;
    var value = table ? table[key] : undefined;
    if (value === undefined || value === null) value = DEFAULT_STRINGS[key];
    return value === undefined || value === null ? '' : String(value);
  }

  function isRenderableLine(line) {
    if (!line || typeof line !== 'object') return false;
    if (line.pass === true) return false;
    if (line.error !== null && line.error !== undefined) return false;
    if (typeof line.text !== 'string' || line.text === '') return false;
    return true;
  }

  function sameDay(a, b) {
    return a.getFullYear() === b.getFullYear()
      && a.getMonth() === b.getMonth()
      && a.getDate() === b.getDate();
  }

  /* 时间显示：今天 → 「今天 16:02」；跨天 → 「12月16日 16:02」（参考图用「今日 16:02」） */
  function formatTime(value) {
    var date = value instanceof Date ? value : new Date(value);
    if (isNaN(date.getTime())) return '';
    var clock;
    try {
      clock = date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
    } catch (err) {
      return '';
    }
    if (!clock) return '';
    if (sameDay(date, new Date())) return str('today') + ' ' + clock;
    try {
      var day = date.toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric' });
      if (day) return day + ' ' + clock;
    } catch (err2) {
      /* 落到只显示时钟 */
    }
    return clock;
  }

  function assetAvatar(id) {
    var assets = NC.ASSETS;
    if (assets && typeof assets.avatar === 'function') {
      var src = assets.avatar(id);
      if (src !== undefined && src !== null && src !== '') return String(src);
    }
    return '';
  }

  NC.page = {
    create: function create(container, handlers) {
      var h = handlers || {};
      var doc = (container && container.ownerDocument) || document;

      function make(tag, className, text) {
        var node = doc.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined && text !== null) node.textContent = String(text);
        return node;
      }

      var destroyed = false;
      var listeners = [];
      var userAvatarNodes = [];
      var state = {
        busy: false,
        enabled: true,
        composing: false,
        typing: null,
        banner: null,
        clearArmed: false,
        clearTimer: null,
        shownCare: {},
        turnTimes: {},
        renderedUserCount: 0,
        userAvatar: ''
      };

      function on(target, type, fn) {
        target.addEventListener(type, fn);
        listeners.push([target, type, fn]);
      }

      /* ---------------- 头像 ---------------- */

      function userAvatarSrc() {
        if (state.userAvatar) return state.userAvatar;
        var assets = NC.ASSETS;
        if (assets && typeof assets.user === 'string' && assets.user) return assets.user;
        return assetAvatar('user');
      }

      /* 有图用 img，无图用 CSS 占位圆（不设空 src，避免浏览器按 baseURI 发一次无谓请求） */
      function buildAvatar(role) {
        var isUser = role === 'user';
        var src = isUser ? userAvatarSrc() : assetAvatar(role);
        var node;
        if (src) {
          node = make('img', 'nc-avatar');
          node.setAttribute('alt', '');
          node.src = src;
        } else {
          node = make('div', 'nc-avatar nc-avatar-empty');
          node.setAttribute('aria-hidden', 'true');
        }
        if (isUser) userAvatarNodes.push(node);
        return node;
      }

      /* ---------------- DOM 骨架 ---------------- */

      var root = make('div', 'nc-root');
      root.setAttribute('data-nc-panel', 'nightcord');

      var channelSrc = (NC.ASSETS && NC.ASSETS.channel) ? String(NC.ASSETS.channel) : '';

      var sidebar = make('aside', 'nc-sidebar');
      var server = make('div', 'nc-server');
      server.appendChild(make('span', 'nc-server-name', str('channelSub')));
      var chev = make('span', 'nc-server-chev');
      chev.setAttribute('aria-hidden', 'true');
      server.appendChild(chev);
      sidebar.appendChild(server);
      sidebar.appendChild(make('div', 'nc-rule'));

      var channel = make('div', 'nc-channel');
      if (channelSrc) {
        var channelIcon = make('img', 'nc-channel-icon');
        channelIcon.setAttribute('alt', '');
        channelIcon.src = channelSrc;
        channel.appendChild(channelIcon);
      }
      channel.appendChild(make('div', 'nc-channel-title', '# ' + str('channelTitle')));
      sidebar.appendChild(channel);

      var members = make('ul', 'nc-members');
      NC.CHARACTERS.forEach(function (character) {
        var item = make('li', 'nc-member');
        item.setAttribute('data-nc-member', character.id);
        item.appendChild(buildAvatar(character.avatar || character.id));
        item.appendChild(make('span', 'nc-member-name', character.name));
        members.appendChild(item);
      });
      sidebar.appendChild(members);

      var clearBtn = make('button', 'nc-clear', str('clear'));
      clearBtn.id = 'nc-clear';
      clearBtn.type = 'button';
      sidebar.appendChild(clearBtn);
      root.appendChild(sidebar);

      var main = make('section', 'nc-main');
      var header = make('header', 'nc-header');
      if (channelSrc) {
        var headerIcon = make('img', 'nc-header-icon');
        headerIcon.setAttribute('alt', '');
        headerIcon.src = channelSrc;
        header.appendChild(headerIcon);
      }
      header.appendChild(make('div', 'nc-header-title', '# ' + str('channelTitle')));
      var backBtn = make('button', 'nc-back', str('back'));
      backBtn.id = 'nc-back';
      backBtn.type = 'button';
      header.appendChild(backBtn);
      main.appendChild(header);

      var messages = make('div', 'nc-messages');
      messages.id = 'nc-messages';
      messages.setAttribute('role', 'log');
      messages.setAttribute('aria-live', 'polite');
      main.appendChild(messages);

      var banner = make('div', 'nc-banner');
      banner.setAttribute('role', 'alert');
      banner.hidden = true;
      main.appendChild(banner);

      var composer = make('form', 'nc-composer');
      var input = make('textarea', 'nc-input');
      input.id = 'nc-input';
      input.setAttribute('rows', '1');
      input.placeholder = str('placeholder');
      composer.appendChild(input);

      /* 发送/停止做成图标按钮（图标由 page.css 伪元素绘制），文字走 aria-label / title */
      var sendBtn = make('button', 'nc-icon-btn nc-send');
      sendBtn.id = 'nc-send';
      sendBtn.type = 'submit';
      sendBtn.setAttribute('aria-label', str('send'));
      sendBtn.setAttribute('title', str('send'));
      composer.appendChild(sendBtn);

      var stopBtn = make('button', 'nc-icon-btn nc-stop');
      stopBtn.id = 'nc-stop';
      stopBtn.type = 'button';
      stopBtn.hidden = true;
      stopBtn.setAttribute('aria-label', str('stop'));
      stopBtn.setAttribute('title', str('stop'));
      composer.appendChild(stopBtn);
      main.appendChild(composer);
      root.appendChild(main);

      var petSlot = make('div', 'nc-pet-slot');
      petSlot.id = 'nc-pet-slot';
      petSlot.setAttribute('data-nc-slot', 'pet');
      petSlot.setAttribute('aria-hidden', 'true');
      root.appendChild(petSlot);

      /* 正在输入气泡：常驻消息列表底部，隐藏/显示切换 */
      var typingEl = make('div', 'nc-typing');
      typingEl.hidden = true;
      var typingText = make('span', 'nc-typing-text');
      typingEl.appendChild(typingText);
      var typingDots = make('span', 'nc-typing-dots');
      typingDots.setAttribute('aria-hidden', 'true');
      typingDots.appendChild(make('i'));
      typingDots.appendChild(make('i'));
      typingDots.appendChild(make('i'));
      typingEl.appendChild(typingDots);

      container.appendChild(root);

      /* ---------------- 滚动 ---------------- */

      function distanceFromBottom() {
        var scrollHeight = Number(messages.scrollHeight) || 0;
        var scrollTop = Number(messages.scrollTop) || 0;
        var clientHeight = Number(messages.clientHeight) || 0;
        return scrollHeight - scrollTop - clientHeight;
      }

      function isNearBottom() {
        return distanceFromBottom() < NEAR_BOTTOM_PX;
      }

      function scrollToBottom() {
        messages.scrollTop = Number(messages.scrollHeight) || 0;
      }

      function scrollIfNearBottom(force) {
        if (force || isNearBottom()) scrollToBottom();
      }

      function insertBeforeTyping(node) {
        if (typingEl.parentElement === messages) messages.insertBefore(node, typingEl);
        else messages.appendChild(node);
      }

      /* ---------------- 消息节点 ---------------- */

      function buildMessage(role, text, time) {
        var character = CHAR_BY_ID[role];
        var isUser = role === 'user';
        var row = make('div', 'nc-msg' + (isUser ? ' nc-msg-user' : ''));
        row.setAttribute('data-nc-role', role);
        row.appendChild(buildAvatar(isUser ? 'user' : (character ? (character.avatar || character.id) : role)));
        var body = make('div', 'nc-msg-body');
        var head = make('div', 'nc-msg-head');
        head.appendChild(make('span', 'nc-msg-name', isUser ? str('userName') : (character ? character.name : role)));
        var ts = formatTime(time);
        if (ts) head.appendChild(make('span', 'nc-msg-time', ts));
        body.appendChild(head);
        body.appendChild(make('div', 'nc-msg-text', text));
        row.appendChild(body);
        return row;
      }

      function makeCareBlock(turnId) {
        var block = make('div', 'nc-care', str('care'));
        if (turnId) block.setAttribute('data-nc-turn', turnId);
        return block;
      }

      /* ---------------- 状态控制 ---------------- */

      function applyControls() {
        var busy = state.busy;
        var enabled = state.enabled;
        input.disabled = busy || !enabled;
        input.placeholder = busy ? str('placeholderBusy') : str('placeholder');
        sendBtn.hidden = busy;
        sendBtn.disabled = busy || !enabled;
        stopBtn.hidden = !busy;
        if (!busy) stopBtn.disabled = false;
        if (!enabled) stopBtn.disabled = true;
        clearBtn.disabled = !enabled;
      }

      function setBanner(text) {
        if (destroyed) return;
        if (text === null || text === undefined || text === '') {
          state.banner = null;
          banner.textContent = '';
          banner.hidden = true;
          return;
        }
        state.banner = String(text);
        banner.textContent = state.banner;
        banner.hidden = false;
      }

      function setTyping(speakerId) {
        if (destroyed) return;
        if (speakerId === null || speakerId === undefined || speakerId === '') {
          state.typing = null;
          typingText.textContent = '';
          typingEl.hidden = true;
          typingEl.removeAttribute('data-nc-speaker');
          return;
        }
        var id = String(speakerId);
        state.typing = id;
        var character = CHAR_BY_ID[id];
        var name = character ? character.name : id;
        typingText.textContent = str('typing').replace(/\{name\}/g, name);
        typingEl.setAttribute('data-nc-speaker', id);
        typingEl.hidden = false;
        if (typingEl.parentElement !== messages) {
          messages.appendChild(typingEl);
          scrollIfNearBottom(false);
        }
      }

      function showCare(turnId) {
        if (destroyed) return false;
        var key = turnId === null || turnId === undefined ? '' : String(turnId);
        if (state.shownCare[key]) return false;
        state.shownCare[key] = true;
        insertBeforeTyping(makeCareBlock(key));
        scrollIfNearBottom(false);
        return true;
      }

      function reasonText(reason) {
        var code = String(reason === null || reason === undefined ? '' : reason).toLowerCase();
        if (code === 'timeout') return str('errTimeout');
        if (code === 'auth') return str('errAuth');
        if (code === 'quota') return str('errQuota');
        if (code === 'network') return str('errNetwork');
        if (code === 'no_model') return str('errNoModel');
        return str('errGeneric');
      }

      function quietBanner(reason) {
        var quiet = str('quiet');
        var why = reasonText(reason);
        var text = why ? quiet + ' · ' + why : quiet;
        if (why && !/[。.!！?？…]$/.test(why)) text += '。';
        var hint = str('retryHint');
        if (hint) text += hint;
        return text;
      }

      function setTurn(status, reason) {
        if (destroyed) return;
        var next = String(status === null || status === undefined ? '' : status);
        if (next === 'running') {
          state.busy = true;
          setBanner(null);
          setTyping(null);
          applyControls();
          return;
        }
        state.busy = false;
        setTyping(null);
        applyControls();
        if (next === 'done') {
          setBanner(null);
        } else if (next === 'aborted' && reason === 'user') {
          setBanner(null);
        } else if (next === 'aborted' || next === 'failed') {
          setBanner(quietBanner(reason));
        }
      }

      /* ---------------- 全量渲染 / 增量上屏 ---------------- */

      function render(record) {
        if (destroyed) return;
        var wasNearBottom = isNearBottom();
        var turns = (record && Array.isArray(record.turns)) ? record.turns : [];
        var previousUserCount = state.renderedUserCount;
        var userCount = 0;
        for (var ti = 0; ti < turns.length; ti += 1) {
          var counted = turns[ti];
          if (counted && counted.user && typeof counted.user.text === 'string' && counted.user.text !== '') {
            userCount += 1;
          }
        }

        messages.textContent = '';
        userAvatarNodes.length = 0;
        state.shownCare = {};
        state.turnTimes = {};

        if (turns.length === 0) {
          messages.appendChild(make('div', 'nc-empty', str('empty')));
        } else {
          turns.forEach(function (turn, index) {
            if (!turn) return;
            var turnKey = turn.id === null || turn.id === undefined ? '' : String(turn.id);
            var userAt = (turn.user && turn.user.at) ? turn.user.at : null;
            var time = userAt || turn.endedAt || turn.startedAt || new Date();
            if (turnKey) state.turnTimes[turnKey] = time;

            if (turn.user && typeof turn.user.text === 'string' && turn.user.text !== '') {
              messages.appendChild(buildMessage('user', turn.user.text, userAt || new Date()));
            }

            var careSeen = false;
            var rounds = Array.isArray(turn.rounds) ? turn.rounds : [];
            rounds.forEach(function (round) {
              var lines = (round && Array.isArray(round.lines)) ? round.lines : [];
              lines.forEach(function (line) {
                if (!isRenderableLine(line)) return;
                messages.appendChild(buildMessage(line.speaker, line.text, time));
                if (line.care === true) careSeen = true;
              });
            });

            if (turn.care === true || careSeen) {
              var careKey = turnKey || ('#' + index);
              if (!state.shownCare[careKey]) {
                state.shownCare[careKey] = true;
                messages.appendChild(makeCareBlock(turnKey));
              }
            }
          });
        }

        messages.appendChild(typingEl);
        state.renderedUserCount = userCount;
        scrollIfNearBottom(wasNearBottom || userCount > previousUserCount);
      }

      function appendLine(turnId, round, line) {
        if (destroyed) return false;
        if (!isRenderableLine(line)) return false;
        var emptyEl = messages.querySelector('.nc-empty');
        if (emptyEl) emptyEl.remove();
        var key = turnId === null || turnId === undefined ? '' : String(turnId);
        if (!state.turnTimes[key]) state.turnTimes[key] = new Date();
        insertBeforeTyping(buildMessage(line.speaker, line.text, state.turnTimes[key]));
        if (line.care === true) showCare(turnId);
        scrollIfNearBottom(false);
        return true;
      }

      /* 后续接 DSH 登录用户头像：把已渲染的用户头像占位换成真图（本期恒为占位） */
      function setUserAvatar(src) {
        if (destroyed) return;
        state.userAvatar = src ? String(src) : '';
        var stale = userAvatarNodes.slice();
        userAvatarNodes.length = 0;
        for (var i = 0; i < stale.length; i += 1) {
          var old = stale[i];
          var parent = old.parentElement;
          if (!parent) continue;
          parent.insertBefore(buildAvatar('user'), old);
          old.remove();
        }
      }

      /* ---------------- 输入与交互 ---------------- */

      function autoResize() {
        if (!input.style) return;
        var maxHeight = LINE_HEIGHT_PX * MAX_INPUT_LINES;
        input.style.height = 'auto';
        var measured = Number(input.scrollHeight) || 0;
        var next = Math.min(Math.max(measured, LINE_HEIGHT_PX), maxHeight);
        input.style.height = next + 'px';
      }

      function submit() {
        if (destroyed || state.busy || !state.enabled) return;
        var text = String(input.value === null || input.value === undefined ? '' : input.value).trim();
        if (!text) return;
        if (typeof h.onSend === 'function') h.onSend(text);
        input.value = '';
        autoResize();
        state.busy = true;
        setBanner(null);
        setTyping(null);
        applyControls();
      }

      function resetClear() {
        if (state.clearTimer !== null) {
          clearTimeout(state.clearTimer);
          state.clearTimer = null;
        }
        state.clearArmed = false;
        clearBtn.textContent = str('clear');
        clearBtn.className = 'nc-clear';
        clearBtn.removeAttribute('data-nc-armed');
      }

      function armClear() {
        if (state.clearTimer !== null) clearTimeout(state.clearTimer);
        state.clearArmed = true;
        clearBtn.textContent = str('clearConfirm');
        clearBtn.className = 'nc-clear nc-clear-armed';
        clearBtn.setAttribute('data-nc-armed', 'true');
        state.clearTimer = setTimeout(function () {
          state.clearTimer = null;
          if (destroyed) return;
          resetClear();
        }, CLEAR_CONFIRM_MS);
      }

      on(composer, 'submit', function (event) {
        if (event && typeof event.preventDefault === 'function') event.preventDefault();
        submit();
      });

      on(input, 'keydown', function (event) {
        if (!event) return;
        var isEnter = event.key === 'Enter' || event.keyCode === 13 || event.which === 13;
        if (!isEnter) return;
        if (state.composing || event.isComposing || event.keyCode === 229 || event.which === 229) return;
        if (event.shiftKey) return;
        if (typeof event.preventDefault === 'function') event.preventDefault();
        submit();
      });

      on(input, 'compositionstart', function () {
        state.composing = true;
      });

      on(input, 'compositionend', function () {
        state.composing = false;
      });

      on(input, 'input', function () {
        autoResize();
      });

      on(stopBtn, 'click', function () {
        if (destroyed || !state.busy || stopBtn.disabled) return;
        stopBtn.disabled = true;
        if (typeof h.onStop === 'function') h.onStop();
      });

      on(backBtn, 'click', function () {
        if (destroyed) return;
        if (typeof h.onBack === 'function') h.onBack();
      });

      on(clearBtn, 'click', function () {
        if (destroyed || !state.enabled) return;
        if (state.busy) {
          resetClear();
          setBanner(str('busyClear'));
          return;
        }
        if (!state.clearArmed) {
          armClear();
          return;
        }
        resetClear();
        if (typeof h.onClear === 'function') h.onClear();
      });

      function setEnabled(flag) {
        if (destroyed) return;
        state.enabled = flag !== false;
        if (!state.enabled) resetClear();
        applyControls();
      }

      function destroy() {
        if (destroyed) return;
        destroyed = true;
        if (state.clearTimer !== null) {
          clearTimeout(state.clearTimer);
          state.clearTimer = null;
        }
        for (var i = 0; i < listeners.length; i += 1) {
          var entry = listeners[i];
          if (entry[0] && typeof entry[0].removeEventListener === 'function') {
            entry[0].removeEventListener(entry[1], entry[2]);
          }
        }
        listeners.length = 0;
        state.shownCare = {};
        state.turnTimes = {};
        userAvatarNodes.length = 0;
        if (typingEl.parentElement) typingEl.remove();
        if (root.parentElement) root.remove();
        messages.textContent = '';
      }

      applyControls();
      render(null);
      if (typeof input.focus === 'function') input.focus();

      return {
        render: render,
        appendLine: appendLine,
        setTyping: setTyping,
        setTurn: setTurn,
        showCare: showCare,
        setBanner: setBanner,
        setEnabled: setEnabled,
        setUserAvatar: setUserAvatar,
        destroy: destroy
      };
    }
  };
})();
})();
