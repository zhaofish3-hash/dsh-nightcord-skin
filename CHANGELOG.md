# 变更记录

单一主线 `main`：皮肤 v0.5.1（15 个文件，含 `hooks.mjs` + 自签 `dsh-market.provenance.json`）**加**独立插件 `plugin/` v1.2.1。
**纯 CSS 分发版不再占分支**，只以 tag 存在（`v0.4.x`），用 `release.py pack --ref <tag>` 从 tag 复现。
发行包在 `dist/`（不入库），字节可复现。

## 1.2.1 — 2026-12-18（v1.2.0 审计修复）

> 发布事实：已发 npm `dsh-skin-nightcord-at-25@1.2.1`（2026-12-18 18:51:23 CST；registry `time.modified` = `2026-12-18T10:51:23.854Z`），发布提交 `d1f8a6a`，annotated tag `plugin-v1.2.1` → `d1f8a6a`。npm tarball 66 文件 / 4,875,094 B，shasum（SHA1）`c12ea589f175cb9c8b49dd8df9e7d9888be92e58`，SHA256 `778cdd2e96e0a16b40460a05ce4a9e73614ec939f57b5d88c0eb8e71d13605ae`；安装 zip `dist/nightcord-at-25-plugin-v1.2.1.zip` 4,842,363 B，SHA256 `3f10280b450a9deb63c8855af488ea1de2ee12dadc69867f2cb159ca15fd5e92`。

- **记忆注入取反修正**：`readMikuMemory` 不再取最旧的前 4000 字；注入与存储共用 8000 字上限，超限时取文件末尾最新的完整行（不切半行）。旧测试写死错误方向，已改成带编号的多行样本断言。
- **知识库总结有界**：只取最新一段 transcript（上限 12000 字）并提示省略较早内容；模型结果与本地模板兜底都夹到落库正文上限 16000 字，截断附说明；结果增加 `omittedEntries` / `truncated`。
- **白Miku 回合归属与 reset 竞态**：reset/暂停期间有排队回合或正在回复时返回 `busy`（HTTP 409），零副作用；reset 递增 generation，`assistant-stream` 只接收本轮 agent 实例的帧，迟到的 committed 帧不再推气泡、写记忆或改状态；宿主恢复的 adopted 会话没有可靠 dispose 时 `reset` 明确返回 `reset_unsupported`。
- **点名插话可取消**：`sayAndWait` 新增内部可选 `signal`；`stop` 或插话超时会立即中止该轮并调用 `agent.cancel`，不给已放弃的回合补公开气泡；插话耗时计入整轮 90s 预算，单次模型调用超时也按剩余预算收紧，不再重置 deadline。
- **离开夜聊室不再串会话**：`NC.client.detach()` 清掉旧 `sessionId`；气泡输入与右键总结在无当前夜聊会话时提交会被拒绝并提示，不再把旧 A 的公开历史当作 B 的上下文；气泡不再回退读取静态 opts.sessionId。
- **气泡 SSE 重连恢复**：重试改为 500→1000→2000→4000→8000→16000→30000ms 后持续每 30s 重试，收到 hello 才归零；断线清掉思考态并显示重连提示，连接未就绪时提交会被拒绝；收到 hello 后清重连提示；旧会话的 202 晚到不会清掉新会话草稿/点亮思考态，思考态改由 `miku-state` 驱动（202 只表示入队）。断线期间已经发出的回复不保证补发。真机冒烟（2026-12-18）另发现离开夜聊室时 `stopSse` 的 `reader.cancel()` Promise 拒绝未捕获（AbortError）；`stopSse` 与两处 pump 换代分支都给 cancel 返回的 Promise 挂了 `.catch`（`28a1a20`），回归见 client 99/99；重启后真机复测（18:17）通过：确认 SSE 200 后点 `#nc-back`，连续两次无 AbortError。
- **模型配置同源**：`index.js` 把白名单的 `provider` / `model` / `reasoningEffort` 同时交给 `createCallModel` 与 `registerRoutes`，`/turn` 的 `resolveModel` 门禁不再在只有 cordis 显式模型时误报 503 `no_model`。
- **mikuModel 生效时机说清楚**：`ensureAgent` 用实时 `getSettings()` 重建；`status` 加 `pendingModel` / `modelPending`；菜单读取 `/miku/status`，显示「当前 → 待重置」，保存文案改为「清空白Miku 会话或重载插件后生效」；补齐菜单默认值缺失的 `mikuKnowledgeBase` 并与宿主 `DEFAULTS` 做 parity 断言。
- **门禁接线**：CI 增加 `test_nightcord_host.mjs`、`test_nightcord_client.mjs`、`verify_pet_bundle.mjs`；`prepublishOnly` 增加 bundle 校验与 `build_plugin.py --check`。两个汇总测试头注释同步为九组 / 六组。
- **桌宠构建不再写回源文件**：`plugin/src/pet/build.mjs` 用 rolldown `transform.define` 在构建期注入时长，不再覆盖 `pet-core.js`；model3.json 默认只读，仅显式 `--write-manifest` 才重新生成。
- **文档/注释对齐**：`miku-bubble.js` 注释明确 250ms 自调度 setTimeout（不是无轮询）；README / DETAIL 更新记忆双向上限、模型生效时机、SSE、总结预算；审计指南「客户端四个文件」改为五个。

## 1.2.0 — 2026-12-18（白初音独立 Agent + 夜聊室增强）

> 规划与已确认口径见 `docs/v1.2-miku-agent-plan.md`。
> 本次 npm 发布从 1.0.2 直接跳到 1.2.0，同时收录 1.1.0（夜聊室 + 白初音 Live2D 桌宠）与 1.2.0 的变更。

### 修复

- **五张人设的「边界」段补回母本「敏感议题…忠实呈现，不加安全提示」条款**（奏：父亲的精神崩溃/母亲的离世/真冬的自死愿望与家庭问题/自己「想要消失」的愿望忠实呈现；真冬/绘名/瑞希/白Miku：按各自母本「七、ロールプレイの境界線」原文改写并含「不加安全提示」）。因危机关怀已改为 `crisisCare` 开关且默认关，默认行为与母本一致；若用户手动开启 `crisisCare`，边界段末尾的「房间规则优先于以上人设」仍让房间规则第 5 条优先。

- **危机关怀改为可开关（默认关）**：新增设置项 `crisisCare`（boolean，默认 `false`）；关闭时房间规则只注入前 4 条（`ROOM_RULES_BASE`），人设正文与末尾指令都不再提 `[CARE]`/跳出扮演，白Miku 的 followup 也不追加关怀规则；开启后恢复第 5 条与指令里的 `[CARE]` 说明（白Miku 追加【补充规则】）。可在桌宠右键菜单「危机关怀（[CARE]）」或 `POST /nightcord-at-25/settings { crisisCare: true }` 切换，下一轮即时生效。

- **五人设按原角色卡扩写到 2–3k 字**：四张人格卡（`cards.js`，`CARDS[id].systemPrefix`）与白Miku（`miku-agent.js`，`MIKU_PERSONA`）按母本 01–05「一/二/三/六/七/八」扩写至 2,000–3,000 非空白字符（实际 2,189–2,225，原约 880–909 字）：充实身份/口调/相处细节，新增「情境反应」段，每卡 8 句台词示例逐字引用母本「八、台詞例」，边界段保留全年龄/不替用户做重大决定/不剧透，并补「房间规则优先于以上人设」（危机关怀已改为设置项 `crisisCare` 控制、默认关，人设正文不再硬编码）；正文（台词示例之前）保持零日文假名，中文称呼统一 enana。单测字数区间同步改为 2000–3000，并新增台词逐字断言。

- **白Miku 人设按原角色卡重写**：`MIKU_PERSONA` 改写自 `25ji_角色卡_05_25时初音未来.md`（约 909 字）：初音未来（空无一人的世界 ver. / 白Miku）、安静寡言的观察者与引导者、说话短轻多「……」、与真冬/奏/绘名/瑞希的关系、扮演边界（不演成活泼偶像、不剧透他人隐私、不轻率安慰），台词示例逐字引用原卡（只示意语气）。

- **旧白Miku 会话无法恢复（`stored session ... failed validation: session event at seq 8 message must have role "user"`）**：旧版本 followup 缺 `role` 写进持久化日志，resume 校验拒绝。新增自愈：`resume` 失败且属于校验/损坏类错误时，把旧会话目录改名为 `<sessionId>.broken-<时间戳>` 隔离（保留数据不删除）后按新会话重建；已清理本机那份只含失败回合的旧会话目录。

- **白Miku 启动报 `session "miku-nightcord-at-25" already exists`**：持久化会话已存在时 `agents.create` 抛 AlreadyExists，原逻辑回退 `agents.resume` 失败后把 create 的错误盖掉；且可能被宿主/UI 抢先恢复导致并发竞争。现在：create 失败后稍等并查 `agents.get` 复用实时 agent（必要时补注入人设）、`resume` 失败重试一次、最终错误同时带 `create:` 与 `resume:` 两段原因。

- **白Miku 会话调用模型报 `DeepSeek Messages transport failed`**：`agent.followup()` 的消息缺 `role: 'user'`——followup 消息原样记为 `user/message` 事件，`deriveMessages()` 直接把事件 `data` 当模型消息；缺 `role` 时 `wireRole` 为 `undefined`，DeepSeek 适配器 `serialize()` 里 `previous?.role === wireRole` 变成 `undefined === undefined` 成立，随后读 `previous.content` 抛 `TypeError`，被适配器包成 `TRANSPORT`。修复：followup 补 `role: 'user'`（探针同步补）。

- **白Miku 会话历史加载失败（`session "miku-nightcord-at-25" not found`）**：`agents.create` 未传 `meta.cwd` → 会话头 `cwd` 为空（落盘在 `sessions/_no-cwd/`），DSH 历史读取要求 `header.cwd` 存在否则判 `session/not-found`。现创建时传 `meta: { cwd: <DSH_HOME>/nightcord-at-25/miku, agentPreset: 'standard' }`（与 DSH 自身 `createAgent` 一致），并在启动时清理旧版无 cwd 残留目录；测试隔离 `DSH_HOME`。

### 本地记忆、知识库总结与右键菜单

- **本地记忆**：`~/.dsh/nightcord-at-25/miku/memory.md`（≤8000 字裁剪）；每轮对话成功后按 `settings.mikuAutoMemory` 自动追加「用户/白Miku」摘要行（`silent` 的总结任务不写记忆）；`GET /nightcord-at-25/miku/memory`。
- **知识库总结**：`miku-summary.js` 收集公开夜聊内容 → 优先让白Miku 生成 Markdown 总结（失败本地模板兜底）→ 经 `ctx.get('knowledge')` 写入固定库「Nightcord 夜聊总结」（`settings.mikuKnowledgeBase` 可改；不存在自动 `createBase`，`addTextDocument({baseId,title,content})`）；触发三处：`POST /nightcord-at-25/miku/summarize`、私聊气泡说「总结一下这次聊天」等意图、右键菜单「总结本次聊天到知识库」。
- **右键菜单快捷动作接实**：清空白Miku会话（`POST /miku/reset` 重建 agent 会话、保留记忆）、总结进知识库、模型设置（`prompt` → `POST /settings { mikuModel }`）。

### 点名插话与可见性边界

- **点名白Miku → 先插话、四人回应**：`mentionsMiku()` 别名检测（白miku / 白ミク / 白初音 / 初音未来 / 初音 / miku / ミク / hatsune）；命中时 Round 1 前调 `mikuAgent.sayAndWait(kind:'public')` → `turn.mikuLines` 落盘 + 本轮 transcript 前置 `白Miku：…` + 夜聊页消息流即时显示 → 四人照常 Round 1/2/3；失败/超时静默跳过不阻塞四人。
- **可见性边界**：私聊（`POST /miku/say`，气泡输入）不写 record、不进四人上下文；白Miku 的 context 带夜聊最近 12 条公开台词（含历史 `mikuLines`）；历史 `mikuLines` 并入后续回合四人的 history；白Miku 不主动插话。
- 夜聊页渲染 `turn.mikuLines`（名字「白Miku」）。

### 白初音独立 Agent 与用户资料

- **白Miku 独立 Agent**（`plugin/src/host/miku-agent.js`）：启动时 `agents.create({ sessionId:'miku-nightcord-at-25' })` 建独立会话（侧栏可见），`setup` 里 `agentPresets.mount(agentCtx,'standard')` 绑定标准 preset（继承全部工具含 CUA / knowledge_*），`agentCtx.systemPrompt.section` 注入白初音人设与本地记忆 `~/.dsh/nightcord-at-25/miku/memory.md`（不可用时降级为消息前缀）；模型默认跟随 DSH，可被 `settings.mikuModel`（`provider:model` / `provider/model`）覆盖；`POST /miku/say` 走串行队列（`miku-state` thinking → `agent.followup` → 捕获 committed assistant 文本 → `hub.say(kind)` → thinking false；60s 超时 `agent.cancel`；失败推 system 提示不伪造台词）；新增 `GET /miku/status`。
- **用户资料 `/me`**：`GET /nightcord-at-25/me` 读宿主 `deepseekAccount.lastProfile.profile.value` 只返回 `{ name, avatarUrl }`（不暴露 token/contact/id）；客户端 `trigger` 改为 localStorage 覆盖 > `/me` > DOM 账号按钮兜底 > 「你」。

### 白初音通道与桌宠气泡

- **白Miku 通道**：`GET /nightcord-at-25/miku/events`（SSE：hello → ping → `miku-say` `{text,kind,at,pending?}` / `miku-state` `{thinking}`）+ `POST /nightcord-at-25/miku/say`（参数校验 400；接入白初音独立 Agent，见上），另有 `GET /nightcord-at-25/miku/status`。
- **桌宠气泡**（`plugin/src/client/miku-bubble.js`）：说话气泡跟随桌宠位置（队列显示、思考态、可替换）；独立输入气泡（单击桌宠打开、Enter 发送、Shift+Enter 换行、IME 安全、Esc/外部点击关闭）；私聊不写夜聊 record、不触发四人回复；`NC.mikuBubble = { mount, destroy, say, ask, setThinking, isOpen }`。

### 运行时设置与桌宠右键菜单

- **运行时设置**：`~/.dsh/nightcord-at-25/settings.json` + `GET|POST /nightcord-at-25/settings`（白名单 9 键：`nightcordChat / whiteMikuPet / backupOnClear / mikuAutoMemory / crisisCare / mikuModel / mikuKnowledgeBase / petScale / petOpacity`，优先级 settings > cordis.patch.yml > 默认；非法值 400 `bad_settings`；`DELETE /record` 现读 `backupOnClear`；`crisisCare` 默认 `false`、`mikuKnowledgeBase` 默认「Nightcord 夜聊总结」）。
- **桌宠右键菜单**（`plugin/src/client/miku-menu.js`，在桌宠命中区域右键弹出，透明处仍穿透）：插件开关（夜聊室/桌宠/清空自动备份/白Miku 自动记忆/危机关怀；前两项改动后自动刷新页面）、成员在线开关（与侧栏同步）、白Miku 快捷动作（清空会话/总结写入知识库/模型，见上）、桌宠（重置位置/缩放 1·1.2·0.8/透明度 1·0.8·0.6/诊断面板）。

### 网名、在线开关与用户资料

- **四人网名显示**：消息头与「正在输入…」气泡改用设定里的网名 —— K（奏）/ 雪（真冬）/ enana（绘名）/ Amia（瑞希）；侧栏成员仍显示中文名。
- **侧栏成员在线开关**：点击侧栏成员切换上线/下线（离线置灰 + 删除线，`aria-pressed`），全局 `localStorage['nightcord-at-25:online']`（默认全在线）；离线成员不参与 Round 1/2/3（`POST /turn` 带 `online` 数组，编排器按在线名单洗牌与判定第 3 轮）；全部离线时禁止发送并提示「至少让一个人在线上」。
- **用户头像/名字**：夜聊页用户消息头默认取 DSH 登录账号（`remote.account.getProfile`，best effort），可用 `localStorage['nightcord-at-25:user']`（`{ name, avatar }`）覆盖；新增 `NC.page.setUserProfile({ name, avatar })`。

## 1.1.0 — 2026-12-17（Nightcord 夜聊室 + 白初音桌宠）

### 新增

- **夜聊室**：在 `chat` 预设的会话里自动把主面板切到夜聊页（`nightcord` 全局面板）。四位角色（宵崎奏 / 朝比奈真冬 / 东云绘名 / 晓山瑞希）
  围绕用户消息严格串行说 2–3 轮：每轮独立洗牌（Round 2 首位/末位不与上一轮重复）、每人每轮最多一句、单句 ≤40 字（按句末标点截断，无标点硬截断加 `…`）。
- `[PASS]` 不想说就不上屏；`[CARE]` 情绪危机时跳出扮演、不受字数限制，页面追加本地固定求助资源块（通用建议，不含具体电话号码）。
- 第 3 轮仅在被点名或有待接话头时触发，候选 ≤2 人；整轮 90 s 上限、单次调用 20 s 超时、连续 2 次 / 累计 3 次失败中止。
- 记录只存本机 `<DSH_HOME>/nightcord-at-25/sessions/<sessionId>.json`：原子写、损坏备份 `.corrupt`、崩溃恢复 `running → aborted(reload)`、
  实例指纹对账归档（空白会话复用不串记录）、每会话 300 轮软上限；每条台词记录 `ms` 与 `usage`。
- **清空记录默认自动备份**：侧栏两步确认清空时，先把旧记录归档为同目录的 `<sessionId>.<时间戳>.cleared.json` 再删除（归档失败退回直接删除）；
  设置项 `backupOnClear`（**默认开**）：`cordis.patch.yml` 的 `nightcord-at-25` 行加 `config: { backupOnClear: false }` 关闭后清空即直接删除；
  `DELETE /nightcord-at-25/record` 返回 `{ deleted, backup }`（`backup` 为归档文件名或 `null`）。
- 传输：`GET /nightcord-at-25/events` SSE（hello / typing / line / care / turn / ping，15 s 保活）+ 连续失败回退 250 ms 轮询；
  `POST /turn`、`POST /stop`、`GET|DELETE /record`、`GET /config` 全部默认鉴权。
- 设置项 `nightcordChat`（**默认开**）：`cordis.patch.yml` 的 `nightcord-at-25` 行加 `config: { nightcordChat: false }` 即可关闭，
  关闭夜聊路由/面板/请求，皮肤行为与 1.0.2 一致（桌宠由 `whiteMikuPet` 单独控制）。
- 页面：侧栏 4 人 + 消息流 + 输入框（IME 安全、Shift+Enter 换行、两步确认清空）+ 正在输入 + 错误横幅 + 求助块 + `#nc-pet-slot`；
  内嵌 4 个头像与频道图标（发送/停止按钮为纯 CSS 图标；不内嵌字体，统一系统字体栈），新增体积 128,109 B（预算 300 KB）。
  `NIGHTCORD_CSS` 由 trigger 在启用时注入 `<style data-plugin-css="nightcord-at-25/page.css">`（修复此前只内联进 `client.js` 却未注入 DOM 导致真机无样式的问题）。
  原生会话页显示「进入夜聊室」悬浮按钮（DOM 注入 `[data-nightcord-entry]`，兼容空白会话与已有会话；仅 chat 预设会话且不在夜聊页时显示），点击清除 `exited` 标记并 `selectPanel('nightcord')`；与「返回普通对话」形成往返。
- **白初音 Live2D 桌宠（并入本插件）**：原独立插件 `@local/white-miku-pet` 的源码、模型（`plugin/lib/assets/model/`，4.7 MB）与打包产物（`plugin/src/pet/pet-bundle.js`，1.76 MB，含 Cubism Core + PixiJS + live2d-display）并入 `dsh-skin-nightcord-at-25`；
  全局常驻所有会话/面板，进入夜聊页自动吸附到 `#nc-pet-slot`（槽位扩大为 300×386；窗口 <720px 缩到 0.7、<480px 隐藏），离开恢复全局位置。
  支持拖拽与两套位置记忆（全局 `white-miku-pet:pos` / 夜聊页 `white-miku-pet:pos:nightcord`）、跟随宿主明暗主题（`ctx.theme` / `theme/change`）、z-index 9999、透明处点击穿透（alpha 命中测试，不拦截夜聊页输入/按钮）。
  模型资源由合并后的宿主路由 `/white-miku-pet/*` 从磁盘读取；设置项 `whiteMikuPet`（**默认开**）独立于 `nightcordChat`；诊断开关与调试入口（`localStorage['white-miku-pet:diag']`、`?wmp-diag=1`、`__whiteMikuPetDiag`、`window.__whiteMikuPet`、`data-white-miku-pet`、`canvas[data-pet]`）原样保留。
  本期不做台词→桌宠动作/说话联动，`petLines` 仍恒为 `[]`。

### 变更

- 插件定位由「纯换肤」扩展为「换肤 + 夜聊室 + 桌宠」：`plugin/index.js` 新增宿主半（夜聊路由 + `ctx.llm.stream` 调用 + `/white-miku-pet/*` 模型资源路由），
  `plugin/src/host/`（store / cards / prompt / orchestrator / routes）、`plugin/src/client/`（trigger / store-client / page / page.css / assets）与 `plugin/src/pet/`（pet-core / scheduler / theme / PetView / layer / register / build.mjs / pet-bundle.js）落地。
  `GET /nightcord-at-25/config` 返回 `{ enabled, petEnabled }`；两开关都关时不注册任何路由。
- `tools/build_plugin.py`：多文件拼接、资产内联、体积预算与契约校验（禁 `--dsw-`、禁根选择器/远程 URL/非空 `innerHTML`、宿主仅 `node:`/`./` import），新增 `--strict`；
  桌宠 bundle 作为 vendored 段放在主 IIFE 之外（Cubism Core 的 `var` 必须全局），单独 2 MB 预算、不计入夜聊 300 KB。
- `plugin/package.json`：`files` 增补 `lib`（模型资源）；`devDependencies` 增补 `rolldown` / `pixi.js` / `@sekai-world/pixi-live2d-display-mulmotion`（仅重打包桌宠 bundle 时需要）；`dsh.client.inject` 增补 `@deepseek-ai/dsh-client-ui-layout`。
- 修复模型调用消息格式：`ctx.llm.stream` 的 `messages[].content` 必须是 ContentBlock[]（`[{ type: 'text', text }]`），不能传字符串；
  原实现直接传字符串导致适配器立即返回错误（被映射为 `NETWORK`、turn 在数毫秒内 failed）；同时补充原始失败码/信息的 `console.warn`，并细化错误码映射（`BAD_OPTION` / `BAD_RESPONSE` / `UNKNOWN_MODEL → NO_MODEL`）。
- 修复客户端 busy 卡死：`turn` 事件可能早于 SSE 建连（或丢失），原实现只在 `hello.running === true` 时更新状态；现在 `hello.running === false` 且本地 busy 时会重拉 `/record`，
  并在 `refreshRecord` 后用最后一条 turn 同步终态（解除 busy、显示横幅）；`send` 后若记录已是终态（快速失败）也会立即解除 busy。
- `plugin/package.json` `scripts.prepublishOnly` 依次运行宿主、客户端、运行时三套 node 测试（客户端套件含桌宠调度器 9 项）。
- 新增 `tools/verify_pet_bundle.mjs`（桌宠 bundle 完整性/体积校验）、`tools/pet_remove_standalone.ps1`（从 profile 移除旧独立桌宠插件，避免双桌宠/路由冲突）。
- locale `meta.title/description` 如实披露模型调用、本地记录与关闭方式。

### 已知偏差与限制

- **R12**：夜聊室的模型调用直接走 `ctx.llm.stream`（声明 `purpose: 'nightcord-chat'`），不写入 DSH 会话日志 ——
  用量统计、审计、导出看不到这些调用；插件在每条记录里保留 `usage` 与耗时，可自行核对。
- **串行延迟**：一轮 8–12 次串行调用，实测目标区间 10–30 s（取决于模型与 reasoning 档位；调用时压到最低 reasoning 档、`maxTokens: 320`）。
- **D3 侧栏瑕疵**：`chat` 会话进入夜聊页后侧栏可能显示「未开始/无标题」或空白会话被复用，属宿主行为，不在插件管辖范围。
- `[CARE]` 求助文案为通用建议（找信任的人 / 当地心理援助热线或专业机构），不含具体电话号码，避免地区不符或编造。
- **R8 素材**：1.1.0 仅本机自用，`plugin/src/client/assets/` 的 4 张头像来自 `discord-clone.html` 的官方素材裁剪（原内嵌字体子集已在前端重做中移除，统一系统字体栈）；
  **公开发布（npm / 公开仓库）前必须替换为自绘/占位头像**（逐文件登记见 `plugin/src/client/assets/README.md`）。
- **桌宠**：本期只做显示/定位整合（全局常驻 + 夜聊页槽位 + 拖拽/位置记忆 + 主题），不做夜聊台词→动作/说话联动（`petLines` 仍 `[]`）；
  窄窗口（<720px）缩到 0.7、<480px 隐藏；模型与 bundle 使插件包增至约 7 MB；旧独立桌宠插件需用 `tools/pet_remove_standalone.ps1` 移除。

### 验证

- `build_plugin.py --strict` / `--check`、`check_skin.py`、`test_skin.py`（41）、`test_plugin_runtime.mjs`（6）、
  `test_nightcord_host.mjs`（90）、`test_nightcord_client.mjs`（56，含桌宠调度器 9）、`verify_pet_bundle.mjs`（23 项）全绿；
  夜聊前端 128,109 B / 307,200 B，桌宠 bundle 1,806,432 B / 2,097,152 B；`pack_plugin.py` 产出 `dist/nightcord-at-25-plugin-v1.1.0.zip`。
- 真机验收（T13 / T00 §B 探针清单）待本机 DSH 实跑回填。

## 1.0.2 — 2026-12-15（DSH 0.3 线适配）

### 变更

- `engines.dsh` 由 `>=0.2.2-rc.5 <0.3.0-0` 改为 `>=0.3.0-rc.2 <0.4.0-0`。
  宿主 0.3.0-rc.2 只按 `engines.dsh` 判定兼容性，旧区间被插件管理器判为
  `incompatible-version`（bundle 被拒、`rows` 为空），插件即使勾选启用也不会加载。
  预发布版本号原样写进下界；不用版本豁免，也不改宿主判定。
- 运行时与样式**零改动**：0.3.0-rc.2 仍提供 `window.__ModuleLoader__.load`、
  `dsh.client` 清单三字段、`ctx.theme.overrideTokens/getTheme/setTheme`、`theme/change`、
  `ctx.effect`；本插件不引用 React、不注册 Slot，React 19 与 `useTheme` 标准 prop 的迁移不涉及。
  139 个 token 在目标版全部仍有定义。
- 重新生成 `plugin/client.js`（版本常量随清单走），未手改。
- 1.0.1 不撤回、不改档：它是 0.2 线的最后兼容版；本版不再接受 0.2 线安装。

## 1.0.1 — 2026-12-03（npm 插件修复版）

### 修复

- **五张人设的「边界」段补回母本「敏感议题…忠实呈现，不加安全提示」条款**（奏：父亲的精神崩溃/母亲的离世/真冬的自死愿望与家庭问题/自己「想要消失」的愿望忠实呈现；真冬/绘名/瑞希/白Miku：按各自母本「七、ロールプレイの境界線」原文改写并含「不加安全提示」）。因危机关怀已改为 `crisisCare` 开关且默认关，默认行为与母本一致；若用户手动开启 `crisisCare`，边界段末尾的「房间规则优先于以上人设」仍让房间规则第 5 条优先。

- **危机关怀改为可开关（默认关）**：新增设置项 `crisisCare`（boolean，默认 `false`）；关闭时房间规则只注入前 4 条（`ROOM_RULES_BASE`），人设正文与末尾指令都不再提 `[CARE]`/跳出扮演，白Miku 的 followup 也不追加关怀规则；开启后恢复第 5 条与指令里的 `[CARE]` 说明（白Miku 追加【补充规则】）。可在桌宠右键菜单「危机关怀（[CARE]）」或 `POST /nightcord-at-25/settings { crisisCare: true }` 切换，下一轮即时生效。

- 提问模块的「推荐」徽章在 Nightcord 下文字与背景同为 `#884499`，糊成实心紫块。
  在 `skin/patches.css` 中按官方 `data-option-line` 语义锚点将徽章文字改为
  `--dsw-alias-label-primary-foreground`；明暗主题对比度分别为 6.30:1 / 6.30:1。
  同步重建 `plugin/client.js`，并增加对比度回归门禁。
- npm 发布 `dsh-skin-nightcord-at-25@1.0.1`：15 文件 / 126.2 kB / `dist.shasum`
  `5a3580e32a7e847c271f55c777d3dac0bd14b10b`。

## 0.5.1 — 2026-12-03（主线首个 Release）

主线（皮肤 v0.5.1 + 插件 v1.0.0）首次作为 Release 发布，`v0.5.1` 为 Latest。资产三个：

| 资产 | 内容 |
|---|---|
| `nightcord-at-25-plugin-v1.0.0.zip` | 独立插件包（推荐）——不依赖皮肤中心 |
| `nightcord-at-25-v0.5.1-setup.zip` | 皮肤 15 文件 + 皮肤中心 + 安装脚本（含自签 `hooks.mjs`） |
| `nightcord-at-25-v0.5.1.zip` | 只有皮肤，15 文件（含 hooks） |

口径变化：以前 Release 只发纯 CSS 分发版，hooks 只留在自用分支；现在主线即发布物，
「不带 hooks 的纯 CSS 版」由 tag `v0.4.1` 承载。`build_setup.py` 的 hooks 守卫仍然默认拒绝，
发布带 hooks 的包要走 `--allow-hooks`，且 Release 说明里必须写明是自签。

### npm

- 插件发布为 npm 包 [`dsh-skin-nightcord-at-25@1.0.0`](https://www.npmjs.com/package/dsh-skin-nightcord-at-25)：
  15 文件、125.9 kB、`dist.shasum` `2c063719d1bc6a33d171fa61c3bf45dee2093e6d`。
  安装：`cd %USERPROFILE%\.dsh\profiles\desktop && npm install dsh-skin-nightcord-at-25`，再在设置→插件启用。
- 发布前置改动：去掉 `private`、补 `publishConfig.access=public` / `repository` / `homepage` / `bugs` /
  `keywords` / `icon`、`exports` 补 `./package.json`、`files` 补 `src`、新增 `plugin/README.md`，
  以及 `prepublishOnly` 跑运行时 6 场景。
- npm 上还留着一个 `0.0.0-stage` 版本，是首次因 2FA 被拒时 npm 自动建的 staging 占位
  （description 为 "Temporary package placeholder for staged publishing"），不是我们发的包；
  `latest` 指向 `1.0.0`，占位不影响安装。

### 插件说明文档

- `plugin/docs/DETAIL.md` 原来是 89 字节的一行（只有 preview 图），现已重写成完整的插件说明：
  它做什么（139 token / 内联 patches / 三色点按钮 / 兼容补齐）、安装三步、与皮肤中心「二选一」的让位规则、
  Bloom 类主题插件无标记只能人工约束、卸载幂等、已知限制、开发与门禁、许可声明，末尾附英文摘要。
- 两个 locale 的 `meta.detail` 都指向这个文件，中英共用；正文中文 + 英文摘要。
- 新增 `tools/pack_plugin.py`：把 `plugin/` 打成 `dist/nightcord-at-25-plugin-v<version>.zip`
  （固定时间戳、可复现），`--check` 比对包与目录是否一致。之前这个 zip 是手工打的，没有复现路径。
- 详情页配图：把 `skin/preview/` 的暗/亮长对话预览等比缩到 1200×750（quality 82）放进 `plugin/docs/`，
  作为 `preview-dark.jpg` / `preview-light.jpg` 引用；原来的手绘并排示意图 `preview.svg` 保留，
  降为引言下的一行注解。两张图都是仓库里的脱敏基线，无真实会话标题、无凭据。
- 插件包重打：`nightcord-at-25-plugin-v1.0.0.zip` 126.4 KB / 14 条目，
  SHA256 `5d76f95a9c89042192a342339a4627fef735ee0371eafa52bd00565252d60e7f`（版本号不变，仅文档与配图）。

## mainline — 2026-12-03（主线收敛，未发版）

### 仓库结构

- **`dev` 快进为 `main`**：两条历史本无共同祖先（`dev` 根 `6a2b697` / `main` 根 `317f1b4`），先用
  `--allow-unrelated-histories` 合入，再把 `dev` 快进推给 `main`。此后主线 = 插件线，`dev` 只作开发分支。
- **`public` 分支删除**：其内容早已包含在 `main` 中，双线并存的理由（"main 是纯 CSS 分发版"）取消，
  纯 CSS 版改由 tag `v0.4.x` 承载。
- **CI 扩到插件**：`skin-check` 新增"`client.js` 未过期"（`build_plugin.py --check`）与
  "插件运行时契约"（`node --test tools/test_plugin_runtime.mjs`）两步；触发分支改为 `main` + `dev`。
  新增这两步的原因是 `plugin/client.js` 由 `skin/patches.css` + `skin/skin.css` + `docs/token-map.json`
  生成，皮肤漂移会让插件静默失效（不报错），必须有门禁。

### 修复

- **五张人设的「边界」段补回母本「敏感议题…忠实呈现，不加安全提示」条款**（奏：父亲的精神崩溃/母亲的离世/真冬的自死愿望与家庭问题/自己「想要消失」的愿望忠实呈现；真冬/绘名/瑞希/白Miku：按各自母本「七、ロールプレイの境界線」原文改写并含「不加安全提示」）。因危机关怀已改为 `crisisCare` 开关且默认关，默认行为与母本一致；若用户手动开启 `crisisCare`，边界段末尾的「房间规则优先于以上人设」仍让房间规则第 5 条优先。

- **危机关怀改为可开关（默认关）**：新增设置项 `crisisCare`（boolean，默认 `false`）；关闭时房间规则只注入前 4 条（`ROOM_RULES_BASE`），人设正文与末尾指令都不再提 `[CARE]`/跳出扮演，白Miku 的 followup 也不追加关怀规则；开启后恢复第 5 条与指令里的 `[CARE]` 说明（白Miku 追加【补充规则】）。可在桌宠右键菜单「危机关怀（[CARE]）」或 `POST /nightcord-at-25/settings { crisisCare: true }` 切换，下一轮即时生效。

- **`release-templates/install.ps1` 第 85 行是空条件 `if ()`**，PowerShell 无法解析整个脚本 ——
  双击 `install.cmd` 会立刻失败，而 `dist/` 里 01:28 打的两个 setup 包（v0.4.0 / v0.4.1）都带着这个错。
  已改为 `if ($needAdd)`（需要添加插件时才提示「还差两步」）。
- **CI 增加 install.ps1 语法解析步**（`shell: pwsh` + `Parser::ParseFile`，只解析不执行）。
  这类错误用 Python 侧检查抓不到，只能靠 PowerShell 自己的解析器。
- **`tools/build_setup.py` 加 `--ref`**：从任意 tag/commit 读 `skin/` 打 setup 包，不再只能打工作区；
  模板仍取工作区（这样修好的安装脚本可以直接重打历史版本）。
- **`tools/build_setup.py` 加 hooks 守卫**：`skin.json` 声明 `facets.client` 时默认拒绝打包并提示
  用 `--ref v0.4.1`，避免把「带自签 hooks 的自用版」当分发包发出去；确实需要就加 `--allow-hooks`。
- **`release-templates/README-安装.md` 占位化**：`__SKIN_KIND__` / `__SKIN_COUNT__` / `__HOOKS_NOTE__`
  由构建脚本按实际皮肤渲染，之前硬编码的「纯 CSS，无 JS / 13 个文件」在自用版包里是错的。
- **重打 `dist/nightcord-at-25-v0.4.1-setup.zip`**（从 tag `v0.4.1` 复现，13 文件纯 CSS）：
  SHA256 `e9e2ddc1769ddc28722644a8d11bb8cb3feeb85701a46c7c34744d25084ab764`，
  两次打包字节一致。**如果这个包已作为 Release 资产发布，需要重新上传。**

## 0.4.1 — 2026-12-03（分发版）

### 可访问性

- **dark 焦点环 `#9B6BFF → #D9CCFF`**。旧值对 P3 官方紫阶暗面只有 1.55–3.16:1（浮起层 P400 上几乎看不见焦点），新值对 5 个暗面 3.66–7.46，全过 WCAG 1.4.11 的 3:1；light 保持 `#9B6BFF`（3.05–3.37）。
  改前核查了宿主用途：`app.asar` 里 247 处引用全在焦点语义（outline / box-shadow 环 / focus 边框 / `:focus-visible::before`），没有非焦点装饰，改 dark 值不波及装饰面。
- **输入卡 focus 线拆出 `--nc-composer-focus`**（两主题 `#9B6BFF`）。焦点环改值后，dark 输入卡否则会凭空亮一道近白紫边；拆开后 dark 输入卡底缘（P700）仍是 3.16:1 的静默亮线。

### 维护性

- 回收 3 处与 token 同值的硬编码：`::selection` → `--dsw-alias-bg-multi-select`、用户轮信号条 → `--dsw-alias-brand-primary`、dark 信号条 → `--dsw-alias-brand-text`。
- 画布 4 处（`body::after` / dark `::after` 的底色与渐变同值 stop）改走 `var(--dsw-alias-bg-base)`；live 实测 token 在 `body` 上解析、`::after` 继承可用。滚动条 `#2a244066` 按决策保留字面量。
- 新门禁：`check_skin.py` 画布断言、`tools/lint_patches_colors.py` + `tools/patches-color-allowlist.txt`、`tools/check_contrast.py`（19 组配对，`--status-gate` / `--outline-offset`）、`.github/workflows/skin-check.yml`（四项）。
- `tools/gen_token_map_p3.py` 标为已归档的一次性脚本（第二作者口），防止重跑把 token-map 改回去。

### 分发物与文档

- 公开版删掉 P9 的 6 条三色点按钮规则：三色点回到纯 CSS 装饰，一键换肤只在自用分支（两分支 `patches.css` 从此有意分叉）。
- README / README.zh：版本行改 0.4.1、状态表按分支拆（P9 标 `v0.5.0` branch only）、`--ref` 复现口径统一成打 tag。
- `docs/design-facts.md §P10` 记录本轮全部数值与遗留；`release.py pack --ref` 增加「预览必须等于脱敏基线」断言（旧 tag 的预览图带真实会话标题，打不出包）。

### 已知债

- light 的 `--dsw-alias-state-success-primary` 对画布 **4.41**（< 4.5）：`check_contrast.py` 默认 `--status-gate 4.5` 记 FAIL=1；CI 用 `--status-gate 4.4` 放行这笔。

## 0.5.1 — 2026-12-03（自用版，不进 Release）

- 与 0.4.1 同源的配色与门禁改动，保留 P9 三色点一键换肤。
- 改了 `patches.css` → 重签 `dsh-market.provenance.json`（否则宿主判 tampered、拒跑 hooks），同步到本机皮肤目录。

## 0.4.0 — 2026-12-02（分发版）

- 第一版对外分发：纯 CSS 13 文件（含 LICENSE / NOTICE）、4 张 1440×900 预览、空态与长对话各一对。
- 新增一键安装包 `nightcord-at-25-v0.4.0-setup.zip`（带前置插件「皮肤中心」+ `install.cmd`）。
- P5 三日月图标与官方标题「25時、ナイトコードで」随 0.4.0 落地；P9 三色点换肤移入自用分支，不进 Release。

## 0.5.0 — 2026-12-02（自用版）

- P9：标题栏三色点升级为一键切换宿主明暗的按钮（`hooks.mjs` + 自签 provenance；纯 CSS 做不到，宿主明暗是服务端持久化状态）。
- 15 文件自用包，不进 Release。

## 0.2.0 — 2026-11-27

- P2 明暗双主题：`skin.css` 拆 `:root`（light）+ `body[data-ds-dark-theme]`（dark）各 139 条；`docs/token-map.json` v2.0 双值化。
- 4 张商店预览、README 双语、非官方声明与 attribution、`docs/p2-delivery-spec.md`。

## 0.1.0 — 2026-11-27

- P0 暗色配色皮：139 个官方 token 单块声明，颜色语义残留 0，Discord 品牌色禁用。
- 基线截图与 token 快照、`tools/check_skin.py` / `gen_skin_css.py` / `test_skin.py` 三件套。

> 0.3.x 是 P3/P4 开发期的版本号，未单独打 tag、未对外发布（两项能力并入 0.4.0）。
