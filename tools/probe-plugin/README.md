# nc-probe（夜聊室 T00 真机探针）

开发用临时插件，**不进发布物**（在 `plugin/` 之外，不会被 `tools/build_plugin.py` 打包）。用于在真实 DSH 0.3.0-rc.2 桌面端验证 `docs/tasks/notes/T00-spike.md` §B 的未知数。

## 装 / 卸

```powershell
# 安装（会备份 profile 的 package.json 为 package.json.bak-nightcord-probe）
pwsh -File tools/probe_install.ps1
# 完全退出并重开 DSH（或菜单「重启应用与 Host」）→ 设置 → 插件 确认 nc-probe 已启用

# 卸载（移除 junction 并还原 package.json）
pwsh -File tools/probe_uninstall.ps1
# 再完全退出并重开 DSH
```

不改动现有皮肤插件 `dsh-skin-nightcord-at-25` 的链接（`D:/dsh-plugins/nightcord-at-25-v102/plugin`），不读写 `~/.dsh` 的会话与凭据。

## 用法（DSH 主窗口按 F12 打开 DevTools → Console）

| 命令 | 作用 |
|---|---|
| `await __NC_PROBE__.env()` | 环境：userAgent、服务可用性、探针版本、当前会话/预设快照 |
| `__NC_PROBE__.dump()` | 当前会话 id、preset、`retainedBy`、`projectionValues`、`activePanelId`、会话列表 |
| `__NC_PROBE__.enter()` / `.exit()` | 切到探针全局面板（`main` keyed slot `nightcord-probe`）/ 返回会话页 |
| `await __NC_PROBE__.testConfig()` | 相对 `document.baseURI` 请求 `nc-probe/config`（验证桌面端同源转发） |
| `await __NC_PROBE__.testSse({ ping: true })` | 连 `nc-probe/events`（SSE），记录 `hello` 到达、push 后 `line` 到达、`ping` 到达的时间（ms） |
| `await __NC_PROBE__.llm({ mode: 'low' })` | 调一次模型（reasoning 压到 `efforts[0]`），返回 provider/model/effort/chunk 计数/usage/ttft/总耗时/文本/finish |
| `await __NC_PROBE__.llm({ mode: 'default' })` | 同上但不传 `reasoningEffort`，用于对比 |
| `await __NC_PROBE__.bench8({ mode: 'low', count: 8 })` | 串行 8 连调（固定前缀 + 累积上下文），返回每次 ttft/总耗时/usage |
| `__NC_PROBE__.log` | 最近的 `sessions` / `panel` 订阅事件（带时间戳），用于看新建会话时 preset 何时就绪 |

所有函数的结果同时写入 `window.__NC_PROBE__.last`；探针面板上有同样功能的按钮和「复制结果」。

## 路由（宿主半，全部默认鉴权 required）

- `GET  /nc-probe/version` → `{ plugin, version, node, pid, hasLlm, hasWebServer, hasAgentDefaultModel }`
- `GET  /nc-probe/config` → `{ enabled: true }`
- `GET  /nc-probe/events?sessionId=…` → SSE：`hello`（立即）→ 每 15 s `ping` → 订阅到 `line`（由 `/push` 触发）
- `POST /nc-probe/push` `{ sessionId }` → 向该会话的 SSE 连接推一条 `line` 事件
- `POST /nc-probe/llm` `{ mode: 'low'|'default'|'off', system?, user?, maxTokens?, temperature? }`
- `POST /nc-probe/bench` `{ count: 1..12, mode: 'low'|'default' }`

## 排查

- 插件页没有 `nc-probe`：确认已重启 DSH、`~/.dsh/profiles/desktop/node_modules/nc-probe` junction 存在、`package.json` 的 `dsh.profile.bundles` 含 `nc-probe`。
- Console 没有 `__NC_PROBE__`：插件未激活（看插件页该行报错，或 DevTools Console 的加载错误）。
- `enter()` 抛 `layout.selectPanel: main panel "nightcord-probe" is not registered`：面板注册失败，看 Console 里 `[nc-probe] slot:error`。

## v1.2 探针（白Miku agent / 工具 / CUA / 账号资料）

DSH 启动后约 2.5 s 自动执行一次，结果 POST 到宿主文件 `~/.dsh/nightcord-at-25/v12-probe.json`（也可 `GET /nc-probe/v12-result` 读回）。

| 命令 | 作用 |
|---|---|
| `await __NC_PROBE__.v12()` | 跑全套探针并重新写结果文件：宿主服务可用性（`agents` / `agentLoop` / `tools` / `computerUse` / `cua` / `knowledge` / `subagent` … 的 `ctx.get` 形态与 `ctx.inject` 是否回调）、默认模型路由、尝试 `agents.create`（`nc-probe-miku-<ts>`，只建后立即 `dispose()`，不上屏不调用模型）并报告 handle/agent 形状、客户端 `remote.account.getProfile(meta)` 真实返回与 `watch()` 形态 |
| `await __NC_PROBE__.v12({ createAgent: false })` | 同上但跳过 `agents.create`（只读探测） |

宿主路由：`GET /nc-probe/v12`（服务可用性）、`POST /nc-probe/v12-agent`（agents.create + dispose 探测）、`GET|POST /nc-probe/v12-result`（结果文件读写）。
