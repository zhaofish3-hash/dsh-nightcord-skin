# P1 / P2 计划 · DSH「25时、Nightcord见。」皮肤

> 2026-11-27 · lead 起草 · P0 完成后再动
> 依据：底稿 FEASIBILITY §7.2/§7.3、START-PROMPT §6、refs/sekai/README.md、refs/themes/README.md
> 原则：P0 是「把颜色换对」；P1 才是「像 25ji」。每个 P1 项都必须能回指 refs 某张图或 design-facts 某个值。

---

## P1 细节皮（预计 +0.5–1 人日，纯 CSS patches + 自绘 SVG）

### P1-1 `25:00` 时钟母题（最高优先级）
- 落点：品牌行（左上 logo 行）右侧 / 侧栏顶部 / 空态中央。
- 做法：`body [data-slot='brand']::after`（或实测锚点）+ `content:'25:00'`，`font-variant-numeric: tabular-nums`，颜色 `--dsw-alias-label-caption` 一档。
- 依据：底稿 §2.3-6「母题：25:00 时间戳」；ppt-25ji 已用同一素材。
- 验证：截图里「25:00」在 1440×900 下不挤占新会话按钮；对比度 ≥ 4.5:1（caption #857BA0 on bg-1 4.87:1 已够）。
- 风险：品牌行锚点若变更（`[data-slot='brand']` 不存在）→ 换 `[data-dsh-frame]` 内第一个 header；不写哈希类名。

### P1-2 用户轮左缘 2px 信号条
- 做法：`body [data-chat-flow-kind='user']` 或用户消息容器 `border-left: 2px solid #884499`，只给用户轮；宽度 2px 来自 design-facts「线 2px」档。
- 依据：底稿 §7.2；Discord 无此元素 = 25ji 的「单点高饱和」落点。
- 验证：长对话截图里每轮用户消息可定位；助手轮不加任何装饰（patches 已有 transparent 规则）。

### P1-3 成员身份做「点」
- 成员色：KE（奏）#BB6688 / 雪（真冬）#8888CC / えななん（绘名）#CCAA88 / Amia（瑞希）#DDAACC。
- 只做「点」：会话标题前 4px 圆点 / 侧栏会话项左缘 2px / 成员名文字色；禁止大面积色块。
- 分配口径：按「会话主模型或会话标题」轮转不合适 → 改为**按会话 ID 哈希轮转**（稳定、不随模型变），并在 README 说明这是装饰映射，不是角色归属。
- 依据：底稿 §2.3-5「成员色只做点」；refs/sekai 通话帧「身份靠框色+名字」。
- 验证：截图拿给不认识 PJSK 的人看，应感觉「有身份标记」但仍然是低饱和。

### P1-4 输入卡：底缘 1px 静默线，focus 亮 #884499
- 做法：`[data-composer-card]` 底缘 `1px solid --dsw-alias-border-l1`，`:focus-within` 换 `#884499`。
- 依据：底稿 §2.3-2「线细」；Discord 输入条的结构（refs/discord/07）改成更安静的版本。
- 验证：空闲/聚焦/多行三态截图各一张。

### P1-5 空态：`04_empty_sekai.svg` 降透明 + 一行 25:00
- 做法：`[data-phase]`/空会话 hero 区背景 `background-image: url(assets/empty-sekai.svg)`，`opacity: .06–.10`（数值待 design-facts 定），中央一行 `25:00`。
- 素材：`D:\remove\ppt-25ji\assets\svg\04_empty_sekai.svg`（17KB，自绘，可分发）。
- 依据：底稿 §7.2；「空 SEKAI」设定（§2.1「寂静且空无一物、无机」）。
- 验证：空会话截图（P0 八屏第 1 屏），空而不空、有微光。

### P1-6 代码块 / diff 暗紫
- 皮肤中心已把 `--shiki-background` 代绑到 `--dsw-alias-markdown-code-block`，P0 已生效；P1 补：diff 的 `--dsw-alias-markdown-code-diff-*` 若白名单外走 patches；代码块边框用 `--dsw-alias-border-l1`，圆角 `--dsw-radius-md`。
- 依据：refs 无参考 → design-facts「自定」条目。

### P1-7 第三方面板补锚点
- 对象：`dsh-better-sidebar` / `dsh-context` / `dsh-knowledge`。
- 做法：先实测三面板的 DOM 锚点（`[data-dsh-plugin]` 或包内 `data-*`），只补「掉色到默认蓝黑」的元素；补不动就保持中性灰（底稿 R3 可接受）。
- 验收：三面板截图各一张，与主界面同色温。
- 风险：第三方升级锚点漂移 → 规则集中在 patches 的「第三方」节，注释写插件名 + 版本。

### P1-8 动效/质感
- 只做「有渐隐、无弹跳」：hover 底色过渡 120ms（design-facts 定值）；不做缩放、不做发光。
- 依据：refs 画面「纯平、无高光」；底稿 §2.1「不要玻璃拟态重高光」。

---

## P2 完整皮（预计 +2–4 人日）

### P2-1 light 版（不许反色）
- 基调：「空 SEKAI」苍白——底 `#F5F5F9` 不是纯白，文字深墨紫 `#2A2440` 系；
- 方法：另写 light 块（`body:not([data-ds-dark-theme])` 或皮肤中心 light/dark 双份 stylesheet，按契约实测）；
- 验收：WCAG ≥ 4.5:1；截图与 dark 并排，应像「同一间房间开了灯」，不是底片反色（底稿 R7）。

### P2-2 四张 preview
- 明/暗 × 空态/长对话，1440×900，Playwright 脚本产出（tools/gui_shot.py 扩展），存 `preview/light.jpg`、`preview/dark.jpg`（schema 必填两字段，PNG 需转 JPG）。

### P2-3 README + 署名 + 非官方声明
- `skin/README.md` + `README.zh.md`；BSD-3 底座署名（NOTICE 已有）、25ji 同人声明、素材出处（自绘 SVG/纯几何）、attribution 字段。
- 版权红线（底稿 R8）：不引入官方立绘、logo、游戏截图、Discord 品牌元素。

### P2-4 可选上架
- provenance 流程另议（需 git 仓库公开 + 工坊提交）；不上架则只交付目录，用户拷目录即可复现。
- 上架前必须把 refs/ 与 shots/ 排除（已在 .gitignore），确认 dist 里无第三方素材。

---

## P1/P2 通用验证矩阵

| 阶段 | 机器可查 | 人工判据 |
|---|---|---|
| P1 | dump_tokens 残留 0；对比度 ≥ 4.5:1（正文）/ ≥ 3:1（大字图标）；check_skin 0 error | 三屏（空会话/长对话/代码块）截图 → 「安静、深夜、有点空」；25:00 与成员点存在但不抢 |
| P2 | light 版对比度；双主题 dump 都无默认蓝 | 明暗并排像同一间房；四张 preview 可当商店图 |

## 依赖与顺序建议
1. P1-1（时钟）+ P1-4（输入线）先做：改动小、气质收益最大。
2. P1-5（空态图）需要把 SVG 放进 `skin/assets/` 并通过契约（相对路径、无远程 URL）。
3. P1-2/P1-3 一起做（都改消息轮/会话项），一次回归。
4. P1-7 最后做（第三方面板最易碎）。
5. P2 等 P1 冻结后再开，避免 light 版返工。
