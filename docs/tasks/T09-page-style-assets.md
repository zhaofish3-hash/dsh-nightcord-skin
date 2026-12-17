# T09 · 页面样式与资产 `page.css` + `assets/`

> 状态：✅ 完成（2026-12-17，**主线程参考实现**；前端归属另一会话，见 `README.md` §0.1 与 `notes/frontend-handoff.md`） ｜ 阶段：M1 ｜ 依赖：T07（DOM 结构与类名） ｜ 预估：0.5 d
> **2026-12-17 前端会话已按参考图重做 `page.css`**：见本文末尾「前端会话重做说明」。
> 产出：`plugin/src/client/page.css`、`plugin/src/client/assets/`（4 头像 + 频道图标 + `README.md` 来源说明）、`tools/preview_nightcord.html` 的样式接入

## 背景

夜聊页的视觉来自 `discord-clone.html`（暗色、紫灰面板、Discord 式行式消息），但那份是写死 `top` 的静态稿。本任务把它变成一套**自包含、可伸缩、只作用于 `.nc-root` 内部**的样式表，并产出 4 张头像 + 频道图标；字体与图片最终由 T11 构建期内联进 `client.js`。硬约束：**不读不写宿主 `--dsw-*` token、不引远程资源、新增体积 ≤ 300 KB**（构建时校验，T11 执行）。

> 发布口径（2026-12-17 拍板）：1.1.0 **仅本机自用**——可沿用克隆稿的官方裁剪头像与字体子集，但必须在 `assets/README.md` 逐文件登记来源/尺寸/字节与"公开发布前替换"清单；R8 替换闸门留给未来公开发布的版本。

## 必读输入

1. `docs/nightcord-chat-feasibility.md` §5（页面结构、样式隔离、体积目标）、§8（R8 / R10 / R11）。
2. `docs/tasks/README.md` §3.7（DOM 约定）、§3.3（常量）。
3. `plugin/src/client/page.js`（T07：全部类名/状态/文案）。
4. `C:/Users/Lenovo/WorkBuddy/2026-12-17-00-09-30/discord-clone.html`：取色（`--bg/--panel/--chat/--text/--muted/--ph/--ico/--line/--out` 等变量）、消息行排布、频道栏宽度、成员列表样式、`@font-face`（Noto Sans JP / Nunito Sans 子集）与头像 base64。
5. `tools/check_contrast.py`（仓库已有对比度脚本，看能否复用/改写做页面配色校验）。

## 实现要求

### 1. `plugin/src/client/page.css`

- 所有选择器以 `.nc-root` 为根（如 `.nc-root .nc-msg`），**不出现** `body`、`html`、`:root`、`*` 等全局选择器；不出现任何 `--dsw-` 字样的声明或 `var(--dsw-…)` 引用。
- 在 `.nc-root { … }` 内定义自己的局部变量（`--nc-bg / --nc-panel / --nc-chat / --nc-sidebar / --nc-line / --nc-text / --nc-muted / --nc-accent / --nc-user-bubble / --nc-danger / --nc-font` 等），值取自克隆稿；页面固定暗色（不随宿主明暗切换，符合"凌晨一点的房间"设定）。
- 布局（全部用 flex/grid + 动态高度，禁止 `position:absolute` 写死 `top` 排消息）：
  - `.nc-root`：`position: relative; display: flex; height: 100%; min-height: 0; overflow: hidden; font-family: var(--nc-font); color: var(--nc-text); background: var(--nc-bg);`
  - `.nc-sidebar`：宽 220–240 px，纵向：频道名 → 成员列表 → 底部"清空记录"；窄屏（容器宽 < 720 px，用容器查询 `@container` 或媒体查询）收成 64 px 只留头像。
  - `.nc-main`：`flex: 1; min-width: 0; display: flex; flex-direction: column;`；`.nc-header` 固定高约 48 px；`#nc-messages` `flex: 1; overflow-y: auto; padding: 16px 20px;`；`.nc-composer` 底部固定，输入框自适应高度、发送/停止按钮右侧。
  - 消息行 `.nc-msg`：`display: flex; gap: 12px;` 头像 40 px 圆角；昵称 + 时间一行（时间小号 muted）；文本行高 1.55、允许长词换行、`white-space: pre-wrap; overflow-wrap: anywhere;`；用户消息 `.nc-msg-user` 用高亮气泡（右对齐或整行高亮，与角色消息可区分）。
  - `.nc-typing`：三点跳动动画（`prefers-reduced-motion: reduce` 时关闭动画）。
  - `.nc-care`：比普通消息更醒目的提示块（左侧强调色竖条、背景略亮），包含求助资源文案。
  - `.nc-banner`：顶部横幅（警示色边框/浅底，`role=alert`）。
  - `.nc-empty`：居中、muted、一行引导语。
  - `#nc-pet-slot`：`position: absolute; right: 16px; bottom: 84px; width: 220px; height: 260px; pointer-events: none; z-index: 20;`（本期为空，不占位、不挡点击）。
  - 按钮/输入框：`:focus-visible` 清晰描边；`[hidden] { display: none !important; }`；禁用态降透明度；`::placeholder` 用 `--nc-ph`。
- 对比度：正文与背景 ≥ 4.5:1，次要文字 ≥ 4.5:1（大字号 ≥ 3:1）；用 `tools/check_contrast.py` 或自写小脚本验证并在交付回报贴出关键组合的比值。
- 不写 `!important`（除 `[hidden]` 一条）；不引 `@import`；不出现 `http(s)://` 或 `url(assets/…)`（资产由构建内联后替换，源码里用 `var(--nc-avatar-kanade, none)` 或留空由 JS 设 `img.src`——**推荐后者**：头像由 page.js 从 `NC.ASSETS` 设 `src`，CSS 不管图片）。
- 字体：若克隆稿内嵌的 `@font-face` 子集（Noto Sans JP / Nunito Sans）在裁剪后仍能让"新增体积 ≤ 300 KB"，则把它们作为 base64 `@font-face` 放进 `page.css`（或单独 `fonts.css` 由构建并入），`font-family` 栈末尾保留 `"Microsoft YaHei", "PingFang SC", sans-serif` 兜底中文；若超预算，则**不内嵌字体**，只用系统字体栈，并在交付回报里写明体积账。

### 2. 资产 `plugin/src/client/assets/`

- `avatar-kanade.png`、`avatar-mafuyu.png`、`avatar-ena.png`、`avatar-mizuki.png`：从 `discord-clone.html` 的 base64 头像里挑出对应 4 人（按克隆稿成员名/顺序判断），解码落盘；建议压到 96×96 或 128×128 以内、单张 ≤ 20 KB（可用 PIL 或纯 Python 标准库重编码；环境无 PIL 时可直接沿用原图并记录体积）。
- `channel-nightcord.svg`（或 png）：频道图标，优先**自绘**简单 SVG（如"25"或月亮/音符母题），避免再引入官方素材（R8）。
- `assets/README.md`：逐文件写来源（克隆稿 base64 / 自绘）、尺寸、字节数，并醒目标注 **R8 闸门：公开发布前必须替换为自绘/占位或移除**。
- 命名约定：构建（T11）把 `avatar-<id>.png|jpg|webp` 与 `channel.*` 内联为 `NIGHTCORD_ASSETS['avatar:<id>']` 与 `NIGHTCORD_ASSETS.channel`（data URL）。

### 3. 预览页接入

- 更新 `tools/preview_nightcord.html`：引入 `page.css`；用 `<img>` 占位（或临时把 4 张头像以相对路径塞进 `NC.ASSETS`）让预览完整可见；分别展示：空状态、常规 2 轮对话、正在输入、错误横幅、care 块五种状态（可用按钮切换假数据）。

## 验收标准

- [ ] 预览页在浏览器中呈现完整暗色聊天室：侧栏 4 人、消息行、输入框、空位、typing、banner、care 均可见且不重叠（贴截图或描述检查项）。
- [ ] `grep -n "dsw-" plugin/src/client/page.css` 为空；`grep -nE "^(\s*)(body|html|:root|\*)" plugin/src/client/page.css` 为空。
- [ ] 无远程 URL、无 `@import`、无 `url(assets/`。
- [ ] 体积账：`page.css` + 字体（若有）+ 4 头像 + 图标 合计 ≤ 300 KB（未压缩源码字节），交付回报贴明细。
- [ ] 关键配色对比度全部达标（贴比值表）。
- [ ] 任务文档状态行改为 `✅ 完成（YYYY-MM-DD）`。

## 禁止事项

- 不改宿主 `--dsw-*` token；不在 `.nc-root` 外写任何选择器；不覆盖宿主全局样式。
- 不使用官方立绘/官方 Logo 新素材（头像沿用克隆稿属 R8 待替换项，必须登记）。
- 不引远程字体/图片；不新增依赖（用仓库已有 Python/Node 能力即可）。

## 体积账与对比度（2026-12-17 实测）

**体积（未压缩源码字节，构建脚本 `python tools/build_plugin.py` 输出）**

| 项 | 字节 |
|---|---|
| `page.css`（含 4 个 woff2 字体子集 base64 约 98 KB） | 107,790 |
| `assets JSON`（4 头像 PNG + 频道 SVG 内联 data URL） | 53,090 |
| `trigger.js` | 14,493 |
| `page.js` | 20,743 |
| **合计** | **196,116 / 307,200（余量 111,084）** |

- 头像：`avatar-kanade.png` 8,360 B（`AV.m_k`）、`avatar-mafuyu.png` 9,428 B（`AV.m_yuki`）、`avatar-ena.png` 11,218 B（`AV.m_enana`）、`avatar-mizuki.png` 9,933 B（`AV.m_amia`），均 76×76 PNG，单张 ≤20 KB；`channel.svg` 707 B 自绘。来源登记见 `plugin/src/client/assets/README.md`（本机自用口径，R8 公开发布前替换）。
- 字体：克隆稿的 Noto Sans JP 400/700、Nunito Sans 400/700 四个 woff2 子集已内嵌进 `page.css` 的 `@font-face`，`--nc-font` 末尾保留 `'Microsoft YaHei', 'PingFang SC', sans-serif` 兜底中文。

**对比度（WCAG 2.x 相对亮度，脚本计算）**

| 组合 | 比值 | 结论 |
|---|---|---|
| 正文 `#ffffff` / 聊天区 `#443f5c` | 9.95:1 | PASS |
| 次要文字 `#c9c4d6` / 聊天区 `#443f5c` | 5.85:1 | PASS |
| 次要文字 `#c9c4d6` / 面板 `#322c4a` | 7.74:1 | PASS |
| 正文 `#ffffff` / 用户气泡 `#5d5779` | 6.76:1 | PASS |
| 占位符 `#a8a3b8` / 输入框 `#2f2a44` | 5.60:1 | PASS |
| 横幅 `#ffe4e4` / `#4a2430` | 11.01:1 | PASS |
| 停止按钮 `#ffffff` / `#5b5478` | 7.04:1 | PASS |
| 发送按钮 `#17131f` / `#b9a7ff` | 8.73:1 | PASS |
| 正文 `#ffffff` / 侧栏 `#262138` | 15.47:1 | PASS |
| 次要文字 `#c9c4d6` / 侧栏 `#262138` | 9.10:1 | PASS |
| 正文 `#ffffff` / 求助块 `#322c4a` | 13.17:1 | PASS |
| 焦点描边 `#b9a7ff` / 面板 `#322c4a` | 6.29:1 | PASS |

**隔离检查**：`grep -n "dsw-" page.css` 为空；无行首 `body/html/:root/*` 选择器；无 `@import`、无 `http(s)://`、无 `url(assets/`；`page.js` 用到的 36 个 `nc-*` 类名在 `page.css` 均有规则。

## 前端会话重做说明（2026-12-17）

按参考图（`discord-clone.html` 渲染结果）重做 `page.css`，整文件替换。**资产未新增**，`build_plugin.py` 的 `ASSET_ORDER` 零改动。

### 1. 字体：去掉内嵌 woff2 子集（本条为有意偏离原约定）

原实现内嵌 4 个 `@font-face`（base64 约 98 KB），来自克隆稿。**已核实**克隆稿同目录的 `fetch_fonts.py` 的 `TEXTS` 列表
证明该子集是**按克隆稿日文用字裁剪**的，不含中文字形 —— 而本轮拍板用中文显示名（宵崎奏/朝比奈真冬/东云绘名/晓山瑞希），
保留子集会导致中日文混排字形不一致。故按本文「若超预算，则不内嵌字体，只用系统字体栈」的口径**移除全部 `@font-face`**，
`--nc-font` 走系统字体栈（`gg sans` / `Nunito Sans` / `Noto Sans JP` / 日文系统字体 / `Microsoft YaHei` / `PingFang SC` / `Segoe UI` / `system-ui`）。
副作用：日文副标题「25時、ナイトコードで。」也改走系统字体，不再是 Noto Sans JP 字形。R8 官方素材面同时少一项。

### 2. 配色：取参考图原色，但次要文字/占位符提亮以过 WCAG

面板/聊天底/描边/正文/图标色直接取克隆稿；**次要文字与占位符在原色下不达标**，已提亮：

| 用途 | 参考图原色 | 原色对比度 | 改用 | 改后对比度 |
|---|---|---|---|---|
| 次要文字（时间/正在输入/空状态） | `#9a95a6` | 2.97:1（FAIL） | `#c0bbce` | chat 4.62:1 / panel 6.06:1 |
| 输入框占位符 | `#8b8699` | 3.22:1 | `#b0abbe` | panel 5.08:1 |

其余关键组合（实测）：正文/聊天底 8.64:1、侧栏成员名/面板 9.37:1、图标/面板 5.32:1、用户昵称/聊天底 4.85:1、
横幅文字/横幅底 11.01:1、停止图标/面板 5.58:1 —— 全部 ≥ 4.5:1。

### 3. 排布与体积

- 侧栏 300 px（参考图 300.5 px）；消息行头像 38 px、间距 13 px；昵称 16 px/19 px 粗体，时间 12 px；正文 16 px/28 px。
- 输入区改为参考图的圆角输入盒（`--nc-panel` 底 + 内描边），发送/停止为右侧图标按钮（纯 CSS 伪元素绘制，无 `url()`、无 SVG 节点）。
- 焦点态：输入框自身 `outline: 0`，由输入盒外框 `:focus-within` 统一表达（避免双层描边）；按钮保留 `:focus-visible` 描边。
- 桌宠空位 `#nc-pet-slot` 的位置/尺寸/`pointer-events`/`z-index` **未改动**（属对外约定）。
- 体积账（`build_plugin.py --strict` 实测）：`page.css` 11,776 B + assets JSON 53,186 B + 三个 client 源 58,421 B = **123,383 B / 307,200 B**（余量 183,817 B）。

### 4. 频道图标重绘（2026-12-17 追加）

上一版自绘的 `channel.svg`（深色圆角底板 + 渐变月牙 + 音符，707 B）在 23 px / 24 px 下糊成一团，本次重绘为**纯白开口月牙 + 两眼点**（780 B）。
清单见 `docs/tasks/notes/channel-icon-fix.md`。

- **图形**：月牙 = 外圆减去内圆，**内圆越出外圆** → 右侧真开口、上下两个尖角；用两段圆弧（`A` 指令）一次成型，无 `<mask>`、无 `evenodd`；两眼点为独立 `<circle>`，落在内圆暗区内。
- **几何来源**：按参考稿 **`m_k`（= `avatar-kanade.png`，76×76，完整不触边）** 实测双圆拟合 —— 64 视口下外圆 `32,32 / r 30`、内圆 `40.20,32.23 / r 22.44`、
  眼点 `31.44,32.05 / r 3.85` 与 `47.68,32.07 / r 3.72`；开口余量取 0.5 px（76 空间），尖角落在参考稿右侧实际断开处，**IoU 0.9274**。
  > 初版曾照搬参考稿的频道图标 `c_side`（46×46），但**该图本身就被画框裁掉了下边与右边**（下边触边 23 px、右边 4 px），换算后外圆超出 64 视口被裁 → 已废弃，改为取完整月牙。
- **不裁切自检**：路径采样点范围 `x[2.01, 60.54] y[2.03, 62.00]`，全部落在 64 视口内；外圆整圆留边 2。
- **显示尺寸**：侧栏胶囊 `.nc-channel-icon` 23×23（与参考稿 `.pill .icon{width:23px;height:23px}` 一致）；
  聊天区头部 `.nc-header-icon` 由 27×24 **改为 24×24 正方形**，消除 `object-fit: contain` 的左右 1.5 px 留白。
  23 px 下尖角间距 7.2 px（开口清晰）、眼点直径约 2.7–2.8 px、中心距 5.8 px，仍可分辨。
- **对比度**：白色月牙压 `--nc-panel #3c3656` ≈ 11:1。
- **构建**：`ASSET_ORDER` 的 `("channel", "channel")` 键与文件名均未变 → `tools/build_plugin.py` 零改动；`channel.svg` 707 B → 790 B。
- **校验**：`--strict` / `--check` 通过；`test_nightcord_client.mjs` 43/43、`test_plugin_runtime.mjs` 6/6、`test_skin.py` 41/41（单测对频道图标零断言）。
