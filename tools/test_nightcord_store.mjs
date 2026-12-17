/**
 * T01 · 宿主存储模块 store.js 单元测试
 * 运行：node --test tools/test_nightcord_store.mjs
 * 所有读写都限定在 os.tmpdir() 下的临时目录，绝不触碰真实 ~/.dsh。
 */
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';

import * as store from '../plugin/src/host/store.js';

const {
  dataDir,
  validateSessionId,
  recordPath,
  loadRecord,
  saveRecord,
  deleteRecord,
  clearRecord,
  archiveRecord,
  newRecord,
  fingerprintOf,
  reconcileFingerprint,
  appendTurn,
  pruneTurns,
  LIMITS,
} = store;

const originalDshHome = process.env.DSH_HOME;
let tmpRoot = '';

before(() => {
  tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'nightcord-store-test-'));
  process.env.DSH_HOME = tmpRoot;
});

after(() => {
  if (originalDshHome === undefined) delete process.env.DSH_HOME;
  else process.env.DSH_HOME = originalDshHome;
  if (tmpRoot) fs.rmSync(tmpRoot, { recursive: true, force: true });
});

/** 读取 sessions 目录下的文件名列表 */
function listSessions() {
  const dir = path.join(dataDir(), 'sessions');
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir);
}

/** 构造一个最小可用 turn */
function makeTurn(id, overrides = {}) {
  return {
    id,
    status: 'done',
    reason: null,
    care: false,
    user: { text: `消息 ${id}`, at: '2026-12-17T00:00:00.000Z' },
    startedAt: '2026-12-17T00:00:00.000Z',
    endedAt: '2026-12-17T00:00:01.000Z',
    rounds: [],
    ...overrides,
  };
}

test('dataDir 优先 DSH_HOME，其次 ~/.dsh', () => {
  // 汇总入口（test_nightcord_host.mjs）里多个测试文件共享进程，DSH_HOME 可能已被后导入的文件改写；
  // 这里以运行时实际的 DSH_HOME 为准，单独运行时它就等于 tmpRoot。
  const activeHome = process.env.DSH_HOME || tmpRoot;
  assert.equal(dataDir(), path.join(activeHome, 'nightcord-at-25'));
  assert.equal(dataDir({ DSH_HOME: tmpRoot }), path.join(tmpRoot, 'nightcord-at-25'));
  assert.equal(
    dataDir({}),
    path.join(os.homedir(), '.dsh', 'nightcord-at-25'),
  );
  assert.equal(recordPath('abc123'), path.resolve(activeHome, 'nightcord-at-25', 'sessions', 'abc123.json'));
  assert.ok(path.isAbsolute(recordPath('abc123')));
});

test('往返读写：saveRecord 原子落盘、loadRecord 原样读回', () => {
  const sid = 'roundtrip_1';
  const rec = newRecord(sid, { firstUserTextHash: 'sha256:aaa', sessionCreatedAt: '2026-12-17T01:00:00+08:00' });
  assert.equal(rec.v, 1);
  assert.equal(rec.sessionId, sid);
  assert.equal(rec.truncated, false);
  assert.deepEqual(rec.turns, []);
  assert.deepEqual(rec.petLines, []);
  assert.equal(rec.fingerprint.firstUserTextHash, 'sha256:aaa');

  rec.updatedAt = '2000-01-01T00:00:00.000Z';
  rec.turns.push(makeTurn('t1'));
  const returned = saveRecord(rec);
  assert.equal(returned, rec);
  assert.notEqual(rec.updatedAt, '2000-01-01T00:00:00.000Z');
  assert.ok(!Number.isNaN(Date.parse(rec.updatedAt)));

  const raw = fs.readFileSync(recordPath(sid), 'utf8');
  assert.ok(raw.endsWith('\n'), '文件应以 LF 结尾');
  assert.ok(!raw.includes('\r\n'), '文件不应包含 CRLF');
  assert.ok(raw.includes('\n  "v": 1'), '应为 2 空格缩进');

  const loaded = loadRecord(sid);
  assert.equal(loaded.fresh, false);
  assert.deepEqual(loaded.record, rec);

  // 不存在 → 空且 fresh
  const missing = loadRecord('not_exist_1');
  assert.deepEqual(missing, { record: null, fresh: true });
});

test('非法 sessionId 一律拒绝并抛 bad_session', () => {
  for (const bad of ['', '../evil', 'a/b', 'a\\b', 'a.b', 'a b', 'x'.repeat(129), null, undefined, 123, {}, []]) {
    assert.equal(validateSessionId(bad), false, `应拒绝 ${String(bad)}`);
  }
  assert.equal(validateSessionId('abc123'), true);
  assert.equal(validateSessionId('A_b-9'), true);
  assert.equal(validateSessionId('x'.repeat(128)), true);

  for (const bad of ['../evil', '', 'a.b', 'x'.repeat(129), null]) {
    assert.throws(() => recordPath(bad), (e) => e.code === 'bad_session');
    assert.throws(() => loadRecord(bad), (e) => e.code === 'bad_session');
    assert.throws(() => deleteRecord(bad), (e) => e.code === 'bad_session');
    assert.throws(() => archiveRecord(bad), (e) => e.code === 'bad_session');
    assert.throws(() => newRecord(bad), (e) => e.code === 'bad_session');
    assert.throws(
      () => saveRecord({ ...newRecord('ok_id', null), sessionId: bad }),
      (e) => e.code === 'bad_session',
    );
  }
});

test('saveRecord 写前校验 v 与 sessionId', () => {
  assert.throws(() => saveRecord({ ...newRecord('bad_v', null), v: 2 }), (e) => e.code === 'bad_record');
  assert.throws(() => saveRecord(null), (e) => e.code === 'bad_record');
});

test('损坏文件：备份为 .corrupt.json 并返回空记录', () => {
  const sid = 'corrupt_json';
  const file = recordPath(sid);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, '{ not valid json', 'utf8');
  const res = loadRecord(sid);
  assert.deepEqual(res, { record: null, fresh: true });
  assert.equal(fs.existsSync(file), false);
  assert.ok(listSessions().some((n) => new RegExp(`^${sid}\\.\\d+\\.corrupt\\.json$`).test(n)));

  // 结构非法（缺 turns / turns 非数组 / 缺 v）
  for (const [sid2, content] of [
    ['corrupt_shape1', JSON.stringify({ v: 1 })],
    ['corrupt_shape2', JSON.stringify({ v: 1, turns: {} })],
    ['corrupt_shape3', JSON.stringify({ turns: [] })],
    ['corrupt_shape4', JSON.stringify(null)],
  ]) {
    fs.writeFileSync(recordPath(sid2), content, 'utf8');
    const r = loadRecord(sid2);
    assert.deepEqual(r, { record: null, fresh: true });
    assert.equal(fs.existsSync(recordPath(sid2)), false);
    assert.ok(listSessions().some((n) => n.startsWith(`${sid2}.`) && n.endsWith('.corrupt.json')));
  }
});

test('崩溃恢复：running turn 载入时改为 aborted/reload（仅内存，不自动写盘）', () => {
  const sid = 'crash_recover';
  const rec = newRecord(sid, null);
  rec.turns.push(makeTurn('t1'));
  rec.turns.push(makeTurn('t2', { status: 'running', reason: null, endedAt: null }));
  saveRecord(rec);

  const { record, fresh } = loadRecord(sid);
  assert.equal(fresh, false);
  assert.equal(record.turns[0].status, 'done');
  assert.equal(record.turns[1].status, 'aborted');
  assert.equal(record.turns[1].reason, 'reload');
  assert.ok(!Number.isNaN(Date.parse(record.turns[1].endedAt)));

  // 磁盘文件仍为 running，未被自动写回
  const onDisk = JSON.parse(fs.readFileSync(recordPath(sid), 'utf8'));
  assert.equal(onDisk.turns[1].status, 'running');
});

test('loadRecord：activeTurnId 指定的运行中 turn 保留 running，其余残留 running 仍按 reload 恢复', () => {
  const sid = 'crash_recover_active';
  const rec = newRecord(sid, null);
  rec.turns.push(makeTurn('t1', { status: 'running', reason: null, endedAt: null }));
  rec.turns.push(makeTurn('t2', { status: 'running', reason: null, endedAt: null }));
  saveRecord(rec);

  const { record, fresh } = loadRecord(sid, { activeTurnId: 't2' });
  assert.equal(fresh, false);
  assert.equal(record.turns[0].status, 'aborted');
  assert.equal(record.turns[0].reason, 'reload');
  assert.equal(record.turns[1].status, 'running');
  assert.equal(record.turns[1].reason, null);
  assert.equal(record.turns[1].endedAt, null);

  // 不传 activeTurnId 时保持原行为：全部 running 都按 reload 恢复
  const plain = loadRecord(sid);
  assert.equal(plain.record.turns[1].status, 'aborted');
  assert.equal(plain.record.turns[1].reason, 'reload');
});

test('clearRecord：默认先归档为 <sid>.<ts>.cleared.json 再删除；backup:false 直接删除；不存在幂等', () => {
  const sid = 'clear_backup_1';
  const rec = newRecord(sid, null);
  rec.turns.push(makeTurn('t1'));
  saveRecord(rec);
  const file = recordPath(sid);
  const rawBefore = fs.readFileSync(file, 'utf8');
  const dir = path.dirname(file);

  const res = clearRecord(sid);
  assert.equal(res.deleted, true);
  assert.match(res.backup, new RegExp(`^${sid}\\.\\d+\\.cleared\\.json$`));
  assert.equal(fs.existsSync(file), false);
  assert.equal(fs.readFileSync(path.join(dir, res.backup), 'utf8'), rawBefore);

  // 文件已不存在 → 幂等
  assert.deepEqual(clearRecord(sid), { deleted: false, backup: null });

  // backup:false → 直接删除，不产生 .cleared 文件
  const sid2 = 'clear_nobackup_1';
  const rec2 = newRecord(sid2, null);
  rec2.turns.push(makeTurn('t1'));
  saveRecord(rec2);
  assert.deepEqual(clearRecord(sid2, { backup: false }), { deleted: true, backup: null });
  assert.equal(fs.existsSync(recordPath(sid2)), false);
  assert.equal(
    fs.readdirSync(path.dirname(recordPath(sid2))).some((n) => n.startsWith(`${sid2}.`) && n.endsWith('.cleared.json')),
    false,
  );

  // 非法 sessionId 仍抛 bad_session
  assert.throws(() => clearRecord('../evil'), (e) => e.code === 'bad_session');
});

test('指纹计算 fingerprintOf', () => {
  const abcHash = crypto.createHash('sha256').update('abc', 'utf8').digest('hex');
  assert.deepEqual(fingerprintOf({ firstUserText: 'abc', sessionCreatedAt: '2026-12-17T01:00:00+08:00' }), {
    firstUserTextHash: `sha256:${abcHash}`,
    sessionCreatedAt: '2026-12-17T01:00:00+08:00',
  });
  assert.equal(
    fingerprintOf({ firstUserText: 'abc', sessionCreatedAt: '2026-12-17T01:00:00+08:00' }).firstUserTextHash,
    'sha256:ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
  );
  assert.deepEqual(fingerprintOf({ firstUserText: '', sessionCreatedAt: '2026-12-17T01:00:00Z' }), {
    firstUserTextHash: null,
    sessionCreatedAt: '2026-12-17T01:00:00Z',
  });
  assert.deepEqual(fingerprintOf({ firstUserText: '你好', sessionCreatedAt: null }), {
    firstUserTextHash: `sha256:${crypto.createHash('sha256').update('你好', 'utf8').digest('hex')}`,
    sessionCreatedAt: null,
  });
  assert.equal(fingerprintOf({ firstUserText: '', sessionCreatedAt: null }), null);
  assert.equal(fingerprintOf({}), null);
  assert.equal(fingerprintOf(), null);
});

test('指纹对账：不一致归档重建，相同不归档，缺失补写', () => {
  const sid = 'fp_reconcile';
  const fpA = { firstUserTextHash: 'sha256:aaa', sessionCreatedAt: '2026-12-17T01:00:00+08:00' };
  const fpB = { firstUserTextHash: 'sha256:bbb', sessionCreatedAt: '2026-12-17T01:00:00+08:00' };
  const fpC = { firstUserTextHash: 'sha256:aaa', sessionCreatedAt: '2026-12-17T02:00:00+08:00' };

  const rec = newRecord(sid, fpA);
  rec.turns.push(makeTurn('t1'));
  saveRecord(rec);

  // 相同指纹 → 不归档
  const loaded = loadRecord(sid);
  const same = reconcileFingerprint(loaded.record, { ...fpA });
  assert.equal(same.archived, false);
  assert.equal(same.record.turns.length, 1);
  assert.equal(listSessions().filter((n) => n.endsWith('.bak.json')).length, 0);

  // 首条消息哈希不同 → 归档并重建
  const diffHash = reconcileFingerprint(loadRecord(sid).record, fpB);
  assert.equal(diffHash.archived, true);
  assert.equal(diffHash.record.sessionId, sid);
  assert.deepEqual(diffHash.record.turns, []);
  assert.deepEqual(diffHash.record.fingerprint, fpB);
  assert.equal(fs.existsSync(recordPath(sid)), false, '旧文件应已归档改名');
  assert.ok(listSessions().some((n) => new RegExp(`^${sid}\\.\\d+\\.bak\\.json$`).test(n)));

  // 仅 sessionCreatedAt 不同 → 也归档重建
  saveRecord(diffHash.record);
  const diffTime = reconcileFingerprint(loadRecord(sid).record, fpC);
  assert.equal(diffTime.archived, true);
  assert.deepEqual(diffTime.record.fingerprint, fpC);

  // record.fingerprint 为空 → 补写 fingerprint，不归档
  const bare = newRecord('fp_fill', null);
  saveRecord(bare);
  const filled = reconcileFingerprint(loadRecord('fp_fill').record, fpA);
  assert.equal(filled.archived, false);
  assert.deepEqual(filled.record.fingerprint, fpA);
  assert.equal(filled.record.createdAt, bare.createdAt);

  // 传入 fingerprint 为 null → 原样返回，不归档
  saveRecord(filled.record);
  const noFp = reconcileFingerprint(loadRecord('fp_fill').record, null);
  assert.equal(noFp.archived, false);
  assert.deepEqual(noFp.record.fingerprint, fpA);

  // record 为 null → 新建
  const created = reconcileFingerprint(null, fpA, 'fp_new');
  assert.equal(created.archived, false);
  assert.equal(created.record.sessionId, 'fp_new');
  assert.deepEqual(created.record.fingerprint, fpA);
  assert.deepEqual(created.record.turns, []);
  const createdNullFp = reconcileFingerprint(null, null, 'fp_new2');
  assert.equal(createdNullFp.record.fingerprint, null);
  assert.throws(() => reconcileFingerprint(null, fpA), (e) => e.code === 'bad_session');
});

test('软上限：pruneTurns 保留最后 300 条并置 truncated', () => {
  assert.deepEqual(LIMITS, { MAX_TURNS_KEPT: 300 });

  const rec = newRecord('prune_1', null);
  for (let i = 1; i <= 305; i++) rec.turns.push(makeTurn(`t${i}`));
  const out = pruneTurns(rec);
  assert.equal(out, rec);
  assert.equal(rec.turns.length, 300);
  assert.equal(rec.turns[0].id, 't6');
  assert.equal(rec.turns[299].id, 't305');
  assert.equal(rec.truncated, true);

  // 恰好 300 条不截断
  const exact = newRecord('prune_2', null);
  for (let i = 1; i <= 300; i++) exact.turns.push(makeTurn(`t${i}`));
  pruneTurns(exact);
  assert.equal(exact.turns.length, 300);
  assert.equal(exact.truncated, false);

  // appendTurn 为纯函数：不改入参
  const base = newRecord('append_1', null);
  const t = makeTurn('t1');
  const appended = appendTurn(base, t);
  assert.notEqual(appended, base);
  assert.equal(base.turns.length, 0);
  assert.equal(appended.turns.length, 1);
  assert.equal(appended.turns[0], t);
});

test('原子写后无残留 .tmp，且自动创建目录', () => {
  const sid = 'atomic_1';
  const rec = newRecord(sid, null);
  for (let i = 0; i < 5; i++) {
    rec.turns.push(makeTurn(`t${i + 1}`));
    saveRecord(rec);
  }
  const files = listSessions();
  const mine = files.filter((n) => n.startsWith(sid));
  assert.deepEqual(mine, [`${sid}.json`]);
  assert.equal(files.filter((n) => n.endsWith('.tmp')).length, 0);
  const loaded = loadRecord(sid);
  assert.equal(loaded.record.turns.length, 5);
});

test('deleteRecord 幂等；archiveRecord 源不存在返回 false', () => {
  const sid = 'delete_1';
  assert.equal(deleteRecord(sid), false);
  saveRecord(newRecord(sid, null));
  assert.equal(deleteRecord(sid), true);
  assert.equal(deleteRecord(sid), false);
  assert.equal(deleteRecord(sid), false);

  assert.equal(archiveRecord('archive_missing'), false);
  const sid2 = 'archive_1';
  saveRecord(newRecord(sid2, null));
  assert.equal(archiveRecord(sid2), true);
  assert.equal(fs.existsSync(recordPath(sid2)), false);
  assert.ok(listSessions().some((n) => new RegExp(`^${sid2}\\.\\d+\\.bak\\.json$`).test(n)));
  assert.equal(archiveRecord(sid2), false);
});
