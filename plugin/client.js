/* 由 tools/build_plugin.py 生成，勿手改。
 * 源：docs/token-map.json（139 token）、skin/patches.css、skin/skin.css、
 *     plugin/src/runtime.js、plugin/src/client/{trigger,store-client,page}.js、
 *     plugin/src/client/page.css、plugin/src/client/assets/*
 * dsh-skin-nightcord-at-25@1.0.2
 */
(function () {
  'use strict';
  const PLUGIN_VERSION = "1.0.2";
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
  const NIGHTCORD_CSS = "";
  const NIGHTCORD_ASSETS = {};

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
function mount(ctx) {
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
  factory() {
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
              unmount = mount(ctx);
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
})();
