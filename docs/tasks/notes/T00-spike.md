# T00 结论：M0 spike

> 状态：🟡 源码核对完成（2026-12-17，主代理）｜真机部分待用户执行 §B 并回填
> 依据：DSH 0.3.0-rc.2 `app.asar` 内 `dsh/node_modules/@deepseek-ai/*` 源码与 README（逐条标出处）。凡标「待真机」的条目见文末 §B。

## 0. 结论速览

- **面板注册（S1）**：确认可用，且不需要打包器。`ctx.slots.inject('main', () => ctx.slots.register({ name: 'main', key: 'nightcord' }, Component))`；`Component` 必须是 React 组件；手写 bundle 在 `window.__ModuleLoader__.load({ factory(require) { … } })` 的 `require` 里可直接 `require('react')`（共享 baseline 模块表，与宿主同一份 React 实例）。
- **当前会话 / 预设 / 面板状态（S1）**：确认可用。`ctx.sessions.list.getSnapshot()` / `.subscribe()`；当前会话 = `byId` 中 `retainedBy.mainView > 0` 的行（`origin` 为 `subagent`/`side` 时沿 `parentId` 上溯）；预设 = `row.projectionValues?.agentPreset`。面板状态 = `ctx.layout.panelInfo.getSnapshot().activePanelId` / `.subscribe()`。
- **宿主路由（S2）**：`ctx.webServer.register({ kind: 'exact' | 'prefix', path, handler | resource, auth? })` 返回 disposer，重复 path 抛错；`resource` 只接 `GET/HEAD`（其余 405），所以 `/events` 用 `resource` 返回流式 `Response`，`POST /turn`、`POST /stop`、`DELETE /record` 必须用 `handler(req, res, peer?)`。
- **模型调用（S2）**：`ctx.llm.stream(options)` 返回 async iterable；chunk 用 **`chunk.type`**（不是 `kind`）；`GenerateOptions` 直接支持 `reasoningEffort`、`system`、`temperature`、`maxTokens`、`stop`、`signal`、`sessionId`、`purpose`。默认模型路由 `ctx.get('agentDefaultModel')?.currentSelection?.()` → `{ provider, model, reasoningEffort? }`。
- **待真机**：新建 chat 会话时 `projectionValues.agentPreset` / `retainedBy.mainView` 何时就绪（R1）、空白会话复用、桌面端 SSE 逐条到达、真实 chunk/usage/耗时（§B）。

---

## 1. 客户端面板注册（源码核实 + 可抄样例）

**出处**
- `dsh-client-ui-plugin-manager/lib/client.js`：`yield ctx.slots.inject('main', function* () { … yield ctx.slots.register({ name: 'main', key: PANEL_ID, locale: NS, store, inject: () => ({…}) }, PluginManagerPage); … })`；同文件 `ctx.layout.panelInfo.subscribe(…)`、`ctx.layout.panelInfo.getSnapshot().activePanelId`。
- `dsh-client-ui-slots/lib/client.js`：`register(options, component)` 对 `keyed` slot 要求 `options.key`，同 key 同 priority 重复注册直接 throw（`keyed slot "main" already has an entry for key "…"`）；`inject(key, callback)` 内部用 `ctx.effect(callback, …)` 执行，回调返回 disposer（或 generator yield disposer）。
- `dsh-client-modules/README.md`：Lazy-CJS 模型，`factory(require)` 的 `require` 返回同一份 React / Cordis 实例；`dsh.client.external` 只用于非 baseline 模块，`react` 属 baseline。
- `dsh-client-ui-layout/README.md`：`selectPanel(id)` 先查 live `main` 注册表，未注册抛错并保持当前面板不变；`null` 回会话页。

**样例（T06 照此实现，细节可调）**

```js
// plugin/src/runtime.js（最小接线）
window.__ModuleLoader__.load({
  id: PLUGIN_ID,
  factory(require) {                       // ← 新增 require 形参
    return {
      inject: ['theme'],                   // 保持只注入 theme
      apply(ctx) {
        // …既有皮肤挂载逻辑不变…
        try {
          const disposeNc = typeof mountNightcord === 'function' ? mountNightcord(ctx, require) : null;
          if (typeof disposeNc === 'function') disposers.push(disposeNc);
        } catch (e) { console.warn(`[${PLUGIN_ID}] nightcord 未启用`, e); }
      },
    };
  },
});
```

```js
// plugin/src/client/trigger.js（面板部分）
function mountNightcord(ctx, require) {
  const React = require('react');
  function NightcordPanel() {
    const hostRef = React.useRef(null);
    React.useEffect(() => {
      const container = hostRef.current;
      const page = NC.page.create(container, handlers);        // handlers 见 T06/T07
      NC.client?._bind?.({ page, onExit: NC.exitToConversation });
      return () => { NC.client?.detach?.(); page.destroy(); };
    }, []);
    return React.createElement('div', { ref: hostRef, className: 'nc-mount', style: { height: '100%', minHeight: 0 } });
  }
  const disposeSlot = ctx.slots.inject('main', () =>
    ctx.slots.register({ name: 'main', key: 'nightcord' }, NightcordPanel));
  // …订阅与状态机（见 §2 / T06）… 清理时调用 disposeSlot()
}
```

**注意**
- 面板组件收到的是 slots 框架 props（owner / renderSlot / store / inject 业务面），我们的包装组件可以全部忽略，只用一个 `div` 挂载 `NC.page`。
- 注册/注销都要 try/catch；HMR 或插件重载时若旧条目未注销，重复 key 注册会 throw。
- 可选：侧栏入口是 `sidebar.panellist`（list slot，参考 plugin-manager：`ctx.slots.register({ name: 'sidebar.panellist', id: PANEL_ID, order: 0, label: () => '…' }, Icon)`），本期可不做。
- 真机需确认（§B-B4）：第三方包的 `require('react')` 在真实桌面端可用、`main` 面板渲染与 `selectPanel` 生效。

---

## 2. 当前会话 / 预设 / 面板状态（源码核实）

**出处**
- `dsh-client-ui-workspace/lib/client.js`：`currentRowSessionId(list)` —— `Object.values(list.byId).find(row => (row.retainedBy.mainView ?? 0) > 0)`，`origin` 为 `subagent`/`side` 时沿 `parentId` 上溯；`this.sessions.list.subscribe(sync)`。
- `dsh-client-ui-agent-preset/lib/client.js`：`useSessions(state => state.byId[sessionId]?.projectionValues?.agentPreset)`；`ctx.inject(['slots','conversation','sessions','uiWorkspace'], scope => {…})`。
- `dsh-client-ui-plugin-manager/lib/client.js`：`ctx.layout.panelInfo.getSnapshot().activePanelId`、`ctx.layout.panelInfo.subscribe(cb)`；`inject` 声明含 `slots`、`layout`、`modules` 等。
- `dsh-client-ui-workspace/lib/client.js`：`ctx.get('sessions')` 可读服务；`ctx.sessions.list` 是 observable（`getSnapshot()` / `subscribe(fn) → 退订`）。

**样例**

```js
// 可选注入（拿不到则整体不激活，皮肤不受影响）
const disposeServices = ctx.inject(['slots', 'layout', 'sessions'], (scope) => {
  const sessions = scope.sessions, layout = scope.layout;

  const currentRow = () => {
    const list = sessions.list.getSnapshot();
    const byId = list?.byId || {};
    let row = Object.values(byId).find((r) => (r?.retainedBy?.mainView ?? 0) > 0);
    const seen = new Set();
    while (row && (row.origin === 'subagent' || row.origin === 'side') && row.parentId && !seen.has(row.id)) {
      seen.add(row.id);
      row = byId[row.parentId];
    }
    return row || null;
  };
  const currentSessionId = () => currentRow()?.id ?? null;
  const currentPreset = () => currentRow()?.projectionValues?.agentPreset ?? null; // 可能短暂 undefined，需在订阅回调里重读

  const offSessions = sessions.list.subscribe(() => { /* 重新评估状态机 */ });
  const offPanel = layout.panelInfo.subscribe(() => { /* activePanelId = layout.panelInfo.getSnapshot().activePanelId */ });
  return () => { offSessions?.(); offPanel?.(); };
});
```

- 真机需确认（§B-B2/B3）：新建 chat 会话、尚未发消息时 `projectionValues.agentPreset` 是否已经是 `'chat'`；`retainedBy.mainView` 何时 > 0；空白会话复用时 `sessionId` 变化规律。

---

## 3. 空白会话复用

待真机（§B-B3）。T06 的兜底规则（拿不到 sessionId 时不自动进入、不猜 id；`exited` 标记按会话切换清理）不变；T01 的指纹归档负责防止旧记录串入复用会话。

---

## 4. 宿主路由注册（源码核实）

**出处**：`dsh-host-webserver/lib/index.js`
- `register(route)`：`const table = route.kind === "exact" ? this.exact : this.prefixes; if (table.has(route.path)) throw new Error('webserver: duplicate …'); table.set(route.path, route); return () => { table.delete(route.path); };`
- `RESOURCE_METHODS = "GET, HEAD"` —— 走 `resource` 的路由其它方法直接 405。
- 注释：`@param route - kind, path, and the owning handler or resource`；`route.auth` 缺省为 `required`（需 live Peer，桌面端 shell 转发时已带 cookie）。

**推荐写法**

```js
const disposers = [];
// SSE：resource 返回流式 Response
disposers.push(ctx.webServer.register({
  kind: 'exact', path: '/nightcord-at-25/events',
  resource: (request) => new Response(sseStream, { status: 200, headers: {
    'content-type': 'text/event-stream; charset=utf-8',
    'cache-control': 'no-cache, no-transform',
    'x-accel-buffering': 'no',
  }}),
}));
// POST / DELETE：handler(req, res, peer?) 自己读 body / 写 JSON
disposers.push(ctx.webServer.register({
  kind: 'exact', path: '/nightcord-at-25/turn',
  handler: (req, res) => { /* 读 body → orchestrator.startTurn → res.writeHead(202,…).end(JSON) */ },
}));
```

- 真机需确认（§B-B5）：桌面端 `fetch(new URL('nightcord-at-25/events?sessionId=…', document.baseURI))` 经 `dsh-app://app` 转发后 SSE 是否逐条到达、断开是否触发 `request.signal` abort。

---

## 5. 模型调用（源码核实）

**出处**：`dsh-llm/src/types.ts`、`dsh-llm/lib/index.js`、`dsh-experimental-auto-review/lib/index.js`（`readDecision`）、`dsh-agent-default-model/lib/index.js`。

**流 chunk**（`chunk.type` 取值）：
- `'text-delta'` → `{ type, index, text }`（正文增量；`'reasoning-delta'` 是思考增量，忽略）
- `'usage'` → `{ type, usage: TokenUsage }`
- `'finish'` → `{ type, reason }`，`reason.kind ∈ 'stop' | 'tool-calls' | 'max-tokens' | 'aborted' | 'error'`；`aborted` / `error` 带 `reason.failure = { code, message }`。
- 其余：`'block-start' | 'block-end' | 'tool-call-delta'`（本场景不会出现 tool-call）。

**TokenUsage**（互斥计数）：`inputTokens`（不含缓存的输入）、`outputTokens`、可选 `totalTokens`、`cacheReadTokens`、`cacheWriteTokens`、`reasoningTokens`。计费输入 = input + cacheRead + cacheWrite。记录 JSON 的 `usage` 直接存这些键（缺失为 `null` 或省略）。

**GenerateOptions（已核实字段）**：`provider`、`model`、`reasoningEffort?`、`messages`、`system?`（one-shot 调用方的系统提示，适配器放在 messages 前）、`temperature?`、`maxTokens?`、`stop?`、`signal?`、`sessionId?`、`purpose?`。

**推荐调用写法（T05 照此实现）**

```js
// 1) 模型路由（每 turn 解析一次）
const route = { provider: cfg.provider, model: cfg.model } ?? ctx.get('agentDefaultModel')?.currentSelection?.() ?? null;

// 2) reasoning 压到最低档（efforts 从低到高；字段名以真机 resolveModelInfo 返回为准）
let reasoningEffort;
try {
  const info = await ctx.llm.resolveModelInfo(route.provider, route.model, signal);
  const first = info?.reasoning?.efforts?.[0];
  if (first?.id) reasoningEffort = first.id;
} catch { /* 模型不支持 reasoning 元数据 → 省略 */ }

// 3) 调流
const opts = {
  provider: route.provider, model: route.model,
  system: prompt.system,                                   // 固定前缀（人格卡+房间规则）
  messages: prompt.messages.filter((m) => m.role !== 'system'),
  temperature: 0.9, maxTokens: 160,
  ...(reasoningEffort ? { reasoningEffort } : {}),
  sessionId, purpose: 'nightcord-chat', signal,
};
let text = '', usage = null, finish = null;
for await (const chunk of ctx.llm.stream(opts)) {
  if (chunk.type === 'text-delta') text += chunk.text;
  else if (chunk.type === 'usage') usage = chunk.usage;
  else if (chunk.type === 'finish') finish = chunk.reason;
}
// finish.kind: 'stop' 成功；'max-tokens' 按成功但可能截断（记录后可重试/接受）；'error'|'aborted' → failure.code
```

- `purpose`：运行时传字符串即可（`GenerateOptions<Purpose extends string = LlmRequestPurpose>`；适配器对未知 purpose 不拒绝，作为 model-hidden transport metadata）；纯 JS 仓库不需要 TS 模块扩展。
- `prepareCall(config, signal, configure)` 也可用（返回 `{ config, stream }`，且只能 dispatch 一次），但本场景直接传 `reasoningEffort` 更简单。
- 真机需确认（§B-B6/B7）：真实 chunk 序列、usage 字段是否齐全、`resolveModelInfo` 的 `reasoning.efforts[0]` 字段名与效果、`maxTokens: 160` 是否够 40 字中文回复、错误码实际取值（断网/错 model 各一次）。

---

## 6. 延迟表

待真机（§B-B8）。

---

## 7. 对 T05 的实现输入（清单）

1. `plugin/index.js`：`export const inject = ['webServer', 'llm']`；可选服务 `ctx.get('agentDefaultModel')`；开关 `config?.nightcordChat !== false`，关闭时零注册。
2. 路由：`/events` 用 `resource()` 返回流式 `Response`（`ReadableStream` + `TextEncoder`）；`POST /turn`、`POST /stop`、`DELETE /record` 用 `handler(req, res)`；全部默认 auth，不设 `anonymous`。
3. `callModel` 按 §5 组 `opts`、消费 `chunk.type`、`finish.reason.kind` 判成败、`failure.code` 映射错误码；记录 usage 时保留 `cacheReadTokens` 等原始键。
4. 其余按 T05 文档（`createHub` / `emit` 带 `sessionId` 路由 / 剥离后下发 SSE）。

---

## 8. 对 T06 的实现输入（清单）

1. `runtime.js`：`factory(require)` 接 `require`，把 `(ctx, require)` 传给 `mountNightcord`；`inject: ['theme']` 不变。
2. 面板注册按 §1 样例（React 包装 + `ctx.slots.inject('main', () => ctx.slots.register({ name: 'main', key: 'nightcord' }, NightcordPanel))`），注册/注销 try/catch，dispose 幂等。
3. 订阅按 §2（`sessions.list` / `layout.panelInfo`），用 `ctx.inject(['slots','layout','sessions'], cb)` 可选注入；拿不到服务 → 零激活。
4. 状态机、开关门控、`exited` 标记、无轮询等按 T06 文档不变。

---

## 9. 未解问题

- 全部集中在真机行为（§B）：新建会话时 preset 投影的时序、空白会话复用、桌面端 SSE、真实延迟与 reasoning 效果。

---

## §B 真机验证清单（用探针 `nc-probe` 执行并回填）

**准备（一次性）**
1. 在仓库根执行：`pwsh -File tools/probe_install.ps1`（备份 `~/.dsh/profiles/desktop/package.json` 为 `package.json.bak-nightcord-probe`，追加 `nc-probe` 依赖 / bundles 条目 / `node_modules/nc-probe` junction；不动现有皮肤插件链接）。
2. **完全退出并重开 DSH**（或菜单里的「重启应用与 Host」）；设置 → 插件 确认 `nc-probe` 在列表且已启用。
3. 在 DSH 主窗口按 **F12** 打开独立 DevTools 窗口 → 切到 **Console**。下面所有 `__NC_PROBE__.*` 命令都在这个 Console 里执行（探针源码见 `tools/probe-plugin/`，说明见其 README）。
4. 测完执行 `pwsh -File tools/probe_uninstall.ps1` 还原，再重开 DSH。

- [ ] **B1 环境**：执行 `await __NC_PROBE__.env()`。
      回填（userAgent / version / has / dump 摘要）：
- [ ] **B2 触发时序（R1）**：新建会话选"聊天模式"、**先不发消息** → 执行 `__NC_PROBE__.dump()`；发一句"你好"后再 `__NC_PROBE__.dump()`；同时看 Console 里 `[nc-probe] sessions` 日志（preset 首次出现的时间点）。
      回填（两次 dump 的 currentSessionId / currentPreset / retainedBy.mainView / projectionValues.agentPreset + 日志片段）：
- [ ] **B3 空白会话复用**：连续新建两个 chat 会话（都不发消息），各 `dump()` 一次；各发一条后再 dump；关掉重开其中一个再 dump。
      回填（各次 currentSessionId）：
- [ ] **B4 面板**：`__NC_PROBE__.enter()` → 是否出现深色探针页（标题 NC Probe + 一排按钮）；`__NC_PROBE__.exit()` → 是否回到会话页；切到 standard 会话看 `__NC_PROBE__.dump().activePanelId`；按 F5 / 菜单「刷新页面」后看状态。
      回填（结果 + Console 有无 `[nc-probe] slot:error` 等报错）：
- [ ] **B5 路由与 SSE**：`await __NC_PROBE__.testConfig()` 应返回 `{ok:true,status:200,data:{enabled:true}}`；`await __NC_PROBE__.testSse({ ping: true })`（约 15 s 返回，`marks` 含 status / headersAtMs / helloMs / lineMs / pingMs，`events` 为到达顺序）。
      回填（marks 与 events 顺序）：
- [ ] **B6 模型调用**：`await __NC_PROBE__.llm({ mode: 'low' })`。
      回填（provider / model / reasoningEffort / efforts / defaultEffort / ttftMs / totalMs / finish / text / textLength / usage / chunkTypes / errors）：
- [ ] **B7 reasoning 对比**：`await __NC_PROBE__.llm({ mode: 'default' })` 再跑一次。
      回填（同 B6 字段，对比 totalMs 与 finish.kind 是否 `stop`、textLength 是否 ≤40）：
- [ ] **B8 延迟表**：`await __NC_PROBE__.bench8({ mode: 'low', count: 8 })`。
      回填（totalMs 与 rows 每次 ttftMs / totalMs / finishKind / usage）：

## 回填汇总（用户填写）

（把 B1–B8 的原始输出或摘要贴在这里即可）
