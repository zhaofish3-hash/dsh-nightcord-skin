# Nightcord 夜聊室 · 可行性方案（1.1.0 新功能）

> 版本 v1.1 · 2026-12-17 · 状态：定稿（技术性修订已并入；§12 三项已拍板；M0 剩余项验完开工）
> v1.0 → v1.1 修订摘要：R2/R3 经 0.3.0-rc.2 源码核实降级为已解；prompt 固定前缀修正（随机说法方式移到末尾指令）；新增 reasoning / maxTokens 约束与超时数值；R4 增补会话实例指纹；规则 5 增补 `[CARE]` 哨兵；触发改为订阅 `panelInfo` 不再轮询；第 3 轮收窄为被点名 / 待接话头 ≤2 人；记录增补 usage / 指纹 / 300 轮软上限；D6 明确插件设置默认开；新增 R12 / R13。D1–D5 与第 3 轮触发条件不变。
> 依据：DSH 0.3.0-rc.2 `app.asar` 源码核对、本机已装第三方插件用法、五份角色卡（`WorkBuddy/2026-12-16-22-25-07`）、`discord-clone.html`（`WorkBuddy/2026-12-17-00-09-30`）。
> 分支：`release/1.0.2-0.3-compat` → 新功能目标版本 **1.1.0**（`engines.dsh` 保持 `>=0.3.0-rc.2 <0.4.0-0`）。
> 任务拆分与接口契约见 `docs/tasks/README.md`。

---

## 0. 结论

**可行，置信度中高。** 界面、角色、宿主能力都有现成基础；R2（SSE）与 R3（默认模型）已在 0.3.0-rc.2 源码层核实，不再是不确定性。真正待实测的只剩两处宿主行为：**新建 chat 会话时 session / preset 的可得时序**（R1），以及**全局 `main` 面板的注册形态与客户端"当前会话 / 预设"服务名**（M0-S1）。M0 一个工作日内可全部验完。

总体量：**4–7 人日**（含 M0 验证、单测、发布）。

---

## 1. 已锁定的决策

| # | 决策 | 对方案的影响 |
|---|---|---|
| D1 | 第 5 位桌宠 = **白ミク**（初音未来·空之世界版），由**单独项目**实现；本插件**只留空位**。**已确定后续桌宠将嵌入本插件**，嵌入方式与前端渲染由后续单独会话定 | 本期不做桌宠进程、立绘、气泡、通信端口；页面保留空挂载点 `#nc-pet-slot`（**稳定挂载点**：右下角 220×260、`pointer-events:none`、`z-index:20`，本期始终为空）+ 记录里预留 `petLines` 字段 |
| D2 | 用户消息**不进入** DSH 原生对话，不触发原生模型回复 | 每个用户回合只有本插件发的串行调用，无双回复、无重复计费；属对平台"模型可见 ⟺ 已记录"不变量的已知偏差（见 R12） |
| D3 | 采用方案 **b**：插件自管记录 JSON + DSH 会话当锚点；**接受侧栏瑕疵**（可能显示"未开始"/无标题/被新建复用） | 不调用 DSH 摘要/标题能力；记录按 `sessionId` + 实例指纹隔离（R4） |
| D4 | **严格串行**：同一轮内后说的人能看到同轮前面的人 + 之前所有轮次；不做同轮并行 | 总延迟 = 各次调用之和，用"逐条上屏 + 正在输入"化解；必须压制 reasoning（R13） |
| D5 | 硬限制：**2 轮 + 必要时第 3 轮**；每人每条 **≤ 约 40 字**；每轮**发言顺序随机**、**说法方式随机** | 由代码硬约束（解析 `[PASS]` / `[CARE]`、超长截断、轮次规则写死），不靠模型自觉 |
| D6 | 仅"聊天模式（`chat` 预设）"进入夜聊页；新增插件设置 `nightcordChat`（**默认开**，本轮拍板）；设置为关、非 `chat` 预设、或新服务不可用时，行为与 1.0.2 **完全一致**，皮肤仍生效 | 换肤主路径零改动，新功能是叠加层，坏了自己降级 |
| D7 | §12 三项口径（本轮拍板）：每轮独立洗牌 + 轻约束；第 3 轮只让被点名 / 待接话头 **≤2 人**说；记录手动清空 + 每会话 **300 轮软上限** | 见 §4 第 6 步与 §6 |

---

## 2. 已核实的技术事实（0.3.0-rc.2 源码 / 本机）

- **聊天模式**是 Agent 预设，id 为 `chat`（同级 `standard / ptc / minimal`）；`agentPresets.presetForSession(session)` 可读会话所属预设。
- **整页接管**：布局的 `main` 是 root 级 keyed slot（`renderSlot('main', {}, { entryKey: panelId ?? 'conversation' })`）；注册带 key 的 `main` 条目即成为整页面板，`ctx.layout.selectPanel(id)` 切换、传 `null` 回到会话页。`dsh-client-ui-layout` README 明文："Global panels occupy the root-scoped `main` keyed slot; `conversation` is the reserved key"。
- **面板状态可订阅**：`ctx.layout.panelInfo` 与 `usePanelInfo` 共享同一选择源；**不得用轮询把面板抢回来**。
- **宿主端模型能力（已核实）**：`ctx.llm.stream(options)` 是 `@deepseek-ai/dsh-llm` 官方服务；辅助调用方应通过模块扩展 `LlmRequestPurposeMap` 声明 `purpose`（本机 `dsh-experimental-auto-review` 用 `purpose: 'auto-review'` + `signal` + `sessionId`；`dsh-session-title-llm` 用 `purpose: 'session-title'`）。`GenerateOptions` 采样只支持 `temperature / maxTokens / stop`，另有 `signal / sessionId`；`prepareCall(config, signal, configure)` 可把 `reasoningEffort` 压到模型支持的最低档。
- **模型路由（已核实，R3 已解）**：`ctx.agentDefaultModel.currentSelection()` 返回 `{ provider, model, reasoningEffort? }`（新会话首选）；已有会话可读 `session.requestHeader().config.provider / model`。
- **宿主路由与传输（已核实，R2 已解）**：`ctx.webServer.register({ kind, path, resource })` 的 `resource(request, peer?) → Response` 可返回流式 `ReadableStream`（SSE）；桌面端页面为 `dsh-app://app/`，shell `protocol.handle` → `forwardWebRequest` 带 cookie 转发非静态路径并保留 `response.body`（scheme 注册 `stream: true`）；路由默认 `auth: 'required'`，**不得设 `anonymous`**；客户端请求路径按 `document.baseURI` 相对解析以兼容反向代理目录前缀（参考 `dsh-better-sidebar` 的 `hostHttpBase()`）。本机 `dsh-better-sidebar`（前缀路由 `/sidebar/bundle`）已实际使用。
- **客户端会话服务**：`sessions`（list / retain / prompt / event stream）、`uiWorkspace.startSession(..., { agentPreset })`；客户端"当前会话 + 预设"的确切服务名以 M0-S1 记录为准。
- **平台不变量**：官方 practices 第 1 条"会话日志是唯一事实来源；模型可见 ⟺ 已记录"。本方案绕开 session log 调 `llm.stream` 运行时可行，但用量 / 审计 / 导出不可见（R12）。
- **插件现状**：双端结构，宿主 `plugin/index.js` 目前是空 `apply(){}`；浏览器端 `plugin/client.js`（118 KB）由 `tools/build_plugin.py` 从 `src/runtime.js` + 内联 CSS/token 字符串拼接，**无打包器**。新增宿主代码放 `plugin/src/host/`，由 `plugin/index.js` 相对导入（ESM，`files` 已含 `src`）；新增客户端代码放 `plugin/src/client/`，由构建脚本按序拼接。已有 `check_skin.py`、`test_skin.py`(38)、`build_plugin.py --check`、`node --test test_plugin_runtime.mjs`(6)。
- **界面素材**：`discord-clone.html`（211 KB，1400×984 静态稿，内嵌 Noto Sans JP / Nunito Sans 子集 + 10 张 base64 PNG 头像）。样式、配色、字体、头像可复用；消息区是写死 `top` 的绝对定位，**必须重做成动态列表**。
- **五份角色卡**约 181 KB（28–43 KB/份），结构统一（角色对照 / 基本设定 / 性格口调 / 关系 / 背景 / 情境反应 / 扮演边界 / 台词例句）；全量塞进每次请求约 7–9 万 token，不现实 → 每张提炼 **600–900 字聊天室版**，原卡留在原处作母本。

---

## 3. 总体架构

```
┌──────────────────────── 浏览器（client.js，main 面板 = nightcord）────────────────────────┐
│  trigger.js      订阅 panelInfo + 当前会话 + preset；跃迁进入 chat 会话 → selectPanel('nightcord') │
│  page.js         频道栏(4 人) + 动态消息流 + 输入框 + 停止按钮 + 状态条(正在输入…) + #nc-pet-slot  │
│  store-client.js 本地暂存、SSE 消费（失败回退 250ms 轮询）、刷新后从宿主拉记录、清空记录            │
└───────────────▲──────────────────────────────────────────────┬──────────────────────────────┘
                │ fetch 相对 document.baseURI（同源）              │ 用户原话 / 停止
┌───────────────┴──────────────── 宿主（plugin/index.js → src/host/*）──▼────────────────────┐
│  routes.js        /nightcord-at-25/turn  /events(SSE)  /record(GET/DELETE)  /stop  /config  │
│  orchestrator.js  严格串行：轮次 → 洗牌+轻约束 → 逐人组 prompt → ctx.llm.stream → 解析/截断 → 追加记录 │
│  prompt.js        prompt 组装（固定前缀 / 历史 / 末尾指令）+ [PASS]/[CARE] 解析 + 40 字截断 + usage │
│  cards.js         4 张精简人格卡（奏/真冬/绘名/瑞希）+ 房间规则 + 说法方式随机池                   │
│  store.js         原子写 <DSH_HOME>/nightcord-at-25/sessions/<sessionId>.json（校验/指纹/软上限）  │
└─────────────────────────────────────────────────────────────────────────────────────────────┘
```

- **白ミク不在此架构内**：只在页面留空容器、在记录 JSON 里留 `petLines` 字段。本期不建端口、不起进程、不装依赖。
- **零新增依赖**：浏览器端仍是手写 JS/CSS 字符串拼接；宿主端只 import Node 内置模块（`fs`、`path`、`crypto`、`node:url`）。
- **模块路径与导出签名**见 `docs/tasks/README.md`「接口契约」。

---

## 4. 一轮对话的流程（严格串行）

```
用户按 Enter
  1. 若该会话已有进行中的 turn → 拒绝（409 busy；输入框生成中已禁用）
  2. 校验/绑定会话实例指纹（R4）；追加 user 消息到记录，立即上屏（不等模型）
  3. 随机生成 Round 1 的发言顺序（4 人洗牌）与每人"说法方式"
  4. Round 1：for 角色 in 顺序（严格串行，等上一条完成再发下一条）
       组 prompt（固定前缀 + 历史 + 末尾指令）→ ctx.llm.stream（带 signal、purpose、reasoning 约束）
       → 收集完整文本（含 usage）→ 解析：
          [CARE] → 清理后不截断（上限 300 字），记 care=true，追加并立即中止本轮剩余流程（turn 标 care）
          [PASS] / 清理后为空 → 跳过（记 pass=true）
          其他 → 清理引号/姓名前缀/markdown → 超过 40 字按标点截到 ≤40（硬截断加"…"）
       → 追加到记录 → 推事件（line + 下一位 typing）→ 落盘
  5. Round 2：重新洗牌（轻约束：首位 ≠ Round 1 首位；同一人不得连续两轮垫底，冲突重洗一次，仍冲突则接受）
        + 重新抽说法方式；输入 = 固定前缀 + 上一 turn 尾部 + 用户本轮原话 + Round 1 全量 + 本 Round 已发言
  6. 第 3 轮判定（写死规则，不额外调模型）：
       触发条件（任一，与原方案一致）：a) Round 2 实际发言人数 < 3；b) Round 2 最后一句以问句结尾且问的不是用户
       未触发 → 结束；触发 → 只让候选 ≤2 人各说 1 条（候选规则见下）→ 结束（硬上限，不再判第 4 轮）
       候选规则（D7）：
         - 仅 b：最后一句中被点名的人（按别名匹配，排除提问者）；未点名 → Round 2 未发言者随机至多 2 人；
                 仍无 → 除提问者外随机 1 人
         - 仅 a：Round 2 中 PASS 的角色随机至多 2 人
         - a 且 b：先取被点名者，再用 PASS 者补足到 2
         - 候选按随机顺序各 1 次调用，说法方式重新抽取；上下文含 Round 2 全量 + Round 3 已发言
  7. 落盘记录，turn.status = done（或 care=true）；页面恢复可输入
异常：单次调用失败 → 该角色本轮跳过（line.error 记录错误码，不伪造台词）；
      连续 2 次失败或本轮累计 3 次失败、或单次超时（20 s）→ 中止本轮，已生成的消息保留，
      页面提示"房间安静了"并附原因（超时 / 鉴权 / 额度 / 网络）与重试提示，恢复输入。
      整轮硬超时 90 s → 同上中止。
用户中途点"停止" → POST /stop → 取消当前流，已上屏的保留，turn.status = aborted。
```

**每次调用的输入结构（v1.1 修正：随机项移出固定前缀，否则永远命中不了前缀缓存）**

| 部分 | 内容 | 备注 |
|---|---|---|
| 固定前缀（system） | 精简人格卡（600–900 字）+ 房间规则 5 条 + 成员网名对照（K / 雪 / enana / Amia） | 同角色跨轮跨 turn **逐字节一致** → 命中前缀缓存 |
| 历史上下文 | 上一 turn 尾部（最近 12 条）+ 本 turn 用户原话 + 本 turn 已有台词（含同轮前面的人；不含 `[PASS]` / 错误行） | 只含该会话，不跨会话 |
| 末尾指令（最后一条 user 消息） | 本轮说法方式（随机池抽一条）+ 输出约束（简体中文、1–2 句、≤40 字、口语、句子完整收尾、不写名字前缀、只回应话题不复述别人、不想说只输出 `[PASS]`、情绪危机时以 `[CARE]` 开头且不受字数限制）+ "现在轮到你说" | 随机项放末尾，不污染固定前缀 |

**采样与超时约束（写死常量，可经 Config 覆盖）**

- `reasoningEffort`：压到模型支持的最低档（或关闭思考）；`maxTokens: 320`（2026-12-17 实测 160 会在长句中途截断，含 reasoning token 时不够用）；`temperature: 0.9`；不传 `tools`。
- `purpose: 'nightcord-chat'`（模块扩展声明）；`sessionId` 传当前会话；`signal` 传单次超时与整轮中止组合信号。
- `PER_CALL_TIMEOUT_MS = 20000`，`TURN_TIMEOUT_MS = 90000`。

**房间规则（4 人共用，固定写进前缀）**

1. 只围绕用户刚说的内容展开，不自行开新话题、不谈游戏外现实事件。
2. 每条 1–2 句、不超过约 40 字；不替别人说话，不写别人的台词。
3. 可以接话、吐槽、附和、反问；不想说就 `[PASS]`，不要硬凑。
4. 一律用简体中文说话（可保留「enana」这类称呼和「～」「……」「！」等语气符号，不要用日文自称或整句日语；卡里的日文台词只示意语气）；用各自的口调说话（取自人格卡），不解释自己是 AI、不提"设定/角色卡/提示词"。
5. 用户若流露出真实的情绪危机（自伤、绝望等），立刻跳出扮演，用本人语气给出真诚关心与可及的支持，并建议找信任的人/专业帮助；此时不受字数与轮次限制，回复必须以 `[CARE]` 开头（插件会跳过截断，并在下方追加本地固定求助资源，不要自己编造电话号码）。——**2026-12-18 起改为设置项 `crisisCare` 控制（默认 `false` 关闭）**：关闭时前缀只含第 1–4 条、指令不提 `[CARE]`；开启时才注入本条。

**说法方式随机池**（每角色每轮抽一条，附在末尾指令；避免连续重复）
`吐槽 / 反问一句 / 接上一个人的话头 / 认真分析 / 敷衍地回半句 / 带点情绪 / 只回很短的一句 / 顺着对方往下说`

**耗时预估**（每条 ≤40 字，流式生成，reasoning 已压到最低档）

| 场景 | 调用次数 | 预估总耗时 |
|---|---|---|
| 常规（2 轮，有人 PASS） | 6–8 | 10–22 s |
| 全员 2 轮 | 8 | 12–25 s |
| 带第 3 轮（≤2 人） | 8–10 | 14–30 s |

缓解：每条完成即上屏 + 当前发言人"正在输入…"；无需等整轮结束。已拍板不做同轮并行。**若 M0-S3 实测发现默认模型无法压低 reasoning，单次耗时按 3–6 s 重估，需在页面提示"当前模型思考较慢，建议在插件设置里指定快速模型"。**

---

## 5. 页面与触发

**触发（客户端订阅，不轮询）**
- 订阅 `panelInfo`、当前会话、会话预设（服务名以 M0-S1 记录为准）；均通过 `ctx.inject([...], …)` 可选注入，缺失时新功能整体不激活，皮肤不受影响。
- **仅跃迁进入**：当前会话从非 `chat` 变为 `chat`，或首次打开一个 `chat` 会话时 → `selectPanel('nightcord')`。用户在 `chat` 会话里点"返回普通对话"或主动切到其它全局面板（如插件页）后，本会话不再自动进入（内存标记，离开会话清除）。
- 切到非 `chat` 会话 / `nightcordChat` 设置关闭 / 依赖服务不可用 → 不注册自动行为；仅当当前激活面板是 `nightcord` 时调用 `selectPanel(null)`。
- 设置关闭时客户端不发起任何请求、不注册面板、不改 DOM —— 与 1.0.2 逐项一致。
- M0 需确认的时序点：**新建会话并选"聊天模式"时，session 与 preset 何时可取**。若首条消息前拿不到 sessionId，降级：页面先用草稿态直接挂载，首条消息前用临时 id，session 出现后绑定并迁移记录（对应 R1）。

**页面结构**（全部类名前缀 `nc-`，根节点 `.nc-root` 挂在 `main` 面板内）
- 左侧频道栏：`#nightcord` 频道 + 成员 4 人（奏 / 真冬 / 绘名 / 瑞希），白ミク不列入成员（对应桌宠设定）。
- 消息区：动态列表（不用克隆页的绝对定位）；头像 + 昵称 + 时间 + 行式气泡，用户消息与角色消息区分；新消息自动滚底；`aria-live="polite"`。
- 输入框：Enter 发送、Shift+Enter 换行、**IME 组词中不发送**；生成中占位文字变为"她们正在说话…"并禁用发送（可点击停止）。
- 状态条：当前发言人"正在输入…"；出错时显示"房间安静了 · 原因"与重试提示。
- 空状态：无记录时显示一行安静的引导语（如"这里只有你们五个人。"）。
- 顶栏/菜单："返回普通对话"（`selectPanel(null)` + 记录主动退出）与"清空记录"（确认后 `DELETE /record`）。
- 桌宠空位：`<div id="nc-pet-slot" data-nc-slot="pet" aria-hidden="true"></div>`，绝对定位右下角（约 220×260），`pointer-events:none`，`z-index` 置顶于页面内容之上；本期始终为空。

**样式隔离**
- 夜聊页自带局部 CSS 变量与配色（取 `discord-clone.html`），**不使用、也不覆盖**宿主 `--dsw-*` token；明暗切换不影响夜聊页（克隆稿本身即暗色系）。
- 头像只用 4 人各 1 套 + 频道图标，字体子集按页面实际用字裁剪；新增体积目标 **≤ 300 KB**（构建时校验）。

---

## 6. 存储（会话记录）

- 路径：`<DSH_HOME>/nightcord-at-25/sessions/<sessionId>.json`；`DSH_HOME` 优先取宿主 home-paths 服务，回退 `%USERPROFILE%/.dsh`；目录不存在则创建。
- `sessionId` 必须匹配 `^[A-Za-z0-9_-]{1,128}$`，不合法直接拒绝（防路径穿越）。
- 写入：每条消息后 + 每轮结束各写一次；`tmp` 文件 + `rename` 原子替换，Windows 下失败重试 3 次（间隔 50 ms）。
- 读取：进入页面按 `sessionId` 载入并渲染；无文件即空状态；损坏文件视为空记录并保留 `.corrupt` 备份。
- **实例指纹（R4）**：记录内保存 `fingerprint`（首条用户消息文本哈希 + 会话创建时间，能取到哪个存哪个）；载入时指纹不一致 → 旧文件归档为 `<sessionId>.<ts>.bak.json` 并按新会话重建。
- **崩溃恢复**：载入时若 `turn.status === 'running'` → 改为 `aborted`（`reason: 'reload'`）。
- **软上限**：每会话保留最近 300 轮，超出丢弃最旧轮并置 `truncated: true`。
- 仅存本机；除模型调用外无网络请求。

```json
{
  "v": 1,
  "sessionId": "…",
  "fingerprint": { "firstUserTextHash": "…", "sessionCreatedAt": "2026-12-17T01:00:00+08:00" },
  "createdAt": "2026-12-17T01:00:00+08:00",
  "updatedAt": "…",
  "truncated": false,
  "turns": [
    {
      "id": "t1",
      "status": "done",
      "care": false,
      "user": { "text": "今天好累", "at": "…" },
      "rounds": [
        {
          "n": 1,
          "order": ["mizuki", "ena", "kanade", "mafuyu"],
          "lines": [
            { "speaker": "mizuki", "style": "吐槽", "pass": false, "care": false, "text": "……", "raw": null, "ms": 1430, "error": null,
              "usage": { "inputTokens": 0, "outputTokens": 0 } }
          ]
        }
      ]
    }
  ],
  "petLines": []
}
```

- `raw` 仅在截断/解析改动原文时保留；`error` 为错误码字符串（如 `TIMEOUT` / `RATE_LIMIT` / `AUTH`）；`usage` 缺失字段填 `null`；`petLines` 本期恒为空，留给桌宠项目读取。
- 页面菜单提供"清空记录"（两步确认；默认先把旧记录归档为 `<sessionId>.<时间戳>.cleared.json` 再删除并重置界面；`config.backupOnClear === false` 时直接删除）。

---

## 7. 桌宠空位（边界声明）

本期交付的只有两样东西：
1. DOM 空位 `#nc-pet-slot`（见 §5）——**已确定白ミク桌宠后续将嵌入本插件**（前端渲染另开单独会话实现），因此该节点按"稳定挂载点"对待：位置/尺寸/`pointer-events:none`/`z-index` 属对外约定，T07/T09 不得随意改动。
2. 记录 JSON 中稳定的 `petLines` 字段（见 §6），以及文档化的记录文件路径。

**本期不做**：不启动/不通信任何桌宠进程、不开端口、不定义 RPC 与嵌入契约（iframe / postMessage / 脚本挂载等留待桌宠项目接口确定后的单独会话）；白ミク的角色卡不进入本插件的精简卡集（留给桌宠项目）。后续接入方式由桌宠项目与嵌入会话决定（读记录文件、复用 `#nc-pet-slot` 节点或另加路由），本插件不为此承担兼容义务。

---

## 8. 风险登记

| # | 风险 | 概率 | 影响 | 应对 |
|---|---|---|---|---|
| R1 | 新建 chat 会话时 session/preset 的事件时序不确定；全局 `main` 面板注册形态待确认 | 中 | 高 | M0-S1 实测并落盘最小样例；兜底：页面内固定"夜聊室"入口按钮 + 首条消息后绑定 |
| R2 | ~~webServer 是否支持 SSE~~ **已解**：`resource()` 返回流式 `Response`；桌面 shell 带 cookie 转发并保留 `response.body`（`stream: true`） | 低 | 中 | M0-S2 在桌面端复测一次；仍保留 250 ms 轮询兜底 |
| R3 | ~~默认 provider/model 取法~~ **已解**：`ctx.agentDefaultModel.currentSelection()` / `session.requestHeader().config` | 低 | 中 | 插件设置可覆盖 provider/model；未配置且取不到时不发请求并提示 |
| R4 | 侧栏瑕疵（已接受）；空白会话被复用导致 `sessionId` 相同 | 高 | 低/中 | 记录按 `sessionId` + **实例指纹**隔离，指纹不一致即归档重建（v1.1 新增） |
| R5 | 严格串行总时长 10–30 s | 高 | 中 | 逐条上屏 + 正在输入 + 可停止；固定前缀吃缓存；第 3 轮 ≤2 人 |
| R6 | 宿主内部 API 非公开契约，DSH 升级即坏 | 中 | 中 | 版本钉 `<0.4.0-0`；新服务全部走 `ctx.inject` 可选注入，不加入必需 `inject`；全部宿主调用 try/catch，失败自动降级为普通会话页；换肤路径零依赖 |
| R7 | 角色扮演越界 / 真实情绪危机 | 低 | 高 | 房间规则第 5 条由 `crisisCare` 设置控制（默认关；开启后生效）+ `[CARE]` 哨兵跳过截断并中止本轮；求助资源由插件 locale 固定文案提供，不让模型编造；精简卡保留原卡边界与全年龄向 |
| R8 | 官方裁剪头像、字体子集的分发版权 | 中 | 中 | **本版 1.1.0 仅本机自用、不公开发布 npm / 不推公开仓库**，可沿用克隆稿头像与字体；`plugin/src/client/assets/README.md` 逐文件登记来源与替换清单；**未来公开发布前必须替换为占位/自绘或移除**（闸门保留，T14 检查并记录结论） |
| R9 | 同会话多窗口并发发送、turn 重入 | 低 | 中 | 单会话单 turn 锁；页面生成中禁用发送；记录写入原子替换；载入时 `running` → `aborted` |
| R10 | 夜聊页样式污染换肤或反之 | 低 | 中 | `.nc-root` 内自包含变量，不写全局 token；退出即卸载 |
| R11 | 客户端体积膨胀 | 中 | 低 | 头像/字体按需裁剪；构建脚本加 300 KB 阈值检查 |
| R12 | 绕开 session log 调 `llm.stream` 属平台不变量（模型可见 ⟺ 已记录）的已知偏差：用量、审计、导出不可见 | 中 | 中 | 已接受（D2/D3）；声明 `purpose: 'nightcord-chat'`；每条 line 记录 `usage` / `ms`；文档明示 |
| R13 | 默认模型默认开启 reasoning → 单次 3–6 s，整轮分钟级 | 中 | 高 | `prepareCall` 压 `reasoningEffort` 至最低/关 + `maxTokens 160`；M0-S3 实测；压不住时提示用户指定快速模型 |

---

## 9. 里程碑与工期

| 阶段 | 内容 | 产出 / 验收 | 估时 |
|---|---|---|---|
| **M0 原型验证** | S1 触发/面板注册/会话与预设服务名（含空白会话复用观察）；S2 桌面端路由 + SSE 转发 + `ctx.llm.stream` + `agentDefaultModel` + `purpose`；S3 串行 8 连调延迟与 reasoning 影响 | `docs/tasks/notes/T00-spike.md` + 真实 DSH 内最小样例 | 1 d |
| **M1 页面骨架** | 克隆稿转动态列表、4 人头像/频道图标、输入框与 IME、正在输入、停止、空位、空状态；静态预览 | 脱离模型可看的完整静态页 + 单人假数据驱动 | 1.5 d |
| **M2 编排与存储** | 4 张精简人格卡 + 房间规则 + 说法池 + prompt 组装 + 串行循环 + `[PASS]`/`[CARE]`/40 字截断 + 第 3 轮候选规则 + 记录读写/指纹/软上限 + 中止 | 接真模型完成完整回合；mock 下全流程单测通过 | 2 d |
| **M3 集成与降级** | 订阅式触发/退出、设置项（默认开）、错误与超时路径、降级回普通会话页、locale、README/文档 | 设置关闭 & 非 chat 预设下行为与 1.0.2 逐项一致 | 1 d |
| **M4 发布 1.1.0** | `package.json` 升版、CHANGELOG、`build_plugin.py` 重新产出 `client.js`、单测与回归、R8 来源登记（本版仅本机自用：出本地 zip，不 npm publish、不推公开仓库） | 全部既有检查通过 + 新用例通过 | 0.5 d |

合计 **4–7 人日**（任务级拆分见 `docs/tasks/README.md`）。

---

## 10. 测试与验收

**自动化（不联网，mock `ctx.llm` / `ctx.webServer` / `ctx.layout`）**
- 洗牌在固定种子下可复现；轻约束生效（Round 2 首位不重复、不连续垫底）。
- prompt 组装：**固定前缀跨轮逐字节一致**；随机说法方式只在末尾指令；上下文含同轮前面发言、排除 `[PASS]`/错误行。
- 解析：`[PASS]` → 跳过；`[CARE]` → 不截断且中止本轮；>40 字按标点截断、硬截断加"…"；引号/姓名前缀/markdown 清理；空回复按 PASS。
- 第 3 轮规则真值表（a / b / a∧b / 无候选）与 ≤2 人上限；硬上限不再多跑。
- 记录读写往返、原子写、损坏文件容错、指纹不一致归档、`running` → `aborted`、300 轮软上限、`sessionId` 非法拒绝。
- 中止：`/stop` 后不再发起下一位；超时（单次 20 s / 整轮 90 s）触发中止；连续失败阈值。
- 路由：turn 重入 409；SSE 事件序列；`/config` 反映设置开关。

**真机手工清单**
1. 新建会话选"聊天模式" → 自动进入夜聊页，侧栏仍可操作。
2. 发一句普通话 → 4 人按随机顺序、每人 ≤40 字、2 轮内说完；过程中能看到"谁正在输入"。
3. 触发第 3 轮（≤2 人）与不触发第 3 轮各见一次。
4. 中途停止 → 立即停；历史保留。
5. 刷新/重开该会话 → 记录完整恢复；新开一个 chat 会话不串旧记录。
6. 切到 standard 会话 → 回到原生对话页；切回 → 夜聊页恢复；在 chat 会话里点"返回普通对话"后不被拽回。
7. 插件设置 `nightcordChat` 关闭 → 全程原生页面，皮肤仍生效。
8. `#nc-pet-slot` 存在且为空，不挡点击。
9. 人为触发一次模型错误（如断网/错误 key）→ 显示"房间安静了"与原因，不伪造台词，恢复输入。

**回归**：`check_skin.py`、`test_skin.py`(38)、`build_plugin.py --check`、`node --test test_plugin_runtime.mjs`(6) 全过。

---

## 11. 非目标（本期不做）

- 桌宠进程、立绘、气泡及与夜聊页的通信（另一项目）。
- 同轮并行发言、用户 @ 指定某角色、私聊频道。
- 修改 DSH 原生会话的标题/摘要/内容（D3 已接受）。
- 第 4 轮及以上的长讨论（硬上限 3 轮）。
- 云端同步、多设备、跨会话记忆。

---

## 12. 已拍板口径（原"待定小口径"）

1. **发言顺序**：每轮独立洗牌 + 轻约束（Round 2 首位 ≠ Round 1 首位；同一人不得连续两轮垫底，冲突重洗一次，仍冲突则接受）。
2. **第 3 轮**：触发条件保持原样（a：Round 2 实际发言人数 < 3；b：Round 2 最后一句以问句结尾且问的不是用户）；触发后只让候选 **≤2 人**各说 1 条，候选选择规则见 §4 第 6 步。
3. **记录保留**：手动清空 + 每会话 **300 轮软上限**（超出丢弃最旧轮，文件标 `truncated: true`）。
