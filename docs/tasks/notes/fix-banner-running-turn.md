# 修复：每次发送都弹「房间安静了 · 这次没接上」（2026-12-17 晚）

## 现象

真机发消息后，自己的消息一上屏就出现红色横幅「房间安静了 · 这次没接上」（短版，没有「。再发一次试试」）；但回合实际正常跑完——记录文件里 turn 是 `done`、台词齐全（`t1` 3 轮 7.5 s、`t2` 2 轮 7.3 s）。

## 根因（两个问题叠加）

1. **`store.loadRecord()` 每次读取都做「崩溃恢复」**：把文件里 `status === 'running'` 的 turn 在内存里改成 `aborted / reason:'reload'`。本意是宿主重启后清理上次崩溃残留的 running，但 **`GET /nightcord-at-25/record` 也走这个函数**——生成中客户端来拉记录时，活着的 running turn 被当成「上次崩溃的残留」返回成 `aborted/reload`。
2. **客户端 `send()` 202 后立刻 `refreshRecord()`，而 083b9a0 给 `refreshRecord` 加了 `syncTurnFromRecord`**：它看到记录最后一条是 `aborted/reload`，就把本地 `busy` 置 false 并 `applyTurnToPage('aborted','reload')` → `reasonText('reload')` 落到 `errGeneric` → 横幅「房间安静了 · 这次没接上」。之后 SSE 照常推 `line`/`turn(done)`，所以台词仍正常上屏、回合结束横幅被 `setTurn('done')` 清掉——但每次发送都会再来一次，且生成中本地 busy 被误清（输入框提前可用、停止按钮消失）。
   - 另外 `store-client.js` 的 `quietBanner` 少了 `page.js` 里的「。」+ `retryHint` 后缀，并且 `applyTurnToPage` 在 `page.setTurn` 之后再 `setBanner` 覆盖了一次，所以用户看到的是短版文案。

## 修复

| 文件 | 改动 |
|---|---|
| `plugin/src/host/store.js` | `loadRecord(sessionId, options)` 新增 `options.activeTurnId`：崩溃恢复时**保留该 turn 的 `running` 状态**，其余残留 running 仍改 `aborted/reload`；不传 options 时行为不变 |
| `plugin/src/host/orchestrator.js` | 新增并导出 `currentTurnId(sessionId)`（空闲 `null`，运行中返回 `locks` 里的 `turnId`） |
| `plugin/src/host/routes.js` | `GET /record`：`const activeTurnId = orchestrator.currentTurnId(sessionId)` → `store.loadRecord(sessionId, activeTurnId ? { activeTurnId } : undefined)` |
| `plugin/src/client/store-client.js` | `quietBanner` 与 `page.js` 对齐：原因不以句末标点结尾时补「。」，再接 `retryHint` |

## 回归测试（新增 4 项）

- `tools/test_nightcord_store.mjs`：`loadRecord` 带 `activeTurnId` 时保留该 turn 的 running、其余残留 running 仍按 reload 恢复；不传 options 行为不变。
- `tools/test_nightcord_orchestrator.mjs`：`currentTurnId` 空闲 `null` → 运行中 `turnId` → 结束 `null`。
- `tools/test_nightcord_routes.mjs`：turn 进行中 `GET /record` 返回的最后一条 turn 仍为 `running`（`reason:null`、`endedAt:null`），完成后变 `done`。
- `tools/test_nightcord_store_client.mjs`：`send` 202 后 record 最后一条为 running → `busy` 保持 true、不弹横幅、不出现 aborted/failed 的 `setTurn`；failed 横幅文案断言为完整版「房间安静了 · 等太久了，她们没接上话。再发一次试试」。

## 门禁

build `--strict`/`--check` OK（`client.js` 2,001,660 字符，sha256 `3301edd33433`）；skin 41/41；runtime 6/6；host **96/96**；client **57/57**；pet bundle 23/23；zip 重打包（4,641.7 KB / 59 条目，SHA256 `b5c08d88263befa8b00ca00c3a07783fdae2f5fe1d33d5b328f72148a40ce443`）。

## 真机复测（需重开 DSH）

重启 DSH（client.js 与宿主代码都变了）→ 发一句 → 预期：不再出现红色横幅；生成中输入框 placeholder 为「她们正在说话…」、发送按钮隐藏、停止按钮可见；回合结束输入恢复；记录 turn `done`。
