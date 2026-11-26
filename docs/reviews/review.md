# 评审交接 · task-3「评审实现并给出结论」

> 负责人：reviewer（代码评审）· 交付：`.team/reviewer/review.md`
> 评审时间：2026-11-27 · 评审对象 HEAD：`43650a4`
> 评审范围：`24e0d81`..`43650a4`（8 个 commit：24e0d81 / 620b508 / b808b48 / 4ac0cb8 / f29333e / 2a60c64 / 59a8e79 / 43650a4）
> 成品：`D:\remove\dsh-nightcord-skin\skin\` = skin.json + skin.css + patches.css（3 文件），部署副本 `%USERPROFILE%\.dsh\skins\nightcord-at-25\` 与仓库逐字节一致。

## 0. 结论

**通过（PASS）。must-fix = 0。** nice-to-have = 9 条（均不阻塞 P0 交付，见 §5）。

一句话：139 条 token 逐条等于 token-map，patches 14 条规则 / 4 个 `!important` / 0 个哈希类名 / 0 个越界名 / 0 个 legacy 死名，皮肤中心 fail-closed 校验通过（catalog `warnings: []`、`diagnostics: []`）并实测生效（body 335 token、官方缺失 0、颜色语义残留 0、presented-file 的默认灰底/默认蓝已清零），三屏气质符合「安静、深夜、有点空」判据。

## 1. 评审依据

| 项 | 内容 |
|---|---|
| 契约 | 本机已装 `@linxin666/dsh-client-ui-skin-center@0.4.22`；其 `contracts/` 与 `_upstream/dsh-skins/contracts/` **SHA256 完全一致**（`official-tokens-v1.json` = `477EF665…CD823`），白名单 335 条可信 |
| 方案 | `docs/design-facts.md`（v1.3，§5 采用值总表）、`docs/token-map.md`（v1.2，139 条）、`docs/implementation-plan.md` |
| 底稿 | `FEASIBILITY.md` §2.3 / §3.2 / §5 / §10 / 附录 A-B |
| 实现记录 | `.team/builder/build.md`、`PROGRESS.md`、`docs/p0-acceptance.md`（Lead 独立验收） |

## 2. 实跑验证与结果

全部命令在本机实跑（只读；工具在 `.team/reviewer/tools/`，证据 JSON 在 `.team/reviewer/out/`）：

```powershell
# 1) 静态契约/边界/出处/版权/部署一致（自写）
python .team\reviewer\tools\check_skin.py --skin-dir D:\remove\dsh-nightcord-skin\skin `
  --repo D:\remove\dsh-nightcord-skin --deploy-dir "$env:USERPROFILE\.dsh\skins\nightcord-at-25" `
  --token-file D:\remove\_upstream\dsh-skins\contracts\official-tokens-v1.json `
  --baseline D:\remove\_upstream\dsh-skins\skins\observatory `
  --design-facts D:\remove\dsh-nightcord-skin\docs\design-facts.md `
  --token-map D:\remove\dsh-nightcord-skin\docs\token-map.md --json .team\reviewer\out\final-check.json
# 2) 生成器/仓库测试（builder 自己的构建+测试入口）
python tools\gen_skin_css.py --check
python tools\test_skin.py
# 3) 实时生效（Lead 提供的 cookie/截图工具链路；输出到 reviewer 目录）
python tools\dump_tokens.py --out .team\reviewer\out\tokens-review.json --baseline shots\tokens-baseline-default.json
python .team\reviewer\tools\verify_applied.py
python .team\reviewer\tools\probe_live.py
# 4) 对比度静态复算（交叉 verifier）
python .team\reviewer\tools\check_contrast.py
```

| 检查 | 结果 | 关键数字 |
|---|---|---|
| check_skin.py（契约/边界/出处/版权/部署） | **FAIL 0** / WARN 24 / INFO 34 | 24 条 WARN 已逐条判定为「非问题或已拍板偏差」，见 §4 |
| `gen_skin_css.py --check` | **PASS** | skin.css 139 条 = token-map.json 139 条 |
| `gen_skin_css.py` 重跑（--out 到 reviewer 目录） | **逐字节一致** | 生成路径可用，单一数据源成立 |
| `test_skin.py` | **26/26 PASS** | 含 legacy 0、`[class*=]` 0、`!important` ≤4、UTF-8 无 BOM、LF |
| 独立 grep（剥注释后，不依赖 builder 工具） | **全部 0** | 死名 0、rgba/color-mix/url/@import/@font-face/@keyframes 0、哈希类名 0、绝对路径 0、refs 引用 0、hooks 0 |
| 计数 | skin.css 139 条声明/139 唯一名；patches.css 14 规则/4 `!important`/2 条逃逸舱 token | 与 token-map 账一致（96 白名单保留 + 43 补齐 = 139；patches +2） |
| 皮肤中心 catalog（live API） | **收录且无告警** | `active: nightcord-at-25`；该皮肤 `origin: "user"`、`warnings: []`；全局 `diagnostics: []` |
| 实时 token（dump） | **生效且逐条一致** | body 335 条官方 token、`missingBodyTokens: []`；token-map 139 条 computed/声明值 **0 不一致**；2 个逃逸舱 token 实读 `#1B1030` / `#B98BC9` |
| 颜色语义残留（对默认基线） | **0 条** | 非颜色残留 191 条（font/radius/corner-shape/focus-ring-width/backdrop-filter），均在 implementation-plan §2.2 允许清单 |
| 实时 DOM（画布/锚点） | **patches 命中** | `body::after` = `#07050C` + `radial-gradient(120% 80% at 50% -8%, #1B1030 0%, #120B22 38%, #07050C 72%)`（与 design-facts §4.2 逐字一致）；sidebar 实色 `rgb(11,8,20)`；details `rgba(7,5,12,.85)`；composer `#120B22` + radius 28px（token） |
| 对比度（静态复算，交叉 verifier） | **15/15 PASS** | 正文 16.15:1、次级 11.16:1、三级 6.64:1、caption 4.87:1、主按钮前景 5.31:1；token-map §G 声称值与实算偏差 ≤0.05 |
| 像素级修复效果 | **默认蓝清零** | p0-2 长对话：`#4176E6` 237px → **0**；`#212123` 卡底 40117px → 621px（0.05%，残差为抗锯齿/非卡面）；卡底变为 `#1B1030`（bg-2），图标区出现 `#A98BE0`（link）239px |

## 3. 逐项对照 Lead 的 5 个评审重点

1. **数值可追溯 —— PASS**
   - skin.css 139 条：程序化逐条比对 `token-map.json`（`MAP-CHECK: 核对 141 条，不一致 0`，含 patches 2 条），且生成器重跑字节一致。
   - patches.css 全部非 token 数值逐条对 `design-facts §5`：
     `#07050c`→§5#1；`radial-gradient(120% 80% at 50% -8%)`+三色标→§5#2/#3；`#1b103080`→§5#4；`#8844994d`→§5#5；`#9c93b866`→§5#6；`#07050cd9`→§5#7；`transparent`→§5#8；`color-scheme: dark`→§5#9；`inset -1px 0 0`→§5#17；`100% 100%`/`position:fixed`/`inset:0`/`z-index:-1`→§5#15/#16。
     presented-file 修复的两处字面量已由 `43650a4` 补进 §5 **#18**（Lead 像素实测）与 §3.6，出处闭环。
   - `check_skin.py` 的 `COLOR-NO-SOURCE` / `NUMBER-NO-SOURCE` 均为 0。
2. **纪律 —— PASS**
   - `[class*=]`：0（grep 命中的 1 处是 patches.css:8 注释里的纪律说明，剥注释后 0；test_skin 亦 0）。
   - `rgba()`/`color-mix()`/`url()`/`@import`/`@font-face`/`@keyframes`：代码区全部 0（skin.css:16 / patches.css:11 的命中同样在注释里）。
   - legacy 19 名：独立 grep 0 命中；`--dsw-font-family` 已按 v1.2 决策删除（`--dsw-font-*` 55 条在实时 dump 中恢复有值）。
   - 远离 refs：skin/ 0 处 `refs/`；无绝对路径/远程 URL。
3. **契约 —— PASS**
   - skin.json：`skinManifestVersion:2`、id=`nightcord-at-25`、accent=`#884499`、路径全相对、无未知字段、无 deprecated 字段、无 `facets.client`、无 hooks.mjs；`preview` 缺失是 Lead 拍板的 P0 决定（P2 补，`p1-p2-plan.md §P2-2`），按 rubic 不判 FAIL。
   - 皮肤中心运行时 fail-closed 校验通过（catalog `warnings: []`，卡片可见「当前激活」，无「被排除」），是比 schema 静态检查更强的证据。
   - 部署目录与仓库 `skin/` 逐字节一致（3 文件）。
4. **版权 —— PASS**
   - `NOTICE` 含非官方同人声明 + observatory BSD-3 全文 + 底座作者/来源 + 皮肤中心 Apache-2.0 只读声明；`skin/` 内 0 官方立绘/logo/截图/字体文件（无 assets/ 与 preview/，无 `url()`）。
   - 0 处 Discord 品牌色（`#5865F2`/`#00A8FC` 等）与品牌词；0 处 PJSK 官方素材引用；角色名未使用（P0 未落成员色，P1 用成员色做“点”）。
   - skin/ 内注释提到 `observatory` 属许可署名/来由说明（合规保留），非底座残留。
5. **气质 —— PASS（附证据缺口 1 条）**
   - 空会话 `p0-1-dark-5.png`：深紫近黑画布 + 一条极淡顶光 + 大留白，像“凌晨关灯的房间”。
   - 长对话 `p0-2-dark-5.png`：助手轮无底、tool 行极淡、已交付文件卡改成 `#1B1030` 紫面 + 紫图标，不再有灰砖/默认蓝；整体安静、低饱和、只有一个紫色高光点。
   - 代码块：iter3/iter4 的 `p0-3-dark-3/4.png` 可见代码块底 `#0D0817`、banner `#170E28`、无亮底；语法高亮仍有官方蓝/橙（shiki 非 token，P1-6 处理，Lead 验收 §4 已列为已知/P1）→ 按 P0 判据（UI 默认蓝黑）不判 FAIL。
   - 证据缺口：iter5 的 `p0-3-dark-5.png` 与 `p0-2-dark-5.png` 仅差 206px（0.02%），实际没切到代码块屏，是截图脚本问题（非 skin 缺陷），见 §5 #7。

## 4. 24 条 WARN 的逐条判定（全部非 must-fix）

| WARN | 判定 | 依据 |
|---|---|---|
| 1 条聚合 WARN（列出 12 个与底座同值的 token）+ 17 条「底座调色板颜色残留」 | **有意保留** | 状态色/遮罩/阴影沿用 observatory 降饱和值：design-facts §1.6「状态色沿用底座、不新增第五种」、token-map §C；非漏改 |
| `observatory` 字符串（skin.css:12 / patches.css:98） | **合规署名/来由** | NOTICE 的 BSD-3 义务；注释说明结构规则来源 |
| preview 未声明 | **Lead 拍板** | P0 无 preview，P2 补四张（`p1-p2-plan.md §P2-2`、`implementation-plan §5.4`） |
| data-pane ×2、data-dsh-frame 锚点未验证 | **死锚点，nice-to-have** | live DOM：无 `[data-pane]`/`[data-dsh-frame]` 元素；同规则内 `[data-slot]`/`[data-dsh-surface]`/`[data-phase]` 命中并生效（computed 已验证） |
| 截图证据的默认灰/蓝像素 | **非 UI 掉色** | p0-7 的 9110px 中性灰是皮肤缩略图；p0-3 蓝/橙是 shiki 语法色（Lead 验收 §4 已记录） |

## 5. nice-to-have（9 条，均不阻塞；文件:行号 + 建议）

1. **`skin/patches.css:72,74` 用字面量而非 token**：`#1b1030` / `#a98be0` 建议改成 `var(--dsw-alias-bg-layer-2)` / `var(--dsw-alias-link)`。两值与 token-map §A1/§B4 完全同值，改 var 后与文件内其它规则（sidebar 用 `var(--dsw-specific-sidebar-fill)`）一致；否则未来调 token 时 patches 会漂移。当前有 design-facts §5 #18 兜底，故非阻塞。
2. **`skin/patches.css:51,61,113` 死锚点**：`[data-pane='sidebar']`、`[data-pane='details']`、`[data-dsh-frame]` 在当前 shell（0.2.2-rc.5）不存在（live DOM 实测），规则靠同组 `[data-slot]`/`[data-dsh-surface]`/`[data-phase]` 生效。建议删除死锚点，或注释写明「旧 shell/桌面画框兼容保留」。
3. **`skin/skin.css:6` 版本号陈旧**：生成头写「按 docs/token-map.md v1.0 转录」，实际 token-map 已 v1.2。建议 `tools/gen_skin_css.py` 的 HEADER 改为从 token-map.json 读 `schema/version` 生成，避免文档漂移（同时 `gen_skin_css.py` 里 `v1.0` 字面量一并改）。
4. **4 个 `!important` 的逐条结论**（Lead 要求）：
   - `patches.css:19` `color-scheme: dark !important` —— **必要**：实测宿主在 `html` 的 inline style 里写 `color-scheme: dark`；若系统/宿主切浅色，inline 值只有作者 `!important` 能压住。
   - `:52` 侧栏墙 / `:62` details / `:114` 画框 —— 拉取宿主 `vendor-*.css`/`index-*.css` 未发现对这些属性用 `!important`，scoped 选择器特异性已高于宿主类选择器，理论上可去掉；但底座同款、实测生效。建议保留并在注释写「与 observatory 一致的防御性写法」；如要减，需一次「去掉→重载→computed 回读」回归，放 P1 做。
5. **工作区未提交**：评审时 `git status` 有 `tools/capture_screens.py`/`dump_tokens.py`/`gui_shot.py` 修改、`tools/scan_default_colors.py`/`scan_offpalette.py`/`verify_p0.py`、`docs/p0-acceptance.md` 与多张 `shots/p0-*-5.png` 未跟踪。skin/ 本身已提交且干净；按「每改必提交」建议 Lead 收尾统一提交（含 `docs/p0-acceptance.md`），并处理 `shots/` 证据命名（-3/-4/-5 三代并存）。
6. **`docs/p0-acceptance.md` 引用 `shots/verify-catalog.json`，该文件不存在**：catalog 证据需补存该 JSON（或改成「本次评审 §2 的 catalog 结论」引用）。属验收文档证据完整性。
7. **`shots/p0-3-dark-5.png` 不是代码块屏**：与 `p0-2-dark-5.png` 仅差 206px（0.02%），iter5 截图脚本没切到代码块；代码块证据用 `p0-3-dark-3/4.png` 或 verifier 重拍。建议 verifier 按 `implementation-plan §P0-D` 的 8 屏矩阵重出第 3 屏。
8. **`skin/patches.css:51-53,58-63` 通配子元素范围偏大**：`[data-slot='sidebar'] > *`、`[data-slot='details'] > *` 会给所有直接子元素铺底。当前实测无副作用（截图/computed 正常）；若 P1 出现某子面板底色被盖，优先收窄这两条。
9. **代码块语法高亮非紫**（shiki 固定主题色）：P0 不判 FAIL（非 token、Lead 验收已列 P1）；P1-6 若要全紫化需另配 shiki 主题，不宜用 patches 硬改 span 行内色。

## 6. 边界 / 错误处理 / 可维护性 / 安全 / 性能

- **暗色专用边界**：单 `:root` 139 条，经 loader「root reset + clone to body」实测生效（body 335 token 全在、颜色残留 0）；宿主当前 `data-ds-theme-source=dark` + `color-scheme:dark` 双保险。浅色偏好切换未实测（P2 范围，见 §7）。
- **CSS 失败模式**：无 `@import`/远程/`../`/缺失资产 → 不会触发 loader 的 422 fail-closed；无 `url()` 所以无“引用了不存在资产”的运行时风险。
- **可维护性**：skin.css 由 token-map.json 生成、生成器重跑字节一致、仓库 26 项测试覆盖契约/纪律/计数；patches 注释逐条带 design-facts § 引用；token-map/design-facts/PROGRESS 的 139 口径已同步（`f29333e`/`43650a4`）。
- **安全**：skin/ 纯声明式，无 hooks.mjs、无 JS、无远程请求；无 `@import` 外链；未触碰 node_modules / 官方包 / cordis.patch.yml / profile 配置。
- **性能**：0 个 `@keyframes`/transition/animation、无新增 `backdrop-filter`/`will-change`；画布是单层静态 `body::after`（fixed、无动画），符合皮肤中心性能准则 R3/R4；patches 规则 14 条，选择器简单。

## 7. 剩余风险

1. **白名单快照滞后**：335 条是 rc.1 快照，rc.5 另有约 48 个非 static 官方名未覆盖（其中 2 个已按规则进 patches）；未覆盖项如出现“某块回默认蓝/灰”，P1 按 token-map §E 同样处理。已在 implementation-plan R2 记录。
2. **light 模式未验证**：P0 dark-only；单 `:root` 深色值靠 loader clone 覆盖两主题，理论成立但未实测浅色偏好切换（P2 范围）。建议 P2 第一件事就做「系统浅色 + 皮肤」截图。
3. **截图证据缺口**：见 §5 #6/#7（iter5 第 3 屏、verify-catalog.json），不影响 skin/ 代码结论，但影响“验收证据”完整性，需 verifier/Lead 收口。
4. **第三方插件面板**（better-sidebar/context/knowledge）未逐面板覆盖：底稿 R3 允许“中性灰面板可接受”，P1 处理。
5. **workspaces 侧栏项**：实测钩子数据里 `sidebar.workspaces` 等 slot 存在；P1 若要加成员色/时钟母题，优先用 `data-slot` 语义锚点（不要碰哈希类名）。

## 8. 证据文件

- 静态检查 JSON：`.team/reviewer/out/final-check.json`（FAIL 0 / WARN 24 / INFO 34）
- 实时 token：`.team/reviewer/out/tokens-review.json`（body 335、缺失 0）
- 实时 DOM：`.team/reviewer/out/live-probe.json`（画布/逃逸舱 token/锚点）
- 生成器重跑：`.team/reviewer/out/skin-regen.css`（与 `skin/skin.css` 逐字节一致）
- 工具：`.team/reviewer/tools/`（check_skin.py / verify_applied.py / check_contrast.py / probe_live.py / probe_asar_tokens.py / probe_asar_attrs.py 等，均只读）
- 成品截图：`shots/p0-1..8-dark-5.png`（第 3 屏证据问题见 §5 #7）、`shots/p0-7-dark-5.png`（皮肤卡片「当前激活」）

## 9. 最终判定

- **PASS（通过）。** 无 must-fix；§5 的 9 条 nice-to-have 可并入 task-4 或 P1，不阻塞 P0 交付。
- 下游 verifier 的独立截图/token dump/WCAG 结论与本评审不冲突；若 verifier 发现新的颜色残留/对比度问题，按 task-4 流程回归。
