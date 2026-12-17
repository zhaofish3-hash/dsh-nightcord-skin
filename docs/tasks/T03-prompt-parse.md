# T03 · prompt 组装与输出解析 `prompt.js`

> 状态：✅ 完成（2026-12-17） ｜ 阶段：M2 ｜ 依赖：T02（`cards.js` 导出） ｜ 预估：0.4 d
> 产出：`plugin/src/host/prompt.js`、`tools/test_nightcord_prompt.mjs`

## 背景

每次模型调用的输入分三段：**固定前缀**（人格卡 + 房间规则，跨轮跨 turn 逐字节不变，吃前缀缓存）、**历史 transcript**、**末尾指令**（随机说法方式 + 输出约束，必须放在最后，不能污染固定前缀）。输出侧要把模型的自由文本收成受控结果：`[PASS]` 跳过、`[CARE]` 走关怀路径（不截断）、其余清理后截到 ≤40 字。本模块**纯函数、无 IO、无随机源（rng 注入）**，是 T04 编排器和 T12 单测的共同基础。

## 必读输入

1. `docs/nightcord-chat-feasibility.md` §4（输入结构表、采样约束、房间规则、说法池）。
2. `docs/tasks/README.md` §3.1（角色与显示名）、§3.3（常量）、§3.6（`prompt.js` 签名，冻结）。
3. `plugin/src/host/cards.js`（T02 产出；若尚未产出，按 README §3.6 的签名写 mock 先行，不要自己造人格卡内容）。

## 实现要求

### 1. `buildMessages({ characterId, style, userText, historyLines, turnLines, round })`

返回 `{ messages, system }`：

```js
messages = [
  { role: 'system', content: system },                    // === cards.systemPrefix(characterId)，逐字节
  { role: 'user',   content: <transcript> },              // 历史 + 本轮
  { role: 'user',   content: <instruction> },             // 随机 style + 输出约束 + 轮次提示
]
```

- **`system`**：直接 `cards.systemPrefix(characterId)`，不做任何拼接/时间戳/角色名注入。同一 `characterId` 任意次调用全等。
- **`transcript`**（确定性拼装，空段省略）：
  ```
  之前的对话：
  用户：……
  宵崎奏：……
  …（historyLines，最多取最后 HISTORY_TAIL_LINES=12 条，输入顺序即时间顺序）

  现在：
  用户：<userText>
  宵崎奏：……
  晓山瑞希：……（turnLines，按发生顺序；调用方已剔除 pass/error 行）
  ```
  - 角色行用 `CHARACTERS` 的显示名 + `：`；用户行固定 `用户：`。
  - 若 `historyLines` 与 `turnLines` 都为空且 `round === 1`，可省略「之前的对话：」段；「现在：」段始终存在。
  - 台词中的换行统一折叠为空格（防御）。
- **`instruction`**（固定模板，只替换占位符）：
  ```
  这一轮你的说法方式：<style>。
  规则：只回 1–2 句、不超过约 40 字、口语；不要写名字前缀；只回应话题，不复述别人；不想说或没新东西就只输出 [PASS]；若对方流露出真实的情绪危机，立刻跳出扮演真诚关心并以 [CARE] 开头，不受字数限制。
  现在轮到<显示名>说，只输出台词本身。
  ```
  - `style` 只能出现在这里；`system` 与 `transcript` 中不得出现 style 字样。
- 参数校验：`characterId` 不在 `CHARACTERS` 抛 `Error('bad_character')`；`style` 非 `STYLE_POOL` 成员抛 `Error('bad_style')`；`userText` 为空串抛 `Error('bad_user_text')`。`round` 仅用于记录/调试，不进入 prompt 文本（避免无谓变动）。

### 2. `parseReply(rawText)` → `{ kind: 'pass' } | { kind: 'care', text, raw } | { kind: 'line', text, raw }`

处理顺序（严格按此顺序，先判 `[CARE]` 再判 `[PASS]`）：

1. 归一化：`String(rawText ?? '')`，去 BOM / 零宽字符，`trim`，去掉整段 ``` 代码围栏与首尾成对的 `**`/`*`/`__`。
2. **CARE 判定**：归一化后的开头（允许前置引号/括号/空白）匹配 `/^[\[【(（]\s*care\s*[\]】)）]\s*/i` 或 `/^care\s*[:：]\s*/i` → `kind: 'care'`，`text = clean(剩余文本)`（见第 4 步清理规则），**不截断**（截断由 T04 用 `CARE_LIMIT` 调 `truncateLine`）。
3. **PASS 判定**：开头匹配 `/^[\[【(（]\s*pass\s*[\]】)）]/i`，或前 12 个字符内出现 `[PASS]`/`【PASS】`（忽略大小写），或清理后文本为空 → `{ kind: 'pass' }`。
4. **清理 `clean(text)`**（CARE 与 line 共用）：
   - 去行首角色名前缀：`/^(宵崎奏|朝比奈真冬|东云绘名|晓山瑞希|奏|真冬|绘名|瑞希|Kanade|Mafuyu|Ena|Mizuki)\s*[:：]\s*/i`，以及 `^[\[【(（]\s*(奏|真冬|绘名|瑞希|Kanade|Mafuyu|Ena|Mizuki)\s*[\]】)）]\s*[:：]?\s*/i`；可连续剥离（最多 2 层）。
   - 去首尾成对引号/括号：`"" '' “” 「」 『』`。
   - 去残留 markdown 标记 `**` `__` `` ` ``，去行首 `- ` / `> `。
   - 所有空白（含换行）折叠为单个空格，`trim`。
5. **line 截断**：`text = truncateLine(cleanText, LINE_LIMIT)`；若截断后为空 → `pass`。
6. **`raw`**：当最终 `text !== String(rawText ?? '').trim()` 时保留原始 `rawText`（trim 后），否则 `null`。

### 3. `truncateLine(text, limit = LINE_LIMIT)`（默认 40）

- `text.length <= limit` 原样返回。
- 否则在 `text.slice(0, limit)` 内找**最后一个**句末标点（`。！？!?…～~` 以及紧随其后的闭引号 `」』”"`），截到该标点（含）为止，**不加省略号**；若该标点位置为 0 或不存在 → 硬截断：`text.slice(0, limit - 1).trimEnd() + '…'`，总长 ≤ limit。
- 注意按 Unicode 码点/字素计长（中文与 emoji 安全：用 `Array.from(text)` 计数与切片）。

### 4. `pickStyle(rng, prevStyle)` 与 `matchAddressed(text, { exclude } = {})`

- `pickStyle`：`rng` 为 `() => [0,1)`；从 `STYLE_POOL` 均匀抽一条，若等于 `prevStyle` 最多重抽 3 次，仍相同则接受；同一 rng 序列结果可复现。
- `matchAddressed`：按 `CHARACTERS` 的 `aliases` 在 `text` 中做子串匹配（最长别名优先，避免"宵崎"与"奏"重复计入），返回被点名的 `id` 数组（去重、按 `CHARACTERS` 顺序），排除 `exclude` 里的 id。供 T04 第 3 轮候选规则使用。

## 测试（写进 `tools/test_nightcord_prompt.mjs`，`node:test`）

- 固定前缀：同一角色在 round 1/2/3、不同 style、不同上下文下 `messages[0].content` 全等；`JSON.stringify(buildMessages(...))` 中 style 只出现于 `messages[2].content`。
- transcript：history 超过 12 条只取最后 12；`turnLines` 顺序保留；换行折叠。
- `parseReply` 表驱动用例：`[PASS]` / `【pass】` / `好的 [PASS]` / 空串 / `"……"` / `**奏：** 嗯。` / `[CARE] 我在这里。` / `【care】别一个人扛着` / `CARE: …` / 41 字带句号（截到句号）/ 45 字无标点（硬截断 `…`，长度 ≤40）/ 含 emoji。
- `pickStyle`：固定种子可复现、连续两次不同（池 >1 时）。
- `matchAddressed`：`"真冬，你觉得呢？"` → `['mafuyu']`；排除提问者生效。

## 验收标准

- [ ] 上述测试全过（`node --test tools/test_nightcord_prompt.mjs`）。
- [ ] 导出签名与 README §3.6 一致（可额外导出 `pickStyle`、`matchAddressed`、`clean`）。
- [ ] 模块零 IO、零全局状态、只 import `./cards.js` 与 `node:` 模块。
- [ ] 任务文档状态行改为 `✅ 完成（YYYY-MM-DD）`。

## 禁止事项

- 不把随机说法方式、时间戳、角色名以外的任何变量写进 `system` 或固定模板。
- 不改 `cards.js` 内容；不新增依赖；不把 `[CARE]` 交给 T04 之外的地方截断。
