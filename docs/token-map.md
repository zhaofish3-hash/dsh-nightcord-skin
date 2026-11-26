# token-map · 236 条声明 → 目标值（口径 B+，v1.2）

> 版本 v1.2（2026-11-27，移除无效的 --dsw-font-family 声明）· 作者 architect
> 上位文档：`docs/design-facts.md`（色板唯一出处）、`docs/implementation-plan.md`（实施步骤）。
> 本表由 `.team/architect/token_map_gen.py` 生成，机器可读副本：`docs/token-map.json`。

## 0. 口径（先读这段）

**采用 B+：白名单内全量覆盖 / legacy 全删 / 不新增越界名。**

1. `skin/skin.css` 只声明 `contracts/official-tokens-v1.json` 的 335 条名单内的名字，**一条都不越界**。
2. 底座 observatory 的 236 条声明 = 明暗两块各 118 条（块内 2 条重复）= **116 个唯一名**；
   其中 97 个在白名单内 → **96 个保留换值 + 1 个有意不声明**（见 §C，v1.2 移除 `--dsw-font-family`）；19 个是旧版遗留（见 §D）→ **全部删除**。
   删除依据：在本机实际安装的 DSH `D:\dsh\resources\app.asar`（0.2.2-rc.5）里逐个检索，19 个名字 **全部 0 命中**，现行 shell 不消费。
3. 白名单内、底座没覆盖的颜色 token → **补齐 43 个**（§B 的 39 个 + §A12 的 4 个试穿残留补色）。原因：皮肤中心的自动兜底 `deriveFallbacks` 只覆盖
   bg/label/border/interactive/specific 五组，`link`/`illustration`/`diff`/`menu-icon`/`settings-card`/`toast-label`/`menu-surface-fill`/`gradient-onboarding-*` 等
   派生不到，会掉回官方默认（其中有 deepseek 蓝），与 P0 判据「无一处残留默认蓝」冲突。
4. 白名单**外**但官方现行在用的名字（`official-tokens-v1.json` 是 rc.1 快照，偏旧）→ **不进 skin.css**，
   写进 `skin/patches.css` 的 `body { … }` 规则（「新增 token 名=越界，走 patches.css」的落地方式），见 §E。
5. geometry 全部走官方 token（composer 用 `--dsw-radius-panel` / `--dsw-elevation-soft`），**skin.css 不自造 px 几何**；
   C 节只保留底座原有的非颜色 token（字体、阴影、模糊、思考渐变）。
6. 颜色写法：一律 `#rrggbb` / `#rrggbbaa`，**不用 rgba()/color-mix()**（与底座一致，也避开宿主校验的不确定性）。

**统计**：目标声明 **139** 条 = 底座白名单保留 96（+1 有意不声明）+ 补齐 43；其中颜色 132 条、非颜色 7 条；legacy 删除 19 条。

> 注意：底座“236 条”是**声明条数**（明暗两块），P0 只做暗色 → 单 `:root` 块，声明数就是上表的 139 条。

## A1 底面/画布

| token | 底座暗值 | 目标值 | 目标值出处（design-facts 色板角色） | 说明 |
|---|---|---|---|---|
| `--dsw-alias-bg-base` | `#0a0c1259` | `#07050C` | bg-canvas | 画布底（body 透明，由 patches 画布层上色） |
| `--dsw-alias-bg-layer-1` | `#0f121a` | `#120B22` | bg-1 | 主面：会话区、卡片、输入卡 |
| `--dsw-alias-bg-layer-2` | `#161a24` | `#1B1030` | bg-2 | 浮起面：代码块、tool 卡、hover 底 |
| `--dsw-alias-bg-layer-3` | `#222427` | `#241838` | bg-3 | 最高浮起面：菜单/hovercard 底 |
| `--dsw-alias-bg-module-platform` | `#161a24` | `#120B22` | bg-1 | 模块平台面 |
| `--dsw-alias-bg-overlay` | `#0f121aeb` | `#0B0814F2` | bg-wall / α 95% | 遮罩底色（95% 不透明） |
| `--dsw-alias-bg-mask-1` | `#0f121acc` | `#07050CCC` | bg-canvas / α 80% | 遮罩 80% |
| `--dsw-alias-bg-mask-2` | `#0f121a99` | `#07050C99` | bg-canvas / α 60% | 遮罩 60% |
| `--dsw-alias-bg-mask-3` | `#0f121a66` | `#07050C66` | bg-canvas / α 40% | 遮罩 40% |
| `--dsw-alias-bg-mask-drop` | `#0a0c1280` | `#07050C80` | bg-canvas / α 50% | 投射遮罩 50% |
| `--dsw-alias-bg-mask-photo` | `#0a0c12a6` | `#07050CA6` | bg-canvas / α 65% | 图片遮罩 65% |
| `--dsw-alias-bg-multi-select` | `#8e7a3e4d` | `#8844994D` | accent / α 30% | 多选底（强调色 30%） |
| `--dsw-alias-bg-skeleton` | `#8b90a01f` | `#9C93B81F` | ink-3 / α 12% | 骨架屏（三级文字 12%） |

## A2 文字

| token | 底座暗值 | 目标值 | 目标值出处（design-facts 色板角色） | 说明 |
|---|---|---|---|---|
| `--dsw-alias-label-primary` | `#e7e9ee` | `#EDEAF7` | ink-1 | 主文字（16.2:1 on bg-1） |
| `--dsw-alias-label-secondary` | `#8b90a0` | `#C9C2DC` | ink-2 | 次文字（11.2:1） |
| `--dsw-alias-label-tertiary` | `#6c717f` | `#9C93B8` | ink-3 | 三级文字（6.6:1） |
| `--dsw-alias-label-caption` | `#6c717f` | `#857BA0` | ink-caption | 注脚/时间戳（4.9:1，过 AA 正文） |
| `--dsw-alias-label-dimmed` | `#4b4e5a` | `#6E6789` | ink-4 | 禁用文字（3.6:1，禁用态豁免） |
| `--dsw-alias-label-primary-dimmed` | `#8b90a0` | `#A79FBE` | ink-mid | 主文字暗态（13:1） |
| `--dsw-alias-label-primary-foreground` | `#0f121a` | `#EDEAF7` | ink-1 | 强调填充上的文字（5.3:1 on accent） |
| `--dsw-alias-label-primary-inverted` | `#0a0c12` | `#07050C` | bg-canvas | 反白底上的文字 |
| `--dsw-alias-label-primary-bluish` | `#ada17c` | `#B49FD0` | ink-bluish | 带色主文字（14:1） |
| `--dsw-alias-brand-text` | `#8e7a3e` | `#B98BC9` | accent-ink | 品牌色文字（6.9:1） |
| `--dsw-alias-markdown-placeholder` | `#4b4e5a` | `#6E6789` | ink-4 | markdown 占位 |

## A3 边框

| token | 底座暗值 | 目标值 | 目标值出处（design-facts 色板角色） | 说明 |
|---|---|---|---|---|
| `--dsw-alias-border-l1` | `#2328384d` | `#2A24404D` | line / α 30% | 1px 主线（30%） |
| `--dsw-alias-border-l2` | `#23283873` | `#2A244073` | line / α 45% | 2 级线（45%） |
| `--dsw-alias-border-l2-darkmode-thin` | `#2328384d` | `#2A24404D` | line / α 30% | 暗色细线（30%） |
| `--dsw-alias-border-l3` | `#23283899` | `#2A244099` | line / α 60% | 3 级线（60%） |
| `--dsw-alias-border-l4` | `#232838cc` | `#2A2440CC` | line / α 80% | 4 级线（80%） |
| `--dsw-alias-border-inverted` | `#0f121a` | `#07050C` | bg-canvas | 反色线 |
| `--dsw-alias-border-inverted2` | `#161a24` | `#120B22` | bg-1 | 反色线 2 |

## A4 按钮

| token | 底座暗值 | 目标值 | 目标值出处（design-facts 色板角色） | 说明 |
|---|---|---|---|---|
| `--dsw-alias-button-primary-fill` | `#8e7a3e` | `#884499` | accent | 主按钮填充=强调色（白字 5.3:1） |
| `--dsw-alias-button-primary-hover` | `#9c8a55` | `#9A55B0` | accent-hover | 主按钮 hover（提亮一档） |
| `--dsw-alias-button-primary-dimmed` | `#8e7a3e59` | `#88449959` | accent / α 35% | 主按钮禁用（35%） |
| `--dsw-alias-button-ghost-active-border` | `#8e7a3e4d` | `#8844994D` | accent / α 30% | ghost 激活描边（30%） |
| `--dsw-alias-button-ghost-active-fill` | `#8e7a3e1f` | `#8844991F` | accent / α 12% | ghost 激活底（12%） |
| `--dsw-alias-button-ghost-active-hover` | `#8e7a3e2e` | `#8844992E` | accent / α 18% | ghost 激活 hover（18%） |
| `--dsw-alias-button-info-fill` | `#8e7a3e` | `#884499` | accent | 信息按钮=强调色 |
| `--dsw-alias-button-info-hover` | `#9c8a55` | `#9A55B0` | accent-hover | 信息按钮 hover |
| `--dsw-alias-button-contrast-fill` | `#e7e9ee` | `#EDEAF7` | ink-1 | 对比按钮填充（浅） |
| `--dsw-alias-button-elevated-fill` | `#0f121a` | `#1B1030` | bg-2 | 浮起按钮填充 |
| `--dsw-alias-button-floating-fill` | `#0f121a` | `#1B1030` | bg-2 | 浮动按钮填充 |
| `--dsw-alias-button-floating-hover` | `#161a24` | `#241838` | bg-3 | 浮动按钮 hover |
| `--dsw-alias-button-tool-bar-fill` | `#0f121a` | `#120B22` | bg-1 | 工具条按钮填充 |
| `--dsw-alias-button-tool-bar-fill-invisible` | `#0f121a00` | `#120B2200` | bg-1 / α 0% | 工具条透明填充 |
| `--dsw-alias-button-tool-bar-hover` | `#161a24` | `#241838` | bg-3 | 工具条 hover |

## A5 表面

| token | 底座暗值 | 目标值 | 目标值出处（design-facts 色板角色） | 说明 |
|---|---|---|---|---|
| `--dsw-specific-bubble` | `#0f121a` | `#120B22` | bg-1 | 对话气泡/输入面板底 |
| `--dsw-specific-bubble-highlight` | `#18191b` | `#1B1030` | bg-2 | 气泡高亮面 |
| `--dsw-specific-input-major` | `#0f121a` | `#120B22` | bg-1 | 输入卡底 |
| `--dsw-specific-login-input` | `#0f121a` | `#120B22` | bg-1 | 登录输入底 |
| `--dsw-specific-menu` | `#0f121a` | `#120B22` | bg-1 | 菜单底 |
| `--dsw-specific-selector` | `#161a24` | `#1B1030` | bg-2 | 选择器底 |
| `--dsw-specific-sidebar-fill` | `#161a24` | `#0B0814` | bg-wall | 侧栏=墙（比主区暗半档） |
| `--dsw-specific-sidebar-nav-item-active` | `#8e7a3e2e` | `#88449924` | accent / α 14% | 侧栏当前项底（强调色 14%） |
| `--dsw-specific-sidebar-nav-item-active-accent` | `#8e7a3e` | `#884499` | accent | 侧栏当前项指示条 |
| `--dsw-specific-tip` | `#8e7a3e1f` | `#8844991F` | accent / α 12% | 提示底（强调色 12%） |
| `--dsw-hovercard-bg` | `#0f121a` | `#1B1030` | bg-2 | 白名单内旧名（现行 shell 用 alias 版，见 E 节） |

## A6 代码

| token | 底座暗值 | 目标值 | 目标值出处（design-facts 色板角色） | 说明 |
|---|---|---|---|---|
| `--dsw-alias-markdown-code-block` | `#161a24` | `#0D0817` | 自定 #0d0817 | 代码块底（比主区更深一档） |
| `--dsw-alias-markdown-code-block-banner` | `#191d28` | `#170E28` | 自定 #170e28 | 代码块标题条 |
| `--dsw-alias-markdown-code-segment-selected` | `#0f121a` | `#1B1030` | bg-2 | 分段选中 |
| `--dsw-alias-markdown-code-segment-unselected` | `#8b90a02e` | `#9C93B82E` | ink-3 / α 18% | 分段未选（18%） |
| `--dsw-alias-markdown-inline-code` | `#8e7a3e29` | `#88449929` | accent / α 16% | 行内代码底（16%） |
| `--dsw-alias-markdown-tag` | `#8e7a3e33` | `#88449933` | accent / α 20% | markdown tag（20%） |
| `--dsw-alias-markdown-citation` | `#8e7a3e` | `#B98BC9` | accent-ink | 引用文字（6.9:1） |

## A7 状态

| token | 底座暗值 | 目标值 | 目标值出处（design-facts 色板角色） | 说明 |
|---|---|---|---|---|
| `--dsw-alias-state-business-primary` | `#8e7a3e` | `#884499` | accent | 运行中/当前状态 |
| `--dsw-alias-state-business-tertiary` | `#8e7a3e29` | `#88449929` | accent / α 16% | 运行中底（16%） |
| `--dsw-alias-state-error-primary` | `#c4665a` | `#C4665A` | error | 错误（降饱和红） |
| `--dsw-alias-state-error-secondary` | `#c4665a2e` | `#C4665A2E` | error / α 18% | 错误次色（18%） |
| `--dsw-alias-state-success-primary` | `#6f9e72` | `#6F9E72` | success | 成功（降饱和绿） |
| `--dsw-alias-state-success-secondary` | `#6f9e7233` | `#6F9E7233` | success / α 20% | 成功次色（20%） |
| `--dsw-alias-state-success-tertiary` | `#6f9e7224` | `#6F9E7224` | success / α 14% | 成功底（14%） |
| `--dsw-alias-state-warn-primary` | `#c2a55a` | `#C2A55A` | warn | 警告（暖琥珀） |
| `--dsw-alias-state-warn-secondary` | `#c2a55a33` | `#C2A55A33` | warn / α 20% | 警告次色（20%） |
| `--dsw-alias-state-warn-tertiary` | `#c2a55a24` | `#C2A55A24` | warn / α 14% | 警告底（14%） |
| `--dsw-alias-state-warn-label` | `#cdb986` | `#CDB986` | warn-label | 警告文字（8.4:1） |

## A8 浮层

| token | 底座暗值 | 目标值 | 目标值出处（design-facts 色板角色） | 说明 |
|---|---|---|---|---|
| `--dsw-alias-toast-bg` | `#e7e9ee` | `#241838` | bg-3 | toast 底（深色，官方 toast-label 为白字） |
| `--dsw-alias-tooltip-bg` | `#e7e9ee` | `#241838` | bg-3 | tooltip 底（官方 tooltip-label 白字可读） |

## A9 交互高亮

| token | 底座暗值 | 目标值 | 目标值出处（design-facts 色板角色） | 说明 |
|---|---|---|---|---|
| `--dsw-alias-interactive-bg-hover` | `#8e7a3e24` | `#88449914` | accent / α 8% | hover 底（强调色 8%） |
| `--dsw-alias-interactive-bg-active` | `#8e7a3e38` | `#88449924` | accent / α 14% | active 底（强调色 14%） |
| `--dsw-alias-interactive-bg-hover-accent` | `#8e7a3e38` | `#88449924` | accent / α 14% | 品牌面 hover（14%） |
| `--dsw-alias-interactive-bg-hover-danger` | `#c4665a29` | `#C4665A29` | error / α 16% | 危险 hover 底（16%） |
| `--dsw-alias-interactive-bg-hover-solid` | `#161a24` | `#241838` | bg-3 | 实心 hover 底 |

## A10 滚动条

| token | 底座暗值 | 目标值 | 目标值出处（design-facts 色板角色） | 说明 |
|---|---|---|---|---|
| `--dsw-alias-scrollbar-bg-l1` | `#8b90a01a` | `#9C93B81A` | ink-3 / α 1a | 滚动条底 1（10%） |
| `--dsw-alias-scrollbar-bg-l2` | `#8b90a024` | `#9C93B824` | ink-3 / α 14% | 滚动条底 2（14%） |
| `--dsw-alias-scrollbar-hover-l1` | `#8b90a03d` | `#9C93B83D` | ink-3 / α 3d | 滚动条 hover 1（24%） |
| `--dsw-alias-scrollbar-hover-l2` | `#8b90a04d` | `#9C93B84D` | ink-3 / α 30% | 滚动条 hover 2（30%） |

## A11 品牌

| token | 底座暗值 | 目标值 | 目标值出处（design-facts 色板角色） | 说明 |
|---|---|---|---|---|
| `--dsw-alias-brand-primary` | `#8e7a3e` | `#884499` | accent | 官方组合色：只给选中/徽标/当前项 |
| `--dsw-alias-brand-primary-invert` | `#0f121a` | `#07050C` | bg-canvas | 品牌反色 |
| `--dsw-alias-brand-primary-new-colorprimary-new-color` | `#8e7a3e` | `#884499` | accent | 品牌别名（同值） |

## A12 菜单与引导渐变

| token | 底座暗值 | 目标值 | 目标值出处（design-facts 色板角色） | 说明 |
|---|---|---|---|---|
| `--dsw-menu-surface-fill` | `（底座未覆盖）` | `#241838E6` | bg-3 / α 90% | 菜单/弹层实底（bg-3 α90%，保留一点透明；官方默认是中性灰 #303136a3） |
| `--dsw-gradient-onboarding-blue-stops` | `（底座未覆盖）` | `#6B3E7E 18.75%, #884499 51.78%, #B98BC9 86.252%, #6B3E7E` | 渐变色标（位置沿用官方，仅换色；角色见说明） | 引导蓝渐变 → 紫阶（accent-dark → accent → accent-ink；位置沿用官方，去掉 #3964fe 系默认蓝） |
| `--dsw-gradient-onboarding-cyan-stops` | `（底座未覆盖）` | `#4A2C5A 21.154%, #6B3E7E 50.954%, #9C93B8 85.326%, #4A2C5A` | 渐变色标（位置沿用官方，仅换色；角色见说明） | 引导青渐变 → 紫灰阶（plum-a → accent-dark → ink-3；去掉 #0293b4 系默认青） |
| `--dsw-gradient-onboarding-violet-stops` | `（底座未覆盖）` | `#3B2350 33.102%, #6B3E7E 50.954%, #B49FD0 85.326%, #3B2350` | 渐变色标（位置沿用官方，仅换色；角色见说明） | 引导紫渐变 → 本皮紫阶（plum-b → accent-dark → ink-bluish；位置沿用官方） |

## B1 补齐·diff

| token | 底座暗值 | 目标值 | 目标值出处（design-facts 色板角色） | 说明 |
|---|---|---|---|---|
| `--dsw-alias-code-diff-added` | `（底座未覆盖）` | `#6F9E7224` | success / α 14% | 行内 added 底（14%） |
| `--dsw-alias-code-diff-deleted` | `（底座未覆盖）` | `#C4665A24` | error / α 14% | 行内 deleted 底（14%） |
| `--dsw-alias-file-diff-added-bg` | `（底座未覆盖）` | `#13241C` | 自定 #13241c | 文件 diff added 行底（绿墨） |
| `--dsw-alias-file-diff-added-gutter` | `（底座未覆盖）` | `#182B22` | 自定 #182b22 | added 行号槽 |
| `--dsw-alias-file-diff-added-marker` | `（底座未覆盖）` | `#6F9E72` | success | added 标记 |
| `--dsw-alias-file-diff-deleted-bg` | `（底座未覆盖）` | `#241419` | 自定 #241419 | 文件 diff deleted 行底（红墨） |
| `--dsw-alias-file-diff-deleted-gutter` | `（底座未覆盖）` | `#2B181D` | 自定 #2b181d | deleted 行号槽 |
| `--dsw-alias-file-diff-deleted-marker` | `（底座未覆盖）` | `#C4665A` | error | deleted 标记 |

## B2 补齐·插画

| token | 底座暗值 | 目标值 | 目标值出处（design-facts 色板角色） | 说明 |
|---|---|---|---|---|
| `--dsw-alias-illustration-background` | `（底座未覆盖）` | `#1B1030` | bg-2 | 插画底 |
| `--dsw-alias-illustration-backing` | `（底座未覆盖）` | `#241838` | bg-3 | 插画背板 |
| `--dsw-alias-illustration-detail` | `（底座未覆盖）` | `#9C93B8` | ink-3 | 插画线条 |
| `--dsw-alias-illustration-inset` | `（底座未覆盖）` | `#120B22` | bg-1 | 插画内嵌 |
| `--dsw-alias-illustration-shadow` | `（底座未覆盖）` | `#07050C66` | bg-canvas / α 40% | 插画阴影（40%） |
| `--dsw-alias-illustration-surface` | `（底座未覆盖）` | `#241838` | bg-3 | 插画表面 |
| `--dsw-alias-bg-document-preview` | `（底座未覆盖）` | `#1B1030` | bg-2 | 文档预览底 |
| `--dsw-alias-bg-document-selection` | `（底座未覆盖）` | `#88449933` | accent / α 20% | 文档选区（20%） |
| `--dsw-alias-label-document-preview` | `（底座未覆盖）` | `#C9C2DC` | ink-2 | 文档预览文字 |

## B3 补齐·杂项

| token | 底座暗值 | 目标值 | 目标值出处（design-facts 色板角色） | 说明 |
|---|---|---|---|---|
| `--dsw-alias-menu-group-header-fill` | `（底座未覆盖）` | `#120B22E6` | bg-1 / α 90% | 菜单组头底（90%） |
| `--dsw-alias-menu-icon` | `（底座未覆盖）` | `#C9C2DC` | ink-2 | 菜单图标 |
| `--dsw-alias-settings-card-fill` | `（底座未覆盖）` | `#120B22` | bg-1 | 设置卡底 |
| `--dsw-alias-settings-card-stroke` | `（底座未覆盖）` | `#2A2440` | line | 设置卡描边 |
| `--dsw-alias-switch-thumb` | `（底座未覆盖）` | `#EDEAF7` | ink-1 | 开关滑块（浅） |
| `--dsw-alias-onboarding-accent` | `（底座未覆盖）` | `#884499` | accent | 引导强调 |
| `--dsw-alias-onboarding-card-fill` | `（底座未覆盖）` | `#1B1030` | bg-2 | 引导卡底 |
| `--dsw-alias-onboarding-checkbox-border` | `（底座未覆盖）` | `#884499` | accent | 引导复选框描边 |
| `--dsw-alias-onboarding-secondary-fill` | `（底座未覆盖）` | `#120B22` | bg-1 | 引导次级底 |

## B4 补齐·文字

| token | 底座暗值 | 目标值 | 目标值出处（design-facts 色板角色） | 说明 |
|---|---|---|---|---|
| `--dsw-alias-label-error` | `（底座未覆盖）` | `#C4665A` | error | 错误文字（4.9:1） |
| `--dsw-alias-label-deep-diving` | `（底座未覆盖）` | `#B98BC9` | accent-ink | 深潜态文字 |
| `--dsw-alias-label-deep-diving-shimmer` | `（底座未覆盖）` | `#B98BC9` | accent-ink | 深潜态闪烁字 |
| `--dsw-alias-label-shimmer` | `（底座未覆盖）` | `#C9C2DC` | ink-2 | 闪烁字 |
| `--dsw-alias-link` | `（底座未覆盖）` | `#A98BE0` | link | 链接（6.8:1，非默认蓝） |

## B5 补齐·层与焦点

| token | 底座暗值 | 目标值 | 目标值出处（design-facts 色板角色） | 说明 |
|---|---|---|---|---|
| `--dsw-alias-bg-layer-4` | `（底座未覆盖）` | `#2C2046` | bg-4 | 第四层面 |
| `--dsw-alias-state-done-primary` | `（底座未覆盖）` | `#6F9E72` | success | 完成态 |
| `--dsw-alias-state-idle-primary` | `（底座未覆盖）` | `#6E6789` | ink-4 | 空闲态 |
| `--dsw-alias-toast-label` | `（底座未覆盖）` | `#EDEAF7` | ink-1 | toast 文字 |
| `--dsw-alias-tooltip-key-bg` | `（底座未覆盖）` | `#2A2440` | line | tooltip 键帽底 |
| `--dsw-alias-turn-trigger-bg` | `（底座未覆盖）` | `#0D0817` | 自定 #0d0817 | 轮次触发器底 |
| `--dsw-alias-turn-trigger-bg-hover` | `（底座未覆盖）` | `#88449924` | accent / α 14% | 轮次触发器 hover |
| `--dsw-focus-ring-color` | `（底座未覆盖）` | `#9B6BFF` | accent-glow | 键盘焦点环（辅助紫） |

## C 非颜色

| token | 底座暗值 | 目标值 | 目标值出处（design-facts 色板角色） | 说明 |
|---|---|---|---|---|
| `--dsw-mask-blur` | `10px` | `10px` | — | 沿用底座 |
| `--dsw-shadow-lv1` | `0 1px 2px #00000073` | `0 1px 2px #00000059` | — | 最淡一层柔影 |
| `--dsw-shadow-lv2` | `0 4px 12px #00000080` | `0 4px 12px #00000066` | — | 浮层影 |
| `--dsw-shadow-lv3` | `0 12px 32px #0000008c` | `0 12px 32px #00000080` | — | 高层影 |
| `--dsw-shadow-lv1-blur` | `3px` | `3px` | — | 沿用底座 |
| `--dsw-linear-gradient-think` | `linear-gradient(90deg, #c2a55a3d 0%, #8e7a3e1f 100%)` | `linear-gradient(90deg, #8844994D 0%, #8844991F 100%)` | 渐变色标（位置沿用官方，仅换色；角色见说明） | 思考态渐变（强调色 30%→12%） |
| `--dsw-linear-think-select` | `#c2a55a47` | `#88449947` | accent / α 47 | 思考态选中（28%） |

### C+ 有意不声明的白名单名（v1.2）

- `--dsw-font-family`：**不声明**。官方在 :root 声明；皮肤同挂 :root 会被 scope 成 html[data-dsh-skin]（特异度更高），`inherit` 在根元素上没有父可继承 → guaranteed-invalid，连带 55 个 --dsw-font-* 简写 token 全空。正确做法是不声明，字体 token 随宿主恢复。

对应用户可见效果：修掉前皮肤态 body 上 55 个 `--dsw-font-*` 计算值为空、正文吃浏览器兜底字体；修掉后随宿主恢复。

## D. legacy 19 条处置（删除）

| legacy token | 底座暗值 | 官方现行名 | 处置 |
|---|---|---|---|
| `--dsw-alias-specific-bubble` | `#0f121a` | --dsw-specific-bubble | **删**（asar 0 引用） |
| `--dsw-alias-specific-bubble-highlight` | `#18191b` | --dsw-specific-bubble-highlight | **删**（asar 0 引用） |
| `--dsw-alias-specific-input-major` | `#0f121a` | --dsw-specific-input-major | **删**（asar 0 引用） |
| `--dsw-alias-specific-login-input` | `#0f121a` | --dsw-specific-login-input | **删**（asar 0 引用） |
| `--dsw-alias-specific-menu` | `#0f121a` | --dsw-specific-menu | **删**（asar 0 引用） |
| `--dsw-alias-specific-selector` | `#161a24` | --dsw-specific-selector | **删**（asar 0 引用） |
| `--dsw-alias-specific-sidebar-fill` | `#161a24` | --dsw-specific-sidebar-fill | **删**（asar 0 引用） |
| `--dsw-alias-specific-sidebar-nav-item-active` | `#8e7a3e2e` | --dsw-specific-sidebar-nav-item-active | **删**（asar 0 引用） |
| `--dsw-alias-specific-sidebar-nav-item-active-accent` | `#8e7a3e` | --dsw-specific-sidebar-nav-item-active-accent | **删**（asar 0 引用） |
| `--dsw-alias-specific-sidebar-nav-item-hover` | `#8e7a3e1a` | （官方无对应名，hover 由 interactive-bg-hover 承担） | **删**（asar 0 引用） |
| `--dsw-alias-specific-tip` | `#8e7a3e1f` | --dsw-specific-tip | **删**（asar 0 引用） |
| `--dsw-alias-shadow-lv1` | `0 1px 2px #00000073` | --dsw-shadow-lv1 | **删**（asar 0 引用） |
| `--dsw-alias-shadow-lv2` | `0 4px 12px #00000080` | --dsw-shadow-lv2 | **删**（asar 0 引用） |
| `--dsw-alias-shadow-lv3` | `0 12px 32px #0000008c` | --dsw-shadow-lv3 | **删**（asar 0 引用） |
| `--dsw-alias-state-danger-primary` | `#c4665a` | --dsw-alias-state-error-primary | **删**（asar 0 引用） |
| `--dsw-alias-state-danger-tertiary` | `#c4665a29` | --dsw-alias-state-error-secondary | **删**（asar 0 引用） |
| `--dsw-alias-toast-fg` | `#0f121a` | --dsw-alias-toast-label | **删**（asar 0 引用） |
| `--dsw-alias-tooltip-fg` | `#0f121a` | --dsw-alias-tooltip-label（不在白名单，默认白字可读，不补） | **删**（asar 0 引用） |
| `--dsw-specific-sidebar-nav-item-hover` | `#8e7a3e1a` | （官方无对应名） | **删**（asar 0 引用） |

删除对视觉无影响：这 19 个名字在 rc.5 的 shell 代码/样式中零引用（检索命令见 §F）。

## E. 白名单外、走 patches.css 的官方现行 token（2 条）

| token | 目标值 | 说明 |
|---|---|---|
| `--dsw-alias-hovercard-bg` | `#1B1030` | 现行 shell 用 alias 名；白名单快照未收录 → 放 patches.css body 规则 |
| `--dsw-alias-toast-action` | `#B98BC9` | toast 行动色，官方默认 deepseek 蓝 → 放 patches.css |

`--dsw-alias-tooltip-label` 不补：官方静态白字，配 `#241838` tooltip 底对比 12.4:1，可读。
`--dsw-alias-hovercard-label-*` / `state-*` 不补：官方静态浅色，配 `#1B1030` hovercard 底可读。

## F. 校验命令（builder 写完 skin.css / verifier 验收都跑）

```powershell
# 1) token 名越界检查：skin.css 里每个 --dsw-* 必须出现在 335 白名单
$wl = Get-Content D:\remove\_upstream\dsh-skins\contracts\official-tokens-v1.json -Raw | ConvertFrom-Json
$names = $wl.tokens
$css = Get-Content D:\remove\dsh-nightcord-skin\skin\skin.css -Raw
$decl = [regex]::Matches($css, "(--dsw-[a-z0-9-]+)\s*:") | ForEach-Object { $_.Groups[1].Value } | Sort-Object -Unique
$bad = $decl | Where-Object { $names -notcontains $_ }
if ($bad) { "越界: $bad"; exit 1 } else { "token 越界检查通过：$($decl.Count) 个唯一名" }

# 2) legacy 未回流
if ($css -match "--dsw-(alias-)?specific-|--dsw-alias-shadow-lv|--dsw-alias-state-danger|toast-fg|tooltip-fg") { "legacy 回流"; exit 1 } else { "legacy 检查通过" }

# 3) 禁用颜色函数 / 目标值逐条比对
if ($css -match "rgba\(|color-mix\(") { "出现 rgba/color-mix"; exit 1 } else { "颜色写法检查通过" }
python D:\remove\.team\architect\verify_token_map.py   # 逐条比对 docs/token-map.json 与 skin.css
```

## G. 对比度检查（WCAG 2.x，目标值实测）

| 前景 token | 值 | 背景 | 比值 | 门槛 | 结果 |
|---|---|---|---|---|---|
| `--dsw-alias-label-primary` | `#EDEAF7` | bg-1 #120B22 | 16.15:1 | 4.5:1 | PASS |
| `--dsw-alias-label-secondary` | `#C9C2DC` | bg-1 #120B22 | 11.16:1 | 4.5:1 | PASS |
| `--dsw-alias-label-tertiary` | `#9C93B8` | bg-1 #120B22 | 6.64:1 | 4.5:1 | PASS |
| `--dsw-alias-label-caption` | `#857BA0` | bg-1 #120B22 | 4.87:1 | 4.5:1 | PASS |
| `--dsw-alias-label-primary-dimmed` | `#A79FBE` | bg-1 #120B22 | 7.61:1 | 4.5:1 | PASS |
| `--dsw-alias-label-primary-bluish` | `#B49FD0` | bg-1 #120B22 | 8.03:1 | 4.5:1 | PASS |
| `--dsw-alias-brand-text` | `#B98BC9` | bg-1 #120B22 | 6.93:1 | 4.5:1 | PASS |
| `--dsw-alias-markdown-citation` | `#B98BC9` | bg-1 #120B22 | 6.93:1 | 4.5:1 | PASS |
| `--dsw-alias-label-error` | `#C4665A` | bg-1 #120B22 | 4.92:1 | 4.5:1 | PASS |
| `--dsw-alias-label-deep-diving` | `#B98BC9` | bg-1 #120B22 | 6.93:1 | 4.5:1 | PASS |
| `--dsw-alias-label-shimmer` | `#C9C2DC` | bg-1 #120B22 | 11.16:1 | 4.5:1 | PASS |
| `--dsw-alias-link` | `#A98BE0` | bg-1 #120B22 | 6.80:1 | 4.5:1 | PASS |
| `--dsw-alias-state-warn-label` | `#CDB986` | bg-1 #120B22 | 9.92:1 | 4.5:1 | PASS |
| `--dsw-alias-label-dimmed` | `#6E6789` | bg-1 #120B22 | 3.61:1 | 3.0:1 | PASS |
| `--dsw-alias-label-primary-foreground` | `#EDEAF7` | accent #884499 | 5.31:1 | 4.5:1 | PASS |
| `--dsw-alias-label-primary-inverted` | `#07050C` | ink-1 #EDEAF7 | 17.10:1 | 4.5:1 | PASS |

结论：**15/15** 条前景组合全部达标。

## H. 变更记录

| 版本 | 日期 | 变更 | 触发 |
|---|---|---|---|
| v1.0 | 2026-11-27 | 初版：136 条（底座白名单 97 + 补齐 39），legacy 19 删除，patches 逃逸舱 2 | task-1 |
| v1.1 | 2026-11-27 | **+4 白名单内残留补色**（136→140）：`--dsw-menu-surface-fill`、`--dsw-gradient-onboarding-{blue,cyan,violet}-stops`，新增 A12 节 | builder 试穿后 dump 残留比对：4 条颜色语义 token 仍是官方默认（1 条中性灰可见掉色 + 3 条 deepseek 蓝/青渐变） |
| v1.2 | 2026-11-27 | **删除 `--dsw-font-family: inherit`**（140→139，C 节 8→7 条）：改为**不声明**，字体 token 随宿主恢复 | verifier playwright 实测：皮肤态 body 上 55 个 `--dsw-font-*` 计算值为空；根因是 inherit 在 :root 上 guaranteed-invalid（见 §C+） |

v1.1 的 4 个名字经复核**全部在 335 白名单内**（`contracts/official-tokens-v1.json`：menu-surface-fill L322、gradient-onboarding-*-stops L314–316），故按拍板放 skin.css，**不进 patches**。
