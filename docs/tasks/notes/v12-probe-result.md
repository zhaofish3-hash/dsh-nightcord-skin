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

---

## 第二轮（2026-12-17 23:52）

- 宿主 `injected.agents.proto`：`create / resume / createFromData / register / enter / detachEntered / get / list / …`（`agents.create` 再次成功，`listBefore 1 → listAfter 2 → dispose`）。
- 宿主 `injected.tools.proto`：`register / names / registered / get / getAll / read / visible / execute / guard / callRoot / setRoot / restrict / include …`（列工具名待第三轮 `names()`）。
- 宿主 `injected.computerUse.proto`：`providerName / register`；`cua` 服务不存在（CUA 工具走 tools 注册表）。
- 宿主 `injected.knowledge.proto` 很完整：`whenReady / listBases / createBase / addTextDocument / addFileDocument / importFromPath / addUrlDocument / deleteDocument / getConfig / setConfig / enabledBases …` → **P6 总结可直接调用 `knowledge` 宿主服务**（无需自己拼 HTTP；也可用 14 个 knowledge_* 模型工具）。
- 宿主存在 `deepseekAccount` 服务（keys 含 `lastProfile / detailsLifetime / platform / origin …`）与 `agentLoop`（`ctx, name, config, ownership, runtime, factory, …`）。
- 客户端：`remoteScopePresent / remoteAccessPresent` 均为 true，但 `remote.account` 仍报 `cannot get property "remote.account" without inject` —— 原因是插件级 `inject` 未声明 `remote/remoteAccess`（第三轮已改为 `inject: ['slots','layout','sessions','remote','remoteAccess']` 并在 `ctx.remote.account` 上调用）。
- **DOM 兜底成功**（不依赖 remote 就能拿到用户资料）：
  - 侧栏账号按钮：`button._5Qcc8a_trigger`，文本 = 登录用户名（本机为 `IMAWANOKIWA`），内含 24×24 头像 `<img class="zSpNNG_image" src="https://static.deepseek.com/user-avatar/c-…">`。
  - 结论：用户头像/名字解析顺序定为 `localStorage['nightcord-at-25:user']` 覆盖 > DOM 账号按钮（头像 src + 名字文本）> `remote.account.getProfile`（若第三轮可用）> 默认「你」。

---

## 第三轮（2026-12-17 23:56）

- **宿主 `deepseekAccount.lastProfile` 可直接拿到登录用户资料**（结构 `{ token, profile: { status:'ready', value: { id, avatarUrl, name, contact } } }`；本机 name=`IMAWANOKIWA`、avatarUrl=`https://static.deepseek.com/user-avatar/c-…`）。注意：**只能取 `profile.value.name / avatarUrl`，绝不能把 `token` 暴露给客户端**。→ 用户资料最终解析顺序：`localStorage['nightcord-at-25:user']` 覆盖 > 宿主路由 `/nightcord-at-25/me`（读 `ctx.get('deepseekAccount').lastProfile.profile.value`）> 前端 DOM 账号按钮兜底 > 默认「你」。
- 客户端 `remote.account` 即使插件级 `inject` 声明了 `remote/remoteAccess` 仍报 `without inject`（DSH 客户端 remote 权限更严），**放弃客户端 remote 方案**，改用上面的宿主 `/me` 路由。
- **`tools.names()` 在根作用域返回空** `{ restrictable:{}, known:{} }`：DSH 的工具（bash / shell / 文件 / web / CUA / knowledge_* 等）挂在 **agent preset 作用域**里，裸 `ctx.agents.create()` 建出的 agent 不会自动带工具。
  - 解法（来自 `dsh-agent-preset-registry` 源码）：`agentPresets.mount(ctx, id)` —— 「Bind an unpublished Agent to the current preset revision，@param ctx Agent context from its setup callback，@param id Requested preset, or the default」。即 P4 创建白Miku 时在 `setup(agentCtx, agent)` 里 `await agentPresets.mount(agentCtx, 'standard')`（或 `agentPresets.list()` 查到的 id），让她继承标准模式的全部工具（含 CUA、知识库工具）；`agentPresets` 服务通过 `ctx.inject(['agentPresets'])` 获取。
  - 待 P4 真机确认：mount 后 `agent.ctx` 可见的工具清单（临时 `tools.getAll(agentCtx)` / `tools.names()` 打日志或探针），以及 preset id 是否就是 `standard`。
