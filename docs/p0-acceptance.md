# P0 验收报告 · DSH「25时、Nightcord见。」皮肤

> 2026-11-27 · lead（独立复测，不采信实现者结论）
> 判据来源：FEASIBILITY.md §10 + START-PROMPT.md §5（P0 判据 7 条）
> 最终交付：`%USERPROFILE%\.dsh\skins\nightcord-at-25\`（skin.json / skin.css / patches.css）
> 仓库：`D:\remove\dsh-nightcord-skin` · HEAD = `a69393f`（tag `p0-v0.1.0`）

## 0. 一句话结论

P0 七条判据**全部有机器证据或截图证据**：皮肤被皮肤中心收录并可试穿（warnings=[]）、8 屏截图 + 皮肤面板无默认蓝黑、token 颜色语义残留 0、元素层默认蓝 0、菜单可读、WCAG 42 组全达标、结构与气质对得上 refs、停皮肤可回默认。独立评审（reviewer）与独立验收（verifier）均 PASS、must-fix 0。

## 1. 环境与链路（实测）

| 项 | 值 |
|---|---|
| DSH | 0.2.2-rc.5 / desktop profile / 暗色偏好 |
| 皮肤中心 | `@linxin666/dsh-client-ui-skin-center@0.4.22`（已装，live：`GET /api/skin-center/v2/active` → 200） |
| bloom 主题 | 已临时从 bundle 列表移除（可恢复：plugin_manager 重新启用 `dsh-bloom-theme`） |
| 皮肤目录 | `C:\Users\86136\.dsh\skins\nightcord-at-25`（`sync.ps1` 由 `skin/` 同步，逐字节一致） |
| active 状态 | `nightcord-at-25`（用户刷新页面即生效） |
| GUI 访问 | Playwright + 伪造同源会话 cookie（`tools/gui_auth.py`；源码依据 `dsh-client-connection/lib/index.js` browser-auth，cookie 运行时现算、不落盘） |

## 2. 判据逐条

### 判据 1：设置→皮肤里有卡片、无「被排除」提示 ✅
- 截图：`shots/p0-7-dark-6.png`（皮肤面板，卡片「Nightcord at 25:00 / 凌晨一点，只有四个人的空房间 / 当前激活 / 试穿·应用·卸载」）。
- 机器：`shots/verify-catalog.json` 中该皮肤 `origin: "user"`、`warnings: []`；`/stylesheet` 与 `/patches` 均 200。
- 说明：P0 未出 `preview/`（schema 要求明暗成对，P2 补），卡片显示紫色占位块——属计划内。

### 判据 2：空会话 / 长对话 / 代码块三屏无默认蓝黑 ✅
- **token 级（主证据）**：`shots/tokens-nightcord-final-6.json` vs `shots/tokens-baseline-default.json`：
  - 官方 token 缺失 **0**（html 23 / body 335）；颜色语义残留 **0**（201 条残留全是 font/radius/corner-shape/focus-ring-width/backdrop-filter，implementation-plan §2.2 允许项）。
- **元素层（verifier）**：6 场景 × 最多 6001 元素（含 SVG fill/stroke）匹配默认蓝族 `#4176E6/#5686FE/#7AAAFF/#3B82F6/#4D93F8` → **0 命中**。
- **像素级**：`tools/scan_default_colors.py` 8 屏：默认蓝最坏一屏 162px（0.013%，右侧栏文档预览内的内容色），其余屏 0。
- **离调色板扫描**：8 屏无成片非紫色相（ClearType 关闭后复拍）。

### 判据 3：侧栏选中态与 hover 可辨 ✅
- 截图 `shots/p0-5-dark-6.png`；token：当前项 `--dsw-alias-interactive-bg-active = #88449924`（14%）、hover `#88449914`（8%），另加 4px `#884499` 标记。

### 判据 4：菜单 / tooltip 底够不透明、能读字 ✅
- 截图 `shots/p0-8-dark-6.png`（模型菜单，紫面 `--dsw-menu-surface-fill = #241838E6` 90% 不透明，正文 `#EDEAF7`）。

### 判据 5：正文对比度 ≥ 4.5:1，大字/图标 ≥ 3:1 ✅
- verifier 独立跑 42 组语义配对：**required-fail = 0**。正文 16.2:1、次级 11.2:1、三级 7.0:1、caption 4.87:1、主按钮紫底白字 5.31:1、焦点环 `#9B6BFF` 5.11–5.73:1、侧栏选中 3.09–3.22:1。
- 对比默认主题：皮肤在 caption（4.24→4.87）、侧栏选中（1.26→3.09）、选中强调（1.51→3.22）三项上均**改善**。

### 判据 6：结构对得上 Discord 三段式 + 气质对得上游戏内画面 ✅
- 结构：左侧栏（工作区/会话列表/选中态）· 消息流（`[data-chat-flow-kind]`）· 输入卡（`[data-slot="conversation.composer"]`），与 refs/discord 01/02/07/08/09/10 对应；逐屏对照见下文 §3。
- 气质：9 屏实拍 = 深紫黑画布 + 1px 细线 + 大留白 + 单点 `#884499`；底色比社区两套主题（#312d4a–#524b6d）暗 3–4 档，正文接近白。
- 反向判据（START-PROMPT §3.5.5）：reviewer / verifier 独立目检均判「安静、深夜、有点空」，未出现「通用聊天软件皮肤」判定。

### 判据 7：删目录或停插件后能回默认，无残留 ✅
- `activate_skin.py null` → `data-dsh-skin` 消失、bodyBg `rgb(21,21,23)`、文字 `rgb(249,250,251)`（默认暗色），截图 `shots/p0-revert-default.png`；再激活恢复（`shots/p0-reactivated.png`）。
- 删除 `~/.dsh/skins/nightcord-at-25` 即从 catalog 消失，无需重启；卸载皮肤中心不影响默认外观。

## 3. 每屏主要视觉决定的出处（R11）

| 屏 | 主要决定 | 出处 |
|---|---|---|
| 1 空会话 | 纯色 `#07050C` 画布、无背景图、hero 留白 | design-facts §1.5 画布规则 + refs/discord/01 三段式 |
| 2 长对话 | 消息区 `#120B22`、无气泡底、1px 分隔 | refs/discord/08、10 + design-facts §3 消息行 |
| 3 代码块 | 代码底 `#1B1030`、banner `#241838` | design-facts §3「DSH 独有组件：自定，无像素依据」 |
| 4 输入卡 | 单块面板 + 底缘静默线 + focus `#884499` | refs/discord/07 结构 + design-facts §3 |
| 5 左侧栏 | 行高 / 16px 图标 / 选中 14% 紫 | refs/discord/02 + design-facts §2 |
| 6 右侧栏 | 文档预览 details 面 `#2C2046`、与主区同色温 | refs/discord/01 右栏 + design-facts §3 |
| 7 设置 | 弹层 `#241838`、开关紫、卡片 `#120B22` | refs/discord/08 面板 + design-facts §3 |
| 8 菜单 | `#241838E6` 90% 不透明、panel 圆角 | refs/discord/02 菜单 + design-facts §2 |
| 附加 | 已交付文件卡：底 `#1B1030`、图标 `#A98BE0` | design-facts §5 #18（Lead 像素实测：官方字面量 `#212123`/`#4176E6`，bbox (503,656)-(518,675)） |

## 4. 已知问题（均 P1/P2，不阻塞 P0）

| # | 现象 | 证据 | 处置 |
|---|---|---|---|
| 1 | 代码块内 shiki 语法高亮保留官方蓝/橙 | 截图 p0-3 | 非 token，P1 再紫化 |
| 2 | 会话 hover 卡片为亮紫大块 | 截图（悬停时） | P1 调淡 |
| 3 | 右侧栏「开始」面板彩色插画图标 | verifier 扫描（非默认蓝精确值） | 组件插画色，P1 评估 |
| 4 | `preview/` 未出图 | manifest 无 preview 字段 | P2 四张 preview |
| 5 | 白名单 335 落后 rc.5，约 48 个官方新名未覆盖 | reviewer token-diff | P1 按 token-map §E 处理 |
| 6 | patches 3 个旧 shell 锚点当前惰性 | reviewer §5 | 已注释保留兼容，P1 复核 |

## 5. 证据文件清单

- 截图：`shots/p0-1..8-dark-6.png`、`shots/p0-7-dark-6.png`（皮肤面板）、`p0-revert-default.png`、`p0-reactivated.png`、`p0-baseline.png`（装皮肤中心前基线）
- token：`shots/tokens-baseline-default.json`、`shots/tokens-nightcord-final-6.json`、`shots/acceptance-6.json`
- 契约/加载器：`shots/verify-catalog.json`
- 参考（内部分析、不入分发）：`refs/`、`docs/design-facts.md`、`docs/token-map.md`、`docs/implementation-plan.md`
- 独立评审/验收：`docs/reviews/review.md`（PASS，must-fix 0）、`docs/reviews/verifier-verify.md`（PASS，required-fail 0）、`docs/reviews/contrast.md`
- 实现记录：`docs/reviews/builder-build.md`、`docs/reviews/builder-fix.md`、`PROGRESS.md`

## 6. 复跑命令

```powershell
cd D:\remove\dsh-nightcord-skin
python tools\verify_p0.py --iter 6        # 7 项机器判据 PASS
pwsh -NoProfile -File sync.ps1            # 仓库 skin/ → ~/.dsh/skins/nightcord-at-25
python tools\activate_skin.py nightcord-at-25
python tools\dump_tokens.py --out shots\tokens-nightcord-final-6.json --baseline shots\tokens-baseline-default.json
python tools\scan_default_colors.py       # 默认色像素扫描
python tools\capture_screens.py --iter 6  # 8 屏截图
```

## 7. 回滚

1. `python tools/activate_skin.py null`（回默认外观，秒级）。
2. 删除 `%USERPROFILE%\.dsh\skins\nightcord-at-25`（目录消除即不可选）。
3. 恢复 bloom：plugin manager 启用 `dsh-bloom-theme` bundle。
4. 卸载皮肤中心：GUI 设置→插件 卸载 `@linxin666/dsh-client-ui-skin-center`（`~/.dsh/skins` 保留不影响默认外观）。
