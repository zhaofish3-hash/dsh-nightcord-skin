# 前端交接说明（主线程参考实现 → 前端会话）

> **已归档（2026-12-17）**：前端会话已完成页面重做（`81fb617`）与频道图标（`8af8aca`），桌宠也已并入本插件；自 `HANDOFF-2026-12-17.md` 起由单一会话接管整个项目。下文「前端归另一会话」的权限划分仅作历史记录，不再生效。

> 2026-12-17 追加口径：**涉及前端页面/渲染的任务归属另一个会话**。主线程已写出的客户端代码仅作参考实现/草稿，
> 由前端会话决定接手、重写或替换；主线程不再继续修改 `D:/remove/dsh-nightcord-skin/plugin/src/client/*`、`D:/remove/dsh-nightcord-skin/plugin/src/runtime.js`、`D:/remove/dsh-nightcord-skin/plugin/src/client/assets/*`。
> 宿主侧（`D:/remove/dsh-nightcord-skin/plugin/index.js`、`D:/remove/dsh-nightcord-skin/plugin/src/host/*`）与构建脚本（`D:/remove/dsh-nightcord-skin/tools/build_plugin.py`）仍由主线程维护。
> 仓库根目录：`D:/remove/dsh-nightcord-skin`（分支 `feat/1.1.0-nightcord`）。

## 1. 现有前端文件（参考实现）

| 文件 | 任务 | 作用 | 测试 |
|---|---|---|---|
| `D:/remove/dsh-nightcord-skin/plugin/src/client/trigger.js` | T06 | `NC` 命名空间 + `mountNightcord(ctx, require)`：先 `GET config` 门控，再可选注入 `slots/layout/sessions`，注册 `main` keyed 面板 `nightcord`，订阅 `sessions.list` / `layout.panelInfo` 的状态机（进入/退出/exited/不轮询） | `D:/remove/dsh-nightcord-skin/tools/test_nightcord_trigger.mjs`（13） |
| `D:/remove/dsh-nightcord-skin/plugin/src/client/page.js` | T07 | `NC.CHARACTERS` / `NC.STRINGS` / `NC.page.create(container, handlers)` → `render / appendLine / setTyping / setTurn / showCare / setBanner / setEnabled / destroy`；纯手写 IIFE，无依赖、无 fetch、无 setInterval | `D:/remove/dsh-nightcord-skin/tools/test_nightcord_page.mjs`（18，含 T10 文案扫描） |
| `D:/remove/dsh-nightcord-skin/plugin/src/client/store-client.js` | T08 | `NC.client = { attach, detach, send, stop, clear, _bind, state }`：GET record → render → SSE 消费（hello/typing/line/care/turn/ping）→ 连续失败回退 250 ms 轮询；`send` 带首轮指纹；`detach` abort + generation 防串台 | `D:/remove/dsh-nightcord-skin/tools/test_nightcord_store_client.mjs`（12） |
| `D:/remove/dsh-nightcord-skin/plugin/src/client/page.css` | T09 | 全部选择器以 `.nc-root` 为根、局部 `--nc-*` 变量、固定暗色；**不内嵌字体**（2026-12-17 前端重做已移除原 4 个 woff2 子集，改系统字体栈） | 构建校验 + 对比度记录见 `D:/remove/dsh-nightcord-skin/docs/tasks/T09-page-style-assets.md` |
| `D:/remove/dsh-nightcord-skin/plugin/src/client/assets/` | T09 | 4 张头像（`avatar-<id>.png`，来自 `C:/Users/Lenovo/WorkBuddy/2026-12-17-00-09-30/discord-clone.html` 的官方裁剪）+ 自绘 `channel.svg` + `README.md` 来源登记（R8：仅本机自用） | 构建期内联为 `NIGHTCORD_ASSETS` |
| `D:/remove/dsh-nightcord-skin/plugin/src/runtime.js` | T06 | 最小接线：`factory(require)`、`mount(ctx, require)` 在皮肤三件套后 `try { mountNightcord(ctx, require) } catch`；`inject: ['theme']` 不变 | `D:/remove/dsh-nightcord-skin/tools/test_plugin_runtime.mjs`（6，不动） |
| `D:/remove/dsh-nightcord-skin/tools/preview_nightcord.html` | T07/T09 | 静态预览壳：引 `page.css`，`NC.ASSETS` 用相对路径，假数据驱动六种状态（含「用户头像钩子」演示 `NC.page.setUserAvatar`） | 浏览器手开 |
| `D:/remove/dsh-nightcord-skin/tools/test_nightcord_client.mjs` | T12 | import 汇总 trigger / page / store-client 三组用例 | `node --test` |
| `D:/remove/dsh-nightcord-skin/plugin/client.js` | 构建产物 | 由构建脚本生成，勿手改 | `build_plugin.py --check` |

构建（在 `D:/remove/dsh-nightcord-skin` 下执行）：`python D:/remove/dsh-nightcord-skin/tools/build_plugin.py` 把 `D:/remove/dsh-nightcord-skin/plugin/src/runtime.js`、`D:/remove/dsh-nightcord-skin/plugin/src/client/trigger.js`、`D:/remove/dsh-nightcord-skin/plugin/src/client/store-client.js`、`D:/remove/dsh-nightcord-skin/plugin/src/client/page.js` 按序拼进同一 IIFE，并把 `D:/remove/dsh-nightcord-skin/plugin/src/client/page.css` → `NIGHTCORD_CSS`、`D:/remove/dsh-nightcord-skin/plugin/src/client/assets/*` → `NIGHTCORD_ASSETS` 内联。前端会话改这些源文件后必须重跑构建（`--check` 会拦截手改 `D:/remove/dsh-nightcord-skin/plugin/client.js`）。

## 2. 可沿用的对接契约（可改，但改了要同步）

- **与宿主 HTTP/SSE 的契约**（冻结在 `D:/remove/dsh-nightcord-skin/docs/tasks/README.md` §3.5）：`GET /nightcord-at-25/config`、`POST /turn`、`POST /stop`、`GET|DELETE /record?sessionId=`、`GET /events?sessionId=`（SSE：`hello/typing/line/care/turn/ping`，`seq` 单调递增，事件 payload 不带 `sessionId`）。
- **记录 JSON**（`D:/remove/dsh-nightcord-skin/docs/tasks/README.md` §3.4）：`turns[].rounds[].lines[]` 含 `pass/care/text/raw/ms/error/usage`；前端渲染只显示 `pass === false && error === null && text` 的行。
- **客户端 URL 约定**：`new URL('nightcord-at-25/…', document.baseURI)`，`credentials: 'same-origin'`，禁止根绝对路径 `/nightcord-at-25/…`（`D:/remove/dsh-nightcord-skin/tools/build_plugin.py` 会拦）。
- **构建校验（前端源必须满足）**：新增 client 源不得有顶层 `import/export`、`fetch('/`、`http(s)://` 字面量；`page.js` 禁止非空 `innerHTML` 赋值（只允许清空 `=''`）；`page.css` 禁止 `--dsw-`、`@import`、远程 URL、行首 `body/html/:root/*`、花括号必须配平；新增客户端总体积（css + assets JSON + 三个 client 源）≤ 300 KB（当前 123,287 B）。
- **`NC` 命名空间**：`trigger.js` 定义 `NC` 与 `NC.ASSETS`（由构建注入的 `NIGHTCORD_ASSETS` 包装）；`page.js` 挂 `NC.page/CHARACTERS/STRINGS`；`store-client.js` 挂 `NC.client`；`trigger.js` 另设 `NC.exitToConversation()`。
- **开关**：客户端第一步必须 `GET config`，`enabled !== true`（含 404/网络失败）→ 零激活；宿主 `apply(ctx, { nightcordChat: false })` 零注册。
- **桌宠预留**：页面保留 `#nc-pet-slot`（`aria-hidden="true"`、`pointer-events:none`，CSS `position:absolute; right:16px; bottom:84px; width:220px; height:260px; z-index:20`）与记录字段 `petLines`（恒为 `[]`）；白ミク桌宠的嵌入契约与前端渲染由前端会话后续定。

## 3. 前端会话接手时的建议入口

1. 先读 `D:/remove/dsh-nightcord-skin/docs/nightcord-chat-feasibility.md` §4–§6、`D:/remove/dsh-nightcord-skin/docs/tasks/README.md` §3.4/§3.5/§3.7 与 `D:/remove/dsh-nightcord-skin/docs/tasks/T06-client-trigger.md`、`D:/remove/dsh-nightcord-skin/docs/tasks/T07-client-page.md`、`D:/remove/dsh-nightcord-skin/docs/tasks/T08-client-store-transport.md`、`D:/remove/dsh-nightcord-skin/docs/tasks/T09-page-style-assets.md`。
2. 现状验证（在 `D:/remove/dsh-nightcord-skin` 下）：
   - `node --test D:/remove/dsh-nightcord-skin/tools/test_nightcord_client.mjs`（43 项）
   - 浏览器打开 `D:/remove/dsh-nightcord-skin/tools/preview_nightcord.html`
3. 若重写：保留 `D:/remove/dsh-nightcord-skin/docs/tasks/README.md` §3.5 的 HTTP/SSE 契约与 §3.4 记录字段即可与宿主无痛对接；替换后同步更新 `D:/remove/dsh-nightcord-skin/docs/tasks/T06-client-trigger.md`、`D:/remove/dsh-nightcord-skin/docs/tasks/T07-client-page.md`、`D:/remove/dsh-nightcord-skin/docs/tasks/T08-client-store-transport.md`、`D:/remove/dsh-nightcord-skin/docs/tasks/T09-page-style-assets.md`、`D:/remove/dsh-nightcord-skin/tools/test_nightcord_trigger.mjs`、`D:/remove/dsh-nightcord-skin/tools/test_nightcord_page.mjs`、`D:/remove/dsh-nightcord-skin/tools/test_nightcord_store_client.mjs`，并重跑：
   - `python D:/remove/dsh-nightcord-skin/tools/build_plugin.py --strict`
   - `python D:/remove/dsh-nightcord-skin/tools/build_plugin.py --check`
   - `node --test D:/remove/dsh-nightcord-skin/tools/test_plugin_runtime.mjs`
   - `node --test D:/remove/dsh-nightcord-skin/tools/test_nightcord_client.mjs`
   - `python D:/remove/dsh-nightcord-skin/tools/test_skin.py`
4. 若沿用并微调：注意 `D:/remove/dsh-nightcord-skin/plugin/src/client/page.js` 的 `NC.STRINGS` 键名被 `D:/remove/dsh-nightcord-skin/tools/test_nightcord_page.mjs` 的 T10 文案测试扫描；`D:/remove/dsh-nightcord-skin/plugin/src/client/trigger.js` 源码禁止 `setInterval`/`setTimeout`；`page.js` 不直接 `fetch`，数据层只经 `NC.client`。

## 4. 已知待真机确认项（T00 §B / T13）

- 新建 `chat` 会话时 `projectionValues.agentPreset` / `retainedBy.mainView` 的就绪时序（决定是否自动进入夜聊页）。
- 桌面端 `dsh-app://app/` 经 shell 转发后 SSE 是否逐条到达、断开是否触发 `request.signal` abort。
- 真实模型调用的 reasoning 压低效果、首 token 延迟与整轮 8–12 次串行耗时。
- 这些属于 T13 真机验收，前端会话如先接手页面，可先用 `D:/remove/dsh-nightcord-skin/tools/preview_nightcord.html` + mock 数据推进视觉与交互；探针与真机清单见 `D:/remove/dsh-nightcord-skin/docs/tasks/notes/T00-spike.md` §B、`D:/remove/dsh-nightcord-skin/docs/tasks/T13-live-acceptance.md`。
