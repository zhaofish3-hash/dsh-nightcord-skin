# T07 · 夜聊页面组件 `page.js`

> 状态：✅ 完成（2026-12-17，**主线程参考实现**；前端归属另一会话，见 `README.md` §0.1 与 `notes/frontend-handoff.md`） ｜ 阶段：M1 ｜ 依赖：无（可脱离模型、用假数据独立开发） ｜ 预估：0.8 d
> **2026-12-17 前端会话已按参考图重做**（`page.js` 整文件替换）：见本文末尾「前端会话重做说明」。原 18 项单测**未改动且全绿**。
> 产出：`plugin/src/client/page.js`、`tools/preview_nightcord.html`（静态预览壳，配合 T09 的 `page.css` 使用）、`tools/test_nightcord_page.mjs`

## 背景

把 `discord-clone.html`（1400×984 静态稿，消息区是写死 `top` 的绝对定位）重做成**动态列表**的聊天页：频道栏 4 人、消息流、输入框（IME 安全）、正在输入、停止、错误提示、空状态、桌宠空位。本任务只写 DOM 结构与交互逻辑（纯手写 JS，不引 React、不引依赖），视觉样式与资产由 T09 的 `page.css` 负责；本任务不直接 `fetch`，所有数据/动作经 `handlers` 与返回的 API 由 T08 驱动。

## 必读输入

1. `docs/nightcord-chat-feasibility.md` §5（页面结构、输入框、空状态、桌宠空位、样式隔离）。
2. `docs/tasks/README.md` §3.1（角色显示名与顺序）、§3.4（记录 JSON，渲染输入）、§3.7（DOM 约定，冻结）。
3. `C:/Users/Lenovo/WorkBuddy/2026-12-17-00-09-30/discord-clone.html`（看结构、文案、频道名、成员列表、时间/气泡排布；**不要照抄它的绝对定位**）。
4. `plugin/src/client/trigger.js`（T06：`NC` 命名空间；未就绪时按 README §3.7 约定自行挂到 `NC.page`）。

## 接口（供 T08 / 预览壳调用）

```js
// plugin/src/client/page.js  （拼接顺序最后，共享 IIFE 作用域）
NC.CHARACTERS = [ { id:'kanade', name:'宵崎奏', avatar:'kanade' }, … ]   // 顺序 奏/真冬/绘名/瑞希
NC.STRINGS = { … }   // 页面全部可见文案集中在这里（中文默认；键名见下）
NC.page = {
  create(container, handlers)
  // container: 挂载点元素（trigger 传入面板容器）；handlers: { onSend(text), onStop(), onBack(), onClear() }
  // 返回 page API：
  //   render(record|null)                 // 全量渲染（首次载入 / 轮询对齐 / 清空后传 null）
  //   appendLine(turnId, round, line)     // 增量上屏一条 line（pass/error 行内部忽略）
  //   setTyping(speakerId | null)         // 状态条"正在输入…"；null 隐藏
  //   setTurn(status, reason)             // 'running' | 'done' | 'aborted' | 'failed'：切换输入框/按钮/横幅
  //   showCare(turnId)                    // 在消息流底部追加固定求助资源块（文案取 NC.STRINGS.care）
  //   setBanner(text | null)              // 顶部横幅（错误原因/无模型提示）
  //   setEnabled(bool)                    // 开关/服务不可用时的只读态（正常不会出现）
  //   destroy()                           // 卸载 DOM 与全部监听
}
```

## 实现要求

### 1. DOM 结构（类名/id 与 README §3.7 一致；全部 `nc-` 前缀）

```
.nc-root[data-nc-panel="nightcord"]
├─ aside.nc-sidebar
│  ├─ .nc-channel            "# nightcord" + 副标题（25時、ナイトコードで。）
│  ├─ ul.nc-members          4 个 li.nc-member[data-nc-member="<id>"]（头像 img.nc-avatar + 显示名；白ミク不列入）
│  └─ button#nc-clear        清空记录（两步确认：首次点击变为"再点一次确认清空"，3 s 未点自动还原）
├─ section.nc-main
│  ├─ header.nc-header       "# nightcord" + 右侧 button#nc-back「返回普通对话」
│  ├─ #nc-messages.nc-messages[role="log"][aria-live="polite"]
│  │   ├─ .nc-empty          空状态："这里只有你们五个人。"
│  │   ├─ .nc-day / .nc-msg  消息行：.nc-msg[data-nc-role="user|kanade|mafuyu|ena|mizuki"]（头像/昵称/时间/文本）
│  │   ├─ .nc-msg.nc-msg-user 用户消息（右侧或高亮，由 CSS 定）
│  │   ├─ .nc-typing         正在输入气泡（.nc-typing 单独一个，放列表底部，setTyping 时显示）
│  │   └─ .nc-care           求助资源块（showCare 时追加在末尾，只追加一次/每 turn 一次）
│  ├─ .nc-banner[role="alert"]（默认 hidden；setBanner 时显示）
│  └─ form.nc-composer
│      ├─ textarea#nc-input（placeholder 取 NC.STRINGS.placeholder；生成中切 NC.STRINGS.placeholderBusy）
│      ├─ button#nc-send[type=submit]「发送」
│      └─ button#nc-stop[type=button]「停止」（仅生成中显示）
└─ #nc-pet-slot[data-nc-slot="pet"][aria-hidden="true"]   ← 始终为空、pointer-events:none（CSS 见 T09）
```

- 角色头像 `img.src` 由 T09 构建期内联成 data URL 后经 `NC.ASSETS.avatar(id)` 提供；T09 未就绪时用 `NC.ASSETS?.avatar?.(id) ?? ''` 兜底（空 src 不报错）。
- 时间显示：`new Date(line 所在 turn 的 user.at / endedAt).toLocaleTimeString('zh-CN', { hour:'2-digit', minute:'2-digit' })`；记录里没有逐条时间戳，角色消息沿用所属 turn 的 `user.at`（或当前时间，增量上屏时用 `new Date()`）。

### 2. 渲染规则

- `render(record)`：清空 `#nc-messages`；`record == null || turns.length === 0` → 显示 `.nc-empty`；否则按 `turns` 顺序渲染：每条 turn 先渲染 user 消息，再按 `rounds[].lines` 顺序渲染成功行（`pass === false && error === null && text`）；`care === true` 的行渲染后若该 turn `care === true` 则追加一次 `.nc-care`（`NC.STRINGS.care`，内容由 T10 定稿，先放占位文案：「如果你现在很难受，请先联系身边信任的人；必要时拨打当地心理援助热线。」）；`turn.status === 'running'` 且非当前活跃 → 渲染为普通已完成内容（store 载入时已改 aborted）。
- `appendLine`：忽略 `pass` 与 `error` 行；成功行追加 DOM 节点并滚底；同一 turn 内 `care` 行之后若 `NC.client` 另发 `showCare` 则不重复追加（内部记录已展示的 turnId）。
- 自动滚底：仅当用户当前距底部 < 80 px，或新消息是自己发的，才滚到底；否则不打扰。
- 文本一律用 `textContent`，**禁止 innerHTML 拼接用户/模型文本**（防注入）。

### 3. 输入与交互

- Enter 发送、Shift+Enter 换行；**IME 组词中不发送**：监听 `compositionstart/compositionend` 置 `composing` 标记，并在 `keydown` 同时检查 `event.isComposing || event.keyCode === 229`。
- 发送：`text = value.trim()`；空串不发；调用 `handlers.onSend(text)` 后清空输入框（失败回填？不需要，错误由 banner 表达）；发送后 `setTurn('running')` 由 T08 驱动，本组件在 `onSend` 后立即进入 busy 态（乐观），`setTurn('done'|'aborted'|'failed')` 解除。
- busy 态：`#nc-input` 只读/禁用（`disabled`），`#nc-send` 隐藏，`#nc-stop` 显示，placeholder 切 `NC.STRINGS.placeholderBusy`（"她们正在说话…"）。
- 停止：点击 `#nc-stop` → `handlers.onStop()`；按钮立即禁用防连点。
- 返回：`#nc-back` → `handlers.onBack()`（T06 的 `NC.exitToConversation`）。
- 清空：两步确认后 `handlers.onClear()`；本组件不自己删数据，等 T08 调 `render(null)`。
- 文本域高度自适应（`input` 事件重算 `style.height`，上限约 5 行）。
- 键盘焦点：面板激活时聚焦 `#nc-input`；`destroy()` 移除所有监听。

### 4. 文案表 `NC.STRINGS`（键名固定，T10 可改值/加英文）

`channelTitle`（"nightcord"）、`channelSub`、`placeholder`、`placeholderBusy`、`send`、`stop`、`back`、`clear`、`clearConfirm`、`busyClear`（"还在生成中，先停止再清空"）、`empty`、`typing`（模板，`{name}`）、`care`、`errTimeout`、`errAuth`、`errQuota`、`errNetwork`、`errNoModel`、`errGeneric`、`quiet`（"房间安静了"）、`retryHint`。

### 5. 静态预览 `tools/preview_nightcord.html`

- 纯静态 HTML：`<link rel="stylesheet" href="../plugin/src/client/page.css">` + 内联 `<script>` 定义最小 `NC = {}` 后 `<script src="../plugin/src/client/page.js">` + 一段假数据驱动脚本（1 个 turn、user + 4 人各 1 条 + 1 条 care 示例 + typing 演示按钮）。
- 用浏览器直接打开即可看到完整页面（M1 验收用）；T09 补齐 CSS/头像后效果完整。

## 测试（`tools/test_nightcord_page.mjs`，`node:test` + 最小 DOM mock；可复用 `tools/test_plugin_runtime.mjs` 的轻量 DOM 思路，或直接测纯函数部分）

- IME：`compositionstart` 后按 Enter 不触发 `onSend`；`compositionend` 后 Enter 触发。
- Enter 发送 / Shift+Enter 不发送 / 空串不发送 / 发送后清空输入框并进入 busy。
- `render(record)`：pass/error 行不渲染；care 行后出现 `.nc-care`；空记录显示 `.nc-empty`；用户/角色 `data-nc-role` 正确。
- `setTyping('ena')` → `.nc-typing` 文本含"东云绘名"；`setTyping(null)` 隐藏。
- 两步清空：第一次点击不调 `onClear`，第二次才调；3 s 超时还原（可用假定时器或直接调内部 reset）。
- `destroy()` 后事件不再触发、DOM 清空。

## 验收标准

- [ ] 预览页在浏览器打开可见完整结构（频道栏 4 人 + 消息流 + 输入框 + 空位），无控制台报错。
- [ ] 所有文本经 `textContent` 写入；`grep -n "innerHTML" plugin/src/client/page.js` 为空（或仅用于清空容器 `=''`）。
- [ ] 无 `import/export`、无依赖、无 `fetch`、无 `setInterval`。
- [ ] 上述测试全过；任务文档状态行改为 `✅ 完成（YYYY-MM-DD）`。

## 禁止事项

- 不写全局样式、不覆盖宿主 `--dsw-*`；不在 `.nc-root` 之外创建 DOM。
- 不实现 HTTP/SSE/轮询（T08）、不实现触发/面板注册（T06）、不抄克隆稿的绝对定位。
- 不在页面里放白ミク成员项或非空桌宠内容。

## 前端会话重做说明（2026-12-17）

参考图 = `discord-clone.html` 的渲染结果。本次按图重做了视觉与 DOM，**`NC.page` 的 8 个方法签名与 `NC.CHARACTERS` / `NC.STRINGS` 键名全部保留**，
`store-client.js` 与 `trigger.js` **零改动**，`tools/test_nightcord_page.mjs` **零改动且 18/18 通过**。

与上文原始约定的差异（有意为之，已同步 `page.css` / `assets/README.md`）：

| 项 | 原约定 | 重做后 |
|---|---|---|
| 侧栏 | 频道名 + 副标题 + 4 人成员 + 清空 | 服务器名（`channelSub`）+ 细分隔线 + 频道胶囊 `# nightcord` + 4 人成员 + 底部清空 |
| 用户消息 | 右对齐气泡（`.nc-msg-user`） | **行式**（头像 + 昵称 + 时间 + 文本），与角色消息同排布，仅靠昵称色（`--nc-accent`）区分；`.nc-msg-user` 类名保留 |
| 发送/停止 | 文字按钮 | **图标按钮**（图标由 `page.css` 伪元素绘制），文字移至 `aria-label` / `title`；`#nc-send` / `#nc-stop` 的 id 与 hidden/disabled 行为不变 |
| 用户头像 | 无 | 行式后需要；**本期为 CSS 占位圆**（`.nc-avatar-empty`），留 `NC.page.setUserAvatar(src)` 钩子待接 DSH 登录用户头像 |
| 时间 | `toLocaleTimeString` | 今天 → `今天 16:02`；跨天 → `12月16日 16:02`（新增 `STRINGS.today`） |
| 新增 STRINGS 键 | — | `userName`（默认「你」）、`today`（默认「今天」）；原 21 个键值未改 |
| 新增 API | — | `NC.page.create()` 额外返回 `setUserAvatar(src)`（纯附加，不影响既有调用方） |

实现约束（为兼容既有单测 DOM 桩）：`page.js` 只用 `createElement` / `className` 字符串 / `setAttribute`，
**不用** `classList`、`createElementNS`、属性选择器；无图头像不设空 `src`（避免按 `baseURI` 发无谓请求），改用 `div.nc-avatar.nc-avatar-empty`。

