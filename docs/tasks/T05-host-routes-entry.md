# T05 · 宿主入口 `index.js` + 路由 `routes.js` + 模型调用

> 状态：✅ 完成（2026-12-17） ｜ 阶段：M2 ｜ 依赖：T00（spike 结论）、T04（orchestrator） ｜ 预估：0.5 d
> 产出：`plugin/index.js`、`plugin/src/host/routes.js`（含 `callModel` / `resolveModel` / `createHub`，可拆 `plugin/src/host/llm.js`）、`tools/test_nightcord_routes.mjs`

## 背景

宿主半把"浏览器页面"和"编排器"接起来：注册本地路由（默认鉴权）、用 `ctx.llm.stream` 真实调模型（声明 `purpose`、压 reasoning、透传 `signal`、解析 chunk 与 usage）、把编排器事件转成 SSE、提供记录读取/清空与设置查询。所有宿主 API 都是非公开契约，**一切以 T00 记录的签名与实测为准**；任何一步失败都必须整体降级为"没有这个功能"，不能影响宿主启动或皮肤。

## 必读输入

1. `docs/tasks/notes/T00-spike.md` §4–§8（路由注册签名、SSE 实测、模型调用形态、对 T05 的实现输入）——**先读它再动手**。
2. `docs/nightcord-chat-feasibility.md` §3、§4（采样约束）、§5（开关）、§8（R6 / R12 / R13）。
3. `docs/tasks/README.md` §3.3 常量、§3.5 HTTP 路由（冻结）、§3.6 导出签名、§3.8 设置项。
4. `plugin/src/host/{store,orchestrator}.js`（T01 / T04 产出）。
5. 参考写法：`C:/Users/Lenovo/.dsh/profiles/desktop/node_modules/dsh-better-sidebar/lib/index.js`（宿主路由注册）；DSH 源码包 `dsh-experimental-auto-review`（`purpose`/`signal`/`sessionId` 调 `llm.stream`）与 `dsh-session-title-llm`（`prepareCall`）——读法见 T00。

## 实现要求

### 1. `plugin/index.js`

```js
export const inject = ['webServer', 'llm']   // 名称以 T00 为准；只放必需服务，其余可选读取
export function apply(ctx, config = {}) { … }
```

- 读取 `enabled = config?.nightcordChat !== false`。`enabled === false` → **直接 return**：不注册路由、不建 orchestrator、不写文件。
- 整个 `apply` 包在 try/catch 里：任何异常 `console.warn('[dsh-skin-nightcord-at-25] nightcord 未启用：', err)` 后 return，绝不向上抛。
- 依次装配：`store` 模块 → `resolveModel`（见下）→ `hub = createHub()` → `orchestrator = createOrchestrator({ store, callModel, emit: hub.emit, rng: Math.random, config: 采样/超时配置 })` → `registerRoutes(ctx, { orchestrator, config: { enabled, ... }, store, hub })`。
- 用 `ctx.effect(() => disposer)` 或返回 cleanup 函数管理生命周期：卸载时 `disposer()` 注销全部路由、`orchestrator.dispose()`、关闭所有 SSE 连接。
- 保留文件头注释说明宿主半职责；不 import 任何第三方包。

### 2. 模型路由 `resolveModel`

- 优先级：① 插件 config 显式 `{ provider, model }`（可选字段 `reasoningEffort`）→ ② `ctx.agentDefaultModel?.currentSelection?.()`（T00 确认的调用方式，取 `{ provider, model, reasoningEffort? }`）→ ③ 取不到 → 返回 `null`。
- 取不到时：`/turn` 返回 `503 { error: 'no_model', message: '未配置模型' }`，`/config` 的 `enabled` 仍可为 `true`（让页面能显示提示），但页面点发送会收到该错误并提示。
- 每次 turn 开始时解析一次（不缓存过期值）；把实际使用的 `provider/model/reasoningEffort` 写进 `meta` 便于记录/排错。

### 3. `callModel({ characterId, messages, signal, meta })`（放 `routes.js` 或 `llm.js`，由 index.js 注入 orchestrator）

- 解析路由；无 → 返回 `{ text: '', usage: null, error: 'NO_MODEL' }`。
- 调 `ctx.llm.stream(options)`，`options` 至少含：`provider`、`model`、`messages`、`temperature: 0.9`、`maxTokens: 160`、`signal`、`sessionId: meta.sessionId`、`purpose: 'nightcord-chat'`（T00 确认字符串是否足够/是否需要类型扩展）；reasoning 压低按 T00 §5 的实测写法（`prepareCall` + `configure` 或直接字段），模型不支持 reasoning 时静默省略；**不传 `tools`**。
- 消费流：累加文本增量（`kind` 以 T00 记录为准）；记录 `usage`（input/output/cached tokens，字段名以 T00 为准，取不到填 `null`）；遇到终止 `finish` chunk：`kind === 'error'` → 返回 `{ text: '', usage, error: mapFailure(failure.code) }`；`kind === 'aborted'` → 若 `signal.reason` 是超时 → `'TIMEOUT'`，否则 `'ABORTED'`；正常 → 返回 `{ text, usage }`。
- `mapFailure`：`RATE_LIMIT → 'RATE_LIMIT'`；`AUTH / INVALID_CREDENTIAL / MISSING_CREDENTIAL → 'AUTH'`；`QUOTA / ACCOUNT_QUOTA → 'QUOTA'`；`CONTEXT_WINDOW_EXCEEDED → 'CONTEXT'`；`NO_ADAPTER → 'NO_MODEL'`；`TIMEOUT` 透传；其余 → `'NETWORK'`。
- 流读取/异常全部 try/catch；任何异常返回 `{ text: '', usage: null, error: 'UNKNOWN' }`，不抛出。

### 4. `routes.js`：`createHub()` 与 `registerRoutes(ctx, deps)`

`deps = { orchestrator, config, store, hub }`。

**`createHub()`**：`{ emit(event, payload), subscribe(sessionId, send) }`。
- orchestrator 的 `emit` 回调直接传 `hub.emit`；每个 payload 带 `sessionId`（T04 保证）。`hub.emit` 按 `payload.sessionId` 找到订阅者，**剥离 `sessionId`** 后加上单调递增 `seq`，调用各订阅者的 `send(event, payloadWithSeq)`；无订阅者时静默丢弃（记录仍由 orchestrator 落盘，客户端重连后靠 `GET /record` 对齐）。
- `subscribe(sessionId, send)` 返回退订函数；`send(event, payloadWithSeq)` 由 SSE 路由提供（写字符串到流）。多会话并发时按 sessionId 各自路由，互不串台。

**路由注册**（每条 `ctx.webServer.register(...)` 的返回值 disposer 收集起来统一返回；签名以 T00 §4 为准；POST/DELETE 用 `handler(req, res)`，GET SSE 用 `resource()` 或 `handler` 按 T00 实测）：

| 路由 | 行为 |
|---|---|
| `GET /nightcord-at-25/config` | `200 { enabled: true }`（能注册到这条路由本身就说明开关开着且依赖就绪；`enabled` 可再按 `resolveModel()` 是否非空给出，但保持 boolean） |
| `POST /nightcord-at-25/turn` | 读 JSON body（上限 16 KB，非法 → 400 `bad_request`）；调 `orchestrator.startTurn({ sessionId, text, fingerprint })` → `202 { turnId, status: 'running' }`；`err.code === 'busy'` → 409；`bad_session` → 400；`bad_request` → 400；`resolveModel()` 为 null → 503 `no_model` |
| `POST /nightcord-at-25/stop` | `orchestrator.stopTurn(sessionId)` → `200 { stopped }` |
| `GET /nightcord-at-25/record?sessionId=…` | `store.loadRecord`（不自动写盘）→ `200 { record }`；非法 sessionId → 400 `bad_session` |
| `DELETE /nightcord-at-25/record?sessionId=…` | 若该会话有进行中 turn → 409 `busy`；否则 `store.deleteRecord` → `200 { deleted }` |
| `GET /nightcord-at-25/events?sessionId=…` | SSE（见下） |

**SSE 细节**：响应头 `content-type: text/event-stream; charset=utf-8`、`cache-control: no-cache, no-transform`、`connection: keep-alive`、`x-accel-buffering: no`。连接建立立即发 `event: hello\ndata: {"seq":n,"running":bool}\n\n`；订阅 hub；每 15 s 发 `event: ping`；`request.signal` 或连接关闭时退订并清定时器（不得泄漏）。事件格式：`id: <seq>\nevent: <name>\ndata: <json>\n\n`，`data` 单行 JSON（不换行）。`typing`/`line`/`turn`/`care` 的 payload 严格按 README §3.5。

**通用**：所有 handler 包 try/catch，异常 `console.warn` 并返回 `500 { error:'internal' }`（响应已发则只销毁连接）；不设 CORS 头；不设 `auth: 'anonymous'`；不读/写请求以外的文件。

## 测试（写进 `tools/test_nightcord_routes.mjs`；至少覆盖以下路径）

- 开关关闭：`apply(ctx, { nightcordChat: false })` 后 `ctx.webServer.register` 调用次数为 0。
- mock `ctx.webServer.register` 捕获路由表：6 条路径齐全、无 `auth:'anonymous'`。
- mock `ctx.llm.stream` 返回正常流 → `callModel` 返回文本与 usage；返回 error finish → 错误码映射正确；abort 超时 → `TIMEOUT`。
- `POST /turn` 二次进入 → 409；`/record` GET/DELETE 往返；SSE 首帧是 `hello`。

## 验收标准

- [ ] 开关关闭时零注册、零副作用；`apply` 不抛异常（用坏的 ctx 也要降级）。
- [ ] 6 条路由与 README §3.5 完全一致（方法、路径、状态码、错误码）。
- [ ] `callModel` 的 `options` 含 `purpose: 'nightcord-chat'`、`signal`、`sessionId`、`temperature`、`maxTokens`，不含 `tools`。
- [ ] 所有导出/副作用在 `dispose` 后清理干净（路由注销、SSE 关闭、orchestrator 停止）。
- [ ] 任务文档状态行改为 `✅ 完成（YYYY-MM-DD）`。

## 禁止事项

- 不把路由设成匿名可访问；不加 CORS 头。
- 不硬编码 provider/model 或 API key；不 import 第三方包。
- 不在宿主半做客户端渲染/静态页；不写 `~/.dsh` 以外的路径（记录路径统一走 `store.js`）。
- 若 T00 结论与 README §3.5 有出入，以 T00 实测的宿主签名为准，但**对外 HTTP 契约（路径/状态码/事件名）不变**，差异写进交付回报。
