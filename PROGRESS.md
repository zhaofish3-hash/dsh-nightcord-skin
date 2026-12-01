# PROGRESS · DSH「25时、Nightcord见。」皮肤

> 本文件记决策、阶段状态、commit hash。细节见 `docs/`，历史见 git log。
> 皮肤 id 固定 `nightcord-at-25`；P0 = 暗色配色皮，纯资产目录，零构建。

## 一、决策（已拍板）

| 日期 | 决策 | 理由 |
|---|---|---|
| 2026-11-27 | 主强调色 `#884499`（官方组合色），只给选中态/徽标/当前项；`#9B6BFF` 降级为 hover/发光辅助，不同时大用 | 官方辨识度；底稿 §2.2 与 refs/themes 结论一致 |
| 2026-11-27 | P0 只做暗色（dark-only），light 放 P2 | 工期与气质优先；「凌晨一点」是暗的 |
| 2026-11-27 | 底座 = observatory（BSD-3, css-only, 236 token, patches 1 个 `[class*=]`） | 底稿 §5 首选：语义锚点齐全、母题（刻度）与 25:00 同构 |
| 2026-11-27 | 不读浏览器 cookie、不追官方 8 小时视频；按 ぷちセカ 两帧定形态 | 用户授权边界 + YouTube bot 校验挡死；design-facts 标「自定，无像素依据」 |
| 2026-11-27 | 皮肤 id 固定 `nightcord-at-25`，不复用任何工坊皮肤 id | 底稿 R5 |
| 2026-11-27 | 只加载皮肤中心，`dsh-bloom-theme` 让位（临时禁用，可恢复） | 底稿 R4，两个主题抢 token |
| 2026-11-27 | **token 口径（architect 拍 B+）**：skin.css 只声明 335 白名单内名字；保留底座 97 个白名单内名 + 补齐 39 个底座漏掉的官方 token（link/illustration/menu-icon/settings-card/turn-trigger/toast-label/tooltip-key-bg/state-done·idle/code-diff/file-diff/bg-layer-4/bg-document/label-error·shimmer/switch-thumb/menu-group-header-fill/onboarding-4/focus-ring-color）= **136 个唯一名，单 `:root` 块**；底座 19 个 legacy 全删（architect 在 app.asar 实测 0 命中，现行 shell 不消费）；官方现行但 335 快照没有的 2 个名（`--dsw-alias-hovercard-bg`→#1B1030、`--dsw-alias-toast-action`→#B98BC9）放 patches.css `body{}`；不补 tooltip-label | 白名单硬边界 + P0「无残留默认蓝」；color-mix 兜底只覆盖 5 组，补不到的那批必须显式给值 |
| 2026-11-27 | **git 拓扑（Lead 拍板）**：`D:\remove\dsh-nightcord-skin\` 独立 git 仓库；父仓库由 Lead 处理；本仓 `.gitignore` 排除 `refs/`（只内部分析、不进分发） | 父仓库忽略 `*.png/assets//preview/`，会吞皮肤资产 |
| 2026-11-27 | patch 里不走 `[class*=]` 哈希类名，优先 `[data-*]` 语义锚点 | 底稿 R2 |
| 2026-11-27 | **P2 明暗双主题（Lead 拍板）**：同一皮肤单 stylesheet，`:root` = light（`#F5F5F9` 苍白淡紫底、深墨紫字 `#2A2440`，不许反色）+ `body[data-ds-dark-theme]` = dark；成员色 light 变体 **A**（`#B14A70/#6B6BB8/#A67A3F/#B26B9B`）；focus 保留 `#9B6BFF`（3.05–3.53 过 3:1）；hero 底纹 light α **.30** / dark **.08**；代码块 **方案 B**（两主题同深底 + 官方 dark shiki 9 色，light 读作「屏幕」）；manifest `preview` = 空态一对；README 放 `skin/` + 仓库根 | 用户拍板「开灯不反色」；角色不变、最小偏差；沿用 P1「语法色不映射」 |
| 2026-11-27 | **P2 例外口径**：toast/tooltip/hovercard 两主题保持深底（官方静态浅色标签，浅底不可读）；light 下代码块 banner 标签/图标由 patches 钉 `#EDEAF7`/`#C9C2DC`（锚点 `[data-code-block-banner='true']`） | 机制约束 + 实测对比度（banner 2.13/3.47 → 11.5/16.64） |

## 二、阶段状态

- [x] **P0 暗色皮（tag `p0-v0.1.0`）**：skin.css 139 条（单 `:root`）/ body **335** / 官方缺失 **0** /
      颜色语义残留 **0** / WCAG 42 组 required-fail 0；8 屏证据 `shots/p0-1..8-dark-6.png`；验收 `docs/p0-acceptance.md`
- [x] **P1 第一批**（25:00 时钟 / 输入卡底缘+focus / 用户轮 2px / 成员 4px 点 / 行距 24 保持）：
      verifier PASS 22/22（fail 0 / warn 0）；`docs/p1-acceptance-batch1.md`
- [x] **P1 第二批**（空态母题 + hero 25:00 / 微动效含 N9 / shiki 前景）：实现 `50eee43`、N9 `87acdbd`；
      reviewer 轻量复审 PASS（must-fix 0）；verifier 最终验收 **A–J 全过**（pass 31 / fail 0 / warn 0）；
      `docs/p1-acceptance-batch2.md`
- [x] P1-6（shiki 只补前景、语法 9 色不映射）/ P1-7（第三方面板审计「无需补丁」）闭环；**P1 整体收口**
- [ ] **P2**（light 版 `#F5F5F9` 苍白基调 / 4 张 preview / README + 非官方声明 + attribution）——
      未开始，范围待用户确认
- [x] **P2 明暗双主题（v0.2.0）**：`:root` light 139 + `body[data-ds-dark-theme]` dark 139（单文件、字节可复现）；
      light `#F5F5F9` 非反色、成员色 A、focus 保留、hero α .30、代码块方案 B；4 张 preview + manifest 空态成对；
      README（skin/ + 仓库根）+ NOTICE/attribution。reviewer 复审 PASS（must-fix 0）、verifier 最终验收 **A–J 全过**；
      `docs/p2-acceptance.md`
- [x] **P3 Nightcord 母题层与官方色板落地（v0.3.0）**：dark 色板按**官方窗口像素采样**重铸为紫阶
      （侧栏/标题栏/输入条 `#3E365A`、消息区 `#4F4869`、浮起层 `#6B6680`、正文 `#FFFFFF`）；
      选中态改「整条填充」（官方 A-03，去左侧色条语法）；dark 线色改浅墨（原 `#2A2440` 在暗底上等于隐形）；
      状态色提亮到正文级；**light 色板不动**（只改两处选中填充）。
      新增母题：标题栏三色圆点（青/黄/品红）、侧栏 hover/press 描边语法（描边给识别、填充给面）、
      「>」分组前缀、官方 Noto Sans 字体栈 + 0.02em + tabular-nums、输入条 12px 圆角、
      官方成员描边色（4 色）、静止缺口环。WCAG required-fail 0；live 双主题截图核对通过。
      依据 `docs/design-facts.md §P3`（v3.0）；实现见 `skin/patches.css` §26–§30 与 `tools/gen_token_map_p3.py`

## 三、事实问题：css-safety.js 遇到白名单外的 `--dsw-*` 声明会怎样？

**结论：照常注入。不整份拒绝、不静默丢弃、不告警。**（源码为准，`_upstream/dsh-skins@17a52d1`）

证据链：
1. `lib/css-safety.js` 的 `transformSkinCss()` 只做三件事：
   - 强制 scope 到 `html[data-dsh-skin="<id>"]`；
   - 白名单检查 `@import` / 远程·协议相对·绝对 URL / `..` 逃逸 / 缺失本地资产（有 violation 就抛 `SkinCssSafetyError`）；
   - `[class*=]` 与通用 `@keyframes` 名 → 只 `warnings`。
   `Declaration.custom` 访问器只把属性名塞进 `defined` 集合（给 color-mix 兜底与主按钮补齐用），**没有和 `OFFICIAL_TOKENS` 比对**。
2. `lib/index.js` 的 `serveStylesheet()`：只有 `SkinCssSafetyError` → HTTP 422（`css-whitelist-violation`）；其它异常 500。没有任何 token 名分支。
3. `src/core/css-safety/token-audit.ts`：只审主按钮家族（fill/hover/dimmed/foreground/brand）的完整性与 3:1 对比度，**warning-only**，同样不校验 token 名。
4. 副作用：白名单外名字被注入后也会进 `defined`，让加载器的 `color-mix()` 兜底不再派生这个 token —— 即「写了个不存在的名字」不会报错，只会静默保留（官方可能根本不读它）。

→ 注释里的旧名更安全：lightningcss 解析时注释不是声明，不进 `defined`、不影响注入。但团队口径仍要求删干净，不留注释掉的旧名。

## 四、patches.css 待清理节（observatory 原文件，727 行）

### A. 主题自定义变量 / 材质（整块删）
- L27–51 `body { --sk-ground/--sk-pane/--sk-wall/--sk-wall-edge/--sk-card-top/--sk-composer-ring/--sk-bubble/--sk-bubble-edge/--sk-approval-edge }`
- L232–249 `body { --ob-b1..b4/--ob-rivet/--ob-rivet-hi/--ob-warn }`（黄铜三档 + 铆钉）

### B. 直接依赖 `--sk-pane` / dome-plate / 装饰资产（整条删）
- L55–65 `body::after` 画布：`background-color: var(--sk-ground)` + `background-image: var(--sk-pane)`（= `assets/dome-plate-dark.svg` + 径向渐变）
- L76–80 wallpaper 守卫（与上面画布配套，画布没了就没意义）
- L657–663 wallpaper 激活时 `background-image: var(--sk-pane)` + mask 让位给立绘
- L463–476 文件夹封套：`url(assets/ws-sleeve-dark.svg)` + 等宽字/字距
- L421–458 工作区「归档柜格」：`--ob-*` 十层渐变
- L649–663 备注：整段是「背景图激活」逻辑，随画布一起删

### C. 黄铜机壳装饰（全删）
- L253–265 overlay 双线外框（`--ob-b3/b4`）
- L269–288 侧栏右缘铆钉接缝（`--ob-*`）
- L293–316 详情栏左缘铆钉接缝
- L335–348 会话顶栏双线 + 肋缝带
- L351–367 顶栏左右铆钉
- L370–385 顶栏下缘游标刻度
- L388–409 新会话黄铜铭牌 + 两颗铆钉
- L489–527 输入卡四角准星框 + 上缘刻度（`--ob-*`）
- L536–541 resize handle 黄铜中线
- L545–551 品牌行黄铜/等宽字
- **L571–600 品牌文案替换（`content: 'dsh 天文学家'`）—— 必须删**，这是改宿主品牌，越界
- L605–623 审批卡警示斜纹（`--ob-warn`）
- L629–647 详情栏顶缘刻度条
- L689–710 ≤768px 接缝收窄（随接缝一起删）

### D. 可保留的纯结构规则（值必须回指 design-facts，不能照抄黄铜值）
- L217–219 `:root { color-scheme: dark !important }` —— dark-only 钉原生控件，保留
- L136–142 `[data-composer-card]` 圆角 + 底缘线/ring（值重定）
- L145–147 `[data-input-scroll]` 透明 —— 保留
- L159–165 `[data-chat-flow-kind='user']` 左缘信号条 / `assistant-step` 透明（保留锚点，颜色改 25ji 紫）
- L168–176 `tool-call` / `context` 圆角 + 淡底（值重定）
- L182–184 `::selection`（色重定）
- L188–193 `[data-approval-key]/[data-question-key]/[data-plan-review-key]` 圆角/描边/阴影（值重定）
- L199–201 `body a` 链接色 —— 更优：改走 `--dsw-alias-link` token，patch 里可删
- L207–209 `scrollbar-color`（色重定）
- L724–727 `body [data-phase], body [data-dsh-frame] { background-color: transparent !important }` —— Windows 桌面端画框兜底，保留

### E. 资产清理
- 删：`assets/dome-plate-dark.svg`、`assets/dome-plate-light.svg`、`assets/observatory-bg.webp`、`assets/ws-sleeve-dark.svg`、`assets/ws-sleeve-light.svg`
- `preview/dark.jpg`、`preview/light.jpg` 是黄铜截图，不能当本皮 preview；P0 先移除 `preview` 字段或换自绘占位（P2 再出四张）
- `skin/README.md`、`skin/README.zh.md` 是 observatory 的说明，删；本皮 README 放仓库根，不进 `skin/`

## 五、流水

- 2026-11-27 04:12 建仓库骨架：`.gitignore`、`NOTICE`（BSD-3 全文 + 非官方声明）、
  `PROGRESS.md`、`sync.ps1`（校验后 robocopy `/MIR` 到 `%USERPROFILE%\.dsh\skins\nightcord-at-25`）、
  `skin/` 拷入 observatory 原样（`skin.css` SHA256 两边一致 `5503E523…BEF2`）。
- 2026-11-27 04:13 commit `6a2b697` chore(skin): scaffold repo with pristine observatory base, NOTICE and sync script
- 2026-11-27 04:2x 加 `tools/check_skin.py`（4 项校验），对底座原样跑出 20 error：
  id 仍是 observatory + 19 个白名单外 token —— 符合预期（改写前必然红）。
  同时按 Lead 要求把 `refs/` 加入 `.gitignore` 并 `git rm --cached`（历史里仍有，没问题）。
  commit `bd23942` chore(tools): 加皮肤契约校验脚本，refs 移出版本库
- 2026-11-27 04:3x 校验脚本分级：skin.css 出现白名单外 token = error；
  patches.css（L3 逃逸舱）出现 = warning 并列出，不拦（对应“新增 token 名=越界，走 patches.css”）。
  commit `1dce807` fix(tools): patches.css 的白名单外 token 降为警告（L3 逃逸舱）
- 2026-11-27 04:4x `tools/dump_tokens.py` 写完并实跑（伪造同源 session cookie 后读到 skin=…、
  body 332 条 token；样例存 `shots/tokens-skincenter-bluefantasy.json`）。
  commit `807470b` feat(tools): 加 token 快照/残留对比脚本 dump_tokens.py，附实跑样例
- 2026-11-27 04:5x `skin.json` 改身份（id=nightcord-at-25、name=25时·Nightcord见、
  nameEn=Nightcord at 25:00、version=0.1.0、accent=#884499、去掉 preview），
  `patches.css` 按待清理清单重写（保留 :root color-scheme、2 个 patches 逃逸舱 token、
  输入卡/助手轮/桌面画框三条结构规则），删 observatory 的 README/assets/preview。
  新增 `docs/skin-center-notes.md`（契约 + css-safety 事实 + 落地约束）。
  commit `2cf7088` feat(skin): 改身份 skin.json、清理 patches.css 装饰规则、补 skin-center 机制笔记
- 2026-11-27 05:0x token-map v1.0 落盘后按表实现（task-2）：
  - `skin/skin.css` 由 `tools/gen_skin_css.py` 从 `docs/token-map.json` 生成，单 `:root`、136 条；
  - `skin/patches.css` 12 条规则 / 4 `!important` / 0 `[class*=]`（画布、壁纸让路、侧栏墙、details、
    tool 行、选区、滚动条、输入卡透明、助手轮透明、Windows 画框、color-scheme、2 个逃逸舱 token）；
  - 新增 `tools/gen_skin_css.py`、`tools/test_skin.py`、`tools/activate_skin.py`；
  - `check_skin.py` PASS、`test_skin.py` 26/26 PASS；`sync.ps1` → `activate_skin.py` HTTP 200；
  - `dump_tokens.py` 对比默认基线：比较 285 / 变 136（= token-map 136）/ 残留 149，
    其中颜色残留 4（3 个 onboarding 渐变 + `--dsw-menu-surface-fill`）→ 已交 Lead 定夺；
  - 截图 `shots/p0-1-1-dark-1.png`。
  commit `cee9884` feat(skin): 按 token-map 生成 136 条暗色 token 层，patches 清理到 12 条规则，本地 26 项检查全过
- 2026-11-27 05:3x token-map 升到 **v1.2** 后的最终状态（commit `24e0d81`）：
  - v1.1：+4 个白名单内残留补色（`--dsw-menu-surface-fill` + 3 个 `--dsw-gradient-onboarding-*-stops`）→ 140；
  - v1.2：删掉无效的 `--dsw-font-family: inherit`（在 `:root` 上 guaranteed-invalid，连带 55 个
    `--dsw-font-*` 变空）→ **139 条**；`--dsw-font-base-16` 等恢复有值；
  - dump 最终：body 335 条 token（官方全在）、**官方 token 缺失 0**、颜色语义残留 0；
    非颜色残留 201（font-* 184 / radius-* 12 / corner-shape 2 / focus-ring-width 2 / backdrop-filter 1，
    均在 implementation-plan §2.2 允许清单内）；
  - 三屏截图：`shots/p0-1-dark-4.png`（空会话）、`p0-2-dark-4.png`（长对话）、`p0-3-dark-4.png`（代码块）。
  commit `24e0d81` fix(skin): token-map v1.2 删掉无效 --dsw-font-family，补 4 个白名单内残留色（139 条）
- 2026-11-27 05:5x Lead 追加 P0 掉色修复（presented-file 卡，commit `2a60c64`）：
  `patches.css` 新增第 6 节 2 条规则（`body [data-presented-file='true']` 底 `#1B1030` +
  `... svg { color: #A98BE0 }`），清掉组件 CSS 字面量 `#212123` 灰底与 `#4176E6` 默认蓝；
  `scan_default_colors.py` 实测 p0-2 长对话：**default_blue 237px → 0**（iter5 三屏均 0）。
  patches 规模 14 规则 / 4 !important；design-facts §5 的「已交付文件卡」行待 architect 补。
- 2026-11-27 06:0x task-4（review PASS，must-fix 0）收 3 条 nice-to-have，commit `fbe77ec`：
  presented-file 两条改走 token 引用（computed 值不变）、生成头改读 token-map version（v1.2）、
  死锚点补「旧 shell 兼容」注释；回归全绿（check_skin PASS / gen --check 逐字节一致 / verify PASS /
  test 26/26 / dump body 335、缺失 0、颜色语义残留 0）。记录见 `docs/reviews/builder-fix.md`。
- 2026-11-27 06:2x **P0 收尾（Lead 最终验收）**：
  - reviewer task-3：PASS，must-fix 0（`docs/reviews/review.md`）；verifier task-5：PASS，
    required-fail 0 / 颜色语义残留 0 / 元素层默认蓝 0 / WCAG 42 组全达标（`docs/reviews/verifier-verify.md`）。
  - 最终证据（iter 6，HEAD 见下）：`shots/p0-1..8-dark-6.png`（8 屏）、`shots/p0-revert-default.png`
    + `shots/p0-reactivated.png`（停皮肤可逆）、`shots/tokens-nightcord-final-6.json`、
    `shots/acceptance-6.json`（7 项机器判据全 PASS）、`shots/verify-catalog.json`（origin=user、warnings=[]）。
  - `tools/verify_p0.py` 一条命令复跑：active/catalog/stylesheet/patches/颜色残留/官方 token 缺失/
    默认蓝像素 7 项 → **PASS**。
  - 已知非阻塞项（P1/P2）：shiki 语法高亮蓝橙、会话 hover 卡片亮紫、右侧栏「开始」面板彩色插画、
    `preview/` 未出图（P2）、白名单快照落后 rc.5 的 ~48 个官方名（P1 按 §E 处理）。
  - P1/P2 计划：`docs/p1-p2-plan.md`。验收报告：`docs/p0-acceptance.md`。
  - 交付状态：`~/.dsh/skins/nightcord-at-25`（与仓库 `skin/` 逐字节一致）、active=nightcord-at-25、
    bloom 仍禁用（可恢复）、皮肤中心 0.4.22 已装。
  - 最终 HEAD 与本轮 commit 见下方 git log；tag `p0-v0.1.0`。
- 2026-11-27 08:2x **P1 第一批（task-8，builder）**：`skin/patches.css` 新增 P1 第 14–17 节
  （25:00 时钟 / 输入卡底缘线 idle+focus / 用户轮 2px 信号条 / 成员 4px 圆点），patches 24 规则 / 4 !important；
  行距 22px 只拍对比图、未落地（按 design-facts §P1.5 保留 24px）。
  - 取舍：时钟挂 `[data-conversation-header-corner]`（官方插槽 `display:contents`，::before 不生成盒）；
    输入卡用 border-bottom（不覆盖宿主 box-shadow，实测三层阴影不变）；
    用户轮 2px 从整轮改挂气泡 `[data-message-bubble]`（整轮 9822px 竖线悬空，对比图 `p1-user-turn-alt-flow.png`）；
    成员点按 UUID 末位十六进制分 4 组（稳定哈希，非列表序）。
  - 证据：`shots/p1-clock.png`、`p1-composer-idle.png`、`p1-composer-focus.png`、`p1-user-turn.png`、
    `p1-member-dots.png` + `p1-lineheight-24/-22.png`；记录 `.team/builder/p1.md`。
  - 验证：check_skin PASS（0 error）、test_skin 26/26、verify_skin_files PASS、sync+试穿 OK、
    dump 颜色语义残留 0。
- 2026-11-27 08:4x P1 第一批收尾（评审两轮 + 独立验收）：
  - 评审：task-9 初判**不通过**——M1 focus `#884499` 对 `#120B22` 仅 3.04:1（贴 3:1 无余量）；
    M2 实现里 6 个定位常数不在 §P1.7（文档口径漏洞）。修复 `e90785f`：focus 改
    `var(--dsw-focus-ring-color)`（=#9B6BFF，5.42:1）、注释引 P1-12、test 阈值 24；
    `aefc8a2`：design-facts v2.2（值归一 + 底稿 §7.2 偏差记录 + §P1.7 P1-12 定位常数豁免）。
    task-13 复审 **PASS**（0 新增 must-fix）。
  - 独立验收：task-10 **PASS**（pass 22 / fail 0 / warn 0，console error 0）：时钟 12px/16px/
    0.96px/5.04:1、输入卡 focus 5.42:1（idle border-l1@30%、宿主三层阴影未动）、
    用户轮气泡 `inset 2px 0 0 #884499`、成员点 4px 四色（对 #0B0814 底 5.07–10.10，4x 可辨）、
    长文本 12 行无截断、1280×800/1920×1080 不溢出、颜色语义残留 0。
  - 行距：**24px 保持**（22px 在 refs 量不出依据，未写入 CSS，对比图 `shots/p1-lineheight-22.png` 留档）。
  - 文档：`docs/p1-acceptance-batch1.md`、`docs/reviews/review-p1.md`、`docs/reviews/verifier-p1.md`。
  - 剩余风险：时钟/成员点依赖宿主 `data-*` 锚点（升级回归看会话头部与侧栏）；4px 下真冬/瑞希
    属"凑近可辨"；亮色沿用 P0「不崩」结论未单独重测。
  - 下一批：P1-5 空态母题（`04_empty_sekai.svg` + hero 25:00）、P1-8 微动效、P1-6/P1-7 审计。
- 2026-11-27 08:4x **P1 第二批（task-15，builder）**：空态母题 + hero 25:00 + 微动效 + shiki 前景补值，
  `skin/assets/empty-sekai.svg` 入库（17,316 B，原样拷贝自 ppt-25ji，SHA256 一致），patches §18–22。
  - 前置验证：loader css-safety 允许 `url(assets/empty-sekai.svg)` 相对路径；assets 端点 200
    (`image/svg+xml` 17,316 B)；`:has()` 经 loader scope 后生效。
  - hero 底纹：`center/cover`（§P1.8，contain 会留 104px 空带）、`opacity:.08`、
    `isolation:isolate` + `z-index:-1`（垫在标题/鲸鱼/输入卡之下，点击不挡）。
  - hero 25:00：标题容器 `div:has(> span > [data-slot='conversation.hero.brand.mark'])::after`，
    标题下 8px 居中，颜色按 §P1.7 P1-13 用 `label-tertiary`（#9C93B8，.08 底纹上 5.67:1）。
  - hero 页隐藏 header 时钟：实测宿主 dockFallback 按钮（`[data-dsh-bottom-toggle]` 28×28 @
    top:11/left:1364）与头部时钟重叠 → `body:has([data-content-phase='hero']) ...::before{display:none}`。
  - 微动效：session 行 + 宿主按钮 background/border/color 120ms ease-out（§P1.9/P1-15；
    N9 后已收窄为「会话行 + composer 按钮」，见 2026-11-27 19:4x 条），
    另加 `prefers-reduced-motion: reduce` 关闭过渡（实测 duration 0s / property none）。
  - shiki：补 `--shiki-foreground: var(--dsw-alias-label-primary)`（原为空，根因同 font-family
    root token reset）；语法 9 色按 Lead 拍板不映射。
  - 验证：check_skin PASS 0 error / test_skin 28/28 / verify_skin_files PASS / sync+active OK /
    dump 颜色语义残留 0、官方缺失 0；hero 与干净会话 console error 0。
    已知非皮肤噪音：旧「复用PPTX…」会话里 host `/api/present.open` 对已删交付文件报 3×500。
  - 证据：`shots/p1b-hero-svg.png`、`p1b-hero-nosvg.png`（对照）、`p1b-hero-contain-compare.png`（铺法对比）、
    `p1b-hero-detail.png`、`p1b-session.png`、`p1b-session-clock.png`；记录 `.team/builder/p1b.md`。
- 2026-11-27 19:4x **P1 第二批尾巴 N9（builder task-1）**：三勾矩阵（playwright computed + CSSOM `deleteRule`
  有/无规则两列；live 发现皮肤表被注入两份，需两份都删才拿得到宿主原值）。决定：`body button` 收窄为
  `body [data-composer-card='true'] button`（只覆盖 composer 4 按钮）；`[role='menuitem']` 回退（维持 v2.4
  「菜单项动效未做」）；reduced-motion 同步收缩。`[data-dsh-bottom-toggle]` 恢复宿主
  `.3s cubic-bezier(.4,0,.2,1)`；唯一保留替换 = 发送按钮宿主 `background-color .1s` → `120ms ease-out`
  （已写明在 CSS 注释/文档）。规则数 35→34、`!important` 仍 4。commits `87acdbd`（行为）、`8c35fcb`/`040d2dd`（仅注释）。
- 2026-11-27 20:0x 文档：design-facts **v2.4.2** `b67bb8c`（§P1.9 作用范围 → 会话行 + composer 按钮、§P1.7
  P1-15、§P1.12 新增「transition 整体替换宿主同名属性」级联风险 + 回归检查）→ **v2.4.3** `3611ffe`
  （specificity 改为实际选择器举例 (0,2,3)/(0,2,2) > (0,1,0)）。无设计数值变更。
- 2026-11-27 20:1x **轻量复审 PASS**（reviewer task-3，对象 `b67bb8c` 增量）：5 条判据全过 / must-fix 0 /
  nice-to-have 3（2 条精度项已由 `3611ffe`/`040d2dd` 收掉；HANDOFF 版本号属暂停点快照不改）。
  `docs/reviews/review-p1b-final.md`，commit `dc73301`。
- 2026-11-27 20:3x **P1 第二批最终独立验收 PASS**（verifier task-4，HEAD `3611ffe`）：
  `check_p1b.py --iter final` pass 31 / fail 0 / warn 0；hero 底纹 cover/.08/z-index:-1/不挡交互、hero 25:00
  #9C93B8 6.09:1（标题 14.83:1）、hero 页时钟隐藏、bottom-toggle 回宿主 `.3s cubic-bezier`、menuitem
  `all 0s`、reduce 0s、shiki #EDEAF7、body 335 / 官方缺失 0 / 颜色语义残留 0 / WCAG required fail 0
  （text min 4.87、UI min 3.09）、console 0、边界 1280×800/1920×1080/2x 全过；repo↔deployed 4 文件
  SHA256 全同。`docs/reviews/verifier-p1b-final.md` + `shots/p1b-final-{hero,session}.png`，commit `e9e11a0`。
- 2026-11-27 20:4x **P1 收尾定稿**：`docs/p1-acceptance-batch2.md`、PROGRESS 定稿、部署/active 复核
  （nightcord-at-25；bloom 仍 `enabled:false`）。P1 两批全部 PASS；P2 未开始、范围待用户确认。
- 2026-11-27 20:4x **P2 启动（用户确认范围）**：全做 light + 4 preview + README；同一皮肤双主题
  （`:root` light + `body[data-ds-dark-theme]` dark）；manifest `preview` = 空态一对；README 放 skin/ + 仓库根。
- 2026-11-27 21:0x **P2 设计（architect）**：design-facts **v2.5 §P2**（机制实测：宿主明暗切换路径、加载器
  scope+克隆；light 色板；WCAG；P2.5 patches 25 条；P2.6 偏差；P2.7 待拍板）、token-map **v2.0**
  （139 token × light/dark 双值 + 例外清单 + schema）、新增 `docs/p2-delivery-spec.md`；commit `5bd90aa`。
  Lead 拍板 4 项（v2.5.1 `e6fd48f`）：成员色 **A**、focus 保留 `#9B6BFF`、hero α **.30**、代码块方案 **B**。
- 2026-11-27 21:5x **P2 实现（builder）**：`gen_skin_css.py` 双块（skin.css **139×2=278** 条、字节可复现
  SHA256 `295ab5ea…`）+ patches light/dark 分块（color-scheme 去 `!important`、画布、成员点、hero、shiki 9 色、
  代码块文字）；工具双主题化（`--theme`、新增 `gui_theme.py`）。commits `fb4548a`/`23b9e57`。
  dark 回归 body 335/0/0、WCAG 38/38、bottom-toggle 宿主曲线不变；light 335/0/0、实际口径 WCAG fail 0。
- 2026-11-27 21:5x 修正 light 代码块 banner（宿主 label-tertiary/secondary 在深 banner 上仅 3.47/2.13）：
  用语义锚点 `[data-code-block-banner='true']` 钉 `#EDEAF7`/`#C9C2DC` → **16.64/11.5**；commit `05470fc`，
  docs **v2.5.2** `c8d10a4`（§P2.5 #25 + §P1.12 第 8 锚点 + 升级回归 7 项）。
- 2026-11-27 22:4x **preview + manifest**：4 张 1440×900（明暗 × 空态/长对话；q100 4:4:4、215.7–349 KB、
  console 0）；`skin.json` **0.2.0**（preview 空态成对 / tags / description / attribution）；新增
  `tools/capture_preview.py`；演示会话已归档（用户原会话未动）。commit `fd1a52c`。
- 2026-11-27 22:4x **README + 声明**：`skin/README.md/.zh.md` + 仓库根 `README.md/.zh.md`、NOTICE 素材归属；
  commit `f1b2a2f`（精度修正 `3282262`）。
- 2026-11-27 23:1x **P2 复审 PASS**（reviewer，HEAD `f1b2a2f`）：must-fix 0；静态 / 双主题 token / WCAG 实际口径 /
  dark 回归 / preview·manifest / README·docs 一致性全过；nice-to-have 5 组已收（`03d44b4` 注释、`a4d1229`
  design-facts **v2.5.3**、README `3282262`）。`docs/reviews/review-p2.md`，commit `b3d7b03`。
- 2026-11-27 23:5x **P2 最终独立验收 PASS**（verifier，HEAD `3282262`）：A–J 全过——dark/light body **335/0/0**；
  dark WCAG **38/38**、light 4 条 token 模型伪报按真 DOM 校正后 **fail 0**（16.64/16.63/18.05/11.98）；
  light 画布 `#F5F5F9` / hero α `.30` / 成员 A 组 / 代码块深底「屏幕」；dark P0/P1 不退化（bottom-toggle
  宿主 `.3s cubic-bezier`）；4 JPG + manifest + catalog `warnings:[]`；**16 张 `shots/p2-{1..8}-{light,dark}.png`
  + 2 张明暗并排**；repo↔deployed **10 文件 SHA256 全同**；skin 归属 console 0。
  `docs/reviews/verifier-p2-final.md`，commit `14a19fc`。
- 2026-11-27 23:5x **P2 收尾定稿**：`docs/p2-acceptance.md`、PROGRESS 定稿、README P2=PASS、部署/active/bloom 复核
  （nightcord-at-25；bloom `enabled:false`）。**P0/P1/P2 全部收口**；`skin.json` v0.2.0。
- 2026-12-01 **P9 三色点升级为一键换肤按钮**：先做机制调查（live 实测：宿主明暗是服务端持久化状态，
  切换 = 写 `ui-theme` 设置命名空间；宿主自带的外观开关在设置模态内、模态关闭即被卸载；壳层无可复用
  状态载体 → **纯 CSS 做不到**，证据见 `docs/design-facts.md §P9.1`）→ 走皮肤契约受信通道 `hooks.mjs`；
  实测用户目录皮肤需 `dsh-market.provenance.json` 钉住可执行身份才放行 hooks（否则 403，静态部分照常加载）；
  三色点像素仍由 CSS 画、按钮盒与原装饰同位零位移、命中区伪元素外扩；实机点击 dark↔light 双向可切、
  可访问名同步、console 0 错误。**纪律变更：项目由「纯 CSS」改为「CSS + 一份受信 hooks.mjs」**
  （原「不写 hooks.mjs」禁令被本轮用户诉求推翻；其余禁令不动）。文档：design-facts v3.3 §P9、
  HANDOFF §6.5、NOTICE（provenance 为本项目自签，如实登记）、README×4。
- 2026-12-01 交接：新增 **`HANDOFF.md`**（全量项目交接：环境事实 / 加载机制 / 冻结口径 / 修改 recipes /
  验证验收 / 风险坑 / 换 harness 自检 / 速查），供另一 harness 直接接手；未改 `skin/`。
- 2026-12-02 **发布文档与双版本分发包**：
  - 新增 **`docs/git-push.md`**（推送指南：远程配置 / 推哪些与不推哪些 / 两版本分工 /
    推送前自检清单 / 常见问题 / 端口探测脚本）；新增 **`docs/task-report.md`**（任务报告：
    需求对照 / P0–P9 阶段流水 / 关键技术决策 / 验收数据 / 遗留事项 / 复现方式）。
  - 工具增强：`release.py` 新增 `pack --ref <git-ref>`（**从任意 git 标签/commit 打包**，
    不动工作区与已安装版本）与 `install --zip <path>`（装指定包）；巡检从 21 项扩到 **31 项**
    （新增：交付文档存在与内容齐全、v0.4.0 包为纯 CSS 且行尾全 LF、v0.5.0 含 hooks）。
    新增 `tools/accept_v040.py`（v0.4.0 分发版实机验收 21 项）。
  - 打标签 `p4-v0.4.0`（= `5b35f5c`）与 `p9-v0.5.0`（= `a855c30`）。
  - **v0.4.0 分发包**：`dist/nightcord-at-25-v0.4.0.zip`（11 文件 / 1143.0 KB /
    SHA256 `3c34d1df…6bcab55`），**纯 CSS、无 hooks、无自签 provenance**，行尾全 LF，
    解压后与 `5b35f5c:skin/` 逐字节一致，两次打包字节相同。
    ⚠ 旧包是 CRLF 时代产物（skin.json/README 为 CRLF），已用新工具从 git 重新生成。
  - **v0.5.0 自用包**：`dist/nightcord-at-25-v0.5.0.zip`（13 文件 / 1148.4 KB /
    SHA256 `867839ed…2f95cd3`），含受信 `hooks.mjs` + 自签 provenance，**留本机自用**。
  - 实机验收 21/21：v0.4.0 装上后 catalog 收录（origin=user, warnings=[]）、active 指向、
    明暗各 5 项渲染核对（字标 nightcord / 三色点 27×7 / `>` 前缀 / Noto 栈 / .02em）全对、
    console 0；随后装回 v0.5.0，一键换肤按钮在位。
  - 文档同步：README 中英（新增「打包与安装」章节 + 两版本分工 + 目录结构补 hooks/provenance/dist）、
    HANDOFF（交付物清单修正为 13 文件、补两包说明与新工具、§8 巡检项数 21→31）、PROGRESS。
  - **未 push**（仓库未配置 remote，等用户决定远端地址）。
- 2026-12-01 21:5x **P3 调研（只读）**：读 `Nightcord界面考古清单.md`（38 条实测）与 11-28 的
  `design/01-visual-system.md`（视觉系统规范 v1.0）；对官方作业風景帧 `sagyofukei_120.png`（989×556）
  做像素取样，得到官方真实紫阶（**P700 `#3E365A` / P600 `#4F4869` / P400 `#6B6680`**）与三色圆点
  （`#47ECFF` / `#FFDD55` / `#FF54A9`，x940–973、y8–14）。
- 2026-12-01 21:5x **P3 live DOM 侦察**（DSH `0.2.2-rc.5`，GUI `http://127.0.0.1:60323`）：
  拿到 74 个 `data-*` 锚点清单；确认侧栏顶栏 = `div[data-window-drag]` 内的 logoRow（品牌名 + 折叠按钮
  x244–272）、顶栏右侧被宿主按钮占满（对话头 1400–1428、hero dockFallback 1364–1392）、
  宿主**对会话行没有任何 hover 规则**、选中行填充 = `--dsw-alias-interactive-bg-hover`、
  输入卡底色 = bg-layer-1、圆角 28px（`--dsw-radius-panel`）、字体由 `--dsw-font-family` 驱动。
- 2026-12-01 21:5x **P3 实现**：① `docs/token-map.json` v3.0（dark 101 处重铸，`tools/gen_token_map_p3.py`
  可复现，WCAG 报告 required-fail 0）；② `skin/patches.css` 新增 §26–§30（三色点 / hover·press 描边语法 /
  「>」分组前缀 / Noto Sans 字体栈 / 静止缺口环）+ 改写 §2 画布、§5 详情面、§6 文件卡、§7 工具行、
  §9 滚动条、§13 逃逸舱、§15 输入条圆角、§16 用户轮信号条、§17 成员色、§18 hero α、§21 动效档位；
  ③ `skin/skin.json` v0.3.0；④ 4 张 preview 重拍（1440×900 q100 4:4:4，213.5–394.4 KB）。
  静态：`check_skin` PASS（4 条已知 WARN）/ `test_skin` 32/32 / `gen --check` 字节一致；
  live：dark+light 空态与长对话 4 屏 computed 核对（画布 `#4F4869`、侧栏 `#3E365A`、选中填充 `#4F4869`、
  字体 Noto Sans SC、字距 .02em、tabular-nums、成员点 4 色 = 官方描边色、「> 工作区」前缀、三色点 27×7px）。
- 2026-12-01 21:5x **P3 文档**：`docs/design-facts.md` v3.0（新增 §P3：色板采样证据 / 角色映射 / WCAG /
  母题逐条依据 / 宿主依赖与回归 / **§P3.8 诚实登记 8 项做不了或近似的官方特征**）、
  `docs/token-map.md` v3.0（§0.1/0.2/0.3/0.4 同步、§E 增 `--dsw-font-family`、§G.3 重算、§H 记录）。
  未覆盖：P3 独立评审/验收报告（reviewer/verifier 双轮）、上架工坊发布流程、preview 隐私裁剪（仍待用户决定）。
- 2026-12-01 23:4x **发布流程固化 + 完整性巡检 + 打包安装**：新增 `tools/release.py`
  （check / pack / install / verify 四个子命令）：
  · **check** 21 项完整性巡检 —— 静态契约（check_skin / test_skin / gen --check）、分发物清单（skin/ 11 文件，恰好等于白名单）、仓库无越界资产、manifest（version 0.4.0 / schema v2 / preview 成对）、
    两个 SVG 无 BOM、4 张预览 1440×900 RGB、仓库无凭据文件、部署逐字节、token-map 139×2、
    design-facts/HANDOFF 版本同步、git 工作区干净；任一失败即终止。
  · **pack** → `dist/nightcord-at-25-v0.4.0.zip`（1.1 MB，11 文件，顶层目录带皮肤 id，
    固定时间戳 → 字节可复现；包内内容与仓库逐字节校验后才落盘）。
  · **install** → 先把旧版备份到 `~/.dsh/backups/nightcord-at-25-<UTC时间戳>/`，再从 zip 原子落位到
    `$DSH_HOME/skins/nightcord-at-25/`（DSH 社区皮肤的官方安装形态：放进该目录的普通目录，
    无安装命令、无需重启，刷新页面即收录）。
  · **verify** → 安装目录逐字节 + catalog 收录（origin=user, warnings=[]）+ active 指向。
  本次结果：**21/21 PASS**；发现并修复 P8 遗留的「部署目录未同步（preview/README 6 个文件过期）」；
  安装后 live 回归全过（明暗 mask/标题/字标正确、console 0、token 335/0/0、部署 11 文件一致）。
- 2026-12-01 23:3x **P8 月牙图标定稿构图**（v0.4.0，同版本内迭代）：按用户定稿改构图——
  「一个大白圆被小黑圆覆盖住一部分直到两圆内切，两只眼睛落在小圆中心」：
  大圆 (12.5,12.5,r12.3) + 小圆 (15.7,12.5,r9.15)（|OC|=3.2，近内切 3.15）→ 左月牙厚 6.35（直径 26%）；
  两角交点 (24.66, 12.5±1.87) → **右中断口 3.73**；双眼 r1.15 位于 (11.55/19.85, 12.5)，
  以小圆圆心为中点（眼距/直径 33.7%，官方 34%）。未加微笑、未加下拉箭头。
  实机 24px 效果：侧栏与空态标题处均读作「月牙脸」；两轮验收全过（静态 32/32、明暗 mask/标题/零位移、
  像素验证图标差异 156、按钮可点、侧栏 55→280、hover 语法、console 0、token 335/0/0、部署 11 文件一致）；
  4 张 preview 重拍。
- 2026-12-01 23:2x **P6 月牙图标升级为「官方月牙 + 笑脸」**（v0.4.0，同版本内迭代）：把 P5 的纯蛾眉月换成官方频道行那个「粗弧月身 + 细环轮廓 + 两只圆眼」的月亮脸——先对官方帧 `shots/crop_side.png` 的「作業」行图标做 10 倍放大 + 逐角度像素扫描，测得外接直径 ≈52(2x)、左弧厚 ≈13.5(2x)、右弧薄、眼径 ≈4.8(2x)、双眼间距 ≈18(2x)、缺口在右下与右上；按该结构**自绘**（不描摹像素）：月牙身 = 圆(11.2,12,r10.8) 减 圆(16.6,12,r10.4)（SVG 内 mask）、细环 = 圆(12.2,12,r11.2) 线宽 1.1、双眼 = r1.05 圆点位于 (9.85/14.15, 12.1)。两轮验收：轮1 明暗 mask/路径/标题/零位移 + 像素验证（侧栏图标区差异像素 74→152）；轮2 静态 32/32、按钮可点、侧栏 55→280、hover 语法、console 0、明暗 token 335/0/0、部署 11 文件一致；4 张 preview 重拍。按用户要求**不加下拉箭头**。
- 2026-12-01 23:0x **P5 三日月图标 + 官方标题**（v0.4.0）：① 自绘资产 `skin/assets/nightcord-moon.svg`（viewBox 0 0 24 18，两段 r=8 圆弧相减 → 蛾眉月，开口朝右与官方频道月牙同向；实测最厚 3.2 单位、横向 6.9→16.3 居中）；patches §32 用「path 置空 + 原 svg 元素当 mask 容器」把两处鲸鱼标（侧栏 `data-slot='sidebar.brand.mark'` 24×17.66 / 空态 `data-slot='conversation.hero.brand.mark'` 34×25）换成三日月，颜色取 currentColor（dark #FFFFFF / light 墨紫自动跟随主题），不改尺寸盒 → 零位移；② §33 隐藏原标题组（含「探索未至之境」与「预览版」徽章），§19 的 ::after 由 hero「25:00」改为官方标题原文「25時、ナイトコードで」（26/32/600，color inherit）——P1 的 hero 25:00 随之作废（官方标题栏本就是这行字）。两轮验收：轮1 明暗 mask/路径/标题/周边坐标全对、像素验证图标确有渲染；轮2 静态 32/32、按钮可点、侧栏 55→280、hover 语法、console 0、明暗 token 335/0/0、部署 11 文件一致；4 张 preview 重拍。依据 `docs/design-facts.md §P5`（v3.2）。**未 push**。
- 2026-12-01 22:4x **P4 侧栏字标替换为「nightcord」**（v0.3.1）：先做**来源判定**——live 实测确认
  「DeepSeek HARNESS」在 DOM 里是 `<svg>` 矢量图（`brandTextNodes = []`，槽位
  `data-slot='sidebar.brand.name'`、rect `[45,24,156,24]`），CSS 不能改字，只能「藏图 + 生成字」；
  官方语义槽位可用 → 不写哈希类名。实现：`patches.css` §31 两条规则（`svg{display:none}` +
  `::after{content:'nightcord'}`），字阶沿用原槽位计算值 18px/600/ls .72px、颜色 `inherit`（随主题），
  起点 x=45 与原字标一致。**两轮验收**：轮 1 显示与位置（明暗 ::after content/字阶/颜色一致、
  文本占位 `[45,24,92,24]`、像素差异 812/757 证明文字确实渲染、三色点与周边坐标零位移）；
  轮 2 回归（静态 32/32、品牌按钮 aria/快捷键/box 未变且可点、侧栏折叠 280→55→280 且折叠态无孤立文字、
  hover 描边语法仍在、console error 0、明暗 token 335/0/0、部署 10/10 一致）。
  顺带修：`tools/_p3_preview.py` 上一轮把 `dark-long` 拍成了空态（主题循环里没重新进会话）→ 已修并重拍 4 张。
  依据 `docs/design-facts.md §P4`（v3.1）。**未 push**。

## 暂停点（2026-11-27 09:1x，用户要求，机器负载波峰）—— **已于 2026-11-27 20:3x 解除**

> 恢复后 N9 由 `87acdbd` 收尾、docs v2.4.2/v2.4.3 落地、reviewer PASS `dc73301`、verifier 最终验收 PASS `e9e11a0`；
> 本段保留为暂停时快照，恢复清单不再有效。

- 暂停时 HEAD：`7ee432e`（wip(p1-b2)：N1 top calc / N4-N5 注释清理 / N6 文档引用已收；N9 按钮过渡实测未完成）。
- 工作区干净；`~/.dsh/skins/nightcord-at-25` 与仓库 `skin/` 逐字节一致；active=nightcord-at-25。
- P1 第一批：**已完成并验收 PASS**（见上）。
- P1 第二批：实现 `50eee43` + design-facts v2.4.1（`74e3527`）已落，reviewer task-16 判 **PASS**（must-fix 0）；
  已收：N1/N2/N3/N4/N5/N6/N7/N8/N10。**剩**：
  1. builder task-18 的 N9（全局 button transition 是否盖住宿主按压反馈）实测与取舍；
  2. reviewer task-20 轻量复审（依赖 task-18 完成）；
  3. verifier task-17 最终验收（A-J + 受影响屏重拍 + token 回归）；
  4. 第二批验收文档 + PROGRESS 定稿 + 知识库总结；
  5. P1 剩余：P1-6 已闭环（仅 shiki 前景补值，语法色不映射）、P1-7 审计结论「无需补丁」；P2（light/preview/README）未开始。
- 恢复方式：接会话后看本文件 + `git log`，按上面 1→5 继续；不要重跑已完成的第一批。
  1b. 注意：builder 的 WIP commit `7ee432e` 按旧 §P1.9 补了 `[role=menuitem]` 过渡，但 architect 的 v2.4 §P1.9 已改口径为「菜单项动效未做」——恢复后二选一（删 menuitem 过渡或把文档改回含菜单项），否则 task-20 复审会判口径不一致。
