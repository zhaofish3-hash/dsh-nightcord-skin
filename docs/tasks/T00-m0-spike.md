# T00 · M0 技术验证 spike

> 状态：⬜ 待开始 ｜ 阶段：M0 ｜ 依赖：无 ｜ 预估：1 d
> 产出：`docs/tasks/notes/T00-spike.md`（+ 可选 `docs/tasks/notes/T00-spike/` 下的最小样例代码片段）

## 背景

方案 v1.1 已把 R2（SSE）、R3（默认模型）在源码层核实为"已解"。本任务在**真实 DSH 0.3.0-rc.2 桌面端**里把它们复测一遍，并把剩下两个真正未知的宿主行为一次性摸清，落成后续任务可直接照抄的事实：

- **R1**：新建 `chat` 会话时，session 与 preset 何时可得；空白会话被复用时 `sessionId` 如何变化。
- **面板注册形态**：一个手写 JS（无 React、无打包器）的客户端插件，如何注册一个 `main` 全局 keyed 面板并 `selectPanel`。
- **客户端服务名**：如何在客户端拿到"当前会话"和它的 preset（是 `sessions` / `uiWorkspace` / `agentPresets` 还是别的）。
- **R13**：默认模型能否压低 reasoning；单次 40 字回复的真实耗时。
- **R2 复测**：`resource()` 返回 SSE 经 `dsh-app://app/` 转发在桌面端是否真的逐条到达。

## 必读输入

1. `docs/nightcord-chat-feasibility.md`（v1.1）§2、§4、§5、§8。
2. `docs/tasks/README.md` §3（接口契约，尤其 3.5 / 3.6 / 3.7）。
3. 本机第三方插件参考：`C:/Users/Lenovo/.dsh/profiles/desktop/node_modules/dsh-better-sidebar`（`lib/client-editor.js` 里 `hostHttpBase` / `hostRouteUrl` 注释解释了桌面端 HTTP 与 WS 的基址差异；`lib/index.js` 看宿主路由注册写法）。注意它声明支持 `>=0.2.2-rc.3 <0.3.0`，只作写法参考，签名以 0.3.0-rc.2 源码为准。
4. DSH 0.3.0-rc.2 源码在 `C:/Users/Lenovo/AppData/Local/Programs/DeepSeek Harness/resources/app.asar` 内 `dsh/node_modules/@deepseek-ai/<包名>/`。读取方法（asar 头解析，零依赖）：

```js
// node tools-tmp/asar.mjs list <前缀>   /   extract <前缀> <输出目录>
import fs from 'node:fs';
const ASAR = 'C:/Users/Lenovo/AppData/Local/Programs/DeepSeek Harness/resources/app.asar';
const fd = fs.openSync(ASAR, 'r');
const head = Buffer.alloc(16); fs.readSync(fd, head, 0, 16, 0);
const headerSize = head.readUInt32LE(4), jsonSize = head.readUInt32LE(12);
const buf = Buffer.alloc(jsonSize); fs.readSync(fd, buf, 0, jsonSize, 16);
const header = JSON.parse(buf.toString('utf8')); const base = 8 + headerSize;
// 递归 header.files 得 { path, size, offset }；文件字节 = readSync(fd, buf, 0, size, base + Number(offset))
```

重点包：`dsh-client-ui-layout`（`selectPanel` / `panelInfo` / main 面板）、`dsh-client-ui-plugin-manager`（官方全局面板注册样例）、`dsh-client-ui-workspace`、`dsh-client-ui-agent-preset`、`dsh-client-modules`、`dsh-host-webserver`、`dsh-llm`、`dsh-agent-default-model`、`dsh-experimental-auto-review`（`purpose` + `signal` + `sessionId` 写法）、`dsh-session-title-llm`（`prepareCall` + `purpose` 写法）。各包 `README.md` 往往比 `lib/*.js` 更好读。

## 要回答的问题（S1–S4）

### S1 触发与面板（R1）

1. 新建 `chat` 会话（UI 手动或 `uiWorkspace.startSession(..., { agentPreset: 'chat' })`）时：`sessionId` 在第几步出现？preset 何时可读？首条用户消息前能否拿到二者？
2. 连续新建两个 chat 会话，`sessionId` 是否相同/何时变化？空白会话复用后 preset 是否仍是 `chat`？
3. **注册一个 `main` 全局面板的最小可运行写法**：`nightcord` keyed 条目怎么注册（`ctx.slots.inject/register`？`ctx.layout` 上有无 register API？组件签名是什么？能否用纯 DOM 挂载而不是 React 组件？若必须 React，手写插件如何从浏览器模块表拿到 React？）。抄 `dsh-client-ui-plugin-manager` 的注册方式，给出 15–30 行可粘贴样例，并实机验证 `ctx.layout.selectPanel('nightcord')` 生效、`selectPanel(null)` 返回会话页。
4. 客户端如何**订阅**（不是轮询）"当前会话切换"与"当前会话的 preset"？给出确切服务名、字段路径、订阅写法。若客户端拿不到 preset，给出替代路径（例如宿主端 `agentPresets.presetForSession` + 自建路由，或客户端读 `sessions` 列表里的 preset 字段）。

### S2 宿主路由 + 模型调用（R2 复测 + R3 确认）

1. 在 `plugin/index.js` 里用可选 `inject`（不阻塞激活的写法）拿到 `webServer`、`llm`、`agentDefaultModel`、`agentPresets`；记录各自的实际服务名与缺失时的行为。
2. `ctx.webServer.register` 的**准确签名**（`kind` 取值、`handler` vs `resource`、返回值 disposer、`auth` 字段名）。用 `resource()` 返回 `new Response(ReadableStream, { headers: { 'content-type': 'text/event-stream', 'cache-control': 'no-cache' } })` 注册 `/nightcord-at-25/events` 试验路由，从**桌面端页面** `fetch(new URL('nightcord-at-25/events', document.baseURI))` 读流，记录：事件是否逐条到达（间隔 1 s 发 3 条，记录到达时间）、断开后是否触发取消、是否有缓冲。同时确认 `POST` + JSON body 经 `dsh-app://app` 转发正常。
3. `ctx.llm.stream` 真实调 1–2 次：
   - 模型路由来源：`ctx.agentDefaultModel.currentSelection()` 返回什么（贴实际值，脱敏 key）；`session.requestHeader()` 在客户端/宿主端是否可得。
   - `purpose` 的模块扩展写法（TS 类型 + 运行时是否只需传字符串 `purpose: 'nightcord-chat'`），实测传与不传是否有差异/告警。
   - 流式 chunk 的实际形态（逐条贴 `kind` 字段与终止 `finish` chunk），`usage`（input/output/cached tokens）字段名与位置。
   - `reasoningEffort` 如何压到最低/关闭：`prepareCall(config, signal, configure)` 的准确用法与返回对象，或 `GenerateOptions` 直接可传的字段；实测同一句话在"默认"与"压低后"的耗时差异。
   - 错误形态：故意用错 model 或断网，记录 `finish` chunk 的 `failure.code` 实际取值。

### S3 延迟基线（R13）

固定一个角色前缀（可先用 300 字占位文本 + 5 条规则），连续 8 次调用（每次模拟 40 字回复、带上一轮累积上下文），记录表：序号 / TTFT(ms) / 总耗时(ms) / input tokens / cached tokens / output tokens / reasoning 设置。分别测"默认 reasoning"与"压低后"两组（各 4 次即可，时间不够可只测压低组 8 次）。结论要回答：**§4 的 10–30 s 预估是否成立；默认模型下是否必须显式压 reasoning；`maxTokens: 160` 是否够用（40 字中文 + 可能的 `[CARE]`）。**

### S4 落盘

把以上写进 `docs/tasks/notes/T00-spike.md`，按下面模板；每条结论标注出处（`包名/文件:行` 或 `实机输出`）。

```markdown
# T00 结论：M0 spike
## 0. 结论速览（≤10 行，逐条对应 S1–S4）
## 1. 客户端面板注册（可直接抄的样例 + 出处）
## 2. 当前会话 / preset 的客户端服务与订阅写法
## 3. 空白会话复用观察（sessionId / preset 变化时间线）
## 4. 路由注册签名 + 桌面端 SSE 实测（含到达时间表）
## 5. 模型调用：路由来源 / purpose / chunk 形态 / usage 字段 / reasoning 压法 / 错误码
## 6. 延迟表与结论
## 7. 对 T05（路由与模型调用）的实现输入
## 8. 对 T06（触发与面板注册）的实现输入
## 9. 未解问题 / 风险（若有）
```

## 产出文件

- `docs/tasks/notes/T00-spike.md`（必须）。
- 可选：`docs/tasks/notes/T00-spike/` 下的最小样例片段（例如 `panel-probe.js`、`sse-probe.js`）。

## 验收标准

- [ ] S1–S3 每个问题都有明确答案或"实测失败 + 失败现象 + 兜底建议"，没有"应该可以"。
- [ ] 给出可直接粘贴的面板注册样例与订阅样例，且实机跑通过一次。
- [ ] 至少 1 次真实 `ctx.llm.stream` 成功记录 + 1 次失败记录（含 `failure.code`）。
- [ ] 延迟表齐全，并给出明确结论：10–30 s 预估成立/不成立，reasoning 是否必须压。
- [ ] 文档顶部状态行改为 `✅ 完成（YYYY-MM-DD）`。

## 禁止事项

- 不改 `docs/nightcord-chat-feasibility.md` 的决策与口径；发现方案有误写进文档 §9「未解问题」并在交付回报里提出。
- 不把试验代码提交进 `plugin/`（`plugin/package.json` 的 `files` 含 `src`，会随包发布）；试验结束把 `plugin/` 还原干净。
- 不记录任何 API key / cookie 原文；不新增 npm 依赖。
- 不为了让 SSE 通而把路由设成 `auth: 'anonymous'`。
