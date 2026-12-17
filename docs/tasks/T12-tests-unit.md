# T12 · 自动化测试（宿主 + 客户端逻辑 + 回归汇总）

> 状态：✅ 完成（2026-12-17） ｜ 阶段：M2/M3 ｜ 依赖：T01–T05（宿主模块）、T06–T08（客户端逻辑） ｜ 预估：0.6 d
> 产出：`tools/test_nightcord_host.mjs`、`tools/test_nightcord_client.mjs`（把各模块的 `tools/test_nightcord_{store,prompt,orchestrator,routes,trigger,page,store_client}.mjs` 汇总/并入这两套，或保留分文件并在两套入口里 `import` 触发；补齐缺失用例后删除重复文件）、`plugin/package.json` 的 `scripts` 更新（见下）、`docs/tasks/notes/T12-tests.md`

## 背景

T01–T08 各自把用例写进自己的 `tools/test_nightcord_<模块>.mjs`；本任务负责把它们**收口成两套可一键跑的测试**、补齐方案 §10 列出的全部矩阵、保证零联网、可复现、在 Windows + Node 20/22 下稳定，并纳入发布前检查。测试即规格：方案里写死的规则（40 字截断、`[PASS]`/`[CARE]`、第 3 轮候选、指纹归档、300 轮上限、超时/失败阈值、SSE 事件序列）必须每条都有对应断言。

## 必读输入

1. `docs/nightcord-chat-feasibility.md` §4（流程与规则）、§6（存储）、§10（测试与验收）。
2. `docs/tasks/README.md` §3 全部契约、§4 验收闸门。
3. `tools/test_plugin_runtime.mjs`（既有 6 项：加载 `plugin/client.js` 到 `node:vm` 的 mock DOM/ctx 写法，客户端测试可复用其最小 DOM/模块加载器思路）。
4. `tools/test_skin.py`（既有 38 项，回归不许改断言）。
5. 各任务产出：`plugin/src/host/*.js`、`plugin/src/client/*.js`、`plugin/index.js`。

## 测试矩阵（逐项必须有断言；已有则合并，缺失则补）

### A. `tools/test_nightcord_host.mjs`（全部 `node:test`，临时目录 + `DSH_HOME` 隔离，mock `callModel`/`ctx`，**不联网**）

| 模块 | 必测点 |
|---|---|
| store（T01） | 往返读写；非法 `sessionId` 拒绝（`../x`、空串、129 字符、中文）；损坏文件 → `.corrupt` 备份 + 空记录；`running` → `aborted(reload)`；指纹不一致归档重建 / 相同不归档 / 任一方为 null 不归档；300 轮截断 + `truncated: true`；原子写无 `.tmp` 残留；`deleteRecord` 幂等 |
| cards（T02） | 4 张 `systemPrefix` 长度 600–900；`CHARACTERS` 顺序/别名；`ROOM_RULES` 含 5 条编号与 `[PASS]`/`[CARE]`；`STYLE_POOL` 8 条；`systemPrefix` 两次调用全等 |
| prompt（T03） | 固定前缀跨 round/style/上下文全等；style 只在末尾指令；history 截 12 条；`[PASS]`/`[CARE]`/空串/带引号/带姓名前缀/markdown 清理；40 字标点截断不加省略号；无标点硬截断加 `…` 且 ≤40；`CARE` 用 300 上限；emoji 计长；`pickStyle` 固定种子可复现；`matchAddressed` 别名/排除 |
| orchestrator（T04） | 正常 2 轮（调用次数、顺序、落盘、事件序列）；`[PASS]` 不进上下文；`[CARE]` 中止且不截断；第 3 轮真值表 5 种情形 + 候选 ≤2 + 总调用 ≤10；洗牌轻约束；同步取锁 + 重入 `busy`；`stopTurn` 后不再调用；单次超时 `TIMEOUT`；连续 2 次 / 累计 3 次失败中止；整轮超时；`usage` 落盘；`finish` 幂等 |
| routes/entry（T05） | `apply(ctx,{nightcordChat:false})` 零注册零写盘；`apply(ctx,{})` 注册 6 条且无 `auth:'anonymous'`；mock `ctx.llm.stream`：正常流/错误 finish 映射/超时 abort；`POST /turn` 202、二次 409、坏 JSON 400、非法 sessionId 400、`no_model` 503；`/stop` 200 `{stopped}`；`/record` GET/DELETE + busy 时 DELETE 409；`/events` 首帧 `hello`、`typing`→`line`→`turn` 顺序、`ping`、断开退订无泄漏（定时器清干净） |
| 设置（T10） | `enabled` 在 `/config` 的反映（开启时 `{enabled:true}`） |

### B. `tools/test_nightcord_client.mjs`（`node:test`，mock `fetch`/`ReadableStream`/`document`/`NC.page`；加载 `plugin/src/client/*.js` 用 `node:vm` 拼进最小全局，或直接 `import` 后注入全局 `NC`——二选一，写清注释）

| 模块 | 必测点 |
|---|---|
| trigger（T06） | `enabled !== true` / 404 / fetch reject → 零激活；chat 会话跃迁 → `selectPanel('nightcord')` 一次；切 standard → 仅当激活面板是 nightcord 时 `selectPanel(null)`；用户主动退出后不拽回；切到其它全局面板记 exited；`ctx.inject` 回调不执行时零报错；清理幂等；**无定时器轮询**（源码断言） |
| page（T07） | IME 组词中 Enter 不发；Enter 发 / Shift+Enter 换行 / 空串不发；busy 态按钮切换与 placeholder；`render` 忽略 pass/error、care 块只一次、空状态；`setTyping`；两步清空；`destroy` 解绑；`innerHTML` 仅 `=''` |
| store-client（T08） | 所有 URL 相对 `baseURI`（用带前缀的 baseURI 验证）；attach→render→SSE 事件驱动 page API 序列；`hello.running` → busy；重连 seq 回退 → 重拉 record；SSE 失败 2 次 → 250 ms 轮询且签名变化才 render；`send` 202/409/503/网络异常分支；`stop`；`clear` busy 拒绝与成功 `render(null)`；`detach` abort + generation 防串台 |
| 字符串（T10） | `page.js` 引用的 `NC.STRINGS.*` 键全部存在；无占位/TODO/电话号码格式 |

### C. 回归与脚本

- 全量命令（交付回报逐个贴结果）：
  ```bash
  python tools/build_plugin.py --strict
  python tools/build_plugin.py --check
  python tools/check_skin.py --skin skin
  python tools/test_skin.py
  node --test tools/test_plugin_runtime.mjs
  node --test tools/test_nightcord_host.mjs
  node --test tools/test_nightcord_client.mjs
  ```
- `plugin/package.json` 的 `scripts.prepublishOnly` 由只跑 `test_plugin_runtime.mjs` 扩为依次跑三套 node 测试（相对路径 `../tools/…`，先 `node --test ../tools/test_nightcord_host.mjs && node --test ../tools/test_nightcord_client.mjs && node --test ../tools/test_plugin_runtime.mjs`）；不改 `version`（T14 升）。
- 测试必须：不写真实 `~/.dsh`（用 `os.tmpdir()` + 清理）；不读网络；固定种子/固定时钟；单套跑完 < 60 s；失败信息可读（断言消息写中文说明期望）。
- `docs/tasks/notes/T12-tests.md`：用例总数、覆盖矩阵勾选、运行耗时、已知不稳定点（若有）。

## 验收标准

- [ ] 上表每一格都有对应测试且通过；无 `test.skip` / `todo` 遗留。
- [ ] 7 条命令全绿；`node --test` 三套合计用例数 ≥ 60。
- [ ] `grep -rn "http://\|https://" tools/test_nightcord_*.mjs` 无真实网络地址（仅允许 `https://host/...` 这类用于 baseURI 的假地址）。
- [ ] 任务文档状态行改为 `✅ 完成（YYYY-MM-DD）`。

## 禁止事项

- 不为了过测而放宽断言/删用例；发现实现与方案冲突 → 以方案 v1.1 为准修实现（若是方案笔误，写进交付回报而不是自行改口径）。
- 不引入测试框架依赖（只用 `node:test` / `node:assert/strict`）。
- 不在测试里调用真实 `ctx.llm.stream` 或真实 `fetch`。
