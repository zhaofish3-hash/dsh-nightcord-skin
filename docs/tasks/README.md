# Nightcord 夜聊室 · 任务索引与接口契约

> 配套方案：`docs/nightcord-chat-feasibility.md`（**v1.1 为准**）。
> 每个任务一份说明，可独立交给一个 agent 执行。开始前先读完本页「全局约定」「接口契约」「验收闸门」，再读对应任务文档。
> 仓库：`D:/remove/dsh-nightcord-skin`，目标版本 1.1.0。

## 0. 执行口径（2026-12-17 二次拍板）

- **分支**：从 `release/1.0.2-0.3-compat` 新开 `feat/1.1.0-nightcord`；**每个任务一个提交**，不推送远端；子代理不执行 git 命令，由主代理验收后统一提交。
- **本轮开工**：只做**批次 1**（T01、T02、T07、T11，互不依赖）。T00 的源码核对由主代理完成并写入 `docs/tasks/notes/T00-spike.md`，**真机验证清单**交用户执行，回填后再放 T05 / T06 / T13。
- **发布范围**：1.1.0 **仅本机自用**——T09 可沿用克隆稿的头像/字体，`assets/README.md` 登记来源与替换清单；T14 只出本地 zip 与本地提交，**不执行 npm publish、不推送公开仓库**；文档如实披露模型调用与本地存储。
- **桌宠**：保持 D1——本期只留 `#nc-pet-slot` 稳定挂载点与 `petLines` 字段；白ミク桌宠后续将嵌入本插件，嵌入契约与前端渲染由后续单独会话定，本期不写契约、不做嵌入。
  - 2026-12-17 进展：桌宠项目（`D:/wp2/white-miku-haruki`）M0–M5 已通过；**已按用户拍板并入本插件**（全局常驻；夜聊页吸附 `#nc-pet-slot` 并扩大槽位到 300×386；可拖拽/两套位置记忆；z-index 9999；跟随宿主主题；`whiteMikuPet` 默认开）。实现与契约见 `docs/tasks/notes/T15-pet-integration.md`；原桌宠项目保留为历史参考，旧独立插件需用 `tools/pet_remove_standalone.ps1` 移除。
- **测试文件**：各实现任务把用例写进自己的 `tools/test_nightcord_<模块>.mjs`（见 §3.2），互不改同一文件；T12 再汇总为 `tools/test_nightcord_host.mjs` 与 `tools/test_nightcord_client.mjs` 并接入门禁命令。
- **人格卡母本**：`C:/Users/Lenovo/WorkBuddy/2026-12-16-22-25-07/25ji_角色卡_01..05.md`（已确认在位；01–04 提炼，05 白ミク不进本插件）。
- **T00 真机探针**：`tools/probe-plugin/`（包名 `nc-probe`，开发用、不进发布物）+ `tools/probe_install.ps1` / `tools/probe_uninstall.ps1`；用法见 `tools/probe-plugin/README.md` 与 `notes/T00-spike.md` §B。

---

> 最新交接文档：`docs/tasks/notes/HANDOFF-2026-12-17.md`（现状 / 已拍板口径 / 实测结果 / 下一会话待办，2026-12-17 22:05）。

## 0.1 前端归属（2026-12-17 追加口径）

- **涉及前端页面/渲染的任务（T06、T07、T08、T09，以及 T10 的页面文案、T12 客户端测试、T14 依赖前端的部分）归属另一个会话**；主线程不再继续修改 `plugin/src/client/*`、`plugin/src/runtime.js` 与 `plugin/src/client/assets/*`。
- 主线程已产出的对应代码（提交 `bf42cae`、`e3a90b5`、`bc7c477`、`93d42d2`）**仅作参考实现/草稿**，由前端会话决定接手、重写或替换；`docs/tasks/README.md` §3.7 与各任务文档的接口（`NC` 命名空间、`NC.page` API、DOM 约定、`NC.client` 接口）可作为对接约定，前端会话可按需调整并同步文档。
- 宿主侧（T01–T05、T11、T12 宿主部分、T14 文档/版本）仍由主线程负责，不受前端调整影响；若前端替换后接口签名变化，需同步更新 `plugin/src/host/routes.js` 与对应测试。
- 交接清单见 `docs/tasks/notes/frontend-handoff.md`。

## 1. 任务总览

| ID | 任务 | 阶段 | 依赖 | 预估 | 状态 |
|---|---|---|---|---|---|
| [T00](T00-m0-spike.md) | M0 技术验证 spike（触发/面板/SSE/模型/延迟） | M0 | — | 1 d | 🟡 源码核对完成，真机清单待用户（见 `notes/T00-spike.md` §B） |
| [T01](T01-host-store.md) | 宿主存储模块 `store.js` | M2 | — | 0.4 d | ✅ 2026-12-17 |
| [T02](T02-character-cards.md) | 4 张精简人格卡 + 房间规则 + 说法池 `cards.js` | M2 | — | 0.5 d | ✅ 2026-12-17 |
| [T03](T03-prompt-parse.md) | prompt 组装 + 输出解析/截断 `prompt.js` | M2 | T02 | 0.4 d | ✅ 2026-12-17 |
| [T04](T04-orchestrator.md) | 严格串行编排器 `orchestrator.js` | M2 | T01, T03 | 0.6 d | ✅ 2026-12-17 |
| [T05](T05-host-routes-entry.md) | 宿主入口 `index.js` + 路由 `routes.js` + 模型调用 | M2 | T00, T04 | 0.5 d | ✅ 2026-12-17 |
| [T06](T06-client-trigger.md) | 客户端触发 watcher（订阅式进入/退出/开关） | M3 | T00 | 0.4 d | ✅ 2026-12-17 |
| [T07](T07-client-page.md) | 夜聊页面组件 `page.js`（动态列表/输入/IME/状态） | M1 | — | 0.8 d | ✅ 2026-12-17 |
| [T08](T08-client-store-transport.md) | 客户端数据层 `store-client.js`（SSE/轮询/暂存/清空） | M3 | T05, T06 | 0.4 d | ✅ 2026-12-17 |
| [T09](T09-page-style-assets.md) | 页面样式与资产（CSS 隔离/头像/字体/≤300 KB） | M1 | T07 | 0.5 d | ✅ 2026-12-17 |
| [T10](T10-settings-locale.md) | 插件设置 `nightcordChat` 与 locale 文案 | M3 | T06 | 0.25 d | ✅ 2026-12-17 |
| [T11](T11-build-pipeline.md) | 构建脚本改造（多文件拼接/资产内联/体积校验） | M1 | — | 0.4 d | ✅ 2026-12-17 |
| [T12](T12-tests-unit.md) | 自动化测试（宿主 + 客户端逻辑 + 回归） | M2/M3 | T01–T05 | 0.6 d | ✅ 2026-12-17 |
| [T13](T13-live-acceptance.md) | 真机验收与降级验证 | M3 | T00, T05–T11 | 0.5 d | ⬜ 待开始（需用户在本机 DSH 实跑，见 `T13-live-acceptance.md`） |
| [T14](T14-release-1.1.0.md) | 文档与发布 1.1.0 | M4 | T12, T13 | 0.5 d | ✅ 2026-12-17（本机 zip + 文档；未执行任何公开发布，真机验收待 T13 回填） |

**并行批次建议**（单人串行时按 ID 顺序做即可）：

- 批次 0：T00
- 批次 1（并行）：T01、T02、T07、T11
- 批次 2：T03（←T02）、T06（←T00）
- 批次 3：T04（←T01、T03）、T09（←T07）、T10（←T06）
- 批次 4：T05（←T00、T04）、T08（←T05、T06）
- 批次 5：T12、T13（←T00、T05–T11）、T14（←T12、T13）

> T00 产出的 `docs/tasks/notes/T00-spike.md` 是 T05、T06、T13 的必读输入；T01–T04、T07、T11 不依赖 T00，可立即开工。

---

## 2. 全局约定（所有任务适用）

1. **口径**：方案 v1.1 已冻结。实现中发现方案有误，先改代码注释/任务文档的「备注」，并在交付回报里写明，**不要自行改产品口径**（D1–D7）。
2. **零新增依赖**：宿主只用 Node 内置模块；客户端手写 JS/CSS 字符串，不引入 React、不引第三方库；测试只用 `node:test` / `python` 标准库。
3. **不联网、无远程资源**：除 `ctx.llm.stream` 外不发任何网络请求；CSS/JS 不引用远程 URL。
4. **不手改 `plugin/client.js`**：它由 `tools/build_plugin.py` 生成；改源码后跑构建。
5. **换肤主路径零回归**：任何新代码失败都必须被 try/catch 吞掉并降级，皮肤（token 覆盖、patches.css、三色点按钮）在 1.1.0 下行为与 1.0.2 一致。
6. **命名**：宿主路由前缀 `/nightcord-at-25`；客户端 DOM 类名前缀 `nc-`、`data-nc-*` 属性、DOM id 前缀 `nc-`；CSS 变量只在 `.nc-root` 内定义。
7. **语言**：文档、注释、提交信息用中文；代码标识符用英文。提交信息风格沿用仓库：`feat(plugin): …` / `fix(plugin): …` / `test(plugin): …` / `docs: …`。
8. **每任务一个提交**（或按任务文档要求拆分），提交前跑对应测试；不要顺手格式化无关文件。
9. **完成后**：把任务文档顶部状态行的 ⬜ 改为 ✅ 并写日期；在交付回报里列出改动文件、跑过的命令与输出摘要、遗留问题。

### 常用命令

```bash
# 在仓库根目录 D:/remove/dsh-nightcord-skin 下
python tools/build_plugin.py            # 生成 plugin/client.js
python tools/build_plugin.py --check    # 校验 client.js 与源一致
python tools/check_skin.py --skin skin
python tools/test_skin.py               # 38 项资产皮肤回归
node --test tools/test_plugin_runtime.mjs   # 6 项客户端运行时回归
node --test tools/test_nightcord_store.mjs  # T01 起的各模块用例（*_prompt / *_orchestrator / *_routes / *_trigger / *_page / *_store_client）
node --test tools/test_nightcord_host.mjs   # T12 汇总（宿主）
node --test tools/test_nightcord_client.mjs # T12 汇总（客户端）
```

---

## 3. 接口契约（冻结，跨任务不得单方面改动）

### 3.1 角色

| id | 显示名（频道栏顺序） | 别名（点名匹配用） |
|---|---|---|
| `kanade` | 宵崎奏 | 奏、かなで、Kanade、宵崎 |
| `mafuyu` | 朝比奈真冬 | 真冬、まふゆ、雪、Mafuyu、朝比奈 |
| `ena` | 东云绘名 | 绘名、えな、Ena、东云 |
| `mizuki` | 晓山瑞希 | 瑞希、みずき、Mizuki、晓山 |

- 发言顺序每轮随机（4 人洗牌）；频道栏成员顺序固定为上表顺序。
- 白ミク不进入 `CHARACTERS`。

### 3.2 文件布局

```
plugin/
  index.js                      宿主入口（T05）：export const inject / apply(ctx, config)
  src/
    runtime.js                  既有客户端运行时（仅做最小接线，见 T06）
    host/
      store.js                  T01
      cards.js                  T02
      prompt.js                 T03
      orchestrator.js           T04
      routes.js                 T05
    client/
      trigger.js                T06（入口函数 mountNightcord(ctx)，拼接顺序 1）
      store-client.js           T08（拼接顺序 2）
      page.js                   T07（拼接顺序 3）
      page.css                  T09（构建期内联为 NIGHTCORD_CSS，不直接拼接）
      assets/                   T09（头像 4 张 + 频道图标，构建期内联为 data URL）
  client.js                     构建产物（勿手改）
tools/
  build_plugin.py               T11 改造
  test_plugin_runtime.mjs       既有 6 项回归（不动）
  test_nightcord_store.mjs      T01 用例（临时文件，T12 汇总时可并入 host）
  test_nightcord_prompt.mjs     T03 用例
  test_nightcord_orchestrator.mjs  T04 用例
  test_nightcord_routes.mjs     T05 用例
  test_nightcord_trigger.mjs    T06 用例
  test_nightcord_page.mjs       T07 用例
  test_nightcord_store_client.mjs  T08 用例
  test_nightcord_host.mjs       T12 汇总（宿主）
  test_nightcord_client.mjs     T12 汇总（客户端）
docs/
  nightcord-chat-feasibility.md v1.1
  tasks/                        本目录
  tasks/notes/T00-spike.md      T00 产出（后续任务的必读输入）
```

### 3.3 常量（各模块共用，值写死；不要各自发明）

```js
ROUTE_PREFIX          = '/nightcord-at-25'
PANEL_ID              = 'nightcord'
CONFIG_KEY            = 'nightcordChat'      // 插件设置名，默认 true
MAX_ROUNDS            = 3
LINE_LIMIT            = 40                   // 字
CARE_LIMIT            = 300                  // [CARE] 行上限（不按 40 截断）
PASS_TOKEN            = '[PASS]'
CARE_TOKEN            = '[CARE]'
PER_CALL_TIMEOUT_MS   = 20000
TURN_TIMEOUT_MS       = 90000
MAX_CONSECUTIVE_FAILS = 2                    // 连续失败 → 中止本轮
MAX_TOTAL_FAILS       = 3                    // 本轮累计失败 → 中止本轮
MAX_TURNS_KEPT        = 300                  // 每会话软上限
HISTORY_TAIL_LINES    = 12                   // 上一 turn 尾部条数
MAX_TOKENS            = 160
TEMPERATURE           = 0.9
PURPOSE               = 'nightcord-chat'
```

### 3.4 记录 JSON（`<DSH_HOME>/nightcord-at-25/sessions/<sessionId>.json`）

```jsonc
{
  "v": 1,
  "sessionId": "abc123",
  "fingerprint": { "firstUserTextHash": "sha256:…", "sessionCreatedAt": "ISO 或 null" },
  "createdAt": "ISO",
  "updatedAt": "ISO",
  "truncated": false,
  "turns": [
    {
      "id": "t1",
      "status": "done",            // running | done | aborted | failed
      "reason": null,              // aborted/failed 时：'user' | 'timeout' | 'error' | 'reload'
      "care": false,
      "user": { "text": "今天好累", "at": "ISO" },
      "startedAt": "ISO",
      "endedAt": "ISO",
      "rounds": [
        {
          "n": 1,                  // 1 | 2 | 3
          "order": ["mizuki", "ena", "kanade", "mafuyu"],   // 该轮计划发言者（第 3 轮 ≤2 人）
          "lines": [
            {
              "speaker": "mizuki",
              "style": "吐槽",
              "pass": false,       // true = 该角色本轮 PASS
              "care": false,       // true = [CARE] 行
              "text": "……",        // pass 或 error 行为 ""
              "raw": null,         // 仅当清理/截断改动了原文时保留原文
              "ms": 1430,
              "error": null,       // 错误码字符串或 null
              "usage": { "inputTokens": 0, "outputTokens": 0 }   // 取不到的字段填 null
            }
          ]
        }
      ]
    }
  ],
  "petLines": []
}
```

- `turns[].rounds[].lines` 按实际发生顺序追加，包含 `pass: true` 与 `error != null` 的条目（便于回放与统计）；**下发给 prompt 的上下文只取 `pass === false && error === null && text` 的行**。
- `fingerprint.firstUserTextHash = "sha256:" + sha256(首条用户消息文本)`；`sessionCreatedAt` 取不到填 `null`。两者都取不到时 `fingerprint` 为 `null`（不做归档判断）。
- `petLines` 恒为 `[]`，本期不写入。

### 3.5 HTTP 路由（宿主注册；全部默认 `auth: 'required'`，不得设 `anonymous`）

所有响应 `Content-Type: application/json; charset=utf-8`（SSE 除外）。错误统一 `{ "error": "<code>", "message": "…" }`，HTTP 状态见下。

| 方法与路径 | 请求 | 响应 |
|---|---|---|
| `GET /nightcord-at-25/config` | — | `200 { "enabled": boolean, "petEnabled": boolean }`（`enabled` = 夜聊室开关，`petEnabled` = 桌宠开关；两者都关时零注册、该请求落到宿主回退即 404；客户端把非 200 或 `enabled !== true` 视为夜聊关闭、`petEnabled !== true` 视为桌宠关闭） |
| `GET|HEAD /white-miku-pet/*` | — | 桌宠模型资源（从 `plugin/lib/assets/model/` 读取；`prefix` 路由，默认鉴权；路径穿越/空路径 404） |
| `POST /nightcord-at-25/turn` | `{ sessionId, text, fingerprint? }`，`fingerprint = { firstUserText?, sessionCreatedAt? }`（宿主用 `store.fingerprintOf` 归一化为哈希指纹，客户端只在会话首轮附带） | `202 { "turnId": "t1", "status": "running" }`；`409 { error: "busy" }` 已有进行中 turn；`400 { error: "bad_request" }`；`503 { error: "disabled" }` 开关关闭/依赖缺失；`400 { error: "bad_session" }` sessionId 非法；`503 { error: "no_model" }` 取不到模型 |
| `POST /nightcord-at-25/stop` | `{ sessionId }` | `200 { "stopped": boolean }` |
| `GET /nightcord-at-25/record?sessionId=…` | — | `200 { "record": <记录或 null> }`；`400 bad_session` |
| `DELETE /nightcord-at-25/record?sessionId=…` | — | `200 { "deleted": boolean }`；`400 bad_session` |
| `GET /nightcord-at-25/events?sessionId=…` | SSE | `text/event-stream`，事件见下 |

**SSE 事件**（每条 `id: <seq>`，`data: <JSON>`，`seq` 为插件进程内单调递增整数，用于断线后判断是否需要重拉记录）：

| `event:` | `data` |
|---|---|
| `hello` | `{ "seq": n, "running": boolean }`（连接建立即发；`running` 表示该会话当前有进行中 turn） |
| `typing` | `{ "seq": n, "speaker": "ena" }`（轮到谁、开始调用前发） |
| `line` | `{ "seq": n, "turnId": "t1", "round": 1, "line": <line 对象> }` |
| `turn` | `{ "seq": n, "turnId": "t1", "status": "done" \| "aborted" \| "failed", "reason": null \| "user" \| "timeout" \| "error" }` |
| `care` | `{ "seq": n, "turnId": "t1" }`（本轮已出现 `[CARE]`，页面在消息流底部追加 locale 固定求助资源块） |
| `ping` | `{ "seq": n }`（每 15 s 一次保活） |

- SSE 连接仅推送"订阅之后"的事件；客户端连上后先 `GET /record` 拉全量，再消费事件；重连（`hello.seq` 小于本地已知 seq）时重拉 `/record` 对齐。
- 客户端 SSE 连续失败 2 次或 5 s 内未收到 `hello` → 回退轮询：每 250 ms `GET /record?sessionId=…`，比对 `updatedAt`/`turns` 变化重渲染。

### 3.6 宿主模块导出签名

```js
// plugin/src/host/store.js  (T01)
export function dataDir(env = process.env)                      // <DSH_HOME>/nightcord-at-25
export function validateSessionId(id)                           // true | false
export function recordPath(sessionId)                           // 绝对路径
export function loadRecord(sessionId)                           // { record, fresh: boolean }；损坏 → 备份 .corrupt 并返回空记录
export function saveRecord(record)                              // 原子写；更新 updatedAt；返回 record
export function deleteRecord(sessionId)                         // boolean（是否存在并删除）
export function archiveRecord(sessionId)                        // 改名为 <sessionId>.<ts>.bak.json
export function newRecord(sessionId, fingerprint)               // 空记录骨架
export function fingerprintOf({ firstUserText, sessionCreatedAt }) // → { firstUserTextHash, sessionCreatedAt } | null（sha256 哈希）
export function reconcileFingerprint(record, fingerprint)       // { record, archived: boolean }（不一致 → archiveRecord + newRecord）
export function appendTurn(record, turn) / pruneTurns(record)   // 纯函数，便于单测
export const LIMITS = { MAX_TURNS_KEPT }

// plugin/src/host/cards.js  (T02)
export const CHARACTERS     // [{ id, name, aliases: string[] }] 顺序固定 奏/真冬/绘名/瑞希
export const CARDS          // { kanade: { systemPrefix }, mafuyu: {...}, ena: {...}, mizuki: {...} }
export const ROOM_RULES     // string（5 条规则，含 [CARE] 说明）
export const STYLE_POOL     // string[8]
export const MEMBER_HANDLES // string（成员网名对照：K / 雪 / enana / Amia）
export function systemPrefix(characterId)   // CARDS[id].systemPrefix + "\n\n" + ROOM_RULES + "\n\n" + MEMBER_HANDLES_HEADER + "\n" + MEMBER_HANDLES（逐字节稳定）

// plugin/src/host/prompt.js  (T03)
export function buildMessages({ characterId, style, userText, historyLines, turnLines, round })
//   → { messages: [{ role: 'system', content }, { role: 'user', content: 历史+本轮 transcript }, { role: 'user', content: 末尾指令 }], system }
//   固定前缀 = systemPrefix(characterId)；随机 style 只在末尾指令；turnLines/historyLines 为 { speaker, text }[]
export function parseReply(rawText)
//   → { kind: 'pass' } | { kind: 'care', text, raw } | { kind: 'line', text, raw }
//   内部完成：trim、去 markdown、去姓名前缀/引号；[CARE] 优先于 [PASS]；清理后为空 → pass
export function truncateLine(text, limit = 40)   // 标点截断不加省略号；无标点硬截断加 "…" 且总长 ≤ limit
export function pickStyle(rng, prevStyle)        // 随机池抽一条，尽量 ≠ prevStyle

// plugin/src/host/orchestrator.js  (T04)
export function createOrchestrator({ store, callModel, emit, rng, now, config })
//   callModel({ characterId, messages, signal, meta }) → Promise<{ text, usage, error? }>
//   emit(eventName, payload)  （routes 把它转成 SSE；payload 除 §3.5 字段外始终带 sessionId 供 hub 路由，hub 转发前剥离；orchestrator 不关心传输）
//   → { startTurn({ sessionId, text, fingerprint }), stopTurn(sessionId), isRunning(sessionId), dispose() }
//   startTurn 返回 { turnId }；同步完成锁占用，重入抛 code='busy' 的 Error
//   rng: () => [0,1) 可注入固定种子；now: () => ISO string 可注入

// plugin/src/host/routes.js  (T05)
export function createHub()                 // { emit(event, payload), subscribe(sessionId, send) }；emit 按 payload.sessionId 路由、加 seq、剥离 sessionId 后下发
export function registerRoutes(ctx, deps)   // 返回 disposer；deps = { orchestrator, config, store, hub }
```

### 3.7 客户端模块约定

- 构建脚本（T11）在 IIFE 顶部注入两个常量：`const NIGHTCORD_CSS = "…"`（`page.css` 原文）与 `const NIGHTCORD_ASSETS = { "avatar:kanade": "data:…", "avatar:mafuyu": "data:…", "avatar:ena": "data:…", "avatar:mizuki": "data:…", "channel": "data:…" }`；`trigger.js` 把它们包装成 `NC.ASSETS = { avatar(id), channel }`，`page.js` 用 `NC.ASSETS.avatar(id)` 取头像。构建脚本把 `runtime.js`、`client/trigger.js`、`client/store-client.js`、`client/page.js` 按此顺序拼进同一个 IIFE；四份文件共享顶层作用域（函数声明会提升），**不要用 `import/export`、不要建全局变量**，跨文件共享通过 `trigger.js` 里的单一对象 `NC`（见下）。
- 各文件挂载点（签名见 T07 / T08 文档，冻结）：
  - `trigger.js`：`NC` 命名空间 + `function mountNightcord(ctx)`（返回 `dispose`）；
  - `store-client.js`：`NC.client = { attach, detach, send, stop, clear, _bind, state }`；
  - `page.js`：`NC.CHARACTERS`、`NC.STRINGS`、`NC.page = { create(container, handlers) }`（返回 `render / appendLine / setTyping / setTurn / showCare / setBanner / setEnabled / destroy`）。
- `trigger.js` 必须定义函数声明 `function mountNightcord(ctx)`，返回 `dispose()`；`runtime.js` 的 `apply` 在皮肤挂载成功后调用它，包在 try/catch 里，失败只 `console.warn`，不影响皮肤。
- `runtime.js` 的 `inject` 保持 `['theme']` 不变；新功能用到的客户端服务一律在 `mountNightcord` 内用 `ctx.inject([...], (sub) => { … })` 可选注入，拿不到就整体不激活（返回空 dispose）。
- 客户端对宿主的所有请求：`new URL('nightcord-at-25/…', document.baseURI)`（相对 baseURI，禁止以 `/` 开头的根绝对路径），`fetch(url, { credentials: 'same-origin' })`。
- DOM 约定：根节点 `.nc-root`；消息列表容器 `#nc-messages`；单条消息 `.nc-msg` + `data-nc-role="user|<characterId>"`；正在输入 `.nc-typing`；输入框 `#nc-input`；发送 `#nc-send`；停止 `#nc-stop`；返回普通对话 `#nc-back`；清空记录 `#nc-clear`；桌宠空位 `#nc-pet-slot`（`aria-hidden="true"`，`pointer-events:none`）；消息列表 `aria-live="polite"`。

### 3.8 设置项

- 宿主 `plugin/index.js` 的 `apply(ctx, config)` 读取 `config?.nightcordChat !== false`（默认 `true`）。
- 关闭夜聊（`nightcordChat: false`）时：不注册夜聊路由（turn/stop/record/events）、不实例化 orchestrator、不写文件；`/config` 仍返回 `enabled: false`（供客户端门控与桌宠开关）。
- 桌宠开关 `whiteMikuPet`（默认开，独立于 `nightcordChat`）：为 `false` 时不注册 `/white-miku-pet/*` 资源路由，客户端 `petEnabled !== true` 时不挂载桌宠；两者都关时零注册。
- 客户端 `mountNightcord` 第一步 `GET config`，`enabled !== true` → 直接返回空 dispose，不注册面板、不改 DOM。
- 文档（README）需写明如何关闭：在 `cordis.patch.yml` 的 `nightcord-at-25` 行加 `config: { nightcordChat: false }`（T14 负责写进 README；若宿主支持导出 `Config` 并在插件页展示开关，T10 可升级为 schema，但不得引入新依赖）。

---

## 4. 验收闸门（Definition of Done，所有任务都适用）

1. 任务文档「验收标准」逐条勾掉，并附可复现的命令输出。
2. 全量回归通过：`check_skin.py`、`test_skin.py`(38)、`build_plugin.py --check`、`node --test tools/test_plugin_runtime.mjs`(6)；涉及宿主/新逻辑的任务另跑 `node --test tools/test_nightcord_host.mjs` 与 `node --test tools/test_nightcord_client.mjs`。
3. `git status` 只含本任务相关文件；没有调试残留（`console.log` 仅允许在 `console.warn` 降级路径里）。
4. 没有新增依赖、没有远程 URL、没有 `--dsw-*` token 新增或覆盖（皮肤文件除外，且本功能不应改皮肤文件）。
5. 交付回报格式：
   ```
   Txx 完成：<一句话>
   改动：<文件列表>
   验证：<命令 + 结果摘要>
   偏差/遗留：<无 或 说明>
   ```

---

## 5. 与方案文档的对应关系

| 方案章节 | 任务 |
|---|---|
| §4 流程 / prompt / 采样 / 规则 / 说法池 | T02、T03、T04 |
| §5 页面与触发 / 样式隔离 | T06、T07、T09 |
| §6 存储 / 指纹 / 软上限 | T01、T08 |
| §8 R1–R13 | T00（R1/R2/R13 实测）、T01（R4/R9）、T03/T04（R7）、T06（R6/R10）、T09/T11（R11）、T14（R8） |
| §9 里程碑 M0–M4 | T00；T07/T09/T11；T01–T05/T12；T06/T08/T10/T13；T14 |
| §10 测试与验收 | T12、T13 |
| §12 已拍板口径 | T03、T04、T01 |
