# T09 · 页面样式与资产 `page.css` + `assets/`

> 状态：⬜ 待开始 ｜ 阶段：M1 ｜ 依赖：T07（DOM 结构与类名） ｜ 预估：0.5 d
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
