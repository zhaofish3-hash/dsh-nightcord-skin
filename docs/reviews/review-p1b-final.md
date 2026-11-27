# P1 第二批轻量复审交接 · task-3（N9 收尾增量 + 文档口径）

> 负责人：reviewer · 复审时间：2026-11-27
> 对象：`50eee43`（P1 批次2 初始实现）→ `b67bb8c` 的增量；重点 `87acdbd`（N9 收窄/回退）、`8c35fcb`（注释校正）、`b67bb8c`（docs v2.4.2），N1/N4/N5/N6 抽查
> 评审对象 HEAD：`b67bb8c`（工作区干净；部署副本与仓库 `skin/` 4 文件 SHA256 全同）
> 依据：task-3 判据、`docs/design-facts.md` v2.4.2 §P1.9 / §P1.7 P1-15 / §P1.12、上一轮全量评审 `.team/reviewer/review-p1-b2.md`（PASS）
> 方法：只读（静态工具 + live computed + 源码/diff 对照）；live GUI `http://127.0.0.1:59165`（`DSH_GUI_URL`），skin=`nightcord-at-25`、dark

## 0. 结论

**通过（PASS）。must-fix = 0；nice-to-have = 3（注释/文档精度级，均不阻塞）。**

N9 已把过渡作用面从全局 `body button` 收窄到 `[data-composer-card='true'] button`、回退 `[role='menuitem']`；live 实测 bottom-toggle 回到宿主 `background, color` / `0.3s` / `cubic-bezier(0.4, 0, 0.2, 1)`（关键修复信号），composer 4 按钮 120ms ease-out、session 行/span 120ms、menuitem 宿主 `all 0s`、composer 之外误伤 0；`prefers-reduced-motion: reduce` 新 context 下全部 0s；干净会话 console 0；静态/纪律/token 回归全绿；docs v2.4.2 与实现及 builder 矩阵逐条对齐，无「均不覆盖」类错误说法，「菜单项动效未做」保留，版本号/变更记录一致。

## 1. 实跑验证

```powershell
cd D:\remove\dsh-nightcord-skin
python tools\check_skin.py --skin skin          # PASS 0 error（2 条允许 WARN=逃逸舱）
python tools\test_skin.py                       # 28 通过 / 0 失败；规则数 34 ≤ 34
python tools\gen_skin_css.py --check            # PASS，skin.css 139 条 = token-map
python tools\dump_tokens.py --out .team\reviewer\out\tokens-p1b-final.json --baseline shots\tokens-baseline-default.json
python tools\classify_residual.py .team\reviewer\out\tokens-p1b-final.residual.json   # 颜色语义残留 0（exit 0）
python .team\reviewer\tools\probe_p1b_final_n9.py       # live 独立探针（只读 + 浏览器内临时 CSSOM 实验）
python .team\reviewer\tools\probe_p1b_final_buttons.py  # 全按钮普查
```

| 判据 | 结果 | 关键数字 |
|---|---|---|
| 静态契约 | PASS | `check_skin` 0 error（2 条既有 WARN=逃逸舱）；`gen_skin_css --check` 139 条 = token-map |
| 单测 | PASS | `test_skin` **28/28**；规则数 **34 ≤ 34**、`!important` **4**、`[class*=]` **0**、url 白名单仅 `assets/empty-sekai.svg` |
| 纪律 | PASS | 无新增 `--dsw-*`（仍 2 条 P0 逃逸舱）；无 rgba()/color-mix()/@import/@keyframes；`url()` 只有 `assets/empty-sekai.svg` |
| token 回归 | PASS | body **335** / 官方缺失 **0** / 比较 341 · 变化 140 · 残留 201；`classify_residual` → `[color] 0 / [noncolor] 201 / [unknown] 0`，**颜色语义残留 0** |
| 部署一致性 | PASS | 仓库 ↔ `%USERPROFILE%\.dsh\skins\nightcord-at-25\` **4 文件 SHA256 全同**；live `data-dsh-skin=nightcord-at-25`、dark |
| commit 面 | PASS | `87acdbd` 只动 `skin/patches.css`+`tools/test_skin.py`；`8c35fcb` 仅注释；`b67bb8c` 仅 `docs/design-facts.md`；`skin/skin.css`/`skin.json`/`assets/` 零变更 |

## 2. live computed（reviewer 独立探针，非采信 builder）

| 检查项 | 期望 | 实测 |
|---|---|---|
| `[data-dsh-bottom-toggle]`（N9 哨兵） | 宿主 `background, color` / 0.3s / cubic-bezier(.4,0,.2,1) | ✅ `background, color` / `0.3s, 0.3s` / `cubic-bezier(0.4, 0, 0.2, 1)`（hero 与会话页一致） |
| composer 4 按钮 | 120ms ease-out 三属性 | ✅ 加文件/访问模式/选模型/发送：`background-color, border-color, color` / `0.12s ×3` / `ease-out ×3` |
| session 行 + 行内 span | `background-color, color` 120ms ease-out | ✅ `background-color, color` / `0.12s, 0.12s` / `ease-out, ease-out` |
| `[role='menuitem']`（账号菜单 3 项） | 宿主 `all 0s` | ✅ `all` / `0s` / `ease` |
| 皮肤 CSSOM 过渡规则 | 无 `body button`/`[role='menuitem']` | ✅ 去重后恰 **3 条**：session 行、composer 按钮、@media reduce 组；越界规则 0 |
| reduced-motion（**新 context**，`matches=true`） | session/composer duration 0s | ✅ 全部 `property:none` / `duration:0s` |
| 干净会话 console | error 0 | ✅ 初始/hero/「凌晨一点空房间对话」（flowCount 26）均 `[]`；badResponses/pageErrors `[]`（未开旧 PPTX 会话） |
| 归因实验 | 复现根因 + 现状无外溢 | ✅ 注入 WIP 全局 `body button` → bottom-toggle 变 120ms（复现）；删皮肤 3 条规则 → bottom-toggle 仍 0.3s、发送回 `background-color .1s`、其余回 `all 0s`、session 行回 `all 0s` |
| 全按钮普查 | composer 外误伤 0 | ✅ hero 57 = 52 `all 0s` + 4 composer + 1 toggle；会话页 74 = 66 `all 0s` + 3 turn-process（宿主 `color .1s`）+ 1 toggle + 4 composer；composer 外命中 120ms = **0** |

## 3. 文档口径对齐（v2.4.2 ↔ patches §21 ↔ builder 矩阵）

| 位置 | 判定 |
|---|---|
| `design-facts.md:487` §P1.9 作用范围（会话行含 span + `[data-composer-card='true'] button` 4 个；`body button` 已回退；实现 `87acdbd`/注释校正 `8c35fcb`/初版 `50eee43`） | ✅ 与实现及本次实测一致 |
| `:491` 「菜单项动效未做（无 `[role='menuitem']` 规则）」 | ✅ 保留，`patches.css` 无该规则 |
| `:493-496` 作用面细节（bottom-toggle 回宿主；唯一保留替换=发送按钮 `.1s`→120ms；证据指向 builder §1–§2 / `n9-matrix.json`） | ✅ 与 builder 矩阵及本次实测一致 |
| `:401` §P1.7 P1-15（会话行 + composer 按钮；其余回宿主默认；菜单项未做） | ✅ |
| `:587-592` §P1.12 新增 CSS 级联风险（`transition` 整体替换 + N9 实测 + 最终作用面 + 升级回归检查） | ✅（仅措辞精度见 N1） |
| `:3` 文首 / `:652` 变更记录 v2.4.2（三项：收窄、menuitem 回退、§P1.12 小节；含 commit hash） | ✅ 版本号与变更记录一致 |
| 全文「均不覆盖」类错误说法 | ✅ 已清除（`8c35fcb` 收口） |
| builder 矩阵数字（`p1b-n9.md:43-94`、`n9-matrix.json`） | ✅ 与本次独立实测逐项吻合（含无规则基线） |

## 4. N1 / N4 / N5 / N6 抽查

- **N1** ✅ `skin/patches.css:277` `top: calc(100% + 8px)`；全文无 `margin-top` 残留；`design-facts:397`（P1-12）、`:453`（§P1.8）文字一致。
- **N4** ✅ `patches.css:7-13` 纪律注释已补 §P1 / §P1.7 P1-1..P1-15、锚点清单与 P1-5 url 例外。
- **N5** ✅ `patches.css:236-239` 批次块头改为 task-15/`50eee43`/v2.3；「复符合」错字已清，全文无「进行中/随后补」。
- **N6** ✅ `.team/builder/p1b.md:17`、`:90` 已指向 `p1b-hero-contain-compare.png`；仓库 `shots/p1b-hero-contain-compare.png` 存在（109,417 B，`0ca39b5` 入库）。

## 5. must-fix

**无。**

## 6. nice-to-have（3 条，均不阻塞）

1. **§P1.12 机制句 specificity 数字通例化**（`docs/design-facts.md:589`）：`(0,1,3)` 只对应 N9 前 `body button`；当前两条命中规则 scope 后为 `body [data-row-key^='session:']` **(0,2,2)**（span 变体 (0,2,3)）、`body [data-composer-card='true'] button` **(0,2,3)**。结论（整体替换、高于宿主单类 (0,1,0)）不变；建议改举例式表述。
2. **§21 注释括注挂错组**（`skin/patches.css:307-308`）：注释把「侧栏/头部/右栏/turn-process（宿主 `color .1s`）」写在一起；实测侧栏/头部（右栏未挂载）为宿主 `all 0s`，仅 turn-process 为 `color .1s`（`design-facts.md:494` 的写法是准确的）。纯注释修正，不动行为。
3. **交接文档版本号（历史快照，可不改）**：`docs/HANDOFF-P1.md:5`、`:45` 仍引 design-facts v2.4.1（暂停点快照，写于 `0d589d8`），不算口径矛盾；如收尾要求交接文档跟最新版可顺手更新/标注「快照」。

## 7. 未覆盖 / 交 verifier 重点

- 未复测多分辨率/DPR 与右栏按钮（上轮已覆盖、N9 无几何变更，风险低；右栏本轮未挂载）。
- N1 仅源码级核对；hero 25:00 计算后视觉等价（上轮实测标题底+8px），未重跑像素。
- reduced-motion 新 context 未打开菜单，menuitem 归宿主默认，风险可忽略。
- **verifier（task-17）重点复测**：bottom-toggle computed 必须仍为宿主 `background, color` / `0.3s` / `cubic-bezier(0.4, 0, 0.2, 1)`（N9 回归哨兵）；composer 外 `all 0s` / turn-process `color .1s`；menuitem `all 0s`；reduce 新 context 下 session 行/composer 0s；干净会话 console 0；token 颜色残留 0。

## 8. 证据文件

- 完整报告：`.team/reviewer/review-p1-b2-final.md`
- live 探针：`.team/reviewer/tools/probe_p1b_final_n9.py`、`probe_p1b_final_buttons.py`（只读）；原始 `.team/reviewer/out/p1b-final-live.json`、`p1b-final-buttons.json`；截图 `p1b-final-{hero,conv,reduced}.png`
- token 回归：`.team/reviewer/out/tokens-p1b-final.json` + `.residual.json`
- 对照证据：`.team/builder/p1b-n9.md`、`n9-matrix.json`、`n9-live-final.json`；architect `b67bb8c`

## 9. 最终判定

**PASS**。N9 收窄/回退 live 实测全部符合 docs v2.4.2 口径，静态/纪律/token 回归全绿，N1/N4/N5/N6 闭环；3 条 nice-to-have 为注释/文档精度级，交 fix 轮或收尾顺手处理，**不阻塞 P1 第二批收尾与 verifier 最终验收**。
