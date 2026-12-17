# T06 · 客户端触发 watcher（订阅式进入/退出/开关）

> 状态：✅ 完成（2026-12-17，**主线程参考实现**；前端归属另一会话，见 `README.md` §0.1 与 `notes/frontend-handoff.md`） ｜ 阶段：M3 ｜ 依赖：T00（S1 结论） ｜ 预估：0.4 d
> 产出：`plugin/src/client/trigger.js`、`plugin/src/runtime.js`（最小接线）、`tools/test_nightcord_trigger.mjs`

## 背景

夜聊页是注册在 `main` 全局 keyed slot 的整页面板（`PANEL_ID = 'nightcord'`）。本任务负责：**什么时候**把用户带进夜聊页、什么时候送回原生会话页、以及开关关闭/服务缺失/非 chat 预设时如何做到"和 1.0.2 一模一样"。原则：**只订阅、不轮询、只跃迁进入、不跟用户抢面板**；任何失败都不能影响皮肤（token 覆盖、patches.css、三色点按钮）。

## 必读输入

1. `docs/tasks/notes/T00-spike.md` §1–§3、§8（**面板注册的准确 API、组件签名、当前会话/预设的服务名与订阅写法**——直接照抄，不要猜）。
2. `docs/nightcord-chat-feasibility.md` §5（触发规则）、§8（R1 / R6 / R10）。
3. `docs/tasks/README.md` §3.3（`PANEL_ID` / `CONFIG_KEY`）、§3.7（客户端模块约定，冻结）、§3.8（设置项）。
4. `plugin/src/runtime.js`（现状：`mount(ctx)` 挂 token / 样式 / 三色点，`apply` 里用 `ctx.effect` + 冲突闸门）。
5. `tools/test_plugin_runtime.mjs`（现有 6 项运行时测试的 mock 写法，可复用其最小 DOM/ctx mock）。

## 实现要求

### 1. `runtime.js` 最小接线（改动 ≤ 15 行）

- `inject: ['theme']` **保持不变**（不得把 `layout` 等加进必需注入）。
- `mount(ctx)` 末尾（三个 mount 成功之后）追加一步：`try { const disposeNc = typeof mountNightcord === 'function' ? mountNightcord(ctx) : null; if (typeof disposeNc === 'function') disposers.push(disposeNc); } catch (e) { console.warn(...) }`。失败只告警，不影响前面已挂的皮肤。
- 其余逻辑（冲突闸门、清理、回滚）不动。

### 2. `trigger.js`

文件结构（同一 IIFE 作用域，无 import/export）：

```js
const NC = {           // 跨文件共享命名空间（store-client.js / page.js 往上面挂东西）
  ROUTE: 'nightcord-at-25',
  panelMounted: false,
  // 资产访问器：构建脚本（T11）在 IIFE 顶部注入 const NIGHTCORD_ASSETS = { 'avatar:kanade': 'data:…', …, channel: 'data:…' }
  ASSETS: (typeof NIGHTCORD_ASSETS !== 'undefined')
    ? { avatar: (id) => NIGHTCORD_ASSETS['avatar:' + id] || '', channel: NIGHTCORD_ASSETS.channel || '' }
    : { avatar: () => '', channel: '' },
  // store-client.js: NC.client = { attach, detach, send, stop, clear, _bind, state }
  // page.js:         NC.page   = { create, CHARACTERS, STRINGS }
};

function mountNightcord(ctx) { … return dispose; }
```

`mountNightcord(ctx)` 流程（全部包 try/catch，任何异常 → `console.warn` + 返回 `() => {}`）：

1. **开关检查（不阻塞皮肤）**：`fetch(new URL('nightcord-at-25/config', document.baseURI), { credentials: 'same-origin' })`；非 200 或 `json.enabled !== true` → 返回空 dispose（不注册面板、不订阅、不改 DOM）。网络失败同样视为关闭。**注意**：这一步是异步的，不能阻塞 `apply`；用 `ctx.effect` 登记一个"异步取消标记"，若在 fetch 返回前插件已卸载则直接结束。
2. **可选服务注入**：用 `ctx.inject([...T00 给出的服务名], (sub) => { … })` 拿到布局/会话/预设服务；回调里做第 3–5 步并返回清理函数；`ctx.inject` 的返回值交给外层 `dispose`。服务缺失时回调不执行 → 功能不激活，皮肤不受影响。
3. **注册面板**：按 T00 §1 的样例注册 `main` keyed 条目 `nightcord`（组件/DOM 形态以 T00 为准）；面板内容由 `page.js` 的 `NC.page.create(container, handlers)` 渲染（T07 提供；未就绪时先渲染空 `.nc-root`）。`selectPanel` 抛错（面板未注册等）必须 catch。
4. **订阅三件事**（不轮询、无 `setInterval`）：
   - `panelInfo.activePanelId`（当前激活面板）；
   - 当前会话 id；
   - 当前会话的 preset（以 T00 记录的字段/方法为准）。
   订阅方式按 T00（store 的 subscribe / 框架 hook 的 JS 等价物 / 事件），并在清理时退订。
5. **状态机**（核心，写死）：
   - `let exited = new Set()`（用户主动退出的 sessionId）；`let lastSessionId = null`。
   - **会话切换**：新会话 ≠ 旧会话时，把旧会话从 `exited` 移除（离开即清）；若新会话 preset === 'chat' 且不在 `exited` → `selectPanel('nightcord')`；若新会话 preset !== 'chat' 且当前激活面板是 `nightcord` → `selectPanel(null)`。
   - **preset 变化**（同会话内）：非 chat → chat 且不在 `exited` → `selectPanel('nightcord')`；chat → 非 chat 且激活面板是 `nightcord` → `selectPanel(null)`。
   - **面板变化**：当激活面板从 `nightcord` 变为**其它非 conversation 的全局面板**（如插件页）→ 把当前会话加入 `exited`（视为用户主动离开，不拽回）。当激活面板变为 `conversation`（宿主或用户切回原生页）→ 若当前是 chat 会话且不是 `NC` 自己调用的退出，也加入 `exited`（避免和用户打架）。
   - 提供 `NC.exitToConversation()`：`exited.add(currentSessionId); selectPanel(null)`，供页面"返回普通对话"按钮调用（T07/T08 会调）。
   - **兜底（仅当 T00 判定首条消息前拿不到 sessionId）**：sessionId 为空/草稿态时**不**自动进入、不猜 id；等 session 出现后按"会话切换"规则走一次。若 T00 支持草稿挂载，则按 T00 记录的方案实现，并在此注释说明。
   - 任何 `selectPanel` 调用都包 try/catch，且调用前再次确认目标面板已注册（`hasMainPanel` 或等价 API，按 T00）。
6. **创建页面并绑定数据层**：面板容器里用 `NC.page.create(container, handlers)` 创建页面，`handlers = { onSend: (t) => NC.client?.send(t), onStop: () => NC.client?.stop(), onBack: () => NC.exitToConversation(), onClear: () => NC.client?.clear() }`；随后 `NC.client?._bind?.({ page, onExit: NC.exitToConversation })`（T08 实现；用可选链，未就绪不报错）。**面板激活且 `activePanelId === 'nightcord'`** 时调用 `NC.client?.attach({ sessionId, preset })`；离开时 `NC.client?.detach()`。DOM 的挂载/卸载交给 `NC.page`（容器随面板条目创建/销毁）。
7. **清理函数**：退订所有订阅、注销面板、卸载页面 DOM、`NC.client?.detach()`；幂等。

## 测试（`tools/test_nightcord_trigger.mjs`，`node:test` + 最小 mock，不联网）

用 mock `fetch` 返回 `{ enabled: true }` / 404 / reject 三态；mock `ctx`（`inject` 同步执行回调并收集清理函数、`layout.panelInfo` 可手动改值并触发订阅、mock 会话/preset 源）。用例：

- `enabled !== true` / 404 / fetch reject → `selectPanel` 零调用、无面板注册。
- 进入 chat 会话 → `selectPanel('nightcord')` 恰好一次；同会话重复触发不重复调用。
- 切到 standard 会话 → 激活面板是 nightcord 时调 `selectPanel(null)`；不是时零调用。
- 在 chat 会话里 `NC.exitToConversation()` 后再触发任何订阅变化 → 不再自动进入；切走再切回该会话（或新 chat 会话）→ 可再次自动进入。
- chat 会话里用户切到"插件页" → 记入 exited，后续不拽回。
- `ctx.inject` 不执行回调（服务缺失）→ 零注册零报错。
- 卸载清理：退订、注销面板、`NC.client.detach` 被调、幂等。

## 验收标准

- [ ] 上述用例全过；现有 `node --test tools/test_plugin_runtime.mjs` 6 项不回归（必要时同步更新其 mock 以支持 `mountNightcord` 不存在/存在的两种路径）。
- [ ] `runtime.js` 的 `inject` 仍为 `['theme']`；`grep -n "setInterval\|setTimeout" plugin/src/client/trigger.js` 只允许出现在无（不得有轮询定时器）。
- [ ] 全文件无 `import`/`export`/顶层 `window` 赋值（除 `NC` 常量）。
- [ ] 任务文档状态行改为 `✅ 完成（YYYY-MM-DD）`。

## 禁止事项

- 不用轮询/定时器"抢回"面板；不在 `apply` 里做同步阻塞的 fetch。
- 不修改皮肤挂载逻辑的既有行为；不把新服务加进必需 `inject`。
- 不在 trigger 里写页面 DOM 细节（交给 T07/T09）或 HTTP 细节（交给 T08）。
