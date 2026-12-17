# v1.2 探针结果（2026-12-17 23:46，第一轮）

> 探针：`tools/probe-plugin/`（nc-probe，装进桌面 profile）；结果文件 `~/.dsh/nightcord-at-25/v12-probe.json`
> 环境：DSH 0.3.0-rc.2 桌面端 / Node v24.22.3 / 默认模型 `deepseek-account` + `deepseek-flash`（reasoningEffort high）

## 宿主侧（关键：全部可用）

- `ctx.get('agents')` / `ctx.inject(['agents'])` 均可用；`injected.agents` 形状：`ctx, name, turnBoundaryProjectionHandle, store, factory, initiators, initiatorRuns, initiatorState, activeInitiatorRuns, initiatorDrain, initiatorDisposal`（方法在原型上）。
- **`agents.create({ sessionId, agentOptions: { provider, model } })` 真机成功**：
  - 返回 handle：`{ agent, dispose }`；
  - `agent` 字段：`loopCtx, id, options, session, lifetimeSignal, model, inbox, phase, activityDone, scope, ctx, dispatch, requestHeaderLogged, requestSurfaceGeneration, runtimeContext, assistantStreamRevision, assistantAttemptCounter, frozenMessages`；
  - `agent` 方法齐全：`followup / steer / inject / cancel / whenIdle`；
  - `agent.model.current()` → `{ provider: 'deepseek-account', model: 'deepseek-flash' }`；
  - `agents.list()`：创建前 0 → 创建后 1；`dispose()` 成功（会话移除）。
  - 说明：P4 可以直接用 `ctx.inject(['agents'], scope => scope.agents.create(...))` 建白Miku 独立会话。
- `tools` 服务存在（`ctx.inject(['tools'])`）：keys `ctx, name, notifyChange, layers, roots, unscoped, hosts, guards, viewing, callingRoot, includedRoots, guidanceTools, registrations, register`（列工具名待第二轮 detail 确认）。
- `computerUse` 服务存在（`ctx.inject(['computerUse'])`）：keys `ctx, name, registration`（CUA 工具挂在 tools 注册表里，第二轮看工具名）。
- `knowledge` 服务存在（dsh-knowledge 插件）：keys 含 `baseConfig, store, storeReady, resolveStore, jobs, indexing, …`；另有 14 个模型工具（knowledge_search / knowledge_create_base / knowledge_add_document …）可直接给白Miku 用。
- 其他存在：`agentLoop / agentDefaultModel / sessionData / sessions / storage / settings / approval / permissionPresets / skills / mcpManager / llm / webServer`。
- 不存在：`cua`（服务名是 `computerUse`）、`subagent`。

## 客户端侧（第一轮未拿到账号资料，第二轮补探）

- `ctx.remote.account.getProfile(meta)` 直接访问被拒：`Error: cannot get property "remote.account" without inject`。
- 需要走 `ctx.inject(['remote','remoteAccess'])` + `remoteAccess.whenAccess('account/watch', function* () { ... remote.account.getProfile(meta) ... })`（参考 `dsh-client-ui-settings-account` 的写法）；第二轮探针已按此改写，并加 DOM 兜底扫描（小头像 img / account 元素）。
- 已知返回形状（源码）：`{ ok: true, value: { status: 'ready', value: { id, name, avatarUrl, contact, ... } } }`，待第二轮确认。

## 对规划的结论

- P4 白Miku 独立 Agent：`ctx.agents.create` 路线**已验证可行**（创建/模型/方法/dispose 全通）。
- P6 知识库总结：优先走 dsh-knowledge 的模型工具（`knowledge_create_base` / `knowledge_add_document`），无需自己拼 HTTP。
- P3/P4 用户资料：优先 `remoteAccess.whenAccess('account/watch', …)` 取 `getProfile`，失败再退回 DOM / localStorage 覆盖。
