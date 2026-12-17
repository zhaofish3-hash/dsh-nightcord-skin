# T01 · 宿主存储模块 `store.js`

> 状态：✅ 完成（2026-12-17） ｜ 阶段：M2 ｜ 依赖：无 ｜ 预估：0.4 d
> 产出：`plugin/src/host/store.js`、`tools/test_nightcord_store.mjs`

## 背景

夜聊记录完全由插件自管，落在本机 `<DSH_HOME>/nightcord-at-25/sessions/<sessionId>.json`。这一层要同时扛住：空白会话复用导致 `sessionId` 相同（R4）、写到一半崩溃/重载（R9）、文件损坏、Windows 下 `rename` 被占用、单文件无限增长。所有函数都是纯同步的（fs 同步 API 足够，单次文件 < 1 MB）。

## 必读输入

1. `docs/nightcord-chat-feasibility.md` §6、§8（R4 / R9）。
2. `docs/tasks/README.md` §3.3 常量、§3.4 记录 JSON schema、§3.6 导出签名（**签名已冻结，不得改名**）。

## 实现要求

1. **数据目录** `dataDir(env = process.env)`：
   - 优先 `env.DSH_HOME`；否则 `path.join(os.homedir(), '.dsh')`；返回 `<home>/nightcord-at-25`。不负责建目录（`saveRecord` 时 `mkdirSync(..., { recursive: true })`）。
   - 说明：若 T00 记录了宿主 home-paths 服务，可额外提供 `setHomeResolver(fn)` 由 `index.js` 注入；默认行为不变。
2. **sessionId 校验** `validateSessionId(id)`：必须是字符串且匹配 `/^[A-Za-z0-9_-]{1,128}$/`；其余一律 `false`。`recordPath` / `loadRecord` / `deleteRecord` / `archiveRecord` 入口都要校验，非法直接 `throw Object.assign(new Error('bad_session'), { code: 'bad_session' })`。
3. **原子写** `saveRecord(record)`：
   - 更新 `updatedAt = new Date().toISOString()`；写 `<file>.<pid>.<rand>.tmp`（同目录）→ `fs.renameSync` 覆盖；Windows 下 `renameSync` 抛 `EPERM`/`EACCES`/`EBUSY` 时重试 3 次、间隔 50 ms，仍失败则清理 tmp 后抛出。
   - `JSON.stringify(record, null, 2)`，LF 结尾；写前校验 `record.v === 1` 与 `validateSessionId(record.sessionId)`。
4. **读取** `loadRecord(sessionId)`：
   - 文件不存在 → `{ record: null, fresh: true }`。
   - JSON 解析失败或结构非法（缺 `v`/`turns` 非数组）→ 把原文件改名 `<sessionId>.<ts>.corrupt.json`（尽力而为，失败忽略），返回 `{ record: null, fresh: true }`。
   - 成功 → **崩溃恢复**：把 `turns` 中 `status === 'running'` 的 turn 改为 `status: 'aborted'`, `reason: 'reload'`, `endedAt: now`（仅内存对象，不自动写盘，由调用方决定）；返回 `{ record, fresh: false }`。
5. **指纹**（R4）：
   - `newRecord(sessionId, fingerprint)`：生成 `{ v:1, sessionId, fingerprint: fingerprint ?? null, createdAt, updatedAt, truncated:false, turns:[], petLines:[] }`。
   - `reconcileFingerprint(record, fingerprint)`：`record` 为 `null` → `{ record: newRecord(...), archived: false }`；`record.fingerprint == null` 或 `fingerprint == null` → 把 `fingerprint` 补写进 record（若 record 为空）并返回 `archived: false`；两者都有且 `firstUserTextHash` 不同（或两边都有 `sessionCreatedAt` 且不同）→ `archiveRecord(sessionId)` 后返回 `{ record: newRecord(sessionId, fingerprint), archived: true }`；相同 → 原样返回 `archived: false`。
   - 辅助 `fingerprintOf({ firstUserText, sessionCreatedAt })`：`firstUserTextHash = firstUserText ? 'sha256:' + sha256(firstUserText) : null`；两者皆空返回 `null`。
6. **软上限** `pruneTurns(record)`（纯函数，原地或返回新对象均可，需在文档注释写明）：`turns.length > MAX_TURNS_KEPT(300)` → 保留最后 300 条，`truncated = true`。`saveRecord` 内不自动 prune，由 orchestrator 在追加 turn 后调用（T04）。
7. **删除/归档**：`deleteRecord(sessionId)` 存在则删返回 `true`，否则 `false`；`archiveRecord(sessionId)` 改名为 `<sessionId>.<Date.now()>.bak.json`，源不存在返回 `false`。
8. 模块只 import `node:fs`、`node:path`、`node:os`、`node:crypto`。所有导出与 `docs/tasks/README.md` §3.6 完全一致；可额外导出 `LIMITS`、`fingerprintOf`、`archiveRecord`。
9. 测试（`tools/test_nightcord_store.mjs`，`node:test`，用 `os.tmpdir()` 下临时目录 + `process.env.DSH_HOME` 指向它，不碰真实 `~/.dsh`）：
   - 往返读写；非法 sessionId 拒绝；损坏文件备份 + 返回空；`running` → `aborted(reload)`；指纹不一致归档重建；指纹相同不归档；300 轮截断且 `truncated: true`；原子写后无残留 `.tmp`；`deleteRecord` 幂等。

## 验收标准

- [ ] `node --test tools/test_nightcord_store.mjs` 全过（至少覆盖上面 9 条测试点）。
- [ ] `grep -n "require(\|from '" plugin/src/host/store.js` 只出现 `node:` 内置模块。
- [ ] 不修改 `docs/tasks/README.md` 的冻结签名；如确需增补，先改 README 并在交付回报里说明。
- [ ] 任务文档状态行改为 `✅ 完成（YYYY-MM-DD）`。

## 禁止事项

- 不写 `~/.dsh` 真实目录（测试必须用临时目录）。
- 不引入异步 fs、不引入第三方库、不读写 DSH 自己的会话文件。
- 不顺手实现 orchestrator / 路由逻辑。
