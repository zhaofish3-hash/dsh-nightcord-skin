# T12 产出：自动化测试汇总

> 状态：✅ 完成（2026-12-17）

## 1. 两套汇总入口

| 命令 | 内容 | 用例数 | 耗时 |
|---|---|---|---|
| `node --test tools/test_nightcord_host.mjs` | import 汇总：store / cards / prompt / orchestrator / routes | **90** | ≈1.8 s |
| `node --test tools/test_nightcord_client.mjs` | import 汇总：trigger / page / store-client + 桌宠调度器（9） | **54** | ≈0.4 s |
| `node --test tools/test_plugin_runtime.mjs` | 既有皮肤运行时回归（不动） | 6 | ≈0.2 s |
| `python tools/test_skin.py` | 既有资产皮肤回归（实际 41 项） | 41 | — |

三套 node 测试合计 **150** 项（≥ 60），单套均 < 60 s；零联网、零第三方依赖、DSH_HOME 指向 `os.tmpdir()` 并在结束时清理。
另：`node tools/verify_pet_bundle.mjs` 23 项校验桌宠 vendored bundle。

## 2. 覆盖矩阵

### A. 宿主（`test_nightcord_host.mjs`）

| 模块 | 用例文件 | 必测点覆盖 |
|---|---|---|
| store（T01） | `test_nightcord_store.mjs`（11） | 往返读写/原子写无 `.tmp` 残留、非法 sessionId（`../x`/空串/129 字符/中文）、损坏文件 `.corrupt` 备份、`running`→`aborted(reload)`、指纹归档/相同/缺失补写、300 轮截断 + `truncated`、`deleteRecord` 幂等、`dataDir` 优先级 |
| cards（T02） | `test_nightcord_cards.mjs`（5） | 4 张卡正文 600–900 字（不含空白）、`CHARACTERS` 顺序/别名、`ROOM_RULES` 5 条编号 + `[PASS]`/`[CARE]`、`STYLE_POOL` 8 条、`systemPrefix` 两次调用全等且 = 正文 + `\n\n` + 规则 |
| prompt（T03） | `test_nightcord_prompt.mjs`（30） | 固定前缀跨 round/style/上下文全等、style 只在末尾指令、history 截 12 条、`parseReply` 表驱动（PASS/CARE/引号/姓名前缀/markdown/空串）、40 字标点截断不加省略号、无标点硬截断加 `…` 且 ≤40、CARE 300 上限、emoji 按码点、`pickStyle` 可复现、`matchAddressed` 别名/排除 |
| orchestrator（T04） | `test_nightcord_orchestrator.mjs`（25） | 正常 2 轮 8 次调用/顺序/落盘/事件序列、PASS 不进上下文、CARE 不截断且立即结束、第 3 轮真值表 5 种 + ≤2 人 + 总调用 ≤10、洗牌轻约束、同步取锁 `busy`、`stopTurn`、单次超时 `TIMEOUT`、连续 2/累计 3 失败阈值、整轮超时、usage 落盘、`finish` 幂等、历史截 12 条、旧 running 对账 |
| routes/entry（T05） | `test_nightcord_routes.mjs`（16） | 关闭开关零注册、开启注册 5 条路径（6 组方法+路径）且无 `auth:'anonymous'`、坏 ctx 降级、`resolveModel` 优先级、`callModel` options（purpose/signal/sessionId/temperature/maxTokens/无 tools）、错误 finish 映射、timeout/aborted、`POST /turn` 202/二次 409/坏 JSON 400/非法 sessionId 400/空文本 400/no_model 503、`/stop`、`/record` GET/DELETE + busy 409、`/events` 首帧 hello + typing→line→turn 顺序 + 剥离 sessionId + 断连清理、hub 路由 |
| 设置（T10） | `test_nightcord_routes.mjs` + `test_nightcord_trigger.mjs` | `/config` 开启时 `{enabled:true}`；`apply(ctx,{nightcordChat:false})` 零注册零写盘；客户端 404/`enabled:false`/reject 三态零激活 |

### B. 客户端（`test_nightcord_client.mjs`）

| 模块 | 用例文件 | 必测点覆盖 |
|---|---|---|
| trigger（T06） | `test_nightcord_trigger.mjs`（13） | enabled/404/reject 零激活；chat 跃迁 `selectPanel('nightcord')` 一次；切 standard 仅激活面板为 nightcord 时 `selectPanel(null)`；`exitToConversation` 后不拽回、切走再切回可再进入；切其它全局面板记 exited；preset 变化进入/退出；subagent 上溯；服务缺失零报错；面板组件挂载/卸载（`_bind`/`attach`/`detach`/`destroy`）；清理幂等；源码无 `setInterval`/`setTimeout` |
| page（T07） | `test_nightcord_page.mjs`（18） | IME 组词 Enter 不发；Enter 发/Shift+Enter 换行/空串不发/busy 态；`render` 过滤 pass/error、care 块一次、空状态、`data-nc-role`；`appendLine`；`setTyping`；`setTurn`/`setBanner`/`setEnabled`；两步清空 + 超时还原 + busy 拒绝；`destroy`；源码 `innerHTML` 仅允许清空；T10 文案键齐全/无占位/无电话号 |
| store-client（T08） | `test_nightcord_store_client.mjs`（12） | URL 相对 `baseURI` 保留代理前缀；attach→render→SSE 事件驱动 page API 序列；`hello.running`→busy；重连 seq 回退重拉 record；SSE 连续失败 3 次→250 ms 轮询且签名变化才 render；`send` 202/409/503/400/网络异常；`stop`；`clear` busy 拒绝/成功 `render(null)`/指纹复位；`detach` 中止 + generation 防串台；源码无根绝对 fetch/EventSource/innerHTML/远程 URL/localStorage |

## 3. 回归命令（全绿）

```bash
python tools/build_plugin.py --strict     # OK（夜聊 127,636 B / 307,200 B；桌宠 bundle 1,806,432 B / 2,097,152 B）
python tools/build_plugin.py --check      # [OK] client.js 最新
python tools/check_skin.py --skin skin    # [PASS] 契约校验通过
python tools/test_skin.py                 # 41 通过 / 0 失败
node --test tools/test_plugin_runtime.mjs # 6/6
node --test tools/test_nightcord_host.mjs # 90/90
node --test tools/test_nightcord_client.mjs # 54/54
node tools/verify_pet_bundle.mjs          # 23 项
```

`plugin/package.json` 的 `scripts.prepublishOnly` 已扩为依次运行三套 node 测试（version 留给 T14）。

## 4. 已知不稳定点 / 说明

- 汇总入口里多个宿主测试文件共享同一进程，`process.env.DSH_HOME` 以最后导入的文件（routes）设置的临时目录为准；`test_nightcord_store.mjs` 的 `dataDir` 用例已改为以运行时实际的 `DSH_HOME` 为准（单独运行时仍等于自身临时目录），互不干扰。
- 客户端测试全部使用 `node:vm` + 假定时器/假 SSE 流，无真实网络、无真实 `setTimeout` 等待，结果确定可复现。
- `test_skin.py` 实际为 41 项（旧文档写的 38 项为历史数字），T14 文档统一按实际数字写。
