# token-map · 139 条声明 × 明暗双值（口径 B+ & 双主题，v3.0，P3 官方色板落地）

> 版本 **v3.0**（2026-12-01，P3 Nightcord 母题层 + 官方实测色板重铸 dark）· 作者 architect
> **P3 变更**：dark 色板整体重铸为官方窗口像素采样得到的紫阶（P700 `#3E365A` / P600 `#4F4869` / P500 `#575170` / P400 `#6B6680` + P300/P200/P100/P50），依据见 `docs/design-facts.md §P3.1`；选中态由「强调色半透明」改为「整条填充 #4F4869」（官方 A-03）；dark 线色改用浅墨（旧值在暗底上等于隐形）；状态色整体提亮到正文级；**light 色板不动**，只改两处选中填充。
> **2026-11-27 Lead 拍板 P2 四项 light 微调（成员色 A / focus 保留 #9B6BFF / hero α .30 / 代码块方案 B）——值冻结，token 值一个未改，见 §I。**
> 上位文档：`docs/design-facts.md`（色板唯一出处，light = §P2）、`docs/p2-delivery-spec.md`（builder 实施规格）。
> 本表由 `.team/architect/token_map_gen_v2.py` 生成；机器可读副本 `docs/token-map.json`（v2.0）。
> **token 名单冻结**：139 个名字、顺序与 v1.2 完全一致；v2.0 只把每个名字的值拆成 light/dark 两列。

## 0. 口径（先读这段）

**采用 B+ 白名单 + 双主题：`skin.css` 生成两块 —— `:root`（light）+ `body[data-ds-dark-theme]`（dark）。**

1. 名字仍只用 `contracts/official-tokens-v1.json` **335 白名单内的 139 个**；不新增、不删除、不改序。
2. 加载器（skin-center 0.4.22，`css-safety/transform.ts`）对本皮肤的处理（**live 实测**，证据 `.team/architect/p2-loader-probe.json`）：
   - `:root` → scope 本身 `html[data-dsh-skin="nightcord-at-25"]`；
   - `:root` 里 `--dsw-alias-*` / `--dsw-specific-*` 先在 scope 上 reset 成 `initial`，再 **clone 到 `scope body`**；
   - **所有自定义属性都会 clone 到 `scope body`**（`bodyCloneProperty` 只过滤非自定义属性）；
     差别只是 alias/specific 会先在 scope 上 reset 成 `initial`（避免根级 CSS 在 html 上先捕获 light 值），
     非 alias/specific 同时保留在 scope(html) 上；
   - `body[data-ds-dark-theme]` → `scope body[data-ds-dark-theme]`，**只在暗色生效**（特异度 (0,2,2) > clone (0,1,2)），
     于是 dark 块对「clone 到 body 的 light 值」整体覆盖，alias/specific 与非 alias/specific 行为一致；
   → 结论：**`body[data-ds-dark-theme]` 覆盖块机制成立**，双块写法与内置 blue-fantasy/catppuccin 同惯例。
3. 颜色一律 `#rrggbb` / `#rrggbbaa`，不用 `rgba()`/`color-mix()`；非颜色 token 仍走 §C（模糊/阴影/渐变，字面格式）。
4. 例外：代码块 / toast / tooltip / hovercard 两主题保持深底（理由与清单见 §0.4）。
5. **4 项 light 微调已由 Lead 拍板（2026-11-27，见 §I）：成员色 A / focus 保留 #9B6BFF / hero α .30 / 代码块方案 B；本表值即冻结值，builder 按现值实现，无需再改。**

### 0.1 light 色板（design-facts §P2 的唯一出处）

| 角色 | light 值 | 对 bg-1 #FAF9FD | 分级 / 说明 |
|---|---|---|---|
| `bg-canvas` | `#F5F5F9` | 1.04:1 | 【有据】用户拍板 light 基调 #F5F5F9 |
| `bg-wall` | `#EFEDF5` | 1.11:1 | 【自定】侧栏墙（比画布深半档，同 dark bg-wall 的角色） |
| `bg-1` | `#FAF9FD` | 1.00:1 | 【自定】主面：会话/卡片/输入卡（近白淡紫） |
| `bg-2` | `#FFFFFF` | 1.05:1 | 【自定】浮起面：卡片/菜单/浮层面 |
| `bg-3` | `#FFFFFF` | 1.05:1 | 【自定】最高浮起面（与 bg-2 同白；暗色主题靠色阶，light 靠 1px 线 + 柔影分层） |
| `bg-4` | `#FFFFFF` | 1.05:1 | 【自定】第四层（兜底） |
| `inset` | `#F1EEF7` | 1.09:1 | 【自定】凹面：代码块之外的行/触发器/键帽（比主面深半档） |
| `line` | `#2A2440` | 14.06:1 | 【有据】沿用 dark 线基色 #2A2440（alpha 分档） |
| `ink-1` | `#2A2440` | 14.06:1 | 【有据】用户拍板「深墨紫 #2A2440 系」 |
| `ink-2` | `#4A4362` | 8.82:1 | 【自定】次级文字 |
| `ink-3` | `#6A6284` | 5.42:1 | 【自定】三级文字 |
| `ink-caption` | `#6F6787` | 5.05:1 | 【自定】注脚/时间戳 |
| `ink-4` | `#857E9B` | 3.67:1 | 【自定】禁用/闲置 |
| `ink-mid` | `#3D3556` | 10.88:1 | 【自定】主文字暗态 |
| `ink-bluish` | `#5B4A80` | 7.32:1 | 【自定】带色主文字 |
| `accent` | `#884499` | 6.01:1 | 【有据】主强调 #884499（官方组合色，角色不变；light 对比度见 §G） |
| `accent-hover` | `#9A55B0` | 4.66:1 | 【有据】沿用 dark hover #9A55B0（白字 4.88:1） |
| `accent-ink` | `#7E3F91` | 6.66:1 | 【自定】强调文字 light 对位（dark 用 #B98BC9） |
| `accent-glow` | `#9B6BFF` | 3.37:1 | 【有据】焦点辅助紫 #9B6BFF（Lead 拍板保留，值不变，见 §I） |
| `link` | `#6B4FB8` | 5.83:1 | 【自定】链接 light 对位（dark 用 #A98BE0） |
| `kanade` | `#B14A70` | 4.91:1 | 【自定·已拍板 A】奏 light 变体 |
| `mafuyu` | `#6B6BB8` | 4.53:1 | 【自定·已拍板 A】真冬 light 变体 |
| `ena` | `#A67A3F` | 3.66:1 | 【自定·已拍板 A】绘名 light 变体 |
| `mizuki` | `#B26B9B` | 3.66:1 | 【自定·已拍板 A】瑞希 light 变体 |
| `error` | `#B04A3E` | 5.14:1 | 【自定】错误 light 对位（dark #C4665A） |
| `success` | `#4E7D52` | 4.57:1 | 【自定】成功 light 对位（dark #6F9E72） |
| `warn` | `#8A6E2F` | 4.60:1 | 【自定】警告 light 对位（dark #C2A55A） |
| `warn-label` | `#7A611F` | 5.63:1 | 【自定】警告文字 light 对位（dark #CDB986） |
| `grad-a` | `#C3A6D8` | 2.05:1 | 【自定】light 引导渐变 end |
| `grad-b` | `#B98BC9` | 2.64:1 | 【自定】light 引导渐变中段 |
| `grad-c` | `#E4D0EC` | 1.38:1 | 【自定】light 引导渐变亮端 |
| `grad-d` | `#D6C1E4` | 1.59:1 | 【自定】light 引导渐变第二端 |
| `grad-e` | `#DCC9E8` | 1.48:1 | 【自定】light 引导渐变第三档 |

> **dark 色板（P3 已重铸）**：`docs/design-facts.md §P3.1.3–§P3.1.4`（官方窗口像素采样得到的紫阶；本表 A1–A9 各表的 dark 列即该色板的落地值）。light 色板见本节上方；两者对应关系与偏差见 §P2.2 / §P2.6 / §P3.1。

### 0.2 统计

- 声明：**139** 个 token × 2 主题 = **278** 条声明（skin.css 两块）；
- 非颜色 token：10 条（其中 6 条 light 专属值：3 个阴影 + 3 组引导渐变；其余同值）；
- light = dark 同值的 token：**31** 条（含浮层/代码块例外 + 强调透明族 + 非颜色）；
- 有 light 专属值的 token：**108** 条。（P3 统计按 token-map v3.0 重算）

### 0.3 schema（builder / gen_skin_css.py 必须按这个读）

`docs/token-map.json` v3.0：

```jsonc
{
  "schema": "nightcord-at-25/token-map/v2", "version": "3.0",
  "themeOrder": ["light", "dark"], "declaredCount": 139,
  "tokens": {
    "--dsw-alias-bg-base": { "light": "#F5F5F9", "dark": "#4F4869", "role": "画布底", "source": "【有据】…", "section": "A1" }
  },
  "patchesExtraTokens": { "--dsw-alias-hovercard-bg": { "light": "#1B1030", "dark": "#1B1030", "note": "…" } },
  "exceptions": { … }, "decisions": [ … ], "pendingDecisions": [], "contrast": [ … ]
}
```

生成规则（`tools/gen_skin_css.py` 改造要点，**builder 执行**）：

1. 读 `payload["tokens"]`，按 JSON 顺序（= 本表顺序）取 `light` 生成第一块 `:root { … }`，取 `dark` 生成第二块 `body[data-ds-dark-theme] { … }`；
2. 校验：`declaredCount == len(tokens) == 139`；每个名字在 335 白名单内；每个值符合 `#rrggbb(aa)` 或属 `ALLOWED_NON_COLOR`；
3. light 块头部保留 `color: #2A2440; background-color: transparent;`；dark 块头部加 `color: #EDEAF7;`（见 §F）；
4. `--check` 要按「块」解析：`:root` → light 值，`body[data-ds-dark-theme]` → dark 值；每块 139 条、名字集合一致；
5. 输出编码 UTF-8、`newline="\n"`、不排序（保 JSON 顺序）→ **重跑字节级一致**（prototype 已验，见 `.team/architect/prototype-skin.css`）。

### 0.4 例外清单（light = dark 同值，必须逐条理解）

**code-block**（两主题同深值）：`--dsw-alias-markdown-code-block`、`--dsw-alias-markdown-code-block-banner`、`--dsw-alias-markdown-code-segment-selected`、`--dsw-alias-markdown-code-segment-unselected`

> 代码块 = 房间里仍亮着的「屏幕/深洞」；官方 shiki 暗色 9 色在 #0D0817 上 7.97–13.38:1 全部达标（P1 实测），改成浅底需自造 9 色语法盘（P1 已决定不映射）且官方 light 语法色 7/9 不到 4.5:1（实测见 §G.5）。代价：light 下需 1 条 patches 把代码块文字色钉成 #EDEAF7（见 docs/p2-delivery-spec.md §1）。

**dark-overlays**（两主题保持深底 + 浅字）：`--dsw-alias-tooltip-bg`、`--dsw-hovercard-bg`（**P3**：dark 改为官方 P950 `#191528`；tooltip / hovercard 仍是深底）

> **P3 放开一条**：toast 不再是「两主题同深底」——官方 toast 底实测为 P400 `#6B6680`（A-02 同族浮起层），故 dark 的 `--dsw-alias-toast-bg` = `#6B6680`、`--dsw-alias-toast-label` = `#FFFFFF`（5.47:1）；light 侧仍是深底 `#241838` + `#EDEAF7`。例外清单因此从 4 条缩为 2 条 + 1 条局部放开。

> toast/tooltip/hovercard 的正文/标签是官方静态浅色（不随主题变），host 浅色主题下这些字仍是浅色 → 只能配深底。light 值 = dark 值（`--dsw-alias-tooltip-key-bg` 例外：light 下略提一档到 #3B3352，保证在 #241838 深底上可见）。

**same-as-dark**（light 值与 dark 同）：`--dsw-alias-bg-multi-select`、`--dsw-alias-markdown-inline-code`、`--dsw-alias-markdown-tag`、`--dsw-alias-markdown-code-segment-unselected`、`--dsw-alias-button-primary-fill`、`--dsw-alias-button-primary-hover`、`--dsw-alias-button-primary-dimmed`、`--dsw-alias-button-ghost-active-border`、`--dsw-alias-button-ghost-active-fill`、`--dsw-alias-button-ghost-active-hover`、`--dsw-alias-button-info-fill`、`--dsw-alias-button-info-hover`、`--dsw-alias-interactive-bg-hover`、`--dsw-alias-interactive-bg-active`、`--dsw-alias-interactive-bg-hover-accent`、`--dsw-alias-turn-trigger-bg-hover`、`--dsw-alias-brand-primary`、`--dsw-alias-brand-primary-new-colorprimary-new-color`、`--dsw-alias-specific-sidebar-nav-item-active`、`--dsw-alias-specific-sidebar-nav-item-active-accent`、`--dsw-alias-specific-tip`、`--dsw-alias-state-business-primary`、`--dsw-alias-state-business-tertiary`、`--dsw-alias-bg-document-selection`、`--dsw-alias-onboarding-accent`、`--dsw-alias-onboarding-checkbox-border`、`--dsw-linear-gradient-think`、`--dsw-linear-think-select`、`--dsw-mask-blur`、`--dsw-shadow-lv1-blur`

> 强调色透明族 / 品牌填充 / 非颜色值：角色是「同一个强调色 + 同一档 alpha」，light 下叠在浅底上仍然可见；不为 dual-theme 而硬造第二套值（保持角色不变、最少偏差）。


## A1 底面/画布

| token | light | dark | 角色 | light 出处 / 说明 |
|---|---|---|---|---|
| `--dsw-alias-bg-base` | `#F5F5F9` | `#4F4869` | bg-canvas | 【有据】用户拍板 light 基调 #F5F5F9 |
| `--dsw-alias-bg-layer-1` | `#FAF9FD` | `#3E365A` | bg-1 | 【自定】主面：会话/卡片/输入卡（近白淡紫） |
| `--dsw-alias-bg-layer-2` | `#FFFFFF` | `#575170` | bg-2 | 【自定】light bg-2 浮起面 |
| `--dsw-alias-bg-layer-3` | `#FFFFFF` | `#6B6680` | bg-3 | 【自定】light bg-3 最高浮起面（与 bg-2 同白；靠 1px 线 + 柔影分层） |
| `--dsw-alias-bg-module-platform` | `#FAF9FD` | `#3E365A` | bg-1 | 【自定】主面：会话/卡片/输入卡（近白淡紫） |
| `--dsw-alias-bg-overlay` | `#EFEDF5F2` | `#6B6680F2` | bg-wall / α 95% | 【自定】墙色 α95%（dark = bg-wall α95%，角色一致） |
| `--dsw-alias-bg-mask-1` | `#2A2440CC` | `#4F4869CC` | bg-canvas / α 80% | 【自定】墨色 α80%（遮罩=压暗媒体；dark 用画布色，light 画布已是浅色 → 换墨色） |
| `--dsw-alias-bg-mask-2` | `#2A244099` | `#4F486999` | bg-canvas / α 60% | 【自定】墨色 α60%（同上） |
| `--dsw-alias-bg-mask-3` | `#2A244066` | `#4F486966` | bg-canvas / α 40% | 【自定】墨色 α40%（同上） |
| `--dsw-alias-bg-mask-drop` | `#2A244080` | `#4F486980` | bg-canvas / α 50% | 【自定】墨色 α50%（同上） |
| `--dsw-alias-bg-mask-photo` | `#2A2440A6` | `#4F4869A6` | bg-canvas / α 65% | 【自定】墨色 α65%（照片遮罩；深底才压得住亮图） |
| `--dsw-alias-bg-multi-select` | `#8844994D` | `#8844994D` | accent / α 30% | **例外**：同 dark（§0.4） |
| `--dsw-alias-bg-skeleton` | `#2A24401F` | `#D7D4E21F` | ink-3 / α 12% | 【自定】墨色 α12%（dark 用 ink-3 α12%；浅底上墨色才显形） |

## A2 文字

| token | light | dark | 角色 | light 出处 / 说明 |
|---|---|---|---|---|
| `--dsw-alias-label-primary` | `#2A2440` | `#FFFFFF` | ink-1 | 【有据】用户拍板「深墨紫 #2A2440 系」；bg-1 上 14.06:1 |
| `--dsw-alias-label-secondary` | `#4A4362` | `#E4E1EE` | ink-2 | 【自定】ink-2 次级文字；bg-1 上 8.82:1 |
| `--dsw-alias-label-tertiary` | `#6A6284` | `#D7D4E2` | ink-3 | 【自定】ink-3 三级文字；bg-1 上 5.42:1 |
| `--dsw-alias-label-caption` | `#6F6787` | `#C1BDD0` | ink-caption | 【自定】ink-caption 注脚/时间戳；bg-1 上 5.05:1 |
| `--dsw-alias-label-dimmed` | `#857E9B` | `#9C96B2` | ink-4 | 【自定】ink-4 禁用/闲置 |
| `--dsw-alias-label-primary-dimmed` | `#3D3556` | `#C9C4D8` | ink-mid | 【自定】ink-mid 主文字暗态 |
| `--dsw-alias-label-primary-foreground` | `#FFFFFF` | `#FFFFFF` | ink-1 on accent（light: #FFFFFF） | 【自定】accent 填充上的白字（dark 用 #EDEAF7；light 白字在 #9A55B0 hover 上 4.88:1） |
| `--dsw-alias-label-primary-inverted` | `#F5F5F9` | `#3E365A` | inverted 面上的文字 | 【自定】inverted 面（light 下变深色）上的浅字 |
| `--dsw-alias-label-primary-bluish` | `#5B4A80` | `#CBB4E4` | ink-bluish | 【自定】ink-bluish 带色主文字 |
| `--dsw-alias-brand-text` | `#7E3F91` | `#D9B0E6` | accent-ink | 【自定】accent-ink 强调文字 light 对位（dark 用 #B98BC9） |
| `--dsw-alias-markdown-placeholder` | `#6F6787` | `#A9A3BE` | ink-4 | 【自定】占位文字（沿用 ink-caption 档，light 5.05:1） |

## A3 边框

| token | light | dark | 角色 | light 出处 / 说明 |
|---|---|---|---|---|
| `--dsw-alias-border-l1` | `#2A24404D` | `#BCB8CC4D` | line / α 30% | 【有据】沿用 dark 线基色 #2A2440（alpha 分档）（α 30%） |
| `--dsw-alias-border-l2` | `#2A244073` | `#BCB8CC73` | line / α 45% | 【有据】沿用 dark 线基色 #2A2440（alpha 分档）（α 45%） |
| `--dsw-alias-border-l2-darkmode-thin` | `#2A24404D` | `#BCB8CC4D` | line / α 30% | 【有据】沿用 dark 线基色 #2A2440（alpha 分档）（α 30%） |
| `--dsw-alias-border-l3` | `#2A244099` | `#BCB8CC99` | line / α 60% | 【有据】沿用 dark 线基色 #2A2440（alpha 分档）（α 60%） |
| `--dsw-alias-border-l4` | `#2A2440CC` | `#BCB8CCA6` | line / α 80% | 【有据】沿用 dark 线基色 #2A2440（alpha 分档）（α 80%） |
| `--dsw-alias-border-inverted` | `#FFFFFF` | `#3E365A` | inverted 面上的线 | 【自定】inverted 面（深色）上的白线 |
| `--dsw-alias-border-inverted2` | `#F5F5F9` | `#4F4869` | inverted 面上的线 2 | 【自定】inverted 面（深色）上的浅线 |

## A4 按钮

| token | light | dark | 角色 | light 出处 / 说明 |
|---|---|---|---|---|
| `--dsw-alias-button-primary-fill` | `#884499` | `#884499` | accent | **例外**：同 dark（§0.4） |
| `--dsw-alias-button-primary-hover` | `#9A55B0` | `#9A55B0` | accent-hover | **例外**：同 dark（§0.4） |
| `--dsw-alias-button-primary-dimmed` | `#88449959` | `#88449959` | accent / α 35% | **例外**：同 dark（§0.4） |
| `--dsw-alias-button-ghost-active-border` | `#8844994D` | `#8844994D` | accent / α 30% | **例外**：同 dark（§0.4） |
| `--dsw-alias-button-ghost-active-fill` | `#8844991F` | `#8844991F` | accent / α 12% | **例外**：同 dark（§0.4） |
| `--dsw-alias-button-ghost-active-hover` | `#8844992E` | `#8844992E` | accent / α 18% | **例外**：同 dark（§0.4） |
| `--dsw-alias-button-info-fill` | `#884499` | `#884499` | accent | **例外**：同 dark（§0.4） |
| `--dsw-alias-button-info-hover` | `#9A55B0` | `#9A55B0` | accent-hover | **例外**：同 dark（§0.4） |
| `--dsw-alias-button-contrast-fill` | `#2A2440` | `#FFFFFF` | ink-1 | 【自定】反色按钮填充=墨色（light 下「反色面」是深色） |
| `--dsw-alias-button-elevated-fill` | `#FFFFFF` | `#575170` | bg-2 | 【自定】浮起按钮=白（light bg-2） |
| `--dsw-alias-button-floating-fill` | `#FFFFFF` | `#575170` | bg-2 | 【自定】浮动按钮=白（light bg-2） |
| `--dsw-alias-button-floating-hover` | `#F1EFF6` | `#6B6680` | bg-3 | 【自定】浮动按钮 hover=浅灰紫面 |
| `--dsw-alias-button-tool-bar-fill` | `#FFFFFF` | `#3E365A` | bg-1 | 【自定】工具条按钮=白（light bg-2） |
| `--dsw-alias-button-tool-bar-fill-invisible` | `#FFFFFF00` | `#3E365A00` | bg-1 / α 0% | 【自定】工具条透明填充=白 0α |
| `--dsw-alias-button-tool-bar-hover` | `#F1EFF6` | `#6B6680` | bg-3 | 【自定】工具条 hover=浅灰紫面 |

## A5 表面

| token | light | dark | 角色 | light 出处 / 说明 |
|---|---|---|---|---|
| `--dsw-specific-bubble` | `#FAF9FD` | `#3E365A` | bg-1 | 【自定】主面：会话/卡片/输入卡（近白淡紫） |
| `--dsw-specific-bubble-highlight` | `#FFFFFF` | `#575170` | bg-2 | 【自定】气泡高亮面=白（light bg-2） |
| `--dsw-specific-input-major` | `#FAF9FD` | `#3E365A` | bg-1 | 【自定】主面：会话/卡片/输入卡（近白淡紫） |
| `--dsw-specific-login-input` | `#FAF9FD` | `#3E365A` | bg-1 | 【自定】主面：会话/卡片/输入卡（近白淡紫） |
| `--dsw-specific-menu` | `#FAF9FD` | `#3E365A` | bg-1 | 【自定】主面：会话/卡片/输入卡（近白淡紫） |
| `--dsw-specific-selector` | `#FFFFFF` | `#575170` | bg-2 | 【自定】选择器底=白（light bg-2） |
| `--dsw-specific-sidebar-fill` | `#EFEDF5` | `#3E365A` | bg-wall | 【自定】侧栏墙（比画布深半档，同 dark bg-wall 的角色） |
| `--dsw-specific-sidebar-nav-item-active` | `#88449924` | `#4F4869` | accent / α 14% | 【有据】主强调 #884499（官方组合色，角色不变；light 对比度见 §G）（α 14%） |
| `--dsw-specific-sidebar-nav-item-active-accent` | `#884499` | `#884499` | accent | 【有据】主强调 #884499（官方组合色，角色不变；light 对比度见 §G） |
| `--dsw-specific-tip` | `#8844991F` | `#8844991F` | accent / α 12% | 【有据】主强调 #884499（官方组合色，角色不变；light 对比度见 §G）（α 12%） |
| `--dsw-hovercard-bg` | `#1B1030` | `#191528` | hovercard 底（两主题同深，例外） | **例外**：同 dark（§0.4） |

## A6 代码

| token | light | dark | 角色 | light 出处 / 说明 |
|---|---|---|---|---|
| `--dsw-alias-markdown-code-block` | `#0D0817` | `#0D0817` | 代码块底（两主题同深，例外） | **例外**：同 dark（§0.4） |
| `--dsw-alias-markdown-code-block-banner` | `#170E28` | `#170E28` | 自定 #170e28 | **例外**：同 dark（§0.4） |
| `--dsw-alias-markdown-code-segment-selected` | `#1B1030` | `#575170` | bg-2 | **例外**：同 dark（§0.4） |
| `--dsw-alias-markdown-code-segment-unselected` | `#9C93B82E` | `#D7D4E22E` | ink-3 / α 18% | **例外**：同 dark（§0.4） |
| `--dsw-alias-markdown-inline-code` | `#88449929` | `#88449929` | accent / α 16% | **例外**：同 dark（§0.4） |
| `--dsw-alias-markdown-tag` | `#88449933` | `#88449933` | accent / α 20% | **例外**：同 dark（§0.4） |
| `--dsw-alias-markdown-citation` | `#7E3F91` | `#D9B0E6` | accent-ink | 【自定】引用文字=light accent-ink（dark #B98BC9） |

## A7 状态

| token | light | dark | 角色 | light 出处 / 说明 |
|---|---|---|---|---|
| `--dsw-alias-state-business-primary` | `#884499` | `#884499` | accent | **例外**：同 dark（§0.4） |
| `--dsw-alias-state-business-tertiary` | `#88449929` | `#88449929` | accent / α 16% | **例外**：同 dark（§0.4） |
| `--dsw-alias-state-error-primary` | `#B04A3E` | `#F5AFA3` | error | 【自定】错误 light 对位（dark #C4665A） |
| `--dsw-alias-state-error-secondary` | `#B04A3E2E` | `#F5AFA32E` | error / α 18% | 【自定】错误 light 对位（dark #C4665A）（α 18%） |
| `--dsw-alias-state-success-primary` | `#4E7D52` | `#9BCF9E` | success | 【自定】成功 light 对位（dark #6F9E72） |
| `--dsw-alias-state-success-secondary` | `#4E7D5233` | `#9BCF9E33` | success / α 20% | 【自定】成功 light 对位（dark #6F9E72）（α 20%） |
| `--dsw-alias-state-success-tertiary` | `#4E7D5224` | `#9BCF9E24` | success / α 14% | 【自定】成功 light 对位（dark #6F9E72）（α 14%） |
| `--dsw-alias-state-warn-primary` | `#8A6E2F` | `#E2C87E` | warn | 【自定】警告 light 对位（dark #C2A55A） |
| `--dsw-alias-state-warn-secondary` | `#8A6E2F33` | `#E2C87E33` | warn / α 20% | 【自定】警告 light 对位（dark #C2A55A）（α 20%） |
| `--dsw-alias-state-warn-tertiary` | `#8A6E2F24` | `#E2C87E24` | warn / α 14% | 【自定】警告 light 对位（dark #C2A55A）（α 14%） |
| `--dsw-alias-state-warn-label` | `#7A611F` | `#E8D49E` | warn-label | 【自定】警告文字 light 对位（dark #CDB986） |

## A8 浮层

| token | light | dark | 角色 | light 出处 / 说明 |
|---|---|---|---|---|
| `--dsw-alias-toast-bg` | `#241838` | `#6B6680` | toast 底（两主题同深，例外） | **例外**：同 dark（§0.4） |
| `--dsw-alias-tooltip-bg` | `#241838` | `#191528` | tooltip 底（两主题同深，例外） | **例外**：同 dark（§0.4） |

## A9 交互高亮

| token | light | dark | 角色 | light 出处 / 说明 |
|---|---|---|---|---|
| `--dsw-alias-interactive-bg-hover` | `#88449914` | `#4F4869` | accent / α 8% | **例外**：同 dark（§0.4） |
| `--dsw-alias-interactive-bg-active` | `#88449924` | `#383151` | accent / α 14% | **例外**：同 dark（§0.4） |
| `--dsw-alias-interactive-bg-hover-accent` | `#88449924` | `#88449924` | accent / α 14% | **例外**：同 dark（§0.4） |
| `--dsw-alias-interactive-bg-hover-danger` | `#B04A3E29` | `#F5AFA329` | error / α 16% | 【自定】错误 light 对位（dark #C4665A）（α 16%） |
| `--dsw-alias-interactive-bg-hover-solid` | `#F1EFF6` | `#6B6680` | bg-3 | 【自定】实心 hover=浅灰紫（dark 用 bg-3；light 白面上要「按下去」读成浅灰） |

## A10 滚动条

| token | light | dark | 角色 | light 出处 / 说明 |
|---|---|---|---|---|
| `--dsw-alias-scrollbar-bg-l1` | `#2A24401A` | `#D7D4E21A` | ink-3 / α 1a | 【自定】墨色 α10%（dark 用 ink-3；浅底换墨色，同 alpha 档） |
| `--dsw-alias-scrollbar-bg-l2` | `#2A244024` | `#D7D4E224` | ink-3 / α 14% | 【自定】墨色 α14%（同上） |
| `--dsw-alias-scrollbar-hover-l1` | `#2A24403D` | `#D7D4E23D` | ink-3 / α 3d | 【自定】墨色 α24%（同上） |
| `--dsw-alias-scrollbar-hover-l2` | `#2A24404D` | `#D7D4E24D` | ink-3 / α 30% | 【自定】墨色 α30%（同上） |

## A11 品牌

| token | light | dark | 角色 | light 出处 / 说明 |
|---|---|---|---|---|
| `--dsw-alias-brand-primary` | `#884499` | `#884499` | accent | **例外**：同 dark（§0.4） |
| `--dsw-alias-brand-primary-invert` | `#F5F5F9` | `#4F4869` | bg-canvas | 【有据】用户拍板 light 基调 #F5F5F9 |
| `--dsw-alias-brand-primary-new-colorprimary-new-color` | `#884499` | `#884499` | accent | **例外**：同 dark（§0.4） |

## A12 菜单与引导渐变

| token | light | dark | 角色 | light 出处 / 说明 |
|---|---|---|---|---|
| `--dsw-menu-surface-fill` | `#FFFFFFE6` | `#6B6680E6` | bg-3 / α 90% | 【自定】菜单实底=白 α90%（dark = bg-3 α90%，角色一致） |
| `--dsw-gradient-onboarding-blue-stops` | `#C3A6D8 18.75%, #B98BC9 51.78%, #E4D0EC 86.252%, #C3A6D8` | `#6B3E7E 18.75%, #884499 51.78%, #B98BC9 86.252%, #6B3E7E` | 渐变色标（位置沿用官方，仅换色；角色见说明） | 【自定】light 紫阶渐变（位置沿用官方；dark 用 accent-dark→accent→accent-ink） |
| `--dsw-gradient-onboarding-cyan-stops` | `#D6C1E4 21.154%, #C3A6D8 50.954%, #B49FD0 85.326%, #D6C1E4` | `#4A2C5A 21.154%, #6B3E7E 50.954%, #9C93B8 85.326%, #4A2C5A` | 渐变色标（位置沿用官方，仅换色；角色见说明） | 【自定】light 紫灰阶渐变（位置沿用官方；去掉默认青） |
| `--dsw-gradient-onboarding-violet-stops` | `#DCC9E8 33.102%, #C3A6D8 50.954%, #B49FD0 85.326%, #DCC9E8` | `#3B2350 33.102%, #6B3E7E 50.954%, #B49FD0 85.326%, #3B2350` | 渐变色标（位置沿用官方，仅换色；角色见说明） | 【自定】light 紫阶渐变（位置沿用官方） |

## B1 补齐·diff

| token | light | dark | 角色 | light 出处 / 说明 |
|---|---|---|---|---|
| `--dsw-alias-code-diff-added` | `#4E7D5224` | `#9BCF9E24` | success / α 14% | 【自定】成功 light 对位（dark #6F9E72）（α 14%） |
| `--dsw-alias-code-diff-deleted` | `#B04A3E24` | `#F5AFA324` | error / α 14% | 【自定】错误 light 对位（dark #C4665A）（α 14%） |
| `--dsw-alias-file-diff-added-bg` | `#EAF4EC` | `#13241C` | 自定 #13241c | 【自定】added 行底浅绿（dark 绿墨 #13241C 的 light 对位） |
| `--dsw-alias-file-diff-added-gutter` | `#E3F0E6` | `#182B22` | 自定 #182b22 | 【自定】added 行号槽浅绿 |
| `--dsw-alias-file-diff-added-marker` | `#4E7D52` | `#9BCF9E` | success | 【自定】成功 light 对位（dark #6F9E72） |
| `--dsw-alias-file-diff-deleted-bg` | `#FBEAEA` | `#241419` | 自定 #241419 | 【自定】deleted 行底浅红（dark 红墨 #241419 的 light 对位） |
| `--dsw-alias-file-diff-deleted-gutter` | `#F7E0DE` | `#2B181D` | 自定 #2b181d | 【自定】deleted 行号槽浅红 |
| `--dsw-alias-file-diff-deleted-marker` | `#B04A3E` | `#F5AFA3` | error | 【自定】错误 light 对位（dark #C4665A） |

## B2 补齐·插画

| token | light | dark | 角色 | light 出处 / 说明 |
|---|---|---|---|---|
| `--dsw-alias-illustration-background` | `#FFFFFF` | `#575170` | bg-2 | 【自定】插画底=白（light bg-2） |
| `--dsw-alias-illustration-backing` | `#F1EFF6` | `#6B6680` | bg-3 | light 值（§P2） |
| `--dsw-alias-illustration-detail` | `#6A6284` | `#D7D4E2` | ink-3 | 【自定】三级文字 |
| `--dsw-alias-illustration-inset` | `#FAF9FD` | `#3E365A` | bg-1 | 【自定】主面：会话/卡片/输入卡（近白淡紫） |
| `--dsw-alias-illustration-shadow` | `#2A244026` | `#4F486966` | bg-canvas / α 40% | 【自定】插画阴影=墨色 α15%（dark = 画布色 40%；浅底阴影才显形） |
| `--dsw-alias-illustration-surface` | `#F1EFF6` | `#6B6680` | bg-3 | light 值（§P2） |
| `--dsw-alias-bg-document-preview` | `#FFFFFF` | `#575170` | bg-2 | 【自定】文档预览底=白（light bg-2） |
| `--dsw-alias-bg-document-selection` | `#88449933` | `#88449933` | accent / α 20% | **例外**：同 dark（§0.4） |
| `--dsw-alias-label-document-preview` | `#4A4362` | `#E4E1EE` | ink-2 | 【自定】次级文字 |

## B3 补齐·杂项

| token | light | dark | 角色 | light 出处 / 说明 |
|---|---|---|---|---|
| `--dsw-alias-menu-group-header-fill` | `#FAF9FDE6` | `#3E365AE6` | bg-1 / α 90% | 【自定】菜单组头底=浅灰紫 α90%（dark = bg-1 α90% 的角色对位） |
| `--dsw-alias-menu-icon` | `#4A4362` | `#E4E1EE` | ink-2 | 【自定】次级文字 |
| `--dsw-alias-settings-card-fill` | `#FAF9FD` | `#3E365A` | bg-1 | 【自定】主面：会话/卡片/输入卡（近白淡紫） |
| `--dsw-alias-settings-card-stroke` | `#2A244029` | `#BCB8CC` | line | 【自定】墨色 α16%（dark 为实色 #2A2440；浅底实色会过重，降到 16%） |
| `--dsw-alias-switch-thumb` | `#FFFFFF` | `#FFFFFF` | ink-1 | 【自定】开关滑块=白（配 accent 轨道） |
| `--dsw-alias-onboarding-accent` | `#884499` | `#884499` | accent | **例外**：同 dark（§0.4） |
| `--dsw-alias-onboarding-card-fill` | `#FFFFFF` | `#575170` | bg-2 | 【自定】引导卡底=白（light bg-2） |
| `--dsw-alias-onboarding-checkbox-border` | `#884499` | `#884499` | accent | **例外**：同 dark（§0.4） |
| `--dsw-alias-onboarding-secondary-fill` | `#FAF9FD` | `#3E365A` | bg-1 | 【自定】主面：会话/卡片/输入卡（近白淡紫） |

## B4 补齐·文字

| token | light | dark | 角色 | light 出处 / 说明 |
|---|---|---|---|---|
| `--dsw-alias-label-error` | `#B04A3E` | `#F5AFA3` | error | 【自定】错误 light 对位（dark #C4665A）；bg-1 上 5.14:1 |
| `--dsw-alias-label-deep-diving` | `#7E3F91` | `#D9B0E6` | accent-ink | 【自定】强调文字 light 对位（dark 用 #B98BC9） |
| `--dsw-alias-label-deep-diving-shimmer` | `#7E3F91` | `#D9B0E6` | accent-ink | 【自定】强调文字 light 对位（dark 用 #B98BC9） |
| `--dsw-alias-label-shimmer` | `#4A4362` | `#E4E1EE` | ink-2 | 【自定】次级文字 |
| `--dsw-alias-link` | `#6B4FB8` | `#D2B4F5` | link | 【自定】链接 light 对位（dark 用 #A98BE0）；bg-1 上 5.83:1 |

## B5 补齐·层与焦点

| token | light | dark | 角色 | light 出处 / 说明 |
|---|---|---|---|---|
| `--dsw-alias-bg-layer-4` | `#FFFFFF` | `#6B6680` | bg-4 | 【自定】light bg-4 第四层（兜底） |
| `--dsw-alias-state-done-primary` | `#4E7D52` | `#9BCF9E` | success | 【自定】成功 light 对位（dark #6F9E72） |
| `--dsw-alias-state-idle-primary` | `#857E9B` | `#9C96B2` | ink-4 | 【自定】空闲态=ink-4 light |
| `--dsw-alias-toast-label` | `#EDEAF7` | `#FFFFFF` | toast 文字（深底上的浅字，两主题同值） | **例外**：同 dark（§0.4） |
| `--dsw-alias-tooltip-key-bg` | `#3B3352` | `#4F4869` | line | 【自定】tooltip 键帽=#3B3352（两主题 tooltip 都是深底；dark 原值 #2A2440 在 light 下仍可用，此处提一档更清楚） |
| `--dsw-alias-turn-trigger-bg` | `#F1EEF7` | `#0D0817` | 自定 #0d0817 | 【自定】凹面：代码块之外的行/触发器/键帽（比主面深半档） |
| `--dsw-alias-turn-trigger-bg-hover` | `#88449924` | `#88449924` | accent / α 14% | **例外**：同 dark（§0.4） |
| `--dsw-focus-ring-color` | `#9B6BFF` | `#9B6BFF` | 键盘焦点环（light 值 = dark 值，Lead 已拍板保留） | 【有据】焦点辅助紫 #9B6BFF（Lead 拍板保留，值不变；light 3.05–3.37:1，§I） |

## C 非颜色

| token | light | dark | 角色 | light 出处 / 说明 |
|---|---|---|---|---|
| `--dsw-mask-blur` | `10px` | `10px` | — | 非颜色 token，两主题同值 |
| `--dsw-shadow-lv1` | `0 1px 2px #2A244014` | `0 1px 2px #00000059` | — | 【自定】light 柔影=墨色 α8%（dark 为 #00000059；浅底不能用纯黑重影） |
| `--dsw-shadow-lv2` | `0 4px 12px #2A24401A` | `0 4px 12px #00000066` | — | 【自定】light 浮层影=墨色 α10% |
| `--dsw-shadow-lv3` | `0 12px 32px #2A244024` | `0 12px 32px #00000080` | — | 【自定】light 高层影=墨色 α14% |
| `--dsw-shadow-lv1-blur` | `3px` | `3px` | — | 非颜色 token，两主题同值 |
| `--dsw-linear-gradient-think` | `linear-gradient(90deg, #8844994D 0%, #8844991F 100%)` | `linear-gradient(90deg, #8844994D 0%, #8844991F 100%)` | 渐变色标（位置沿用官方，仅换色；角色见说明） | 非颜色 token，两主题同值 |
| `--dsw-linear-think-select` | `#88449947` | `#88449947` | accent / α 47 | 非颜色 token，两主题同值 |

## E. 走 patches.css 的 token（3 条）

| token | light | dark | 说明 |
|---|---|---|---|
| `--dsw-alias-hovercard-bg` | `#1B1030` | `#1B1030` | 官方现行名（不在 335 快照）；hovercard 标签是静态浅色 → 两主题同深底 |
| `--dsw-alias-toast-action` | `#B98BC9` | `#FFFFFF` | P3：dark toast 底改为官方 P400 #6B6680，原行动色在其上仅 1.84:1 → 提为纯白（5.47:1）；light 仍为深底，行动色不变 |
| `--dsw-font-family` | `Noto Sans SC, Noto Sans JP, Yu Gothic UI, Microsoft YaHei UI, Meiryo UI, sans-serif` | 同左 | **P3 新增**：官方字体栈（视觉系统 §3）；在 335 白名单内但不在 139 声明集内 → 走 patches 逃逸舱；两主题同值 |

`--dsw-alias-tooltip-label` 不补：官方静态白字，配 `#241838` tooltip 底 14.03:1，可读（两主题同）。

## F. 双块生成与校验（builder 照做）

```powershell
# 1) 重新生成 token-map（设计师改色时）
python D:\remove\.team\architect\token_map_gen_v2.py
# 2) 生成 skin.css（两块）
python tools\gen_skin_css.py            # 改造后：:root = light，body[data-ds-dark-theme] = dark
python tools\gen_skin_css.py --check    # 必须 PASS
# 3) 契约校验（139×2 条声明 / 139 唯一名；白名单自动核）
python tools\check_skin.py
# 4) 双主题 live 校验：暗色 dump 与浅色 dump 各一份
$env:DSH_GUI_URL='http://127.0.0.1:<port>'; python tools\dump_tokens.py --out shots/tokens-p2-dark.json
```

`skin.css` light 块头部：`color: #2A2440; background-color: transparent;`；dark 块头部：`color: #EDEAF7;`
（dark 块必须补 `color`，因为 `:root` 的 `color` 不参与「根属性 clone 到 body」——clone 只搬自定义属性与 background-*，见 transform.ts `bodyCloneProperty`）。

## G. 对比度检查（WCAG 2.x，实算）

### G.1 light 文本（门槛 4.5，dimmed 3.0）

| token | 值 | 背景 | 比值 | 门槛 | 结果 |
|---|---|---|---|---|---|
| `--dsw-alias-label-primary` | `#2A2440` | bg-1 #FAF9FD | **14.06** | 4.5 | PASS |
| `--dsw-alias-label-primary` | `#2A2440` | white #FFFFFF | **14.74** | 4.5 | PASS |
| `--dsw-alias-label-primary` | `#2A2440` | canvas #F5F5F9 | **13.55** | 4.5 | PASS |
| `--dsw-alias-label-primary` | `#2A2440` | wall #EFEDF5 | **12.7** | 4.5 | PASS |
| `--dsw-alias-label-secondary` | `#4A4362` | bg-1 #FAF9FD | **8.82** | 4.5 | PASS |
| `--dsw-alias-label-secondary` | `#4A4362` | white #FFFFFF | **9.25** | 4.5 | PASS |
| `--dsw-alias-label-secondary` | `#4A4362` | canvas #F5F5F9 | **8.51** | 4.5 | PASS |
| `--dsw-alias-label-secondary` | `#4A4362` | wall #EFEDF5 | **7.97** | 4.5 | PASS |
| `--dsw-alias-label-tertiary` | `#6A6284` | bg-1 #FAF9FD | **5.42** | 4.5 | PASS |
| `--dsw-alias-label-tertiary` | `#6A6284` | white #FFFFFF | **5.69** | 4.5 | PASS |
| `--dsw-alias-label-tertiary` | `#6A6284` | canvas #F5F5F9 | **5.23** | 4.5 | PASS |
| `--dsw-alias-label-tertiary` | `#6A6284` | wall #EFEDF5 | **4.9** | 4.5 | PASS |
| `--dsw-alias-label-caption` | `#6F6787` | bg-1 #FAF9FD | **5.05** | 4.5 | PASS |
| `--dsw-alias-label-caption` | `#6F6787` | white #FFFFFF | **5.3** | 4.5 | PASS |
| `--dsw-alias-label-caption` | `#6F6787` | canvas #F5F5F9 | **4.87** | 4.5 | PASS |
| `--dsw-alias-label-caption` | `#6F6787` | wall #EFEDF5 | **4.56** | 4.5 | PASS |
| `--dsw-alias-label-primary-dimmed` | `#3D3556` | bg-1 #FAF9FD | **10.88** | 4.5 | PASS |
| `--dsw-alias-label-primary-dimmed` | `#3D3556` | white #FFFFFF | **11.4** | 4.5 | PASS |
| `--dsw-alias-label-primary-dimmed` | `#3D3556` | canvas #F5F5F9 | **10.48** | 4.5 | PASS |
| `--dsw-alias-label-primary-dimmed` | `#3D3556` | wall #EFEDF5 | **9.83** | 4.5 | PASS |
| `--dsw-alias-label-primary-bluish` | `#5B4A80` | bg-1 #FAF9FD | **7.32** | 4.5 | PASS |
| `--dsw-alias-label-primary-bluish` | `#5B4A80` | white #FFFFFF | **7.68** | 4.5 | PASS |
| `--dsw-alias-label-primary-bluish` | `#5B4A80` | canvas #F5F5F9 | **7.06** | 4.5 | PASS |
| `--dsw-alias-label-primary-bluish` | `#5B4A80` | wall #EFEDF5 | **6.62** | 4.5 | PASS |
| `--dsw-alias-brand-text` | `#7E3F91` | bg-1 #FAF9FD | **6.66** | 4.5 | PASS |
| `--dsw-alias-brand-text` | `#7E3F91` | white #FFFFFF | **6.98** | 4.5 | PASS |
| `--dsw-alias-brand-text` | `#7E3F91` | canvas #F5F5F9 | **6.42** | 4.5 | PASS |
| `--dsw-alias-brand-text` | `#7E3F91` | wall #EFEDF5 | **6.02** | 4.5 | PASS |
| `--dsw-alias-markdown-citation` | `#7E3F91` | bg-1 #FAF9FD | **6.66** | 4.5 | PASS |
| `--dsw-alias-markdown-citation` | `#7E3F91` | white #FFFFFF | **6.98** | 4.5 | PASS |
| `--dsw-alias-markdown-citation` | `#7E3F91` | canvas #F5F5F9 | **6.42** | 4.5 | PASS |
| `--dsw-alias-markdown-citation` | `#7E3F91` | wall #EFEDF5 | **6.02** | 4.5 | PASS |
| `--dsw-alias-label-error` | `#B04A3E` | bg-1 #FAF9FD | **5.14** | 4.5 | PASS |
| `--dsw-alias-label-error` | `#B04A3E` | white #FFFFFF | **5.39** | 4.5 | PASS |
| `--dsw-alias-label-error` | `#B04A3E` | canvas #F5F5F9 | **4.96** | 4.5 | PASS |
| `--dsw-alias-label-error` | `#B04A3E` | wall #EFEDF5 | **4.65** | 4.5 | PASS |
| `--dsw-alias-label-deep-diving` | `#7E3F91` | bg-1 #FAF9FD | **6.66** | 4.5 | PASS |
| `--dsw-alias-label-deep-diving` | `#7E3F91` | white #FFFFFF | **6.98** | 4.5 | PASS |
| `--dsw-alias-label-deep-diving` | `#7E3F91` | canvas #F5F5F9 | **6.42** | 4.5 | PASS |
| `--dsw-alias-label-deep-diving` | `#7E3F91` | wall #EFEDF5 | **6.02** | 4.5 | PASS |
| `--dsw-alias-label-deep-diving-shimmer` | `#7E3F91` | bg-1 #FAF9FD | **6.66** | 4.5 | PASS |
| `--dsw-alias-label-deep-diving-shimmer` | `#7E3F91` | white #FFFFFF | **6.98** | 4.5 | PASS |
| `--dsw-alias-label-deep-diving-shimmer` | `#7E3F91` | canvas #F5F5F9 | **6.42** | 4.5 | PASS |
| `--dsw-alias-label-deep-diving-shimmer` | `#7E3F91` | wall #EFEDF5 | **6.02** | 4.5 | PASS |
| `--dsw-alias-label-shimmer` | `#4A4362` | bg-1 #FAF9FD | **8.82** | 4.5 | PASS |
| `--dsw-alias-label-shimmer` | `#4A4362` | white #FFFFFF | **9.25** | 4.5 | PASS |
| `--dsw-alias-label-shimmer` | `#4A4362` | canvas #F5F5F9 | **8.51** | 4.5 | PASS |
| `--dsw-alias-label-shimmer` | `#4A4362` | wall #EFEDF5 | **7.97** | 4.5 | PASS |
| `--dsw-alias-link` | `#6B4FB8` | bg-1 #FAF9FD | **5.83** | 4.5 | PASS |
| `--dsw-alias-link` | `#6B4FB8` | white #FFFFFF | **6.11** | 4.5 | PASS |
| `--dsw-alias-link` | `#6B4FB8` | canvas #F5F5F9 | **5.62** | 4.5 | PASS |
| `--dsw-alias-link` | `#6B4FB8` | wall #EFEDF5 | **5.27** | 4.5 | PASS |
| `--dsw-alias-state-warn-label` | `#7A611F` | bg-1 #FAF9FD | **5.63** | 4.5 | PASS |
| `--dsw-alias-state-warn-label` | `#7A611F` | white #FFFFFF | **5.9** | 4.5 | PASS |
| `--dsw-alias-state-warn-label` | `#7A611F` | canvas #F5F5F9 | **5.43** | 4.5 | PASS |
| `--dsw-alias-state-warn-label` | `#7A611F` | wall #EFEDF5 | **5.09** | 4.5 | PASS |
| `--dsw-alias-label-document-preview` | `#4A4362` | bg-1 #FAF9FD | **8.82** | 4.5 | PASS |
| `--dsw-alias-label-document-preview` | `#4A4362` | white #FFFFFF | **9.25** | 4.5 | PASS |
| `--dsw-alias-label-document-preview` | `#4A4362` | canvas #F5F5F9 | **8.51** | 4.5 | PASS |
| `--dsw-alias-label-document-preview` | `#4A4362` | wall #EFEDF5 | **7.97** | 4.5 | PASS |

### G.2 light 特殊配对 / UI 非文本（门槛 3，文字对 4.5）

| 项 | 前景 | 背景 | 比值 | 门槛 | 结果 |
|---|---|---|---|---|---|
| --dsw-alias-label-dimmed | `#857E9B` | bg-1 #FAF9FD | 3.67 | 3.0 | PASS |
| --dsw-alias-label-dimmed | `#857E9B` | white #FFFFFF | 3.85 | 3.0 | PASS |
| --dsw-alias-label-dimmed | `#857E9B` | canvas #F5F5F9 | 3.54 | 3.0 | PASS |
| --dsw-alias-label-dimmed | `#857E9B` | wall #EFEDF5 | 3.32 | 3.0 | PASS |
| --dsw-alias-markdown-placeholder | `#6F6787` | bg-1 #FAF9FD | 5.05 | 3.0 | PASS |
| --dsw-alias-markdown-placeholder | `#6F6787` | white #FFFFFF | 5.3 | 3.0 | PASS |
| --dsw-alias-markdown-placeholder | `#6F6787` | canvas #F5F5F9 | 4.87 | 3.0 | PASS |
| --dsw-alias-markdown-placeholder | `#6F6787` | wall #EFEDF5 | 4.56 | 3.0 | PASS |
| --dsw-alias-label-primary-foreground | `#FFFFFF` | accent #884499 | 6.3 | 4.5 | PASS |
| --dsw-alias-label-primary-foreground | `#FFFFFF` | accent-hover #9A55B0 | 4.88 | 4.5 | PASS |
| --dsw-alias-label-primary-inverted | `#F5F5F9` | contrast-fill #2A2440 | 13.55 | 4.5 | PASS |
| --dsw-alias-toast-label | `#EDEAF7` | toast #241838 | 14.03 | 4.5 | PASS |
| patches --dsw-alias-toast-action | `#B98BC9` | toast #241838 | 6.02 | 4.5 | PASS |
| accent fill | `#884499` | bg-1 #FAF9FD | 6.01 | 3.0 | PASS |
| accent fill | `#884499` | canvas #F5F5F9 | 5.79 | 3.0 | PASS |
| accent fill | `#884499` | white #FFFFFF | 6.3 | 3.0 | PASS |
| --dsw-focus-ring-color | `#9B6BFF` | bg-1 #FAF9FD | 3.37 | 3.0 | PASS |
| --dsw-focus-ring-color | `#9B6BFF` | canvas #F5F5F9 | 3.25 | 3.0 | PASS |
| --dsw-focus-ring-color | `#9B6BFF` | wall #EFEDF5 | 3.05 | 3.0 | PASS |
| member 奏（light 变体） | `#B14A70` | bg-1 #FAF9FD | 4.91 | 3.0 | PASS |
| member 奏（light 变体） | `#B14A70` | canvas #F5F5F9 | 4.73 | 3.0 | PASS |
| member 奏（light 变体） | `#B14A70` | wall #EFEDF5 | 4.43 | 3.0 | PASS |
| member 真冬（light 变体） | `#6B6BB8` | bg-1 #FAF9FD | 4.53 | 3.0 | PASS |
| member 真冬（light 变体） | `#6B6BB8` | canvas #F5F5F9 | 4.37 | 3.0 | PASS |
| member 真冬（light 变体） | `#6B6BB8` | wall #EFEDF5 | 4.1 | 3.0 | PASS |
| member 绘名（light 变体） | `#A67A3F` | bg-1 #FAF9FD | 3.66 | 3.0 | PASS |
| member 绘名（light 变体） | `#A67A3F` | canvas #F5F5F9 | 3.53 | 3.0 | PASS |
| member 绘名（light 变体） | `#A67A3F` | wall #EFEDF5 | 3.31 | 3.0 | PASS |
| member 瑞希（light 变体） | `#B26B9B` | bg-1 #FAF9FD | 3.66 | 3.0 | PASS |
| member 瑞希（light 变体） | `#B26B9B` | canvas #F5F5F9 | 3.53 | 3.0 | PASS |
| member 瑞希（light 变体） | `#B26B9B` | wall #EFEDF5 | 3.31 | 3.0 | PASS |
| --dsw-alias-state-error-primary | `#B04A3E` | bg-1 #FAF9FD | 5.14 | 3.0 | PASS |
| --dsw-alias-state-error-primary | `#B04A3E` | white #FFFFFF | 5.39 | 3.0 | PASS |
| --dsw-alias-state-error-primary | `#B04A3E` | canvas #F5F5F9 | 4.96 | 3.0 | PASS |
| --dsw-alias-state-success-primary | `#4E7D52` | bg-1 #FAF9FD | 4.57 | 3.0 | PASS |
| --dsw-alias-state-success-primary | `#4E7D52` | white #FFFFFF | 4.8 | 3.0 | PASS |
| --dsw-alias-state-success-primary | `#4E7D52` | canvas #F5F5F9 | 4.41 | 3.0 | PASS |
| --dsw-alias-state-warn-primary | `#8A6E2F` | bg-1 #FAF9FD | 4.6 | 3.0 | PASS |
| --dsw-alias-state-warn-primary | `#8A6E2F` | white #FFFFFF | 4.83 | 3.0 | PASS |
| --dsw-alias-state-warn-primary | `#8A6E2F` | canvas #F5F5F9 | 4.44 | 3.0 | PASS |
| --dsw-alias-state-idle-primary | `#857E9B` | bg-1 #FAF9FD | 3.67 | 3.0 | PASS |
| --dsw-alias-state-business-primary | `#884499` | bg-1 #FAF9FD | 6.01 | 3.0 | PASS |
| file-diff added marker | `#4E7D52` | added bg #EAF4EC | 4.26 | 3.0 | PASS |
| file-diff deleted marker | `#B04A3E` | deleted bg #FBEAEA | 4.64 | 3.0 | PASS |
| diff added text | `#2A2440` | added bg #EAF4EC | 13.09 | 4.5 | PASS |
| diff deleted text | `#2A2440` | deleted bg #FBEAEA | 12.67 | 4.5 | PASS |

### G.3 dark 对照（P3 重算；背景 = 官方实测面）

> P3 起 dark 底色换为官方实测紫阶：主画布（消息区）= P600 `#4F4869`，侧栏/输入卡 = P700 `#3E365A`。下表文字项按 bg-1（P700）实算；重算脚本 `tools/gen_token_map_p3.py --report`。

| token / 项 | 值 | 背景 | 比值 | 门槛 | 结果 |
|---|---|---|---|---|---|
| `--dsw-alias-label-primary` | `#FFFFFF` | bg-1 #3E365A | 11.17 | 4.5 | PASS |
| `--dsw-alias-label-secondary` | `#E4E1EE` | bg-1 #3E365A | 8.67 | 4.5 | PASS |
| `--dsw-alias-label-tertiary` | `#D7D4E2` | bg-1 #3E365A | 7.66 | 4.5 | PASS |
| `--dsw-alias-label-caption` | `#C1BDD0` | bg-1 #3E365A | 6.09 | 4.5 | PASS |
| `--dsw-alias-label-dimmed` | `#9C96B2` | bg-1 #3E365A | 3.95 | 3.0 | PASS |
| `--dsw-alias-label-primary-dimmed` | `#C9C4D8` | bg-1 #3E365A | 6.58 | 4.5 | PASS |
| `--dsw-alias-label-primary-bluish` | `#CBB4E4` | bg-1 #3E365A | 5.95 | 4.5 | PASS |
| `--dsw-alias-brand-text` | `#D9B0E6` | bg-1 #3E365A | 6.01 | 4.5 | PASS |
| `--dsw-alias-markdown-placeholder` | `#A9A3BE` | bg-1 #3E365A | 4.61 | 3.0 | PASS |
| `--dsw-alias-markdown-citation` | `#D9B0E6` | bg-1 #3E365A | 6.01 | 4.5 | PASS |
| `--dsw-alias-label-error` | `#F5AFA3` | bg-1 #3E365A | 6.14 | 4.5 | PASS |
| `--dsw-alias-label-deep-diving` | `#D9B0E6` | bg-1 #3E365A | 6.01 | 4.5 | PASS |
| `--dsw-alias-label-deep-diving-shimmer` | `#D9B0E6` | bg-1 #3E365A | 6.01 | 4.5 | PASS |
| `--dsw-alias-label-shimmer` | `#E4E1EE` | bg-1 #3E365A | 8.67 | 4.5 | PASS |
| `--dsw-alias-link` | `#D2B4F5` | bg-1 #3E365A | 6.16 | 4.5 | PASS |
| `--dsw-alias-state-warn-label` | `#E8D49E` | bg-1 #3E365A | 7.63 | 4.5 | PASS |
| `--dsw-alias-label-document-preview` | `#E4E1EE` | bg-1 #3E365A | 8.67 | 4.5 | PASS |
| `--dsw-alias-label-primary-foreground` | `#FFFFFF` | accent #884499 | 6.30 | 4.5 | PASS |
| `--dsw-alias-label-primary-inverted` | `#3E365A` | ink-1 #FFFFFF | 11.17 | 4.5 | PASS |
| `--dsw-focus-ring-color` | `#9B6BFF` | bg-1 #3E365A | 3.16 | 3.0 | PASS |
| `--dsw-alias-state-error-primary` | `#F5AFA3` | bg-1 #3E365A | 6.14 | 3.0 | PASS |
| `--dsw-alias-state-success-primary` | `#9BCF9E` | bg-1 #3E365A | 6.28 | 3.0 | PASS |
| `--dsw-alias-state-warn-primary` | `#E2C87E` | bg-1 #3E365A | 6.81 | 3.0 | PASS |
| `member 奏(K)`（P3 官方描边色） | `#DE95B4` | 侧栏 #3E365A | 4.82 | 3.0 | PASS |
| `member 真冬`（P3 官方描边色） | `#B9A8D6` | 侧栏 #3E365A | 5.12 | 3.0 | PASS |
| `member 绘名`（P3 官方描边色） | `#C0A16B` | 侧栏 #3E365A | 4.55 | 3.0 | PASS |
| `member 瑞希`（P3 官方描边色） | `#E58BAE` | 侧栏 #3E365A | 4.59 | 3.0 | PASS |
| `三色点·青`（装饰件） | `#47ECFF` | 侧栏 #3E365A | 7.82 | 3.0 | PASS |
| `三色点·黄`（装饰件） | `#FFDD55` | 侧栏 #3E365A | 8.36 | 3.0 | PASS |
| `三色点·品红`（装饰件） | `#FF54A9` | 侧栏 #3E365A | 3.77 | 3.0 | PASS |
| `accent fill` | `#884499` | bg-1 #3E365A | 1.77 | 3.0 | FAIL |

### G.4 两主题同值：代码块（官方 shiki 暗色 9 色，patches 钉死）

| 变量 | 值 | 代码块底 | 比值 | 门槛 | 结果 |
|---|---|---|---|---|---|
| `--shiki-token-constant` | `#4dabf7` | code block #0D0817 | 7.97 | 4.5 | PASS |
| `--shiki-token-string` | `#69db7c` | code block #0D0817 | 11.3 | 4.5 | PASS |
| `--shiki-token-string-expression` | `#8ce99a` | code block #0D0817 | 13.38 | 4.5 | PASS |
| `--shiki-token-comment` | `#adb5bd` | code block #0D0817 | 9.51 | 4.5 | PASS |
| `--shiki-token-keyword` | `#faa2c1` | code block #0D0817 | 10.34 | 4.5 | PASS |
| `--shiki-token-parameter` | `#ffa94d` | code block #0D0817 | 10.37 | 4.5 | PASS |
| `--shiki-token-function` | `#b197fc` | code block #0D0817 | 8.18 | 4.5 | PASS |
| `--shiki-token-punctuation` | `#ced4da` | code block #0D0817 | 13.21 | 4.5 | PASS |
| `--shiki-token-link` | `#74c0fc` | code block #0D0817 | 10.04 | 4.5 | PASS |
| `--shiki-foreground` | `#EDEAF7` | code block #0D0817 | 16.64 | 4.5 | PASS |

### G.5 反例：官方 light 语法色在浅代码块上（方案 A 不采用的理由）

| 语法角色 | 官方 light 值 | 对 #F1EEF7 | 结论 |
|---|---|---|---|
| constant | `#1c7ed6` | 3.66 | **FAIL <4.5** |
| string | `#2f9e44` | 3.0 | **FAIL <4.5** |
| string-expression | `#2b8a3e` | 3.81 | **FAIL <4.5** |
| comment | `#868e96` | 2.9 | **FAIL <4.5** |
| keyword | `#d6336c` | 4.03 | **FAIL <4.5** |
| parameter | `#e8590c` | 3.12 | **FAIL <4.5** |
| function | `#6741d9` | 5.49 | PASS |
| punctuation | `#495057` | 7.13 | PASS |
| link | `#1971c2` | 4.38 | **FAIL <4.5** |

→ 9 个里 7 个不到 4.5:1，且官方 light 的 `constant #1c7ed6` 即使放到纯白也只有 4.2:1。
→ 若走「浅代码块」方案，必须自造 9 色语法盘（P1 已决定不映射）；故推荐 §0.4 的「两主题同深底」。

### G.6 light 特有：成员色（4px 圆点，非文本门槛 3）

| 成员 | dark 原值 | dark on canvas | light 变体 | light on bg-1 | light on canvas | light on wall |
|---|---|---|---|---|---|---|
| 奏 | `#BB6688` | 5.18 | `#B14A70` | 4.91 | 4.73 | 4.43 |
| 真冬 | `#8888CC` | 6.22 | `#6B6BB8` | 4.53 | 4.37 | 4.10 |
| 绘名 | `#CCAA88` | 9.34 | `#A67A3F` | 3.66 | 3.53 | 3.31 |
| 瑞希 | `#DDAACC` | 10.32 | `#B26B9B` | 3.66 | 3.53 | 3.31 |

> dark 原四色在浅底上分别为 3.60 / 3.00 / 2.00 / 1.81（绘名、瑞希不过 3:1）→ light 必须换 light 变体。

## H. 变更记录

| 版本 | 日期 | 变更 | 触发 |
|---|---|---|---|
| v1.0 | 2026-11-27 | 初版 136 条（底座白名单 97 + 补齐 39），legacy 19 删除 | — |
| v1.1 | 2026-11-27 | +4 白名单内残留补色（menu-surface-fill / gradient-onboarding-{blue,cyan,violet}-stops），136→140 | — |
| v1.2 | 2026-11-27 | 移除 --dsw-font-family: inherit（在 :root 上 guaranteed-invalid，导致 55 个 --dsw-font-* 全空），改为不声明；140→139 | — |
| v2.0 | 2026-11-27 | 双主题：tokens 结构改为 {light,dark,role,source}（139 名不变、顺序不变）；:root 生成 light 块、body[data-ds-dark-theme] 生成 dark 块；新增 exceptions / decisions / contrast（light+dark 双表）；dark 值逐字节沿用 v1.2 | P2 双主题 |
| v3.0 | 2026-12-01 | **P3 官方色板落地**：dark 101 处改写为官方窗口像素采样紫阶（design-facts §P3.1）；选中态改整条填充 #4F4869；dark 线色改浅墨 #BCB8CC 族；状态色提亮到正文级；toast 例外局部放开；light 仅改两处选中填充；patchesExtraTokens 增 `--dsw-font-family`；§G.3 重算 | P3 Nightcord 母题层 |
| v2.0 | 2026-11-27 | （2026-11-27 修订，docs-only）Lead 拍板 P2 四项全部按推荐冻结：成员色 A / focus 保留 #9B6BFF / hero α .30 / 代码块方案 B；decisions 记录拍板结果，pendingDecisions 清空；token 值一个不改 | Lead 拍板（docs-only） |

## I. Lead 拍板结果（2026-11-27；4 项，值冻结）

| # | 项 | 拍板结果 | 现值 / 对比度 | 理由 | 影响面 |
|---|---|---|---|---|---|
| 1 | 成员色 light 变体（4 值） | **A** | `#B14A70` / `#6B6BB8` / `#A67A3F` / `#B26B9B` | 4 色均过非文本 3:1（对 bg-1 4.91/4.53/3.66/3.66），且与原色偏差最小；B 更重、与原色偏差大，不取。 | token-map 4 个 light 值 + patches 成员点 4 色 |
| 2 | focus-ring-color light 值 | **保留 #9B6BFF（值不变）** | `#9B6BFF` | 3.05–3.37 过 WCAG 1.4.11 的 3:1；维持「焦点只给 #9B6BFF」的已定口径，不为余量改值。 | 无改动（token 值 = dark 值） |
| 3 | hero 底纹 light opacity | **0.30** | `0.30` | 对比 a030/a045 截图：.30 是「铅笔稿、空而不空」；.45 开始像贴图。线稿对底 1.50、25:00 4.98。 | patches hero ::before 一个值 |
| 4 | 代码块 light 方案 | **B（两主题同深底 + patches 钉官方 dark shiki 9 色）** | `#0D0817` | 沿用 P1「语法色不映射」，官方 dark 语法色 9/9 ≥7.97 达标；light 下代码块读作「房间里仍亮着的屏幕」。 | code 4 token 的 light 值（= dark 值）+ patches 第 22/23/24 条 |

> 4 项全部按 architect 推荐拍板（2026-11-27）；**token 值一个未改，builder 按现值实现，无需再改**。
> 候选值与对比度数字留档：`docs/design-facts.md §P2.7` 与 `docs/p2-delivery-spec.md §4`。
