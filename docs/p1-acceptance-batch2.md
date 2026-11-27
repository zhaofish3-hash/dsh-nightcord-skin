# P1 验收报告（第二批：空态母题 / hero 25:00 / 微动效 / shiki 前景 / N9 收尾）

> 2026-11-27 · lead 起草（verifier 独立结论回填后定稿）
> 范围：P1-5 空态母题（hero 底纹 + hero 25:00 + hero 页隐藏 header 时钟）、P1-8 微动效（含 N9 按钮过渡收窄）、P1-6 shiki 前景补值、nice-to-have N1/N4/N5/N6/N9 收尾
> 规格依据：`docs/design-facts.md` **v2.4.3**（§P1.8–§P1.12）；token-map **v1.2 冻结未动**（skin.css 139 条 / body 335）

## 0. 一句话结论

**PASS。** 空态母题（自绘 SVG `cover` / `.08` / 局部层叠 / 不挡交互）、hero 25:00（`#9C93B8`、12px/16px、0.08em、标题下 8px、`:has()` 锚点）、hero 页 header 时钟避让、微动效（会话行 + composer 4 按钮 120ms ease-out、reduced-motion 0s）、shiki 前景补值全部上屏且可追溯。N9 把全局 `body button` 收窄到 composer 按钮、`[role='menuitem']` 回退，`[data-dsh-bottom-toggle]` 恢复宿主 `.3s cubic-bezier(.4,0,.2,1)`。reviewer 轻量复审 **PASS**（must-fix 0），verifier 最终独立验收 **A–J 全过（pass 31 / fail 0 / warn 0）**。P1 两批至此收口。

## 1. 本轮改了什么（commit）

| commit | 内容 |
|---|---|
| `62f5db9` | design-facts v2.3：§P1.8 空态母题 / §P1.9 微动效 / §P1.10 shiki 审计 / §P1.11 第三方面板审计；§P1.7 P1-13..15 |
| `50eee43` | **P1 第二批实现**：hero 底纹 + hero 25:00 + hero 页时钟避让 + 微动效 + `--shiki-foreground` 补值 |
| `0ca39b5` | 补 hero 底纹 contain 铺法对比证据图 |
| `8fb0f0a` | design-facts v2.3.1：contain/cover 对比留档 + 实现复核 |
| `cf5a901` | design-facts v2.4：动效作用范围以实现为准、语法色不映射、§P1.12 宿主依赖、§P1.13 P2 留档 |
| `74e3527` | design-facts v2.4.1：澄清升级回归的 dump 流程 |
| `7ee432e` | WIP：N1 `top:calc(100% + 8px)`、N4/N5 注释清理、N6 文档引用（N9 未完成） |
| `87acdbd` | **N9 收尾**：`body button` 收窄为 `body [data-composer-card='true'] button`、`[role='menuitem']` 回退、reduced-motion 同步、test_skin 规则数 34 |
| `8c35fcb` | 注释校正：发送按钮宿主 `0.1s` 会被统一为 `120ms`（非「不覆盖」） |
| `040d2dd` | 注释精度：侧栏/头部/右栏 `all 0s`、turn-process `color .1s` 分组写清 |
| `b67bb8c` | design-facts **v2.4.2**：§P1.9 作用范围 → 会话行 + composer 按钮、§P1.7 P1-15、§P1.12 新增「transition 整体替换」级联风险 |
| `3611ffe` | design-facts **v2.4.3**：§P1.12 specificity 改为实际选择器举例（(0,2,3)/(0,2,2) > (0,1,0)） |
| `dc73301` | reviewer 轻量复审报告入库（PASS，must-fix 0） |
| `e9e11a0` | verifier 最终验收报告 + 2 张仓库截图入库（A–J PASS） |

## 2. 实现口径与依据

### 2.1 空态母题底纹（P1-5 / §P1.8）

| 项 | 实现 | 依据 |
|---|---|---|
| 素材 | `skin/assets/empty-sekai.svg`（17,316 B，自绘，SHA256 `67682FE8…E745D`，与 ppt-25ji 源逐字节一致） | §P1.8 素材行 / §P1.13 |
| 落点 | `[data-content-phase='hero']::before`（官方 hero 模块内 `::before` 0 命中，可安全占用） | §P1.8 落点【live 实测】 |
| 铺法 | `center / cover no-repeat`（cover 渲染 1529×860，横向裁 369px，满幅无空带；contain 会留 104px 空带、读成贴图，对比图 `shots/p1b-hero-contain-compare.png`） | §P1.8 铺法 / §P1.7 P1-12 机制豁免 |
| 透明度 | `opacity: .08`（对底 1.17:1，是「雾」不是「图」） | §P1.7 P1-14【自定】+ §P1.8 混色表 |
| 层叠/交互 | hero `isolation: isolate` + `::before z-index: -1` + `pointer-events: none`，只在 hero 页 | §P1.8 / P1-12 机制豁免 |

### 2.2 hero 25:00（§P1.8 / P1-13）

| 项 | 实现 | 依据 |
|---|---|---|
| 锚点 | `div:has(> span > [data-slot='conversation.hero.brand.mark'])::after`（live `:has()` 命中） | §P1.8 锚点【有据·live】 |
| 字阶 | `12px / 16px / letter-spacing .08em / tabular-nums` | §P1.7 P1-1..P1-4 |
| 颜色 | `#9C93B8`（`--dsw-alias-label-tertiary`，实测 `rgb(156,147,184)`） | §P1.7 P1-13（caption 在 .08 底纹上 4.16:1 不达标，偏差记录见 §P1.8） |
| 位置 | 标题下 **8px**（`top: calc(100% + 8px)` + 居中），不占布局 | §P1.8 位置 / P1-11 8px 档 / P1-12 |

### 2.3 hero 页隐藏 header 时钟（§P1.8 实现约定）

`body:has([data-content-phase='hero']) [data-conversation-header-corner]::before { display:none }` —— hero 页右上被宿主 `[data-dsh-bottom-toggle]` dockFallback 浮层（28×28）占用，hero 自己的 25:00 在标题下，故只留一处。

### 2.4 微动效 + N9 收尾（§P1.9 / §P1.7 P1-15）

| 选择器 | 过渡 | 说明 |
|---|---|---|
| `body [data-row-key^='session:']`（含行内 `span`） | `background-color / color 120ms ease-out` | 宿主无过渡 → 皮肤补；会话行过渡保留 |
| `body [data-composer-card='true'] button` | `background-color / border-color / color 120ms ease-out` | N9 收窄结果：只覆盖 composer 4 按钮（加文件 / 访问模式 / 选模型 / 发送） |
| `@media (prefers-reduced-motion: reduce)` 上述两组 | `transition: none` | 实测 duration 0s / property none |
| `[role='menuitem']` | **不做** | WIP 规则已回退；实测菜单项归宿主 `all 0s`，维持 v2.4「菜单项动效未做」 |
| composer 之外的宿主按钮 | **不碰** | `[data-dsh-bottom-toggle]` 恢复宿主 `background/color .3s cubic-bezier(.4,0,.2,1)`；turn-process 恢复宿主 `color .1s` |

### 2.5 shiki 前景（P1-6 / §P1.10）

`body { --shiki-foreground: var(--dsw-alias-label-primary); }` —— 皮肤根 token reset 使该变量在根上为空（live 实测 `""`），补后 body 实测 `#EDEAF7`；`--shiki-background`（加载器 rebind）实测 `#0D0817`。语法 9 色按 Lead 拍板**不映射**（官方深色 7.97–13.38:1 可读），保留第三方 shiki 语义。

## 3. N9 收尾：三勾矩阵与决策

live computed「有规则 → CSSOM `deleteRule` 后（=宿主原值）」两列（证据 `.team/builder/p1b-n9.md` §2 / `n9-matrix.json`）：

| 元素 | 有全局 `body button` 规则 | 无规则（宿主原值） |
|---|---|---|
| `[data-dsh-bottom-toggle]` | `background-color, border-color, color` / `0.12s×3` / `ease-out` | **`background, color` / `0.3s` / `cubic-bezier(0.4, 0, 0.2, 1)`** |
| composer 发送按钮 | `0.12s` 三属性 | `background-color 0.1s ease` |
| composer 加文件/访问模式/选模型 | `0.12s` 三属性 | `all 0s`（无过渡） |
| session 行 | `background-color, color` 0.12s ease-out | `all 0s`（无过渡） |
| `[role='menuitem']` | 被全局 button 接管 `0.12s` 三属性（menuitem 规则本身冗余） | `all 0s`（无过渡） |

**决策**：`[role='menuitem']` 删除（回退文档口径）；`body button` **收窄**为 `body [data-composer-card='true'] button`（不整体去掉——保留 P1-8 在皮肤重点区 composer 的渐隐，composer 外 0 误伤）；reduced-motion 同步收缩。规则数 35 → **34**、`!important` 仍 4、`[class*=]` 0、无新增 `--dsw-*` 名。

**唯一保留的替换**：发送按钮宿主 `background-color .1s ease` → `120ms ease-out`（同为颜色渐隐、100→120ms 同量级；若不接受只能整体去掉 button 规则）。已写入 §P1.9 与 §P1.12，不隐藏。

## 4. 证据（仓库内）

- 实现证据：`shots/p1b-hero-svg.png`（底纹开）、`p1b-hero-nosvg.png`（对照）、`p1b-hero-contain-compare.png`（铺法对比）、`p1b-hero-detail.png`、`p1b-session.png`、`p1b-session-clock.png`
- 最终验收截图（1440×900）：`shots/p1b-final-hero.png`、`shots/p1b-final-session.png`
- token 快照：`shots/tokens-p1b-final.json`（body 335 / 官方缺失 0 / 颜色语义残留 0）
- 报告：`docs/reviews/review-p1b-final.md`（reviewer）、`docs/reviews/verifier-p1b-final.md`（verifier A–J）
- 过程证据（`D:\remove\.team`，不进分发）：builder `p1b-n9.md`、`n9-matrix.json`、`n9-live-final.json`；verifier `reports/final/`（`p1b-final.json`、`probe-p1b-final.json`、`tokens-p1b-final.residual.json`、`contrast-p1b-final.json`、`evidence-static.txt`）；边界/对照图 `.team/verifier/shots/p1b-final/`

## 5. 独立验收（verifier，已回填）

**结论：PASS（A–J 全过；pass 31 / fail 0 / warn 0 / info 3）**，被测 HEAD `3611ffe`，只读验收（playwright python + 像素采样 + CSSOM 枚举 + 静态工具），未采信 builder/reviewer 结论。完整报告 `docs/reviews/verifier-p1b-final.md`，机器报告 `.team/verifier/reports/p1b-final/p1b-latest.md`。

| 项 | 实测（摘） | 判定 |
|---|---|---|
| A 素材/资源 | 17,316 B，SHA256 与源一致、无 BOM/脚本/远程引用；assets 端点 200 `image/svg+xml` | PASS |
| B hero 底纹 | `url(.../empty-sekai.svg)` / `cover` / `no-repeat` / `.08` / `pointer-events:none` / `z-index:-1` / 1160×860；去底纹对照平均亮度 26.46→10.15（91.0% 像素变化）；`elementFromPoint` 命中 composer；会话页 0 | PASS |
| C hero 25:00 | content「25:00」、12px/16px/0.96px、tabular、`rgb(156,147,184)`、y 390.5–406.5（标题底 382.5+8）、无装饰；**6.09:1**（标题 14.83:1） | PASS |
| D hero 页时钟 | `::before display:none`；会话页 `display:block` | PASS |
| E 会话页 | 无 hero 底纹/锚点；时钟恢复；console error 0、requestfailed 0 | PASS |
| F 微动效 | 行+span `background-color, color 0.12s ease-out`；composer 4 按钮三属性 0.12s；**bottom-toggle 宿主 `.3s cubic-bezier(.4,0,.2,1)`**；menuitem `all 0s`；CSSOM 去重恰 3 条 transition、无 `body button`/`[role=menuitem]`；composer 外命中 120ms = 0；reduce 新 context 0s | PASS |
| G shiki | `--shiki-foreground #EDEAF7`、`--shiki-background #0D0817` | PASS |
| H 回归 | **body 335 / 官方缺失 0 / 颜色语义残留 0**；WCAG required 38 行 fail=0（text min 4.87、UI min 3.09）；console 0；check_skin / test_skin 28/28 / gen 139=139 | PASS |
| I 边界 | 1280×800 / 1920×1080 / 1440×900@2x：cover / no-repeat / `.08` / 无横向溢出（横裁 351/209/369px，无变形）；2x 2880×1800 目检清晰 | PASS |
| J 静态交叉 | `top: calc(100% + 8px)`、无 margin-top 残留；作用面=行+span/composer 按钮/reduce；规则数 34 | PASS |

**部署一致性**：仓库 `skin/` ↔ `%USERPROFILE%\.dsh\skins\nightcord-at-25\` **4 文件 SHA256 全同**（skin.css `6D36B5…2E48`、patches.css `2E3A5F…05F6`、skin.json `62CB0C…7FF9`、assets/empty-sekai.svg `67682F…745D`）；`active=nightcord-at-25`，bloom 主题仍 `enabled:false`。

## 6. 剩余风险（不阻塞）

1. hero 底纹 / hero 25:00 / hero 页时钟隐藏依赖宿主内部锚点（`[data-content-phase='hero']`、`:has()`、`[data-conversation-header-corner]`、`[data-dsh-bottom-toggle]`），DSH 升级可能静默失效 → 按 design-facts §P1.12 六项清单回归。
2. `:has()` 旧内核（Chromium <105）降级：hero 25:00 不出现、hero 页 header 时钟可能重叠（已知降级，§P1.12）。
3. 发送按钮宿主 `background-color .1s ease` 被统一为 `120ms ease-out`（§P1.9/§P1.12 已记录的唯一保留替换）；composer 外 turn-process 保留宿主 `color .1s`。
4. WCAG 17 行相对基线「degraded」但 required 全达标；`observe.borderL3/L4` 为装饰边框不计 FAIL。
5. 2x DPR 与「雾感 vs 壁纸感」属目检；本轮通过（提亮/对照图留档）。
6. 观察项：live `document.styleSheets` 中皮肤两表各出现 2 次（loader 重复挂载，规则一致，仅影响枚举去重）。

## 7. P1 收口与下一步

- **P1 第一批**（时钟 / 输入卡线 / 用户轮条 / 成员点）验收 PASS 22/22（`docs/p1-acceptance-batch1.md`）；**P1 第二批** 本报告 PASS（A–J 全过）。P1-6（shiki 仅补前景）、P1-7（第三方面板审计「无需补丁」）闭环。
- token 层全程未动：skin.css 139 条 = token-map v1.2；body 335 / 官方缺失 0 / 颜色语义残留 0。
- **P2 未开始**，范围待用户确认：light 版 `#F5F5F9`「空 SEKAI」苍白基调（不许反色）、四张 preview（明暗 × 空态/长对话，schema 要求成对）、README + 非官方声明 + attribution。
