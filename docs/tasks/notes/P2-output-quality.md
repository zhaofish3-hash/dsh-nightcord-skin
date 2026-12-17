# P2 输出质量打磨记录（2026-12-17 续做）

> 触发：交接文档 `HANDOFF-2026-12-17.md` §6 P2 —— 本机实测记录（`session-e820e7a6-…json` 的 `t3/t4`）暴露两个输出问题：
> ① 日中混排（`ボク`、`は？`、`わたしは、音を聴いてた`、`えななん` 整句日语）；② 句子以逗号收尾/未收尾（`那就别逼自己睡，`，该条 `outputTokens: 160` 顶满）。
> 本次只做「提示词/解析/采样上限」层面的修复，未改接口契约与 UI；真机复测仍需按 T13 走一遍。

## 1. 改了什么

| 文件 | 改动 | 目的 |
|---|---|---|
| `plugin/src/host/cards.js` | `ROOM_RULES` 第 4 条改为「一律用简体中文说话（可保留「えななん」这类称呼和「～」「……」「！」等语气符号，不要用日文自称或整句日语；卡里的日文台词只示意语气）；用各自的口调说话…」 | 房间规则是 4 人共用固定前缀，优先级最高 |
| `plugin/src/host/cards.js` | 4 张卡「说话方式」「和她们相处」里的日文自称/口癖/称呼改写为简体中文（`わたし/ボク/私`→「我」、`うん/わかった/ありがとう`→「嗯/知道了/谢谢」、`は？/うるさい！`→「哈？/吵死了！」等）；`你是谁` 段的 `（ニーゴ）` 去掉；「台词示例」保留原卡日文台词逐字引用，标题注明「日文原句，只示意语气」；仅保留称呼「えななん」 | 实测中模型是照着卡的「说话方式」说日语的，卡里日文越多混排越重；台词示例保留以维持 T02 的 few-shot 语气锚定 |
| `plugin/src/host/prompt.js` | 末尾指令改为「规则：用简体中文回复；只回 1–2 句、不超过约 40 字、口语；句子要完整收尾，不要以逗号收尾；…」 | 每次调用末尾再强调一次语言与收尾 |
| `plugin/src/host/prompt.js` | 新增 `DANGLING_TAIL_RE`：`parseReply` 对 `line` 结果若以 `，,、；;：:` 收尾则去掉并补 `…`；`truncateLine` 硬截断前先去掉截断点处的悬空标点（避免「，…」） | 防御 maxTokens 截断留下的半句话；长度仍 ≤ 40 |
| `plugin/src/host/routes.js` | `MAX_TOKENS` 160 → 320 | 实测 160 在含 reasoning token 时不够用（`t3` mizuki 第 2 轮 `outputTokens: 160` 被截断） |
| `docs/nightcord-chat-feasibility.md` | §4 房间规则第 4 条、末尾指令、`maxTokens` 三处同步 | 方案文档与实现保持一致 |
| `tools/test_nightcord_cards.mjs` | 新增断言：规则含「一律用简体中文说话」；4 张卡「说话方式/相处」段不含假名（「えななん」除外） | 防回退 |
| `tools/test_nightcord_prompt.mjs` | 更新 instruction 期望串；新增悬空逗号用例（4 条）与硬截断去逗号用例 | 防回退 |
| `tools/test_nightcord_routes.mjs` | `maxTokens` 期望 160 → 320 | 同步 |

字数复核（`CARDS[id].systemPrefix` 非空白字符，要求 600–900）：kanade 881 / mafuyu 878 / ena 880 / mizuki 895。

## 2. 门禁结果（改后）

| 命令 | 结果 |
|---|---|
| `python tools/build_plugin.py --strict` / `--check` | OK；`client.js` 2,001,546 字符，sha256 `e0ee2b5b0f4d`（未变，本次未改客户端代码） |
| `python tools/check_skin.py --skin skin` | `[PASS] 契约校验通过` |
| `python tools/test_skin.py` | 41 通过 / 0 失败 |
| `node --test tools/test_plugin_runtime.mjs` | 6 / 6 |
| `node --test tools/test_nightcord_host.mjs` | 92 / 92（原 90，新增 2 项卡/规则断言） |
| `node --test tools/test_nightcord_client.mjs` | 56 / 56 |
| `node tools/verify_pet_bundle.mjs` | 23 项全过 |
| `python tools/pack_plugin.py` | 重新出 `dist/nightcord-at-25-plugin-v1.1.0.zip` |

## 3. 仍需真机复测（P0/P1 不变）

1. 重开 DSH 后在 chat 会话发「你们在吗？」「今天好累」「你们都在做什么呢」各一轮，确认：无整句日语（允许「えななん」「～」「……」）、无逗号收尾、每人 ≤40 字、2 轮 7–10 s。
2. 检查记录里 `outputTokens` 不再顶到 `maxTokens`（新上限 320）；若仍顶满，说明模型无视 40 字约束，需在指令里再加严或降低 temperature。
3. `[PASS]` / `[CARE]` / Round 3 仍未在真机出现（同交接 P2 第 3 条）。

## 4. 本次同时完成的 P4

- 已运行 `pwsh -File tools/pet_remove_standalone.ps1`：profile `package.json` 备份为 `package.json.bak-nightcord-pet-remove`，移除 `dependencies.@local/white-miku-pet` 与 `node_modules/@local/white-miku-pet` 链接；`bundles` 与 `dsh-skin-nightcord-at-25` 链接未受影响（`@local/white-miku-webgl-probe` 是探针插件，未动）。
- `docs/tasks/notes/T13-acceptance.md` 模板头部版本行更新为当前 `client.js` 字符数与 sha256；验收结果仍待真机回填。

---

## 5. 真机复测结果（2026-12-17 22:10–22:12，t5–t7）

用户重开 DSH 后实测 3 轮（记录 `session-e820e7a6-…json`）：
- **日中混排**：t5/t6/t7 共 24 条台词，无整句日语、无日文自称/口癖（仅保留「～♪」「～」语气符号）→ 修复有效。
- **逗号收尾**：无一条以逗号收尾；`outputTokens` 最高 156（< 320），不再顶满截断。
- **t7 暴露新问题**：用户问「雪现在也在奏的家里面吗？」→ 绘名答「雪？那是谁啊，我可没听说奏家里还有别人。」→ **绘名不知道「雪」是真冬的网名**。
  - 根因：4 张卡各自只写了自己的网名；会话 transcript 里角色一律用显示名（朝比奈真冬），模型没有任何地方能把「雪」和真冬对上；绘名的卡里只出现过 K（台词示例）和 Amia（斗嘴），没有「雪」。
  - 修复（P2b）：`cards.js` 新增 `MEMBER_HANDLES` / `MEMBER_HANDLES_HEADER`，`systemPrefix(id)` 在房间规则后追加「## 成员网名（彼此都知道，听到网名要认得出是谁，不要说不认识）」（K / 雪 / enana / Amia），4 人共享、逐字节稳定；同步 README §3.6 契约、feasibility §4、单测（每个前缀都含 4 个网名）。
- **「えななん」→「enana」**：中文语境统一写作 `enana`（规则第 4 条、4 张卡的昵称/网名；拉丁写法一眼能看出是绘名 ena）；「台词示例」里的日文原句保留（逐字引用原卡）；单测改为断言卡内「说话方式/相处」段零假名。

P2b 门禁：host **93/93**、其余同 §2；zip 重打包：4,641.1 KB / 59 条目，SHA256 `ecc0a0ca8acbfebb8e4079c5dd857d33598237ee0abf4f156abbe6d4b83f7b86`。
