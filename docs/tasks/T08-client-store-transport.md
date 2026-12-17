# T08 · 客户端数据层 `store-client.js`

> 状态：✅ 完成（2026-12-17，**主线程参考实现**；前端归属另一会话，见 `README.md` §0.1 与 `notes/frontend-handoff.md`） ｜ 阶段：M3 ｜ 依赖：T05（HTTP/SSE 契约）、T06（`NC` 命名空间与 attach/detach 调用）、T07（page API） ｜ 预估：0.4 d
> 产出：`plugin/src/client/store-client.js`、`tools/test_nightcord_store_client.mjs`

## 背景

页面（T07）不直接联网，触发（T06）只负责何时进入/退出；本模块是两者之间的数据层：拉取/渲染记录、把用户输入 POST 给宿主、消费 SSE 增量事件、SSE 不可用时回退 250 ms 轮询、处理停止/清空/错误横幅、刷新与重连后的状态对齐。全部请求用**相对 `document.baseURI` 的 URL**（桌面端 `dsh-app://app/` 与反向代理目录前缀都靠它），带 `credentials: 'same-origin'`，**不写根绝对路径 `/nightcord-at-25/…`**。

## 必读输入

1. `docs/nightcord-chat-feasibility.md` §4（流程与异常）、§5（页面/触发）、§6（记录）。
2. `docs/tasks/README.md` §3.4（记录 schema）、§3.5（HTTP 路由与 SSE 事件，冻结）、§3.7（客户端约定）、§3.3（常量）。
3. `plugin/src/client/trigger.js`（T06：`NC` 对象、`NC.client?.attach/detach` 调用时机）、`plugin/src/client/page.js`（T07：page API 与 `NC.STRINGS`）。

## 接口（挂到 `NC.client`，冻结）

```js
NC.client = {
  attach({ sessionId }),   // 面板激活时调用：清状态 → GET record → render → 开 SSE（失败回退轮询）
  detach(),                // 面板离开时调用：中止流/定时器/请求，保留 DOM（卸载由 trigger/page 负责）
  send(text),              // 用户点发送（页面已乐观进入 busy）
  stop(),                  // 点停止
  clear(),                 // 确认清空记录
  state,                   // 只读调试/测试用：{ sessionId, attached, mode:'sse'|'poll'|'idle', busy, lastSeq }
}
```

内部持有 `page`（`NC.page.create` 返回的 API）与 `handlers`，由 `trigger.js` 在创建页面时注入：`NC.client._bind({ page, onExit })`（若 `trigger` 先于 `page` 就绪，用可选链兜底，不抛错）。

## 实现要求

### 1. URL 与请求

- `ncUrl(path, params)`：`const u = new URL('nightcord-at-25/' + path, document.baseURI)`；query 用 `URLSearchParams`。**禁止** `fetch('/nightcord-at-25/…')`。
- `fetch(url, { method, credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body, signal })`；非 2xx 读 JSON `error` 字段；网络异常归一为 `NETWORK`。
- 每次请求带独立 `AbortController`，`detach()` 时全部 abort；过期会话（attach 换代）返回的响应直接丢弃（用 `generation` 计数器防串台）。

### 2. `attach({ sessionId })`

1. `generation++`；`state = { sessionId, attached: true, mode: 'idle', busy: false, lastSeq: 0 }`；记 `recordWasEmpty`（首次 `GET record` 的 `record == null || turns.length === 0`）。
2. `GET record?sessionId=` → `page.render(record)`；若 `record.turns` 最后一条 `status === 'running'` → 视为仍在生成：`page.setTurn('running')`、`state.busy = true`。
3. 打开 SSE：`fetch(ncUrl('events', { sessionId }), { credentials: 'same-origin', signal, headers: { accept: 'text/event-stream' } })`，用 `res.body.getReader()` + `TextDecoder` 按 `\n\n` 切事件（见 §3）。
   - 连接后 5 s 内未收到 `hello`，或连接失败/流异常结束且重试 2 次（间隔 0.5 s、1 s）仍失败 → **回退轮询** `startPolling()`。
4. `detach()`：abort 当前流与所有请求、`clearInterval`/`clearTimeout`、`state.attached = false`、`mode = 'idle'`。

### 3. SSE 解析与事件处理

- 事件块按 `\n\n` 分隔；每行 `id:` / `event:` / `data:`；`data` 为 JSON。解析失败的事件忽略并 `console.warn`。
- 处理：
  - `hello`：`state.lastSeq = Math.max(lastSeq, seq)`；`payload.running === true` 且本地 `!state.busy` → `page.setTurn('running')`、`busy = true`；若此前处于轮询/重连且 `seq < 本地已见最大 seq` → 重新 `GET record` 全量 `render` 对齐。
  - `typing`：`page.setTyping(payload.speaker)`。
  - `line`：`page.setTyping(null)`；`page.appendLine(payload.turnId, payload.round, payload.line)`；`lastSeq` 更新；若该 line `error === null && care === false` 且本地记录尚未包含该 turn 的 user 消息（乐观路径已 render 过则无需）。
  - `care`：`page.showCare(payload.turnId)`。
  - `turn`：`busy = (payload.status === 'running')`（终态必为 done/aborted/failed，故置 false）；`page.setTyping(null)`；`page.setTurn(payload.status, payload.reason)`；若 `status === 'failed'` 或 `aborted` 且 `reason !== 'user'` → `page.setBanner(quiet + ' · ' + reasonText(payload.reason))`；`status === 'done'` 时清 banner；终态后补一次 `GET record` 对齐（保证记录与界面一致）。
  - `ping`：更新 `lastSeq`。
- 流结束（非 detach 引起）→ 走重连/回退逻辑；`reader.cancel()` 清理。

### 4. 轮询回退 `startPolling()`

- `mode = 'poll'`；每 250 ms `GET record`；比较 `record.updatedAt` + `turns.length` + 最后一轮 `lines.length` 组成的签名，变化才 `page.render(record)`；根据最后一条 turn 的 `status` 同步 `busy` 与 `page.setTurn`；`typing` 信息轮询拿不到 → 轮询模式下不显示正在输入（可接受）。
- `detach()` 时停止。

### 5. 动作

- `send(text)`：
  - `text.trim()` 为空或 `state.busy` 直接 return；
  - `state.busy = true`（乐观）→ `POST turn`，body `{ sessionId, text, fingerprint }`；`fingerprint` 仅在 `recordWasEmpty === true` 时附带 `{ firstUserText: text, sessionCreatedAt: null }`，之后置 `recordWasEmpty = false`；
  - `202` → `page.setTurn('running')`；立即 `GET record` 并 `page.render`（让 user 消息马上上屏，SSE 增量随后到达）；
  - `409 busy` → 保持 running 并拉一次 record（别的窗口在生成）；
  - `503 disabled` → `busy=false; page.setTurn('done'); page.setBanner(NC.STRINGS.errNoModel)`；`503 no_model` 同 `errNoModel`；`400` → `errGeneric`；其他 → `errNetwork`；
  - 请求失败不重试（用户可再点发送）。
- `stop()`：`POST stop { sessionId }`；`stopped === true` 后禁用停止按钮（`page` 已由乐观逻辑置灰），终态以 `turn` 事件为准；请求失败 → `errNetwork` banner。
- `clear()`：若 `state.busy` → `page.setBanner(NC.STRINGS.busyClear ?? NC.STRINGS.errGeneric)` 直接 return；`DELETE record?sessionId=`；`200` → `page.render(null)`、`state.lastSeq = 0`、`recordWasEmpty = true`；`409` → banner；失败 → `errNetwork`。
- `reasonText(reason)`：`'timeout' → errTimeout`、`'error' → errGeneric`、`'reload' → errGeneric`、其他 → errGeneric；`NO_MODEL → errNoModel`、`AUTH → errAuth`、`QUOTA → errQuota`、`NETWORK/UNKNOWN → errNetwork`。

## 测试（`tools/test_nightcord_store_client.mjs`，`node:test`，mock `fetch` / `ReadableStream` / `document.baseURI` / `NC.page`）

- URL：所有请求的 `input` 以 `document.baseURI` 为 base，不含以 `/` 开头的根路径（用 `baseURI = 'https://host/dataops/proxy/3080/'` 验证前缀保留）。
- attach：record 为 null → `page.render(null)`；SSE `hello` 后收到 `typing`/`line`/`turn(done)` → 对应 page API 调用序列正确。
- `hello.running === true` → `page.setTurn('running')`、busy=true。
- 重连 seq 回退 → 重新 `GET record` + render。
- SSE 连续失败 → 进入 `mode === 'poll'`，250 ms 后签名变化触发 render（用假定时器或注入 interval）。
- `send`：202 → 调 `GET record` 并 render；409 → 保持 busy；503 → banner `errNoModel` 且 busy=false；网络异常 → `errNetwork`。
- `stop`：调用 `/stop`；`turn(aborted, user)` 后 `busy=false` 且无错误 banner。
- `clear`：busy 时拒绝；非 busy 删除成功后 `render(null)`；`recordWasEmpty` 复位。
- `detach`：abort 流、停轮询、后续事件不触发 page 调用；再次 attach 用新 generation，旧响应被丢弃。

## 验收标准

- [ ] 上述用例全过；`grep -n "fetch('/" plugin/src/client/store-client.js` 为空。
- [ ] 模块内无 `innerHTML`、无直接 DOM 操作（只调 `NC.page` API 与 `NC.STRINGS`）。
- [ ] 无 `import/export`、无依赖、无 `EventSource`（统一用 fetch 流解析，便于鉴权与回退）。
- [ ] 任务文档状态行改为 `✅ 完成（YYYY-MM-DD）`。

## 禁止事项

- 不把 `sessionId` 写进 localStorage / URL hash（记录只按会话存在于宿主侧；本地只留内存态）。
- 不自己轮询 `preset`/面板状态（那是 T06 的事）；不在轮询模式下显示虚假"正在输入"。
- 不静默吞掉错误：失败必须落到 banner 或 `console.warn`。
