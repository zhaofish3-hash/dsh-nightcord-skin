# P1 验收报告（第一批：时钟 / 输入卡线 / 用户轮条 / 成员点）

> 2026-11-27 · lead 起草（verifier 结论回填后定稿）
> 范围：P1-1 25:00 时钟、P1-4 输入卡底缘静默线 + focus、P1-2 用户轮 2px 信号条、P1-3 成员色圆点；行距 24/22 对比（22 不落地）
> 规格依据：`docs/design-facts.md §P1`（v2.2，值 → 图号/像素/宿主 token 出处）

## 0. 一句话结论

四项细节全部上屏且可追溯：每个设计数值都回指 §P1.7 表（14/14 非 token 数值 0 表外），focus 线改用皮肤焦点 token #9B6BFF（5.42:1），无新增 token / 无哈希类名 / `!important` 无新增；reviewer P1 评审 → 2 must-fix → 修复轮 → 复审 PASS。verifier 最终验收结论见 §4。

## 1. 本轮改了什么（commit）

| commit | 内容 |
|---|---|
| `bc0d4f7` | P1 四项实现（patches 第 14–17 节）+ 行距对比证据 |
| `95c6ef9` | patches 注释对齐 design-facts v2.1 |
| `06a684a` | design-facts v2.1（P1-11 8px 间距、落点措辞、实现口径入表） |
| `e90785f` | fix：focus 线改 `var(--dsw-focus-ring-color)`（#9B6BFF 5.42:1）、P1-12 注释、证据重拍、test 阈值 24 |
| `aefc8a2` | design-facts v2.2（focus 值归一 + 底稿 §7.2 偏差记录 + P1-12 定位常数豁免） |

## 2. 四项实现口径与依据

| 项 | 实现 | 依据 |
|---|---|---|
| 25:00 时钟 | `[data-conversation-header-corner]::before`，绝对定位 `right:100%`、距按钮 8px；12px/16px、0.08em、tabular-nums、`--dsw-alias-label-caption` | §P1.7 P1-1..P1-4、P1-11 |
| 输入卡底缘线 | `[data-composer-card='true']` `border-bottom:1px solid var(--dsw-alias-border-l1)`（不覆盖宿主三层阴影）；`:focus-within` 换 `var(--dsw-focus-ring-color)` | §P1.7 P1-5/P1-6；focus 与底稿 §7.2 偏差记录见 §P1.2 |
| 用户轮信号条 | `[data-chat-flow-kind='user'] [data-message-bubble]` `box-shadow: inset 2px 0 0 #884499` | §P1.7 P1-7；整轮版对比图 `p1-user-turn-alt-flow.png`（未采用） |
| 成员点 | `[data-row-key^='session:']::before` 4px 圆点，按 UUID 末位十六进制 0-3/4-7/8-b/c-f 分四色 | §P1.7 P1-8、§1.5 成员色；稳定哈希、非角色归属 |

定位/形状常数（`position:*`、`right:100%`、`left:0`、`top:50%`、`translateY(-50%)`、`border-radius:50%`）按 §P1.7 **P1-12 豁免**（实现机制，不承载设计决定）。

## 3. 证据（仓库内）

- 全页：`shots/p1-clock.png`、`p1-composer-idle.png`、`p1-composer-focus.png`、`p1-user-turn.png`、`p1-member-dots.png`
- 放大：`shots/p1-clock-zoom.png`、`p1-member-dots-zoom.png`
- 对比/未采用：`shots/p1-user-turn-alt-flow.png`
- 行距对比：`shots/p1-lineheight-24.png` / `p1-lineheight-22.png`（22 未写入 CSS，design-facts §P1.5 记「量不出→不采纳」）
- token 快照：`shots/tokens-p1-final.json`

## 4. 独立验收（verifier，已回填）

**结论：PASS（0 must-fix / 0 required-fail）**，`check_p1.py --iter r3` = pass 22 / fail 0 / warn 0，被测 HEAD `aefc8a2`，active 未动，console error 0。完整报告 `docs/reviews/verifier-p1.md`。

| 项 | 实测 |
|---|---|
| 25:00 | content="25:00"、12px/16px、字距 0.96px、tabular-nums、#857BA0，对侧栏底 5.04:1 |
| 输入卡 idle | 1px `rgba(42,36,64,0.3)`（border-l1@30%）；宿主三层阴影（4 层）原样 |
| 输入卡 focus | 1px `rgb(155,107,255)` = `--dsw-focus-ring-color`（token 匹配），对卡片底 #120B22 5.42:1 |
| 用户轮 | 气泡 `inset 2px 0 0 #884499`，特写图确认线贴内容左缘、不像告警条 |
| 成员点 | 4px、四色全出、UUID 末位哈希 0 失配、行高仍 32px；4x 放大四色可辨（真冬 240° vs 瑞希 320°） |
| 成员色对比 | 对 #0B0814 底：5.07 / 6.08 / 9.13 / 10.10，全 ≥3:1 |
| 回归 | body 335 / 官方缺失 0 / 颜色语义残留 0；token 对比度 required-fail 0（40 配对） |
| 边界 | 1280×800 与 1920×1080 输入卡 focus 均不溢出 |
| 长文本 | 12 行草稿：卡高 355px 在视口内、无横向溢出、无内部截断（scrollH=clientH=292），清理后恢复 |
| 行距 | 24px 保持、22px 未进 CSS（差异像素 0.39%，可辨） |

受影响屏重拍：`shots/p0-{2,4a,4b,5}-dark-p1.png`（无新掉色）。

剩余风险（不阻塞）：① 时钟依赖 `[data-conversation-header-corner]` 锚点，宿主升级可能静默消失（回归看头部）；② 4px 原尺寸下真冬/瑞希属"凑近可辨"；③ 长文本只测到 12 行；④ 行距 22px 未采纳；⑤ 亮色沿用 P0「不崩」结论未单独重测。

## 5. 已知项（P1 后续批次）

- P1-5 空态 `04_empty_sekai.svg`（要动 `skin/assets/` + manifest）
- P1-6 代码块/diff 暗紫
- P1-7 第三方面板（better-sidebar / context / knowledge）补锚点
- P1-8 微动效（120ms 渐隐，不做弹跳/发光）
- 行距 22px：用户未拍板，保持 24（有据）
