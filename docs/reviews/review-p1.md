# P1 评审交接 · task-9

> 负责人：reviewer · 对象：`skin/patches.css` P1 四项（25:00 时钟 / 输入卡底缘 + focus / 用户轮 2px / 成员色 4px 圆点）
> 评审范围：`85c1e8d`..`95c6ef9`（含 `85c1e8d` design-facts v2.0、`06a684a` v2.1、`bc0d4f7` 实现、`95c6ef9` 注释对齐）
> 评审时间：2026-11-27 08:2x · 评审对象 HEAD：`95c6ef9`（工作区干净；部署副本与仓库 `skin/` 逐字节一致）
> 依据：task-9 判据、`docs/design-facts.md §P1`（v2.1）、`docs/p1-p2-plan.md`、`START-PROMPT §3.5.5`

## 0. 结论

**不通过（需 fix 轮）。must-fix = 2；nice-to-have = 7。**

> **修复轮复审（task-13，2026-11-27）：PASS** —— M1/M2 已闭环、②④收掉、回归全绿；详见文末 §8。

- **M1（视觉/可访问性）**：输入卡 focus 底缘 `#884499` 对卡片底 `#120B22` 仅 **3.04:1**，刚贴 3:1 门槛、无稳健余量；按 Lead 决定改为 `var(--dsw-focus-ring-color)`（`#9B6BFF`，**5.42:1**），并在 design-facts 记「底稿 §7.2 focus 亮 #884499」的偏差。
- **M2（文档口径，不改 CSS）**：`skin/patches.css:133`「（P1-1..P1-11，全部有行；无表外数值）」与 `design-facts:396`「P1 里不在上表的数值一律不许进 skin/」不成立——实现里有 6 个**定位常数**不在 §P1.7：`50%`（top ×2）、`-50%`（translateY ×2）、`100%`（right）、`border-radius:50%`（圆点/时钟居中）。它们不承载设计决定，但按字面规定属表外；建议 architect 在 §P1.7 增 1 行「定位常数」豁免并把注释措辞改准（1 行文档，无 CSS 改动）。若 Lead 认可「定位常数不算设计数值」的口径，M2 可降级为 nice-to-have。

其余判据全部通过：8 个设计数值逐一回指 `§P1.7 P1-1..P1-11` 行号一致；纪律 0 违规；四项在 live GUI 全部生效；回归全绿。四项本身的气质判定：**安静、不抢** ✓（时钟不像系统噪音、圆点不过大、2px 条不像告警条、输入卡线不抢）。

## 1. 实跑验证与结果

```powershell
cd D:\remove\dsh-nightcord-skin
python tools\gen_skin_css.py --check     # PASS：skin.css 139 条 = token-map
python tools\test_skin.py                # 26/26 PASS
python .team\reviewer\tools\probe_p1_live.py   # live 四项 computed（输出 out/p1-live.json）
python .team\reviewer\tools\probe_p1_edge.py   # idle/focus、窄窗、右键菜单边界（out/p1-edge.json）
python .team\reviewer\tools\map_p1_provenance.py  # 数值→§P1 行号（out/p1-provenance.json）
python .team\reviewer\tools\check_skin.py --skin-dir skin --repo . ...  # 见 §2（唯一 FAIL=-50% 定位常数）
python tools\dump_tokens.py --out .team\reviewer\out\tokens-p1-review.json --baseline shots\tokens-baseline-default.json
python tools\classify_residual.py .team\reviewer\out\tokens-p1-review.residual.json
```

| 检查 | 结果 | 关键数字 |
|---|---|---|
| 设计数值出处（§P1.7） | **PASS（8/8）** | `8px→P1-11(:394)`；`12px→P1-1(:384)`；`16px→P1-2(:385)`；`0.08em→P1-3(:386)`；`1px→P1-5(:388)`；`2px→P1-7(:390)`；`4px` 宽高`→P1-8(:391)`；颜色 `#857BA0` 走 token（P1-4）。builder 注释引用的 P1-1..P1-8/P1-11 与表行**一一对应**，无编号错位 |
| 表外数值 | **M2** | 6 个定位常数（50%/-50%/100%/border-radius 50%）不在 §P1 表；不承载设计决定 |
| 纪律 | **PASS** | `[class*=]` **0**；`rgba()/color-mix()/url()/@import/@font-face/@keyframes` **0**；`22px` **0**；死 token 名 **0**；`!important` 仍 **4**（P0 原有，无新增）；新规则 **0 个** `!important` |
| token 边界 | **PASS** | `skin.css` 139 条未变；patches 只有 P0 的 2 个逃逸舱 `--dsw-*` 声明（`--dsw-alias-hovercard-bg` / `--dsw-alias-toast-action`），**无新增 token 名** |
| 锚点 | **PASS（附风险）** | 14 种锚点全部 `data-*`：`data-conversation-header-corner` / `data-message-bubble` / `data-composer-card` / `data-row-key` / `data-chat-flow-kind` 等；live DOM 全部命中。均非 semantic-attrs 契约值（宿主内部 data 属性，当前 shell 稳定），与 P0 同口径 |
| 回归（token） | **PASS** | body **335** token、官方缺失 **0**、token-map 139/139 一致、**颜色语义残留 0**（非颜色 201：font 184/radius 12/corner-shape 2/focus-ring-width 2/backdrop-filter 1，允许项） |
| 回归（部署） | **PASS** | 仓库 `skin/` 与 `%USERPROFILE%\.dsh\skins\nightcord-at-25\` 逐字节一致（3 文件）；live `skinId=nightcord-at-25` |
| 行距 22px 未落地 | **PASS** | patches 全文 0 处 `22px`；`p1-lineheight-24/-22.png` 仅注入对比图；`§P1.5` 判「24px 保留」有据 |

## 2. live 四项实测（reviewer 独立取证，非采信 builder 截图）

| 项 | live 实测 | 判定 |
|---|---|---|
| 25:00 时钟 | `[data-conversation-header-corner]::before`：`content="25:00"`、`position:absolute`、`font-size:12px`、`line-height:16px`、`letter-spacing:0.96px`（=0.08em×12px）、`color:rgb(133,123,160)`=#857BA0、`font-variant-numeric:tabular-nums`、`margin-right:8px`；corner rect 28×28，时钟宽 33.28px，实际与按钮间距 8px；窄窗 1280 下时钟 x=1198.7–1232，标题右缘 536 → **无重叠** | PASS（静） |
| 输入卡底缘 | idle computed `border-bottom: 1px solid rgba(42,36,64,0.3)`（=border-l1@30%）；focus `rgb(136,68,153)`；宿主 `box-shadow` 三层**原样保留**；卡片 rect 774×114 与 P0 一致（无布局位移，截图 diff 仅在底缘行 y=857） | PASS（形态）；但 focus 色 **3.04:1 → M1** |
| 用户轮 2px | 用户气泡 computed `box-shadow: rgb(136,68,153) 2px 0 0 0 inset`，贴气泡左缘；整轮版对比图确认「线悬在空白沟」→ 气泡版取舍成立；长用户消息（9788px 气泡）时为同一条贴边竖线 | PASS |
| 成员 4px 点 | `::before` 4px×4px、`border-radius:50%`、`left:0`、行高仍 **32px**；实测 5 行颜色按 UUID 末位分组正确：`…4→#8888CC(真冬)`、`…1/…3→#BB6688(奏)`、`…8→#CCAA88(绘名)`、`…f→#DDAACC(瑞希)`；稳定、不按列表序 | PASS |
| 额外边界 | 会话行 `position:relative` 后，行「更多」菜单仍正常定位（rect 173,362,173×225、在视口内）→ 无 containing-block 回归 | PASS |

对比度（reviewer 静态复算，交叉 verifier）：时钟 #857BA0 / #120B22 = **4.87:1**（≥4.5 ✓）；成员四色 / sidebar #0B0814 = **5.07 / 6.08 / 9.13 / 10.10:1**（≥3 ✓）；用户轮条 #884499 / 气泡 #120B22 = **3.04:1**（≥3，刚过线，属装饰性身份条，保留）；focus 拟改 #9B6BFF / #120B22 = **5.42:1** ✓。

视觉截图判定（`shots/p1-clock.png`、`p1-composer-idle/focus.png`、`p1-user-turn.png`、`p1-user-turn-alt-flow.png`、`p1-member-dots.png`；局部放大见 `.team/reviewer/out/crop-*.png`）：
- 时钟 12px 灰紫、位于右上按钮左侧，**不像系统 UI 噪音**、不抢标题；
- 4px 圆点很小、低存在感，**不过大**；
- 气泡左缘 2px 条与气泡同色系、贴边，**不像告警条**；整轮版（alt-flow）已验证更差，取舍正确；
- 输入卡底缘线 idle 几乎静默、focus 才亮，符合「静默线」定义。

## 3. must-fix（fix 轮）

### M1 输入卡 focus 色对底对比度 3.04:1（视觉/可访问性）
- 位置：`skin/patches.css:169-171`（`:170` 的 `border-bottom-color: #884499`）。
- 问题：`#884499` 对卡片底 `#120B22` = **3.04:1**，刚贴 WCAG 非文字 3:1，无稳健余量；且 P0 已确定皮肤自有焦点语义色为 `--dsw-focus-ring-color`（#9B6BFF，P0 §1.4 因 #884499 只有 2.87:1 而弃用它做焦点环）。focus 是焦点态、不是选中态，用 #884499 语义也不准。
- 修改（Lead 已拍板）：`border-bottom-color: var(--dsw-focus-ring-color);`（解析为 #9B6BFF，**5.42:1**）。
- 配套：`docs/design-facts.md` §P1.2 表行（:334/:336）与 §P1.7 `P1-6`（:389）改为 #9B6BFF，并在 §P1 变更记录/差异记录写明「底稿 §7.2 原文 focus 亮 #884499；为避免 3.04:1 贴线，改用皮肤焦点语义 token #9B6BFF，5.42:1」；`tests`/像素图重测（idle 仍 rgba(42,36,64,.3)、focus 应 rgb(155,107,255)）。

### M2 「无表外数值」不成立：6 个定位常数不在 §P1.7（文档口径，不改 CSS）
- 位置：`skin/patches.css:133`（注释声明）与实现 `:148 right:100%`、`:149 top:50%`、`:150 translateY(-50%)`、`:199 top:50%`、`:200 translateY(-50%)`、`:203 border-radius:50%`（另 `:192/:198 left/position` 无单位）。
- 依据：`design-facts:396` 明确「P1 里不在上表的数值一律不许进 skin/」；task-9 判据 1「不能回指 §P1 具体行 = must-fix」。这 6 个值确实不在 `§P1.7`（P1-1..P1-11）。
- 处理建议（选一，**1 行文档即可**）：
  1. architect 在 `§P1.7` 增一行（建议编号 `P1-12`）：「`0 / 50% / 100% / translateY(-50%) / border-radius:50%`：标准化定位常数，不承载设计决定，分级【实现常数】，免于逐条出处」；
  2. 或 Lead 明确认可「定位常数不属设计数值」的口径，并让 builder 把 `patches.css:133` 改为「设计数值 P1-1..P1-11 全部有行；定位常数为标准布局常数」。
- 不改 CSS；若 Lead 判定属误报，M2 可降级 nice-to-have（请回一句口径即可）。

## 4. nice-to-have（7 条，均不阻塞）

1. **8px 依据措辞（design-facts:394 / P1-11）**：分级**诚实**——主依据写的是【自定，取宿主 8px 阶梯】（宿主 `gap:8px` 高频档 + `--dsw-radius-sm=8px`），refs 只作同量级旁证；但正文「图 06 图标↔标题间距/标题高 = 28/38 ≈0.74 → 12px 折算 ≈8.9px」属**跨组件旁证**，用「折算」略强，建议改「旁证」；另 28/38 的 28 取自包含式 bbox 边界（换排他口径是 29/38≈0.76），注明后更严谨。结论 8px 不受影响。
2. **`skin/patches.css:131-134` 头部措辞**：若 M2 走文档方案，同步把「无表外数值」改准（避免机械审查打脸）。
3. **证据截图重复**：`p1-clock.png` / `p1-member-dots.png` / `p1-user-turn.png` 三帧逐像素差仅 **44–45px**（同一屏），属重复帧；建议在 `p1.md` 标注「同帧覆盖三项」或补局部放大图，避免「五项证据」被高估。
4. **`tools/test_skin.py` 规则数说明文字**：写「P0 14 + P1 12（=26）」但实际 **24** 条（P1 新增 10 个块）；阈值 26 比实际宽 2，建议文案与阈值都改 24。
5. **25:00 由 CSS `content` 生成**：不进可访问性树、不可选中/复制；P1 装饰可接受，P2 README/文档注明「装饰性文本」。
6. **`.team/builder/p1.md §5` 过时**：仍写「目前仅 8px 待补」，`06a684a` 已补；建议更新交接文档。
7. **长用户消息边缘场景**：实测某轮 user 气泡高 9788px，2px inset 线同高；视觉上仍贴边、但很长，P1-8 动效/长消息回归时观察一次（非本任务阻塞）。

另：用户轮条 #884499 对气泡底也是 3.04:1（刚过 3:1），因其是底稿指定的装饰性身份条（不是焦点/操作指示），不判 must-fix；M1 修 focus 后不要顺手把这条也改掉（语义不同）。

## 5. 未覆盖 / 剩余风险

- **未做项**（不在 task-8 范围，builder 已声明）：P1-5 空态母题 SVG（.08 透明）、P1-6 代码块 diff 暗紫、P1-7 第三方面板、P1-8 动效；行距 22px 按 §P1.5 不采纳 ✓。
- **锚点脆弱性**：`data-conversation-header-corner`、`data-message-bubble`、`data-row-key` 为宿主内部 data 属性（不在 semantic-attrs 契约），升级后可能漂移；症状是「时钟消失/竖线消失/圆点消失」但不报错；已记入 P1 回归清单（升级后按 8 屏第 1/2/5 屏复测）。
- **focus 修复后**：需重拍 `p1-composer-focus.png` 并重跑对比度（verifier task-10 已含）。
- **窄屏**：1280 下时钟不重叠标题（已测）；更窄（如 1024）未测，P2 再看。
- 我的严格检查器 `check_skin.py` 唯一 FAIL 是 `-50%`（定位常数，即 M2 同源）——repo 版 `tools/check_skin.py` 不做 design-facts 出处校验，故 builder 的「PASS 0 error」在各自口径下都成立，不矛盾。

## 6. 证据文件

- 数值映射：`.team/reviewer/out/p1-provenance.json`（8 设计值 → §P1 行号；6 定位常数 MISS）
- live 实测：`.team/reviewer/out/p1-live.json`、`p1-edge.json`、`p1-live.png`、`p1-edge-1280.png`
- 回归：`.team/reviewer/out/tokens-p1-review.json` + `.residual.json`（颜色残留 0）
- 局部放大：`.team/reviewer/out/crop-clock.png`、`crop-userbubble.png`、`crop-sidebar-dots.png`、`crop2-composer-*.png`
- 工具：`.team/reviewer/tools/probe_p1_live.py`、`probe_p1_edge.py`、`map_p1_provenance.py`（均只读）

## 7. 最终判定

- **不通过**：M1（fix 轮改 focus 为 `var(--dsw-focus-ring-color)` + 文档差异记录）、M2（§P1.7 增 1 行定位常数口径或 Lead 明确豁免）。
- 修完重跑 `probe_p1_live.py`（focus 应为 rgb(155,107,255)，idle 仍 rgba(42,36,64,.3)）、`gen_skin_css --check`、`test_skin.py`、`dump_tokens` 残留 0 即可回归；四项视觉与气质本身**判定通过**。

---

## 8. 修复轮复审（task-13，2026-11-27）→ **PASS**

> 复审对象：builder `e90785f`（M1 CSS + ②④⑥ 收尾 + 重拍）与 architect `aefc8a2`（design-facts v2.2：focus 归一 + P1-12 豁免 + 偏差记录）。HEAD=`aefc8a2`，工作区干净。
> 方法：只读复核 diff、live computed/像素、程序化数值映射、回归命令；不改 skin/tools/docs。

### 8.1 M1（focus 对比度）—— 闭环 ✅

| 检查 | 证据 |
|---|---|
| 实现 | `skin/patches.css:170-175`：`:focus-within { border-bottom-color: var(--dsw-focus-ring-color); }`，注释写明「底稿 §7.2 #884499 仅 3.04:1 → 改 #9B6BFF 5.42:1」并引 §P1.7 P1-6 |
| live computed（blur 后读 idle、focus 后读 focus） | idle = `rgba(42,36,64,0.3)`（=border-l1@30%，不变）；focus = **`rgb(155,107,255)`**（=#9B6BFF）|
| 对比度 | #9B6BFF / #120B22 = **5.42:1**（≥ UI 3:1，且高于旧值 3.04:1） |
| 宿主阴影 | focus 时 box-shadow 仍是宿主三层：`rgba(42,36,64,.45) 0 0 0 .5px, rgba(0,0,0,.03) 0 4px 16px, rgba(0,0,0,.03) 0 0 24px`（未被覆盖） |
| 截图像素 | 重拍 `shots/p1-composer-focus.png` 第 857 行 732px = **(155,107,255)**；`p1-composer-idle.png` 同行 = (25,18,42)，与旧一致 |
| 文档 | §P1.2 focus 行（:334）= #9B6BFF +「底稿 §7.2 的 #884499 偏差」记录；§P1.7 P1-6（:389）= #9B6BFF【有据·fix】；文首版本 v2.2（:3）、变更记录 v2.2（:422） |

### 8.2 M2（定位常数口径）—— 闭环 ✅

| 检查 | 证据 |
|---|---|
| 注释措辞 | `skin/patches.css:131-135` 不再写「无表外数值」：改为「P1 设计数值全部有 §P1.7 出处（P1-1..P1-11）；定位/形状常数…见 §P1.7 **P1-12 豁免行**」 |
| 文档行 | `docs/design-facts.md:395` 新增 **P1-12**：`position:absolute/relative`、`right:100%`、`left:0`、`top:50%`、`translateY(-50%)`、`border-radius:50%` = 实现机制、不算设计数值；并明写「豁免范围仅限定位/形状常数：底/线/色/尺寸/间距仍按其他行」 |
| 程序化映射 | `map_p1_provenance.py`（base `p0-v0.1.0`）重跑：**14/14 非 token 数值全部命中 §P1，0 未命中**；6 个常数→`:395`（P1-12）：`right:100%`(:149)、`top:50%`(:150,:203)、`translateY(-50%)`(:151,:204)、`border-radius:50%`(:207)；`position:absolute`(:148,:201)/`position:relative`(:143,:196)/`left:0`(:202) 亦在 P1-12 列举范围内 |
| 豁免范围评估 | P1-12 比原报的 6 个常数多收 `position:*` 与 `left:0`，均为实现机制、不含尺寸/间距/颜色；按 Lead 口径**可接受**，不建议再扩 |

### 8.3 ②④⑥ 收尾

- **② `:133` 措辞** ✅：见 8.2（已指向 P1-12，不再称「无表外数值」）。
- **④ `test_skin.py` 规则数文案/阈值** ✅：实测输出「patches.css 规则数 24 ≤ 24（P0 14 + P1 10：时钟 2 / 输入卡 2 / 用户轮 1 / 成员点 5）」；26/26 PASS。
- **⑥ `p1.md` 更新** ⚠️ 部分：新增 §6「fix 轮记录」与局部放大证据说明（`p1-clock-zoom.png`、`p1-member-dots-zoom.png` 已存在）；但旧段落仍是历史文字——`p1.md:4`「task-8 临时值」、`:47-48`「只有 8px 待补」、`:81`/`:94`「待 Lead/architect 定 M2 口径」。**不阻塞**（M1/M2 已闭环、交接文档已有 §6 新记录）；建议顺手把这几行改为「已入 §P1.7 P1-11/P1-12」以免后人误读。

### 8.4 回归（全绿）

| 命令 | 结果 |
|---|---|
| `tools/check_skin.py --skin skin` | **PASS**（0 error；2 条允许 warning = P0 逃逸舱 2 个白名单外名） |
| `tools/gen_skin_css.py --check` | **PASS**（skin.css 139 条 = token-map，未动） |
| `tools/test_skin.py` | **26/26 PASS**（含新阈值 24） |
| `tools/dump_tokens.py --baseline` + `classify_residual.py` | body 335 / 官方缺失 0 / 变化 140 / 残留 201（font 184/radius 12/corner-shape 2/focus-ring-width 2/backdrop-filter 1）；**颜色语义残留 0** |
| 部署一致性 | 仓库 `skin/` 与 `%USERPROFILE%\.dsh\skins\nightcord-at-25\` 3 文件 SHA256 全同 |
| 约束 | 未新增 `--dsw-*`（仍 2 个 P0 逃逸舱）、`!important` 仍 4、`[class*=]` 0、`22px` 仍 0、无 rgba()/color-mix()/url()；改动仅 focus 1 行 + 注释 + test/证据 |

### 8.5 复审结论

**PASS**。M1（focus 归一 #9B6BFF，5.42:1、live/像素/docs 三处一致）与 M2（P1-12 豁免行 + 注释指向、14/14 数值可回指）闭环；②④收掉；⑥ 仅交接文档旧段文字未清（nice-to-have）；回归全绿。**无新增 must-fix。**
