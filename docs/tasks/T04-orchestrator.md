# T04 · 严格串行编排器 `orchestrator.js`

> 状态：✅ 完成（2026-12-17） ｜ 阶段：M2 ｜ 依赖：T01（store）、T03（prompt） ｜ 预估：0.6 d
> 产出：`plugin/src/host/orchestrator.js`、`tools/test_nightcord_orchestrator.mjs`

## 背景

一个用户回合 = 一次严格串行的多轮多角色调用：洗牌 → 逐人组 prompt → 调模型 → 解析 → 追加记录并推事件 → 判第 3 轮 → 收尾。所有"不靠模型自觉"的硬约束（轮次、40 字、`[PASS]`/`[CARE]`、超时、失败阈值、单会话单 turn 锁）都写死在这里。本模块不碰 HTTP/SSE（由 `emit` 回调转交 T05）、不直接调 `ctx.llm.stream`（由注入的 `callModel` 负责，T05 实现真实版、T12 用 mock）。

## 必读输入

1. `docs/nightcord-chat-feasibility.md` §4（流程 1–7 步、第 3 轮候选规则、异常/停止/超时）、§6（记录与崩溃恢复）、§12（拍板口径）。
2. `docs/tasks/README.md` §3.1 角色、§3.3 常量、§3.4 记录 schema、§3.5 SSE 事件、§3.6 导出签名（冻结）。
3. `plugin/src/host/store.js`、`plugin/src/host/prompt.js`（T01/T03 产出）。

## 接口（冻结）

```js
export function createOrchestrator({ store, callModel, emit, rng = Math.random, now = () => new Date().toISOString(), config = {} })
// 返回 { startTurn({ sessionId, text, fingerprint }), stopTurn(sessionId), isRunning(sessionId), dispose() }
```

- `callModel({ characterId, messages, signal, meta }) → Promise<{ text, usage, error }>`：
  - `meta = { sessionId, turnId, round, style, purpose: 'nightcord-chat' }`；
  - 正常返回 `{ text, usage }`；失败返回 `{ text: '', usage: null, error: '<错误码>' }`（如 `TIMEOUT` / `RATE_LIMIT` / `AUTH` / `NETWORK`）；抛出异常也按 `error: 'UNKNOWN'` 处理。
  - 超时由本模块用 `signal` 控制（`config.perCallTimeoutMs ?? PER_CALL_TIMEOUT_MS`），`callModel` 必须把 `signal` 透传给 `ctx.llm.stream`。
- `emit(eventName, payload)`：事件名与字段严格按 README §3.5（`typing` / `line` / `turn` / `care`），**每个 payload 额外带 `sessionId`**（供 T05 的 hub 按会话路由，hub 转发前剥离）；`seq` 由 T05 在 hub 层追加，本模块不关心。
- `config` 可覆盖：`perCallTimeoutMs`、`turnTimeoutMs`、`maxRounds`（测试用，默认取 §3.3 常量）。
- `startTurn`：**同步**完成校验、取锁、载入/对账记录、落盘 user 消息后返回 `{ turnId }`，随后在后台异步跑完整回合；`isRunning(sessionId)` 反映锁状态。错误以 `Error` 抛出并带 `code`：`'busy'` / `'bad_session'` / `'bad_request'`。
- `stopTurn(sessionId)`：有进行中 turn → `controller.abort('user')` 并返回 `true`，否则 `false`。
- `dispose()`：中止所有进行中的 turn（`reason: 'error'` 或 `'user'` 均可，写 `'error'`）。

## 实现要求（按顺序）

1. **取锁与建 turn**：校验 `store.validateSessionId` → 文本 `trim` 非空且 ≤2000 字（超长截断到 2000）→ 若 `locks.has(sessionId)` 抛 `busy`。同步执行：`loadRecord` → `reconcileFingerprint` → 新建 turn：`id = 't' + (最大已有数字后缀 + 1)`，`status:'running'`、`reason:null`、`care:false`、`user:{text, at: now()}`、`startedAt: now()`、`endedAt: null`、`rounds: []`；push 进 `record.turns`；`saveRecord`；`locks.set(sessionId, { controller, turnId, done })`。
2. **洗牌**：`shuffle(ids, rng)` 用 Fisher–Yates（可复现：只消费 `rng()`）。Round 1 无约束；Round 2 轻约束：`order[0] !== prevOrder[0]` 且 `order[last] !== prevOrder[last]`，不满足则重洗一次，仍不满足接受。Round 3 候选顺序也洗牌。
3. **说法方式**：每个角色维护 `prevStyle`（上一轮抽到的）；`pickStyle(rng, prevStyle)`；同一轮内不同角色可重复。`line.style` 记录抽到的值。
4. **历史上下文**：`historyLines` = 之前所有 turn 的成功台词（`pass === false && error === null && text !== ''`），取最后 `HISTORY_TAIL_LINES(12)` 条，映射 `{ speaker, text }`；`turnLines` = 本 turn 到目前为止的成功台词（含 `care` 行之前的，不含 `pass`/`error`）。传给 `buildMessages({ characterId, style, userText, historyLines, turnLines, round })`。
5. **单次调用**：`emit('typing', { speaker })` → 建组合 `AbortSignal`（`controller.signal` + 单次 `AbortSignal.timeout(perCallTimeoutMs)`，用 `AbortSignal.any`，不可用时手写 `setTimeout + controller.abort`）→ `callModel(...)` → 计时 `ms`。失败判定：返回 `error` 非空、抛异常、或超时 → 记 `line { speaker, style, pass:false, care:false, text:'', raw:null, ms, error: <code>, usage: null }`，`consecutiveFails++`、`totalFails++`；若 `consecutiveFails >= MAX_CONSECUTIVE_FAILS(2)` 或 `totalFails >= MAX_TOTAL_FAILS(3)` → 中止本轮（`finish('failed', 'error')`）。成功则 `consecutiveFails = 0`，`parseReply` 分流：
   - `pass` → `line { speaker, style, pass:true, care:false, text:'', raw:null, ms, error:null, usage }`；
   - `care` → `text = truncateLine(parsed.text, CARE_LIMIT(300))`，`line { …, pass:false, care:true, text, raw: parsed.raw, … }`，追加并 `emit('line')`、`emit('care', { turnId })`、落盘 → `turn.care = true` → **立即** `finish('done', null)`（不再发起后续任何调用，不再判第 3 轮）；
   - `line` → `line { …, text: parsed.text, raw: parsed.raw, … }`。
   - 每条 line（含 pass/error）都 push 到当前 round 的 `lines`、`saveRecord`；成功行额外 `emit('line', { turnId, round, line })`。**每轮开始前**把 `{ n, order, lines: [] }` push 进 `turn.rounds` 并落盘。
6. **回合间中止检查**：每次调用前检查 `controller.signal.aborted`（用户停止 → `finish('aborted', 'user')`）与整轮截止时间 `turnDeadline = t0 + turnTimeoutMs`（超时 → `finish('failed', 'timeout')`）；中止后**不得**再发起下一位调用。
7. **第 3 轮判定**（仅 `maxRounds >= 3` 且 Round 2 正常跑完时）：
   - 取 Round 2 的 `successLines = lines.filter(l => !l.pass && !l.error && l.text)`；
   - `a = successLines.length < 3`；
   - `last = successLines.at(-1)`；`b = last 存在 && 以问句结尾（trim 后去掉尾部闭引号，末字符 ∈ ?？） && (matchAddressed(last.text, { exclude:[last.speaker] }).length > 0 || !/[你您大家]/.test(last.text))`；
   - 候选（≤2，去重，排除提问者自身）：
     - `b` 且 `named = matchAddressed(last.text, { exclude:[last.speaker] })` 非空：`cand = named`；若 `a`，用 `passed`（Round 2 `pass===true` 的 speaker，按 Round 2 `order` 顺序）补足到 2；
     - 否则若 `a`：`passed` 非空 → `cand = shuffle(passed).slice(0,2)`；否则 `silent = CHARACTERS 中未在 Round 2 成功发言者` → `shuffle(silent).slice(0,2)`；
     - 否则若 `b`（未点名）：`silent = CHARACTERS 中未在 Round 2 成功发言且 ≠ last.speaker` → `shuffle(silent).slice(0,2)`；为空 → `shuffle(除 last.speaker 外全员).slice(0,1)`；
     - `cand = shuffle(去重(cand).slice(0,2))`；为空 → 直接结束。
   - Round 3：`order = cand`，每人 1 次调用（重新抽 style；上下文含 Round 2 全量 + Round 3 已发言）；跑完即 `finish('done', null)`，**不再判第 4 轮**。
8. **收尾 `finish(status, reason)`**：`turn.status = status`、`turn.reason = reason`、`turn.endedAt = now()`；`store.pruneTurns(record)`；`saveRecord`；`emit('turn', { turnId, status, reason })`；释放锁；`locks.delete`。任何异常路径都要保证走到 `finish`（`try/finally`），且 `finish` 幂等（只生效一次）。
9. **usage**：原样写入 `line.usage`（字段缺失填 `null`）；`callModel` 返回的 `usage` 可能是 `{ inputTokens, outputTokens, cachedInputTokens? }`，保留实际键名不做裁剪（schema 允许额外键）。
10. 模块只 import `node:` 内置模块 + `./store.js` / `./prompt.js` / `./cards.js`。不 import `cards.js` 以外的宿主服务。

## 测试（写进 `tools/test_nightcord_orchestrator.mjs`，用临时目录 + 固定种子 rng + mock `callModel`/`emit`）

- 正常 2 轮：8 次调用、顺序符合洗牌、每轮 `order` 记录正确、`turn.status === 'done'`、记录落盘、`emit` 序列为 `typing → line …`。
- `[PASS]`：该角色行 `pass:true`、不出现在后续 prompt 的 `turnLines`；`emit('line')` 不发出 pass 行（或按 README：`line` 事件只对成功台词发；pass 行不上屏）。
- `[CARE]`：不截断、`turn.care === true`、后续角色不再被调用、`emit('care')` 发出、`turn.status === 'done'`。
- 第 3 轮真值表：仅 a / 仅 b 点名 / 仅 b 未点名 / a∧b / 无候选；候选数 ≤2；第 3 轮后不再调用（总调用数 ≤ 10）。
- 洗牌约束：固定种子下 Round 2 首位 ≠ Round 1 首位；构造"必然垫底重复"的 rng 验证最多重洗一次后接受。
- `busy`：turn 进行中再次 `startTurn` 抛 `code === 'busy'`；结束后可再次开始。
- `stopTurn`：中止后不再发起下一位；`turn.status === 'aborted'`、`reason === 'user'`。
- 超时：`perCallTimeoutMs` 调小，mock `callModel` 永不 resolve 但监听 `signal` → 记 `error:'TIMEOUT'`，连续 2 次 → `failed/timeout` 或 `failed/error`（按实现定义，测试写清）；整轮 `turnTimeoutMs` 触发 `failed/timeout`。
- 失败阈值：连续 2 次失败中止；成功一次后连续失败计数清零；累计 3 次失败中止。
- 记录：`running` 状态下 `loadRecord` 会被 store 改 `aborted`（T01 已测），本模块启动新 turn 前对账后应正常。

## 验收标准

- [ ] 上述用例全过（`node --test tools/test_nightcord_orchestrator.mjs`）。
- [ ] `startTurn` 同步取锁：两个连续同步调用 `startTurn` 第二次必抛 `busy`。
- [ ] 导出签名与 README §3.6 一致；模块内无 HTTP/SSE/文件路径拼接（全部经 store）。
- [ ] 任务文档状态行改为 `✅ 完成（YYYY-MM-DD）`。

## 禁止事项

- 不并行调用 `callModel`（严格串行，`await` 上一位完成再发下一位）。
- 不把随机性来源写在模块级（必须走注入的 `rng`），否则测试不可复现。
- 不伪造台词：任何错误/pass 行 `text` 必须为 `''`。
- 不改方案口径（例如"第 3 轮全员再说一轮"是已废弃的 v1.0 写法）。
