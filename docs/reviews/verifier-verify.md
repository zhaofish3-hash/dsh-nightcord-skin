# verifier · 独立验收报告（task-5）

> 状态：**完成** · 验收轮次 `final` · 验收时间 2026-11-27 04:52–05:00
> 被测对象：`D:\remove\dsh-nightcord-skin`（HEAD `a69393f`，实现 `fbe77ec`）+ 部署副本 `%USERPROFILE%\.dsh\skins\nightcord-at-25\`
> live 状态：active=`nightcord-at-25`（未改动）· 暗色 · 1440×900
> 写盘范围：`.team/verifier/**`；未改 skin/、docs/、src/、PROGRESS.md、profile、node_modules。

## 0. 结论：**通过（PASS）**

| 项 | 结果 |
|---|---|
| must-fix | **0** |
| required fail | **0**（加载器检查的 1 次 fail 是检查器自身注释误报，已修后复跑通过） |
| 静态契约 | pass=38 / fail=0 / warn=2（均可解释，见 §4.1） |
| 加载器层（真实皮肤中心 API） | pass=14 / fail=0 / warn=0 |
| 颜色语义残留 | **0**（token 层）；像素层默认蓝 `rgb(65,118,230)` **0 处**（6 场景 × 6000 元素） |
| WCAG | 42 组配对 required 全过；正文 16.2:1、kicker 类最低 4.87:1、大字/图标最低 3.09:1 |
| 8 屏截图 | 13 张（8 屏 + 7b/7c/8b），console error 0；无默认蓝黑 |
| 边界 | 亮色不崩 / 1280×800 / 1920×1080 无横向溢出 / 首屏即注入 / active 一致 / 无 console error |
| 交付物 | skin/ 3 文件（14 KB，零构建零插件）；git 已提交；NOTICE/BSD-3/非官方声明齐；refs 不入库 |
| 气质判据 | 成立：「安静、深夜、有点空」 |
| 可逆性 | 复核 Lead 证据：active=null→默认→恢复（`shots/p0-revert-default.png`、`p0-reactivated.png`） |

## 1. 验收环境与前置

| 项 | 值 |
|---|---|
| DSH | 0.2.2-rc.5（desktop profile，暗色） |
| 皮肤中心 | `@linxin666/dsh-client-ui-skin-center@0.4.22`（live，`GET /api/skin-center/v2/active` → `{"ok":true,"active":"nightcord-at-25"}`） |
| GUI | `http://127.0.0.1:55626`；认证 = 同源 browser-session cookie（`tools/gui_auth.py` 运行时派生，secret/cookie 未打印、未落盘、未进本报告） |
| 认证独立复核 | 无 cookie→401 / 正确 cookie→200 / 篡改签名→401 / authority 不匹配→401（`tools/verify_auth.py`，AUTH_REAL_CHECK PASS） |
| 部署一致性 | 仓库 `skin/` 与 `~/.dsh/skins/nightcord-at-25/` **逐字节一致**（3 文件 SHA256 比对） |
| 页面注入 | `domcontentloaded` 后 `html[data-dsh-skin="nightcord-at-25"]` 即存在（连续两次新 context 均成立） |

## 2. 判定依据

1. 底稿 `FEASIBILITY.md` §10 + 附录 B；团队目标铁律；Lead 拍板口径（PROGRESS.md / p0-acceptance.md）。
2. 皮肤中心契约：`skin-manifest-v2.schema.json`（fail-closed）、`official-tokens-v1.json`（335 白名单，static 排除）、CSS 安全规则（无 `@import`/远程/越界/内联 JS）。
3. Lead 补充口径：颜色语义残留=0 硬线；非颜色残留（font/radius/corner/backdrop-filter 等）允许；WCAG 正文≥4.5、大字图标≥3.0；设置页卡片存在无「被排除」；可回默认（Lead 已实测，我复核证据）。

## 3. 逐项结果与证据

### A 静态契约（`check_static.py`）

```
summary: pass=38 fail=0 warn=2 info=11
```
- 目录结构：skin.json / skin.css / patches.css ✓；**无** hooks.mjs、assets/、preview/、package.json、node_modules、.js/.ts（零构建零插件）✓
- 编码：全部 UTF-8 无 BOM ✓
- manifest v2：结构校验通过；`id=nightcord-at-25`、`accent=#884499`、`preview` 未声明（P0 允许）、`contributes.stylesheet/patches` 指向真实文件 ✓
- token：skin.css 声明 **139** 个 `--dsw-*`，全部在 contracts 335 白名单内；无 `--dsw-static-*` ✓
- patches.css：14 条规则 / 4 `!important`；声明 2 个 `--dsw-*`（`--dsw-alias-hovercard-bg`、`--dsw-alias-toast-action`）——**均属 token-map §E 豁免**（contracts 快照外、官方前端 dist 实际使用：`dsh-web-frontend/dist/assets/index-CSAdObx6.css` 有引用；我在准备期独立核实过）✓
- CSS 安全：无 `@import`、无远程/协议相对 URL、无绝对/越界 `url()`、无内联 JS ✓（注释内字样不算声明，检查器已剥离注释）
- 版权/品牌：无 Discord 品牌色/标识；无官方立绘/logo/截图；refs/ 30 张参考图与皮肤内文件 SHA256 零重叠 ✓
- 底座残留：非注释层面无 `--ob-*`/dome-plate/observatory 残留 ✓（注释提到底座名只记 info）
- 部署一致性（S12）：仓库 skin/ ≡ 部署副本（3 文件逐字节）✓
- NOTICE：非官方同人声明 + observatory BSD-3 全文 + 只读声明 ✓

warn 2 条（均非阻断，见 §4.1）。

### B 加载器层（`check_loader.py`，真实皮肤中心 HTTP API，免 GUI）

```
summary: pass=14 fail=0 warn=0
```
- `/catalog`：收录 `nightcord-at-25`，`origin=user`，`warnings=[]` ✓
- `/skins/nightcord-at-25/stylesheet`：200（真实 lightningcss 管道 transform 通过，无 422）；**所有选择器 100% scope 到 `html[data-dsh-skin="nightcord-at-25"]`** ✓
- `/patches`：200；选择器全部 scope ✓
- manifest 引用资源（preview/backgroundMedia/css url）：无声明/无外部引用（P0 无资源）✓
- `/hooks.mjs`：404（零插件代码）✓
- 磁盘 skin.css 声明 vs transform 输出：全部保留、无值漂移 ✓

### C token 快照（`tools/dump_tokens.py`）

```
skin=nightcord-at-25 dark=True colorScheme=dark
html 23 条 token / body 335 条 / 官方 token 缺失数 = 0
```

### D 默认色残留（`check_residual.py`，多场景 + SVG）

- **R1 token 层：颜色语义残留 = 0**（对默认暗色基线 341 个共有 token 比较；changed=140 恰等于 token-map 的 140 条声明值；meta 残留 191 条 = font/radius/corner-shape/focus-ring-width/backdrop-filter 等非颜色项，属允许清单）
- **R2 元素层默认蓝 = 0**：6 个场景全部 0 命中 —— hero(288 元素) / 会话顶/中/底(各 6001) / 右侧栏展开(6001) / 设置页(6001)；扫描覆盖 `color`/`backgroundColor`/`border*`/`boxShadow`/`fill`/`stroke`，匹配官方 deepseek/blue 调色板（#4176E6、#5686FE、#7AAAFF、#3B82F6、#4D93F8 等）
- 与 Lead/builder 独立证据一致：默认蓝 237px→0（presented-file 卡修复）

### E WCAG 对比度（`check_contrast.py`，Chromium 解析 hex/rgba/color-mix + alpha 合成）

```
42 组语义配对：required-fail=0, pass=40, observe=2, skip=0, degraded=17
默认主题基线自身 required 违规 3 项（皮肤在对应项上均改善）
```
关键值（皮肤 vs 默认主题基线）：

| 配对 | 皮肤 | 基线 | 阈值 | 判定 |
|---|---|---|---|---|
| 正文 `#EDEAF7` on `#120B22` | 16.2 | 15.0 | 4.5 | ✅ |
| 次级文字 on bg-1 | 11.2 | 10.4 | 4.5 | ✅ |
| 三级文字 on bg-0 | 7.0 | 8.5 | 4.5 | ✅ |
| caption on bg-1 | 4.87 | 4.24 | 4.5 | ✅（基线不达标，皮肤改善） |
| 主按钮文字 on `#884499` | 5.31 | 18.1 | 4.5 | ✅ |
| 链接 on bg-0 | 7.20 | 7.83 | 4.5 | ✅ |
| 焦点环 `#9B6BFF` on bg-1 / bg-2 / bg-0 | 5.42 / 5.11 / 5.73 | — | 3.0 | ✅ |
| 侧栏选中项强调/选中底 | 3.09 | 1.26 | 3.0 | ✅（基线不达标，皮肤改善） |
| 侧栏选中强调 on bg-0 | 3.22 | 1.51 | 3.0 | ✅（基线不达标，皮肤改善） |
| 品牌色块/信息按钮 on bg-0 | 3.22 | — | 3.0 | ✅（临界通过） |
| label-dimmed on bg-1（禁用态） | 3.61 | 1.64 | 3.0 | ✅（基线不达标，皮肤改善） |
| 装饰边框 L3/L4 | 1.12 / 1.22 | 1.67 / 1.92 | 3.0 | observe（非必要边界，允许） |

- degraded=17 项全部仍 ≥ 阈值，是「深紫底替代近白底」的设计结果（如按钮从白底白字 18:1 变为紫底白字 5.31:1），不是可读性缺陷。
- 早期 verifier 报的 `large.focusRing 2.87` 是配对取错 token（把 accent 当焦点色）；已改为真实焦点色 token `--dsw-focus-ring-color` 并复核通过。

### F 8 屏截图（`shots_matrix.py --iter final`）

13 张，1440×900，暗色，console error 0，`base.skin=nightcord-at-25`：

| 屏 | 文件 | 状态 |
|---|---|---|
| 1 空会话首屏 | `p0-1-dark-final.png` | ✅ 深紫黑画布 #07050C、大留白、单点紫 |
| 2 长对话 | `p0-2-dark-final.png` | ✅ `data-chat-flow-kind` 覆盖 user/tool-call/context/assistant-step 等，无默认蓝黑 |
| 3 代码块/diff | `p0-3-dark-final.png`（轨迹页，含代码片段） | ⚠️ 自动化切会话未命中 `<pre>`，本机自动截图为轨迹页；**真代码块证据交叉采用 `shots/p0-3-dark-4.png`**（builder 拍摄，我目检确认含 js 代码块、shiki 深紫底） |
| 4a/4b/4c 输入卡 | `p0-4{a,b,c}-dark-final.png` | ✅ 空闲/聚焦/多行（只填不发，未触发模型） |
| 5 左侧栏 | `p0-5-dark-final.png` | ✅ 选中态/hover 可辨（14%/8% 紫） |
| 6 右侧栏 | `p0-6-dark-final.png` | ✅ details/rightbar 展开宽 648px，「开始」面板紫底 |
| 7/7b/7c 设置页 | `p0-7{,b,c}-dark-final.png` | ✅ 设置→皮肤面板；文本确认「当前启用 Nightcord at 25:00」；卡片视觉证据交叉采用 `shots/p0-7-dark-5.png`（Lead 拍摄：卡片含 试穿/应用/卸载 + 当前激活，无「被排除」） |
| 8/8b 弹层 | `p0-8-dark-final.png`（账户菜单） | ✅ 菜单紫面可读；模型选择菜单交叉采用 `shots/p0-8-dark-5.png`（Lead 拍摄：模型/推理等级/智能体团队开关，深紫面板） |

### G 截图量化（`shot_stats.py`，气质代理，辅助）

- 空会话：平均亮度 9.5 / 中位 5.9 / 背景色占比 90.4% → 深夜、大留白
- 长对话：平均亮度 13.5 / 背景占比 74% → 安静、信息密度低
- 设置/弹层：亮度 14-17 / 背景占比 41% → 面板层次清晰
- 说明：HSV 饱和度对深紫不敏感（meanSat≈0.59 不代表「艳」），此项仅作辅助，最终以目检为准。

### H 边界与回归（`edge_checks.py --iter final`）

```
E1 亮色下不崩：true（dark-only 皮肤在亮色模式仍生效，bodyColor=rgb(237,234,247)，可读）
E2 1280×800 / 1920×1080：无横向溢出 true
E3 首屏即注入：true（两次新 context，domcontentloaded 后 skin 已存在，无默认色闪帧）
E4 active API 与页面一致：true
E5 console error：0
```

### I 交付物与铁律

- 皮肤目录：`skin.json`(786B) + `skin.css`(7484B) + `patches.css`(5994B) = 14 KB（C 盘小文件原则 ✓）
- 零构建：无 package.json/tsconfig/构建脚本；零插件代码：无 hooks.mjs/facets ✓
- 仓库：`skin/ refs/ docs/ shots/ tools/ sync.ps1 PROGRESS.md NOTICE .gitignore` 齐全；`refs/` 在 .gitignore 内且未被 git 跟踪 ✓
- git：HEAD `a69393f`；`skin/`、`docs/`、`PROGRESS.md`、`NOTICE`、`sync.ps1` 均已提交 ✓
- 铁律「非 token 数值可回指 design-facts」：patches.css 的 8 个自定 hex **100% 在 design-facts 出现**（含 presented-file #212123、details #07050CD9、selection #8844994D、scrollbar #9C93B866、tool 行 #1B103080、画布 #07050C/#120B22/#1B1030）；patches 无自造 px；skin.css 的 hex 是 token 赋值（出处 token-map）✓
- 铁律「#884499 只给选中态/徽标/当前项」：token 层 `brand-primary/button-primary-fill/…` 均为 #884499，使用点位为选中/hover/焦点/主按钮，符合 ✓
- 铁律「不读浏览器 cookie」：认证 cookie 由本机凭据现算（同源会话），未读取任何浏览器 profile/cookie ✓

## 4. 发现与处置

### 4.1 两条静态 warn（可解释，非阻断）

1. `S1.preview`：preview/ 缺失。P0 允许（皮肤中心卡片显示紫色占位，见 `shots/p0-7-dark-5.png`）；preview 图列 P2。
2. `S10.hex`：3 个 hex（#182b22 diff-added-gutter、#2b181d diff-deleted-gutter、#b49fd0 label-primary-bluish/onboarding 渐变）未在 design-facts 出现。**口径说明**：它们是 skin.css 的 **token 赋值**，出处是 `docs/token-map.md`（铁律约束的是「非 token 数值」，patches 自定值已 100% 回指）；若按「所有数值都要回指 design-facts」的严口径，这 3 个可作为 P1 文档补充项。

### 4.2 已知项 / P1（不阻塞 P0）

1. shiki 代码块语法高亮保留官方蓝/橙（非 token，Lead 已列 P1）。
2. 会话 hover 卡片在悬停时为亮紫块（官方 tooltip 组件 + 皮肤 14% 紫；P1 可调淡）。
3. 右侧栏「开始」面板的插画图标为彩色（黄/绿/蓝/棕）——非默认蓝精确值（R2 扫描 0 命中），属组件插画色；P1 观察项。
4. patches 中 `[data-pane]`/`[data-dsh-frame]` 两条为旧 shell 兼容锚点，当前 live DOM 不命中（惰性规则，reviewer 已判 nice-to-have，注释说明）。
5. 设置页「官方默认 / Blue Fantasy」缩略图本身灰/蓝 —— 属皮肤选择器缩略图，不是 UI 掉色（Lead 已判不修）。

### 4.3 交付前提醒（给 Lead）

- 工作区有未提交过程资产：`docs/p0-acceptance.md`（未跟踪）、部分 `shots/`、`tools/` 改动（builder/lead 的过程产物）。`skin/` 与核心文档已提交；请 Lead 决定是否补一笔 commit（不影响皮肤验收结论）。

## 5. 剩余风险

1. **升级易碎性**：皮肤只依赖 335 白名单 token + 语义锚点（`[data-slot]`/`[data-chat-flow-kind]`/`[data-dsh-surface]`），DSH 升级后若 token 改名会掉色，按底稿 §10 回归 1/3/5/7 四屏即可复测（工具已就绪）。
2. **第三方/插画面板**：better-sidebar / knowledge / context 面板未逐一截图（底稿 R3 归 P1）；本次右栏/details 已覆盖。
3. **preview 图缺失**：上架/分享前需补两张（P2）。
4. **屏 3 自动化**：本机可用历史会话中 my script 未稳定切到含 `<pre>` 的会话；真代码块证据用 builder 交叉截图。如需独立重拍，命令：`shots_matrix.py --only 3`（脚本会尝试 PPTX 会话→轨迹页兜底）。

## 6. 复现命令

```powershell
# 一键验收（A-H 顺序，汇总到 .team/verifier/reports/round-<iter>/verify-<iter>.md）
python .team\verifier\tools\run_verify.py --iter final
# 认证独立复核
python .team\verifier\tools\verify_auth.py
# 单独复跑
python .team\verifier\tools\check_static.py
python .team\verifier\tools\check_loader.py --skin-id nightcord-at-25
python dsh-nightcord-skin\tools\dump_tokens.py --out .team\verifier\reports\round-final\tokens-final2.json
python .team\verifier\tools\check_residual.py --dump .team\verifier\reports\round-final\tokens-final2.json
python .team\verifier\tools\check_contrast.py --dump .team\verifier\reports\round-final\tokens-final2.json `
  --baseline .team\verifier\data\tokens-default-dark.json
python .team\verifier\tools\shots_matrix.py --iter final
python .team\verifier\tools\edge_checks.py --iter final
```

## 7. 证据文件索引

| 类别 | 路径 |
|---|---|
| 验收汇总 | `.team/verifier/reports/round-final/verify-final.md` / `.json` |
| 静态/加载器/残留/对比度报告 | `.team/verifier/reports/round-final/{static,loader,residual,contrast}-*.{json,md}` |
| token 快照 | `.team/verifier/reports/round-final/tokens-final.json`；基线 `.team/verifier/data/tokens-default-dark.json` |
| 8 屏截图 | `.team/verifier/shots/p0-*-dark-final.png` + `manifest-final.json` |
| 边界截图 | `.team/verifier/shots/edge-final/` + `.team/verifier/reports/edge-final.json` |
| 截图量化 | `.team/verifier/reports/shot-stats-20261127-045532.json` |
| 交叉证据（Lead/builder） | `shots/p0-3-dark-4.png`（代码块）、`p0-7-dark-5.png`（皮肤卡片）、`p0-8-dark-5.png`（模型菜单）、`p0-revert-default.png`/`p0-reactivated.png`（可逆性） |
| 上游交接 | `docs/p0-acceptance.md`、`.team/builder/build.md`/`fix.md`、`.team/reviewer/review.md` |

## 8. 准备阶段记录（保留）

<details>
<summary>工具链建设与校准（点击展开）</summary>

- 工具：`check_static.py`、`check_loader.py`、`check_contrast.py`、`check_residual.py`、`shots_matrix.py`、`edge_checks.py`、`shot_stats.py`、`verify_auth.py`、`run_verify.py`、`probe_gui.py`、`probe_dom.py`、`parse_official_tokens.py`。
- 校准：CSS 注释误报（@import/--dsw 注释不算声明）；skin.json `$schema` 不算远程资源；token-map 5 列表格且仅取 A/B/C 节；§E 豁免 2 条放行；8 位 hex 按 6 位基色比；焦点环 token 改为 `--dsw-focus-ring-color`；残留扫描扩到 6 场景 + SVG fill/stroke；部署副本逐字节一致性 S12。
- 认证复核：Lead 提供机制后独立验证「无 cookie 401 / 正确 200 / 篡改 401 / authority 不匹配 401」，并用它跑通全部截图；secret/cookie 未落盘。
- 基线：默认主题暗色 token 快照 `tokens-default-dark.json`（331 条）+ 全屏截图 `shots/baseline-active-current.png`；官方主题 token 独立解析 `data/official-tokens.json`（228 条：132 alias + 82 static + 13 specific + 1 menu）。
</details>
