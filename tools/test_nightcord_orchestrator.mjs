/**
 * T04 · 严格串行编排器 orchestrator.js 单元测试
 * 运行：node --test tools/test_nightcord_orchestrator.mjs
 * 使用 os.tmpdir() 临时目录 + DSH_HOME 隔离，不触碰真实 ~/.dsh；零依赖。
 */
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import * as store from '../plugin/src/host/store.js';
import { createOrchestrator } from '../plugin/src/host/orchestrator.js';
import { CHARACTERS, STYLE_POOL } from '../plugin/src/host/cards.js';
import { mentionsMiku } from '../plugin/src/host/miku.js';

const originalDshHome = process.env.DSH_HOME;
let tmpRoot = '';

before(() => {
  tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'nightcord-orch-test-'));
  process.env.DSH_HOME = tmpRoot;
});

after(() => {
  if (originalDshHome === undefined) delete process.env.DSH_HOME;
  else process.env.DSH_HOME = originalDshHome;
  try {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  } catch {
    // 清理失败忽略
  }
});

// ---------------------------------------------------------------------------
// 辅助
// ---------------------------------------------------------------------------

// 可复现 LCG（返回 [0,1)）
function makeRng(seed = 123456789) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

// 按脚本依次返回 rng 值，并记录消费次数
function makeScriptedRng(values, fallback = 0.01) {
  let i = 0;
  const fn = () => (i < values.length ? values[i++] : fallback);
  fn.calls = () => i;
  return fn;
}

function createHarness(opts = {}) {
  const events = [];
  const calls = [];
  const signals = [];
  let active = 0;
  let maxActive = 0;
  let handler =
    opts.handler ||
    (async ({ characterId }) => ({
      text: `${characterId}的台词`,
      usage: { inputTokens: 10, outputTokens: 5 },
    }));

  const callModel = async (args) => {
    calls.push(args);
    if (args.signal) signals.push(args.signal);
    active++;
    if (active > maxActive) maxActive = active;
    try {
      return await handler(args, calls.length);
    } finally {
      active--;
    }
  };

  const orch = createOrchestrator({
    store,
    callModel,
    emit: opts.emit || ((event, payload) => events.push({ event, payload })),
    rng: opts.rng || makeRng(42),
    now: opts.now,
    config: opts.config || {},
    mikuAgent: opts.mikuAgent,
    getSettings: opts.getSettings,
  });

  return {
    orch,
    events,
    calls,
    signals,
    get maxActive() {
      return maxActive;
    },
    setHandler(fn) {
      handler = fn;
    },
  };
}

async function waitFor(predicate, timeoutMs = 5000) {
  const start = Date.now();
  while (!predicate()) {
    if (Date.now() - start > timeoutMs) throw new Error('waitFor timeout');
    await new Promise((r) => setTimeout(r, 2));
  }
}

async function waitDone(orch, sessionId) {
  await waitFor(() => !orch.isRunning(sessionId));
}

function readRawRecord(sessionId) {
  return JSON.parse(fs.readFileSync(store.recordPath(sessionId), 'utf8'));
}

function lineOf(round, speaker) {
  return round.lines.find((l) => l.speaker === speaker);
}

// ---------------------------------------------------------------------------
// 正常 2 轮
// ---------------------------------------------------------------------------

test('正常 2 轮：8 次调用、顺序符合洗牌、落盘与事件序列正确', async () => {
  const h = createHarness({ rng: makeRng(42) });
  const sessionId = 's-normal';

  const ret = h.orch.startTurn({ sessionId, text: '  今天好累  ', fingerprint: null });
  assert.equal(ret.turnId, 't1');
  assert.equal(h.orch.isRunning(sessionId), true);

  // 同步落盘：user 消息已写入、turn 为 running
  const raw = readRawRecord(sessionId);
  assert.equal(raw.turns.length, 1);
  assert.equal(raw.turns[0].id, 't1');
  assert.equal(raw.turns[0].status, 'running');
  assert.equal(raw.turns[0].reason, null);
  assert.equal(raw.turns[0].care, false);
  assert.equal(raw.turns[0].user.text, '今天好累');
  assert.equal(raw.turns[0].endedAt, null);
  assert.deepEqual(raw.turns[0].rounds, []);

  await waitDone(h.orch, sessionId);
  assert.equal(h.orch.isRunning(sessionId), false);
  assert.equal(h.maxActive, 1, '严格串行：不得并发调用');

  const rec = store.loadRecord(sessionId).record;
  assert.equal(rec.turns.length, 1);
  const turn = rec.turns[0];
  assert.equal(turn.id, 't1');
  assert.equal(turn.status, 'done');
  assert.equal(turn.reason, null);
  assert.equal(turn.care, false);
  assert.equal(typeof turn.startedAt, 'string');
  assert.equal(typeof turn.endedAt, 'string');
  assert.equal(turn.rounds.length, 2);

  const [r1, r2] = turn.rounds;
  const ids = CHARACTERS.map((c) => c.id);
  assert.equal(r1.n, 1);
  assert.equal(r2.n, 2);
  assert.deepEqual([...r1.order].sort(), [...ids].sort());
  assert.deepEqual([...r2.order].sort(), [...ids].sort());
  // 轻约束：固定种子下 Round 2 首位 ≠ Round 1 首位
  assert.notEqual(r2.order[0], r1.order[0]);

  // 8 次调用，顺序与 order 一致
  assert.equal(h.calls.length, 8);
  assert.deepEqual(h.calls.slice(0, 4).map((c) => c.characterId), r1.order);
  assert.deepEqual(h.calls.slice(4).map((c) => c.characterId), r2.order);

  const allLines = [...r1.lines, ...r2.lines];
  assert.equal(allLines.length, 8);
  for (let i = 0; i < 8; i++) {
    const call = h.calls[i];
    const line = allLines[i];
    const expectedRound = i < 4 ? 1 : 2;
    assert.equal(call.messages.length, 3);
    assert.equal(call.messages[0].role, 'system');
    assert.deepEqual(call.meta, {
      sessionId,
      turnId: 't1',
      round: expectedRound,
      style: call.meta.style,
      purpose: 'nightcord-chat',
    });
    assert.equal(call.characterId, line.speaker);
    assert.equal(line.style, call.meta.style);
    assert.equal(STYLE_POOL.includes(line.style), true);
    assert.equal(line.pass, false);
    assert.equal(line.care, false);
    assert.equal(line.text, `${line.speaker}的台词`);
    assert.equal(line.raw, null);
    assert.equal(typeof line.ms, 'number');
    assert.equal(line.error, null);
    assert.deepEqual(line.usage, { inputTokens: 10, outputTokens: 5 });
  }

  // 事件序列：typing → line 交替 ×8，最后 turn；每个 payload 均带 sessionId
  assert.equal(h.events.length, 8 * 2 + 1);
  for (let i = 0; i < 8; i++) {
    const typing = h.events[i * 2];
    const lineEv = h.events[i * 2 + 1];
    assert.equal(typing.event, 'typing');
    assert.equal(typing.payload.sessionId, sessionId);
    assert.equal(typing.payload.speaker, h.calls[i].characterId);
    assert.equal(lineEv.event, 'line');
    assert.equal(lineEv.payload.sessionId, sessionId);
    assert.equal(lineEv.payload.turnId, 't1');
    assert.equal(lineEv.payload.round, i < 4 ? 1 : 2);
    assert.deepEqual(lineEv.payload.line, allLines[i]);
  }
  const turnEv = h.events[16];
  assert.equal(turnEv.event, 'turn');
  assert.deepEqual(turnEv.payload, { sessionId, turnId: 't1', status: 'done', reason: null });

  // 落盘与内存一致
  const disk = readRawRecord(sessionId);
  assert.equal(disk.turns[0].status, 'done');
  assert.deepEqual(disk.turns[0].rounds, turn.rounds);
});

// ---------------------------------------------------------------------------
// PASS
// ---------------------------------------------------------------------------

test('[PASS]：记 pass:true、不上屏、不进后续 prompt 的 turnLines', async () => {
  const h = createHarness({
    rng: makeRng(43),
    handler: async ({ characterId }) => {
      if (characterId === 'ena') return { text: '[PASS]', usage: { inputTokens: 1, outputTokens: 1 } };
      return { text: `${characterId}的台词`, usage: { inputTokens: 2, outputTokens: 2 } };
    },
  });
  const s = 's-pass';
  h.orch.startTurn({ sessionId: s, text: '随便聊聊' });
  await waitDone(h.orch, s);

  assert.equal(h.calls.length, 8);
  const turn = store.loadRecord(s).record.turns[0];
  assert.equal(turn.status, 'done');
  assert.equal(turn.rounds.length, 2);
  for (const r of turn.rounds) {
    const passLine = lineOf(r, 'ena');
    assert.equal(passLine.pass, true);
    assert.equal(passLine.text, '');
    assert.equal(passLine.raw, null);
    assert.equal(passLine.error, null);
    assert.equal(passLine.care, false);
    assert.deepEqual(passLine.usage, { inputTokens: 1, outputTokens: 1 });
  }

  // emit('line') 只对成功台词发：8 次 typing，6 条 line，无 ena
  const typingEvents = h.events.filter((e) => e.event === 'typing');
  const lineEvents = h.events.filter((e) => e.event === 'line');
  assert.equal(typingEvents.length, 8);
  assert.equal(lineEvents.length, 6);
  assert.equal(lineEvents.some((e) => e.payload.line.speaker === 'ena'), false);

  // 后续 prompt 的 transcript 不含 ena 的台词；同轮前面成功台词可见
  for (const call of h.calls) {
    const transcript = call.messages[1].content;
    assert.equal(transcript.includes('ena的台词'), false);
  }
  for (const call of h.calls.slice(4)) {
    const transcript = call.messages[1].content;
    for (const id of ['kanade', 'mafuyu', 'mizuki']) {
      assert.ok(transcript.includes(`${id}的台词`), `round2 prompt 应含 ${id} 的台词`);
    }
  }
});

// ---------------------------------------------------------------------------
// CARE
// ---------------------------------------------------------------------------

test('[CARE]：不按 40 字截断、turn.care=true、立即结束且不再调用后续角色', async () => {
  const careBody =
    '我真的很担心你现在的状态，请先深呼吸，找一个你信任的人说说话，也可以联系专业的心理支持，你不需要一个人扛着这些。';
  assert.ok(Array.from(careBody).length > 40);

  const h = createHarness({
    rng: makeRng(44),
    handler: async () => ({
      text: `[CARE] ${careBody}`,
      usage: { inputTokens: 9, outputTokens: 30 },
    }),
  });
  const s = 's-care';
  h.orch.startTurn({ sessionId: s, text: '我不想活了' });
  await waitDone(h.orch, s);

  assert.equal(h.calls.length, 1, 'CARE 后不得再发起后续调用');
  const turn = store.loadRecord(s).record.turns[0];
  assert.equal(turn.status, 'done');
  assert.equal(turn.reason, null);
  assert.equal(turn.care, true);
  assert.equal(turn.rounds.length, 1);
  assert.equal(turn.rounds[0].lines.length, 1);

  const line = turn.rounds[0].lines[0];
  assert.equal(line.care, true);
  assert.equal(line.pass, false);
  assert.equal(line.text, careBody);
  assert.equal(Array.from(line.text).length, Array.from(careBody).length);
  assert.equal(line.error, null);
  assert.deepEqual(line.usage, { inputTokens: 9, outputTokens: 30 });

  const names = h.events.map((e) => e.event);
  assert.deepEqual(names, ['typing', 'line', 'care', 'turn']);
  const lineEv = h.events[1];
  assert.equal(lineEv.payload.sessionId, s);
  assert.equal(lineEv.payload.round, 1);
  assert.deepEqual(lineEv.payload.line, line);
  assert.deepEqual(h.events[2].payload, { sessionId: s, turnId: 't1' });
  assert.deepEqual(h.events[3].payload, { sessionId: s, turnId: 't1', status: 'done', reason: null });
});

// ---------------------------------------------------------------------------
// 第 3 轮真值表
// ---------------------------------------------------------------------------

test('第 3 轮 · 仅 a（Round 2 成功台词 < 3）：候选为 PASS 者，≤2 人，总调用 10', async () => {
  const h = createHarness({
    rng: makeRng(7),
    handler: async ({ characterId, meta }) => {
      if (meta.round === 2 && (characterId === 'ena' || characterId === 'mizuki')) {
        return { text: '[PASS]', usage: null };
      }
      return { text: `${characterId}说了一句`, usage: null };
    },
  });
  const s = 's-t3-a';
  h.orch.startTurn({ sessionId: s, text: '今天做什么' });
  await waitDone(h.orch, s);

  assert.equal(h.calls.length, 10);
  const turn = store.loadRecord(s).record.turns[0];
  assert.equal(turn.status, 'done');
  assert.equal(turn.rounds.length, 3);
  const r3 = turn.rounds[2];
  assert.equal(r3.n, 3);
  assert.equal(r3.order.length, 2);
  assert.deepEqual([...r3.order].sort(), ['ena', 'mizuki']);
  assert.deepEqual(r3.lines.map((l) => l.speaker), r3.order);
  assert.equal(r3.lines.every((l) => !l.pass && l.error === null && l.text !== ''), true);
});

test('第 3 轮 · 仅 b 点名：只让被点名者说 1 条，总调用 9', async () => {
  const next = { kanade: 'mafuyu', mafuyu: 'ena', ena: 'mizuki', mizuki: 'kanade' };
  const nameById = Object.fromEntries(CHARACTERS.map((c) => [c.id, c.name]));
  const h = createHarness({
    rng: makeRng(11),
    handler: async ({ characterId, meta }) => {
      if (meta.round === 2) {
        return { text: `${nameById[next[characterId]]}，你怎么看？`, usage: null };
      }
      return { text: `${characterId}说了一句`, usage: null };
    },
  });
  const s = 's-t3-b-named';
  h.orch.startTurn({ sessionId: s, text: '聊聊这个' });
  await waitDone(h.orch, s);

  const turn = store.loadRecord(s).record.turns[0];
  assert.equal(turn.status, 'done');
  assert.equal(turn.rounds.length, 3);
  const r2 = turn.rounds[1];
  const lastSpeaker = r2.lines[r2.lines.length - 1].speaker;
  const expected = next[lastSpeaker];
  const r3 = turn.rounds[2];
  assert.deepEqual(r3.order, [expected]);
  assert.equal(r3.lines.length, 1);
  assert.equal(r3.lines[0].speaker, expected);
  assert.equal(h.calls.length, 9);
});

test('第 3 轮 · 仅 b 未点名：从除提问者外随机 1 人，总调用 9', async () => {
  const h = createHarness({
    rng: makeRng(13),
    handler: async ({ characterId, meta }) => {
      if (meta.round === 2) return { text: '那接下来怎么办？', usage: null };
      return { text: `${characterId}说了一句`, usage: null };
    },
  });
  const s = 's-t3-b-unnamed';
  h.orch.startTurn({ sessionId: s, text: '然后呢' });
  await waitDone(h.orch, s);

  const turn = store.loadRecord(s).record.turns[0];
  assert.equal(turn.status, 'done');
  assert.equal(turn.rounds.length, 3);
  const r2 = turn.rounds[1];
  const lastSpeaker = r2.lines[r2.lines.length - 1].speaker;
  const r3 = turn.rounds[2];
  assert.equal(r3.order.length, 1);
  assert.notEqual(r3.order[0], lastSpeaker);
  assert.ok(CHARACTERS.some((c) => c.id === r3.order[0]));
  assert.equal(h.calls.length, 9);
});

test('第 3 轮 · a∧b：被点名者优先 + PASS 者补足到 2，总调用 10', async () => {
  const h = createHarness({
    rng: makeRng(17),
    handler: async ({ characterId, meta }) => {
      if (meta.round === 2) {
        if (characterId === 'ena' || characterId === 'mizuki') return { text: '[PASS]', usage: null };
        return { text: '绘名，你怎么看？', usage: null };
      }
      return { text: `${characterId}说了一句`, usage: null };
    },
  });
  const s = 's-t3-ab';
  h.orch.startTurn({ sessionId: s, text: '说说看' });
  await waitDone(h.orch, s);

  assert.equal(h.calls.length, 10);
  const turn = store.loadRecord(s).record.turns[0];
  assert.equal(turn.status, 'done');
  assert.equal(turn.rounds.length, 3);
  const r3 = turn.rounds[2];
  assert.equal(r3.order.length, 2);
  assert.deepEqual([...r3.order].sort(), ['ena', 'mizuki']);
  assert.equal(r3.lines.length, 2);
  // 第 3 轮后不再判第 4 轮
  assert.equal(turn.rounds.length, 3);
});

test('第 3 轮 · 无候选（未触发）：Round 2 跑完直接结束，不调用第 3 轮', async () => {
  const h = createHarness({ rng: makeRng(19) });
  const s = 's-t3-none';
  h.orch.startTurn({ sessionId: s, text: '普通聊天' });
  await waitDone(h.orch, s);

  assert.equal(h.calls.length, 8);
  const turn = store.loadRecord(s).record.turns[0];
  assert.equal(turn.status, 'done');
  assert.equal(turn.rounds.length, 2);
});

test('config.maxRounds：1 轮 / 2 轮硬上限', async () => {
  const h1 = createHarness({ rng: makeRng(91), config: { maxRounds: 1 } });
  h1.orch.startTurn({ sessionId: 's-max1', text: '一轮' });
  await waitDone(h1.orch, 's-max1');
  assert.equal(h1.calls.length, 4);
  assert.equal(store.loadRecord('s-max1').record.turns[0].rounds.length, 1);

  // Round 2 全 PASS 本会触发第 3 轮，但 maxRounds=2 时不跑
  const h2 = createHarness({ rng: makeRng(92), config: { maxRounds: 2 } });
  h2.setHandler(async ({ meta }) =>
    meta.round === 2 ? { text: '[PASS]', usage: null } : { text: '嗯', usage: null },
  );
  h2.orch.startTurn({ sessionId: 's-max2', text: '两轮' });
  await waitDone(h2.orch, 's-max2');
  assert.equal(h2.calls.length, 8);
  const t2 = store.loadRecord('s-max2').record.turns[0];
  assert.equal(t2.rounds.length, 2);
  assert.equal(t2.status, 'done');
});

// ---------------------------------------------------------------------------
// 洗牌约束
// ---------------------------------------------------------------------------

test('洗牌轻约束：固定脚本 rng 下冲突重洗一次，Round 2 首末位均不同', async () => {
  // 脚本：R1 洗牌(3) → R1 风格(4) → R2 首次洗牌冲突(3) → R2 重洗(3) → R2 风格(4) = 17
  const rng = makeScriptedRng([
    0, 0, 0,
    0.01, 0.01, 0.01, 0.01,
    0, 0, 0,
    0.3, 0.0, 0.9,
    0.2, 0.2, 0.2, 0.2,
  ]);
  const h = createHarness({ rng });
  h.setHandler(async ({ characterId }) => ({ text: `${characterId}好`, usage: null }));
  const s = 's-shuffle-1';
  h.orch.startTurn({ sessionId: s, text: '聊聊吧' });
  await waitDone(h.orch, s);

  const turn = store.loadRecord(s).record.turns[0];
  const [r1, r2] = turn.rounds;
  assert.deepEqual(r1.order, ['mafuyu', 'ena', 'mizuki', 'kanade']);
  assert.deepEqual(r2.order, ['ena', 'mizuki', 'kanade', 'mafuyu']);
  assert.notEqual(r2.order[0], r1.order[0]);
  assert.notEqual(r2.order[3], r1.order[3]);
  assert.equal(rng.calls(), 17, '只重洗一次');
  assert.equal(h.calls.length, 8);
  // 风格：Round 1 全为池[0]，Round 2 换到池[1]
  assert.equal(r1.lines[0].style, STYLE_POOL[0]);
  assert.equal(r2.lines[0].style, STYLE_POOL[1]);
});

test('洗牌轻约束：构造"必然垫底重复"的 rng，最多重洗一次后接受', async () => {
  // R1 全 0 → 末位 kanade；R2 首次与重洗都用 [0.1,0.5,0.8] → 末位仍 kanade，首位不同
  const rng = makeScriptedRng([
    0, 0, 0,
    0.01, 0.01, 0.01, 0.01,
    0.1, 0.5, 0.8,
    0.1, 0.5, 0.8,
    0.2, 0.2, 0.2, 0.2,
  ]);
  const h = createHarness({ rng });
  h.setHandler(async ({ characterId }) => ({ text: `${characterId}好`, usage: null }));
  const s = 's-shuffle-2';
  h.orch.startTurn({ sessionId: s, text: '聊聊吧' });
  await waitDone(h.orch, s);

  const turn = store.loadRecord(s).record.turns[0];
  const [r1, r2] = turn.rounds;
  assert.deepEqual(r1.order, ['mafuyu', 'ena', 'mizuki', 'kanade']);
  assert.deepEqual(r2.order, ['mizuki', 'ena', 'mafuyu', 'kanade']);
  assert.equal(r2.order[3], r1.order[3], '末位重复被接受');
  assert.notEqual(r2.order[0], r1.order[0]);
  assert.equal(rng.calls(), 17, '最多重洗一次');
});

// ---------------------------------------------------------------------------
// busy
// ---------------------------------------------------------------------------

test('busy：同步取锁，重入抛 code=busy；结束后可再次开始', async () => {
  let release;
  const gate = new Promise((r) => {
    release = r;
  });
  const h = createHarness({
    rng: makeRng(5),
    handler: async ({ characterId }) => {
      await gate;
      return { text: `${characterId}好`, usage: null };
    },
  });
  const s = 's-busy';

  const first = h.orch.startTurn({ sessionId: s, text: '第一句' });
  assert.equal(first.turnId, 't1');
  assert.equal(h.orch.isRunning(s), true);

  // 连续同步第二次调用必抛 busy
  let err = null;
  try {
    h.orch.startTurn({ sessionId: s, text: '第二句' });
  } catch (e) {
    err = e;
  }
  assert.ok(err);
  assert.equal(err.code, 'busy');
  assert.equal(h.orch.isRunning(s), true);

  release();
  await waitDone(h.orch, s);
  assert.equal(h.orch.isRunning(s), false);

  const second = h.orch.startTurn({ sessionId: s, text: '第三句' });
  assert.equal(second.turnId, 't2');
  await waitDone(h.orch, s);

  const rec = store.loadRecord(s).record;
  assert.deepEqual(rec.turns.map((t) => t.id), ['t1', 't2']);
  assert.deepEqual(rec.turns.map((t) => t.status), ['done', 'done']);
});

// ---------------------------------------------------------------------------
// 校验与截断
// ---------------------------------------------------------------------------

test('校验：bad_session / bad_request / 超长文本截到 2000 字 / now 注入', async () => {
  const fixedNow = '2026-12-17T00:00:00.000Z';
  const h = createHarness({ rng: makeRng(3), now: () => fixedNow });

  assert.throws(
    () => h.orch.startTurn({ sessionId: 'bad/id', text: 'hi' }),
    (e) => e.code === 'bad_session',
  );
  assert.throws(
    () => h.orch.startTurn({ sessionId: '', text: 'hi' }),
    (e) => e.code === 'bad_session',
  );
  assert.throws(
    () => h.orch.startTurn({ sessionId: 's-bad', text: '   ' }),
    (e) => e.code === 'bad_request',
  );
  assert.throws(
    () => h.orch.startTurn({ sessionId: 's-bad', text: 123 }),
    (e) => e.code === 'bad_request',
  );

  const s = 's-long';
  h.orch.startTurn({ sessionId: s, text: 'あ'.repeat(2500) });
  await waitDone(h.orch, s);
  const turn = store.loadRecord(s).record.turns[0];
  assert.equal(Array.from(turn.user.text).length, 2000);
  assert.equal(turn.user.at, fixedNow);
  assert.equal(turn.startedAt, fixedNow);
  assert.equal(turn.endedAt, fixedNow);
});

// ---------------------------------------------------------------------------
test('currentTurnId：空闲 null，运行中返回 turnId，结束后回到 null', async () => {
  let release;
  const gate = new Promise((resolve) => {
    release = resolve;
  });
  const h = createHarness({
    handler: async ({ characterId }) => {
      await gate;
      return { text: `${characterId}的台词`, usage: { inputTokens: 1, outputTokens: 1 } };
    },
  });
  const s = 's-current-turn';
  assert.equal(h.orch.currentTurnId(s), null);
  const { turnId } = h.orch.startTurn({ sessionId: s, text: '你好' });
  assert.equal(h.orch.currentTurnId(s), turnId);
  assert.equal(h.orch.isRunning(s), true);
  release();
  await waitDone(h.orch, s);
  assert.equal(h.orch.currentTurnId(s), null);
});

test('online：只让在线成员发言（顺序与记录只含在线者），两人都发言则不触发第 3 轮', async () => {
  const h = createHarness({ rng: makeRng(7) });
  const s = 's-online-two';
  h.orch.startTurn({ sessionId: s, text: '你好', online: ['kanade', 'ena'] });
  await waitDone(h.orch, s);
  const turn = store.loadRecord(s).record.turns[0];
  assert.equal(turn.status, 'done');
  assert.deepEqual(turn.rounds.map((r) => r.n), [1, 2]);
  for (const r of turn.rounds) {
    assert.deepEqual([...r.order].sort(), ['ena', 'kanade']);
    assert.equal(r.lines.length, 2);
  }
  assert.ok(h.calls.every((c) => ['kanade', 'ena'].includes(c.characterId)));
});

test('online：空数组/非数组 → bad_request；未知 id 被忽略；单人在线只跑 2 轮', async () => {
  const h = createHarness();
  assert.throws(() => h.orch.startTurn({ sessionId: 's-online-bad', text: 'hi', online: [] }), (e) => e.code === 'bad_request');
  assert.throws(() => h.orch.startTurn({ sessionId: 's-online-bad', text: 'hi', online: 'kanade' }), (e) => e.code === 'bad_request');
  const s = 's-online-unknown';
  h.orch.startTurn({ sessionId: s, text: 'hi', online: ['kanade', 'nobody'] });
  await waitDone(h.orch, s);
  const turn = store.loadRecord(s).record.turns[0];
  assert.equal(turn.status, 'done');
  assert.ok(turn.rounds.every((r) => r.order.join(',') === 'kanade'));
  assert.ok(h.calls.every((c) => c.characterId === 'kanade'));
  assert.equal(turn.rounds.length, 2, '单人只跑 Round 1/2，不触发第 3 轮');
});

test('online：三人在线且 Round 2 两人 PASS → 触发第 3 轮且候选只从在线者里选', async () => {
  const h = createHarness({
    rng: makeRng(11),
    handler: async ({ characterId }) => ({ text: characterId === 'kanade' ? '嗯。' : '[PASS]', usage: null }),
  });
  const s = 's-online-three';
  h.orch.startTurn({ sessionId: s, text: '……', online: ['kanade', 'ena', 'mizuki'] });
  await waitDone(h.orch, s);
  const turn = store.loadRecord(s).record.turns[0];
  assert.equal(turn.status, 'done');
  const r3 = turn.rounds.find((r) => r.n === 3);
  assert.ok(r3, '应触发第 3 轮');
  assert.ok(r3.order.length >= 1 && r3.order.length <= 2);
  assert.ok(r3.order.every((id) => ['kanade', 'ena', 'mizuki'].includes(id)));
  assert.ok(turn.rounds.every((r) => r.order.every((id) => id !== 'mafuyu')));
  assert.equal(turn.rounds.some((r) => r.n === 4), false);
});

test('crisisCare 设置：默认关闭不注入 [CARE] 规则；开启后 system 与指令含危机关怀', async () => {
  const off = createHarness({ rng: makeRng(5) });
  off.orch.startTurn({ sessionId: 's-care-off', text: '你好' });
  await waitDone(off.orch, 's-care-off');
  assert.equal(off.calls[0].messages[0].content.includes('[CARE]'), false);
  assert.equal(off.calls[0].messages[2].content.includes('[CARE]'), false);

  const on = createHarness({ rng: makeRng(5), getSettings: () => ({ crisisCare: true }) });
  on.orch.startTurn({ sessionId: 's-care-on', text: '你好' });
  await waitDone(on.orch, 's-care-on');
  assert.ok(on.calls[0].messages[0].content.includes('[CARE]'));
  assert.ok(on.calls[0].messages[2].content.includes('以 [CARE] 开头'));
});

// stopTurn / dispose
// ---------------------------------------------------------------------------

test('stopTurn：中止后不再发起下一位，turn 为 aborted/user', async () => {
  const h = createHarness({ rng: makeRng(9) });
  h.setHandler(
    ({ signal }) =>
      new Promise((resolve, reject) => {
        signal.addEventListener('abort', () => reject(new Error('aborted')), { once: true });
      }),
  );
  const s = 's-stop';
  h.orch.startTurn({ sessionId: s, text: '停下' });
  await waitFor(() => h.calls.length === 1);

  assert.equal(h.orch.stopTurn(s), true);
  await waitDone(h.orch, s);
  assert.equal(h.orch.stopTurn(s), false, '已结束再停止返回 false');

  assert.equal(h.calls.length, 1, '中止后不得再发起下一位');
  assert.equal(h.signals[0].aborted, true);

  const turn = store.loadRecord(s).record.turns[0];
  assert.equal(turn.status, 'aborted');
  assert.equal(turn.reason, 'user');
  assert.equal(typeof turn.endedAt, 'string');
  assert.equal(turn.rounds.length, 1);
  assert.equal(turn.rounds[0].lines.length, 0);

  const turnEvents = h.events.filter((e) => e.event === 'turn');
  assert.equal(turnEvents.length, 1);
  assert.deepEqual(turnEvents[0].payload, {
    sessionId: s,
    turnId: 't1',
    status: 'aborted',
    reason: 'user',
  });
  assert.equal(h.events.filter((e) => e.event === 'line').length, 0);
});

test('dispose：中止所有进行中的 turn（failed/error）', async () => {
  const h = createHarness({ rng: makeRng(10) });
  h.setHandler(
    ({ signal }) =>
      new Promise((resolve, reject) => {
        signal.addEventListener('abort', () => reject(new Error('aborted')), { once: true });
      }),
  );
  const s = 's-dispose';
  h.orch.startTurn({ sessionId: s, text: '你好' });
  await waitFor(() => h.calls.length === 1);

  h.orch.dispose();
  await waitDone(h.orch, s);
  assert.equal(h.calls.length, 1);
  const turn = store.loadRecord(s).record.turns[0];
  assert.equal(turn.status, 'failed');
  assert.equal(turn.reason, 'error');
});

// ---------------------------------------------------------------------------
// 超时
// ---------------------------------------------------------------------------

test('单次超时：记 error=TIMEOUT，连续 2 次 → failed/error，不挂起', async () => {
  const h = createHarness({ rng: makeRng(21), config: { perCallTimeoutMs: 25 } });
  h.setHandler(() => new Promise(() => {})); // 永不 resolve，也不监听 signal
  const s = 's-timeout-call';
  h.orch.startTurn({ sessionId: s, text: '在吗' });
  await waitDone(h.orch, s);

  assert.equal(h.calls.length, 2);
  assert.equal(h.signals.length, 2);
  assert.equal(h.signals[0].aborted, true);
  assert.equal(h.signals[1].aborted, true);

  const turn = store.loadRecord(s).record.turns[0];
  assert.equal(turn.status, 'failed');
  assert.equal(turn.reason, 'error');
  assert.equal(turn.rounds.length, 1);
  assert.equal(turn.rounds[0].lines.length, 2);
  for (const line of turn.rounds[0].lines) {
    assert.equal(line.error, 'TIMEOUT');
    assert.equal(line.text, '');
    assert.equal(line.pass, false);
    assert.equal(line.care, false);
    assert.equal(line.raw, null);
    assert.equal(line.usage, null);
    assert.equal(typeof line.ms, 'number');
    assert.ok(line.ms >= 20);
  }
  assert.equal(h.events.filter((e) => e.event === 'typing').length, 2);
  assert.equal(h.events.filter((e) => e.event === 'line').length, 0);
  assert.equal(h.events.filter((e) => e.event === 'turn').length, 1);
});

test('单次超时（callModel 监听 signal 并 reject）：仍记 TIMEOUT', async () => {
  const h = createHarness({ rng: makeRng(22), config: { perCallTimeoutMs: 20 } });
  h.setHandler(
    ({ signal }) =>
      new Promise((resolve, reject) => {
        signal.addEventListener('abort', () => reject(new Error('aborted')), { once: true });
      }),
  );
  const s = 's-timeout-call2';
  h.orch.startTurn({ sessionId: s, text: '在吗' });
  await waitDone(h.orch, s);

  const turn = store.loadRecord(s).record.turns[0];
  assert.equal(turn.status, 'failed');
  assert.equal(turn.reason, 'error');
  assert.equal(turn.rounds[0].lines.length, 2);
  assert.equal(turn.rounds[0].lines[0].error, 'TIMEOUT');
  assert.equal(turn.rounds[0].lines[1].error, 'TIMEOUT');
});

test('整轮超时：turnTimeoutMs 触发 failed/timeout，不再发起下一位', async () => {
  const h = createHarness({
    rng: makeRng(31),
    config: { turnTimeoutMs: 30, perCallTimeoutMs: 1000 },
  });
  h.setHandler(async ({ characterId }) => {
    await new Promise((r) => setTimeout(r, 60));
    return { text: `${characterId}好`, usage: null };
  });
  const s = 's-timeout-turn';
  h.orch.startTurn({ sessionId: s, text: '慢一点' });
  await waitDone(h.orch, s);

  assert.equal(h.calls.length, 1);
  const turn = store.loadRecord(s).record.turns[0];
  assert.equal(turn.status, 'failed');
  assert.equal(turn.reason, 'timeout');
  assert.equal(turn.rounds.length, 1);
  assert.equal(turn.rounds[0].lines.length, 1);
  // 单次调用现在按剩余整轮预算收紧超时：模型在整轮 deadline 处被 abort，记为 TIMEOUT
  assert.equal(turn.rounds[0].lines[0].error, 'TIMEOUT');

  const turnEvents = h.events.filter((e) => e.event === 'turn');
  assert.equal(turnEvents.length, 1);
  assert.equal(turnEvents[0].payload.status, 'failed');
  assert.equal(turnEvents[0].payload.reason, 'timeout');
});

// ---------------------------------------------------------------------------
// 失败阈值
// ---------------------------------------------------------------------------

test('失败阈值：连续 2 次失败中止（failed/error）', async () => {
  const h = createHarness({
    rng: makeRng(41),
    handler: async (args, idx) => ({
      text: '',
      usage: null,
      error: idx === 1 ? 'RATE_LIMIT' : 'AUTH',
    }),
  });
  const s = 's-fail-consec';
  h.orch.startTurn({ sessionId: s, text: '你好' });
  await waitDone(h.orch, s);

  assert.equal(h.calls.length, 2);
  const turn = store.loadRecord(s).record.turns[0];
  assert.equal(turn.status, 'failed');
  assert.equal(turn.reason, 'error');
  assert.deepEqual(
    turn.rounds[0].lines.map((l) => l.error),
    ['RATE_LIMIT', 'AUTH'],
  );
  assert.equal(turn.rounds[0].lines.every((l) => l.text === '' && l.usage === null), true);
  const turnEv = h.events.filter((e) => e.event === 'turn');
  assert.equal(turnEv.length, 1);
  assert.deepEqual(turnEv[0].payload, {
    sessionId: s,
    turnId: 't1',
    status: 'failed',
    reason: 'error',
  });
});

test('失败阈值：成功一次后连续失败计数清零', async () => {
  const plan = { 1: 'RATE_LIMIT', 3: 'NETWORK' };
  const h = createHarness({
    rng: makeRng(42),
    handler: async ({ characterId }, idx) => {
      if (plan[idx]) return { text: '', usage: null, error: plan[idx] };
      return { text: `${characterId}好`, usage: null };
    },
  });
  const s = 's-fail-reset';
  h.orch.startTurn({ sessionId: s, text: '继续' });
  await waitDone(h.orch, s);

  assert.equal(h.calls.length, 8, '未达阈值，跑完 2 轮');
  const turn = store.loadRecord(s).record.turns[0];
  assert.equal(turn.status, 'done');
  assert.equal(turn.reason, null);
  const errors = [];
  for (const r of turn.rounds) for (const l of r.lines) if (l.error) errors.push(l.error);
  assert.deepEqual(errors, ['RATE_LIMIT', 'NETWORK']);
});

test('失败阈值：本轮累计 3 次失败中止', async () => {
  const plan = { 1: 'RATE_LIMIT', 3: 'AUTH', 5: 'NETWORK' };
  const h = createHarness({
    rng: makeRng(45),
    handler: async ({ characterId }, idx) => {
      if (plan[idx]) return { text: '', usage: null, error: plan[idx] };
      return { text: `${characterId}好`, usage: null };
    },
  });
  const s = 's-fail-total';
  h.orch.startTurn({ sessionId: s, text: '继续' });
  await waitDone(h.orch, s);

  assert.equal(h.calls.length, 5);
  const turn = store.loadRecord(s).record.turns[0];
  assert.equal(turn.status, 'failed');
  assert.equal(turn.reason, 'error');
  assert.equal(turn.rounds.length, 2);
  assert.equal(turn.rounds[0].lines.length, 4);
  assert.equal(turn.rounds[1].lines.length, 1);
  assert.equal(turn.rounds[1].lines[0].error, 'NETWORK');
});

// ---------------------------------------------------------------------------
// usage
// ---------------------------------------------------------------------------

test('usage 落盘：保留额外键，缺失字段填 null', async () => {
  const usages = {
    kanade: { inputTokens: 5 },
    mafuyu: { inputTokens: 1, outputTokens: 2, cachedInputTokens: 3 },
    ena: null,
    mizuki: undefined,
  };
  const h = createHarness({
    rng: makeRng(51),
    handler: async ({ characterId }) => ({ text: `${characterId}好`, usage: usages[characterId] }),
  });
  const s = 's-usage';
  h.orch.startTurn({ sessionId: s, text: '用量' });
  await waitDone(h.orch, s);

  const turn = store.loadRecord(s).record.turns[0];
  assert.equal(turn.status, 'done');
  const bySpeaker = {};
  for (const r of turn.rounds) for (const l of r.lines) bySpeaker[l.speaker] = l.usage;
  assert.deepEqual(bySpeaker.kanade, { inputTokens: 5, outputTokens: null });
  assert.deepEqual(bySpeaker.mafuyu, { inputTokens: 1, outputTokens: 2, cachedInputTokens: 3 });
  assert.equal(bySpeaker.ena, null);
  assert.equal(bySpeaker.mizuki, null);
});

// ---------------------------------------------------------------------------
// finish 幂等
// ---------------------------------------------------------------------------

test('finish 幂等：收尾只生效一次，emit 抛错不影响锁释放', async () => {
  const events = [];
  const h = createHarness({
    rng: makeRng(61),
    emit: (event, payload) => {
      events.push({ event, payload });
      if (event === 'turn') throw new Error('transport down');
    },
    handler: async () => ({ text: '[CARE] 先别急，我在这里陪你。', usage: null }),
  });
  const s = 's-finish';
  h.orch.startTurn({ sessionId: s, text: '我很难受' });
  await waitDone(h.orch, s);

  assert.equal(h.orch.isRunning(s), false);
  const turnEvents = events.filter((e) => e.event === 'turn');
  assert.equal(turnEvents.length, 1);
  assert.equal(turnEvents[0].payload.status, 'done');
  const turn = store.loadRecord(s).record.turns[0];
  assert.equal(turn.status, 'done');
  assert.equal(turn.care, true);
  assert.equal(h.calls.length, 1);
});

// ---------------------------------------------------------------------------
// 记录对账 / 历史上下文
// ---------------------------------------------------------------------------

test('记录对账：旧 running turn 在启动新 turn 前转为 aborted/reload，旧台词进历史', async () => {
  const s = 's-reload';
  const old = store.newRecord(s, null);
  old.turns.push({
    id: 't1',
    status: 'running',
    reason: null,
    care: false,
    user: { text: '旧消息', at: '2026-12-16T00:00:00.000Z' },
    startedAt: '2026-12-16T00:00:00.000Z',
    endedAt: null,
    rounds: [
      {
        n: 1,
        order: ['kanade', 'mafuyu', 'ena', 'mizuki'],
        lines: [
          {
            speaker: 'kanade',
            style: STYLE_POOL[0],
            pass: false,
            care: false,
            text: '旧台词',
            raw: null,
            ms: 10,
            error: null,
            usage: null,
          },
        ],
      },
    ],
  });
  store.saveRecord(old);

  const h = createHarness({ rng: makeRng(71) });
  const ret = h.orch.startTurn({ sessionId: s, text: '新消息' });
  assert.equal(ret.turnId, 't2');
  await waitDone(h.orch, s);

  const rec = store.loadRecord(s).record;
  assert.equal(rec.turns.length, 2);
  assert.equal(rec.turns[0].status, 'aborted');
  assert.equal(rec.turns[0].reason, 'reload');
  assert.equal(typeof rec.turns[0].endedAt, 'string');
  assert.equal(rec.turns[1].id, 't2');
  assert.equal(rec.turns[1].status, 'done');

  const transcript = h.calls[0].messages[1].content;
  assert.ok(transcript.includes('旧台词'));
  assert.ok(transcript.includes('新消息'));
});

test('历史上下文只取之前 turn 最后 12 条成功台词（排除 pass / error 行）', async () => {
  const s = 's-history';
  const rec0 = store.newRecord(s, null);
  for (let i = 1; i <= 15; i++) {
    rec0.turns.push({
      id: `t${i}`,
      status: 'done',
      reason: null,
      care: false,
      user: { text: `问${i}`, at: '2026-12-16T00:00:00.000Z' },
      startedAt: '2026-12-16T00:00:00.000Z',
      endedAt: '2026-12-16T00:00:01.000Z',
      rounds: [
        {
          n: 1,
          order: ['kanade', 'mafuyu', 'ena'],
          lines: [
            {
              speaker: 'kanade',
              style: STYLE_POOL[0],
              pass: false,
              care: false,
              text: `旧-${String(i).padStart(2, '0')}`,
              raw: null,
              ms: 1,
              error: null,
              usage: null,
            },
            {
              speaker: 'mafuyu',
              style: STYLE_POOL[0],
              pass: true,
              care: false,
              text: '',
              raw: null,
              ms: 1,
              error: null,
              usage: null,
            },
            {
              speaker: 'ena',
              style: STYLE_POOL[0],
              pass: false,
              care: false,
              text: '',
              raw: null,
              ms: 1,
              error: 'AUTH',
              usage: null,
            },
          ],
        },
      ],
    });
  }
  store.saveRecord(rec0);

  const h = createHarness({ rng: makeRng(81) });
  h.orch.startTurn({ sessionId: s, text: '现在呢' });
  await waitDone(h.orch, s);

  const transcript = h.calls[0].messages[1].content;
  assert.ok(transcript.includes('旧-15'));
  assert.ok(transcript.includes('旧-04'));
  assert.equal(transcript.includes('旧-03'), false);
  assert.equal(transcript.includes('旧-01'), false);
  const turn = store.loadRecord(s).record.turns.at(-1);
  assert.equal(turn.id, 't16');
});

// ---------------------------------------------------------------------------
// P5：白Miku 群聊联动
// ---------------------------------------------------------------------------

test('mentionsMiku：别名表大小写不敏感命中，普通文本不误伤', () => {
  const positives = [
    '白Miku 你怎么看？',
    '白ミク在吗',
    '白初音呢',
    '初音未来',
    '初音',
    'MIKU',
    'miku~',
    'ミク',
    'Hatsune Miku',
    'hatsune',
  ];
  for (const text of positives) {
    assert.equal(mentionsMiku(text), true, text);
  }
  for (const text of ['今天好累', '', null, undefined, 123, 'Mafuyu 和 Kanade']) {
    assert.equal(mentionsMiku(text), false, String(text));
  }
});

test('P5：用户点名白Miku → 先公开插话（mikuLines + line round 0 + 进入 Round 1 transcript），四人继续回应', async () => {
  const mikuCalls = [];
  const mikuAgent = {
    async sayAndWait(input) {
      mikuCalls.push(input);
      return { text: '我在呢～', error: null };
    },
  };
  const h = createHarness({ rng: makeRng(42), mikuAgent });
  const s = 's-miku-mention';
  h.orch.startTurn({ sessionId: s, text: '白Miku 你怎么看？' });
  await waitDone(h.orch, s);

  assert.equal(mikuCalls.length, 1);
  assert.equal(mikuCalls[0].sessionId, s);
  assert.equal(mikuCalls[0].text, '白Miku 你怎么看？');
  assert.equal(mikuCalls[0].kind, 'public');
  assert.deepEqual(mikuCalls[0].context, { userText: '白Miku 你怎么看？', historyLines: [] });

  const turn = store.loadRecord(s).record.turns[0];
  assert.equal(turn.status, 'done');
  assert.equal(Array.isArray(turn.mikuLines), true);
  assert.equal(turn.mikuLines.length, 1);
  assert.equal(turn.mikuLines[0].speaker, 'miku');
  assert.equal(turn.mikuLines[0].text, '我在呢～');
  assert.equal(typeof turn.mikuLines[0].at, 'string');
  assert.equal(turn.rounds.length, 2);
  assert.equal(h.calls.length, 8);

  // line 事件：round 0 speaker miku 在第一位，随后才是四人的 8 条
  const lineEvents = h.events.filter((e) => e.event === 'line');
  assert.equal(lineEvents.length, 9);
  assert.equal(lineEvents[0].payload.round, 0);
  assert.equal(lineEvents[0].payload.turnId, 't1');
  assert.equal(lineEvents[0].payload.line.speaker, 'miku');
  assert.equal(lineEvents[0].payload.line.text, '我在呢～');
  assert.equal(lineEvents[0].payload.line.pass, false);
  assert.equal(lineEvents[0].payload.line.error, null);
  assert.equal(lineEvents[0].payload.line.style, '');
  assert.equal(typeof lineEvents[0].payload.line.ms, 'number');

  // Round 1 首个模型调用的 transcript 含 白Miku：我在呢～
  const transcript = h.calls[0].messages[1].content;
  assert.ok(transcript.includes('现在：\n用户：白Miku 你怎么看？\n白Miku：我在呢～'));
  // 后续 Round 2 仍能看到（turnLines 保留）
  assert.ok(h.calls[4].messages[1].content.includes('白Miku：我在呢～'));
});

test('P5：未提到白Miku / 未注入 mikuAgent → 不调用、turn 无 mikuLines、行为不变', async () => {
  let called = 0;
  const mikuAgent = {
    async sayAndWait() {
      called += 1;
      return { text: '不应该出现', error: null };
    },
  };
  const h = createHarness({ rng: makeRng(42), mikuAgent });
  const s = 's-miku-none';
  h.orch.startTurn({ sessionId: s, text: '今天好累' });
  await waitDone(h.orch, s);
  assert.equal(called, 0);
  const turn = store.loadRecord(s).record.turns[0];
  assert.equal('mikuLines' in turn, false);
  assert.equal(h.calls.length, 8);
  assert.equal(h.events.filter((e) => e.event === 'line').length, 8);
  assert.ok(h.calls.every((c) => !c.messages[1].content.includes('白Miku')));

  // 未注入 mikuAgent：点名也静默跳过，四人照常
  const h2 = createHarness({ rng: makeRng(42) });
  const s2 = 's-miku-noagent';
  h2.orch.startTurn({ sessionId: s2, text: '白Miku 在吗' });
  await waitDone(h2.orch, s2);
  const t2 = store.loadRecord(s2).record.turns[0];
  assert.equal(t2.status, 'done');
  assert.equal('mikuLines' in t2, false);
  assert.equal(h2.calls.length, 8);
});

test('P5：mikuAgent 抛错 / 返回 null / 超时 → 四人照常完成、无 mikuLines、不伪造台词', async () => {
  // 抛错
  {
    const h = createHarness({
      rng: makeRng(42),
      mikuAgent: {
        async sayAndWait() {
          throw new Error('boom');
        },
      },
    });
    const s = 's-miku-throw';
    h.orch.startTurn({ sessionId: s, text: 'miku 在吗' });
    await waitDone(h.orch, s);
    const turn = store.loadRecord(s).record.turns[0];
    assert.equal(turn.status, 'done');
    assert.equal('mikuLines' in turn, false);
    assert.equal(h.calls.length, 8);
    assert.equal(h.events.filter((e) => e.event === 'line' && e.payload.round === 0).length, 0);
    assert.ok(h.calls.every((c) => !c.messages[1].content.includes('白Miku')));
  }
  // 返回 { text: null, error }
  {
    const h = createHarness({
      rng: makeRng(42),
      mikuAgent: {
        async sayAndWait() {
          return { text: null, error: 'no_reply' };
        },
      },
    });
    const s = 's-miku-null';
    h.orch.startTurn({ sessionId: s, text: '初音在吗' });
    await waitDone(h.orch, s);
    const turn = store.loadRecord(s).record.turns[0];
    assert.equal(turn.status, 'done');
    assert.equal('mikuLines' in turn, false);
    assert.equal(h.calls.length, 8);
    assert.equal(h.events.filter((e) => e.event === 'line' && e.payload.round === 0).length, 0);
  }
  // 超时（注入 mikuTimeoutMs）
  {
    const h = createHarness({
      rng: makeRng(42),
      config: { mikuTimeoutMs: 20 },
      mikuAgent: { sayAndWait: () => new Promise(() => {}) },
    });
    const s = 's-miku-timeout';
    h.orch.startTurn({ sessionId: s, text: 'miku？' });
    await waitDone(h.orch, s);
    const turn = store.loadRecord(s).record.turns[0];
    assert.equal(turn.status, 'done');
    assert.equal('mikuLines' in turn, false);
    assert.equal(h.calls.length, 8);
    assert.equal(h.events.filter((e) => e.event === 'line' && e.payload.round === 0).length, 0);
  }
});

test('P5：历史 turn 的 mikuLines 进入下一轮 collectHistoryLines（在该 turn 的 rounds 台词之前）', async () => {
  const s = 's-miku-history';
  const rec = store.newRecord(s, null);
  rec.turns.push({
    id: 't1',
    status: 'done',
    reason: null,
    care: false,
    user: { text: '白Miku 在吗', at: '2026-12-16T00:00:00.000Z' },
    startedAt: '2026-12-16T00:00:00.000Z',
    endedAt: '2026-12-16T00:00:01.000Z',
    mikuLines: [{ speaker: 'miku', text: '我在呢～', at: '2026-12-16T00:00:00.500Z' }],
    rounds: [
      {
        n: 1,
        order: ['kanade'],
        lines: [
          {
            speaker: 'kanade',
            style: STYLE_POOL[0],
            pass: false,
            care: false,
            text: '旧台词',
            raw: null,
            ms: 1,
            error: null,
            usage: null,
          },
        ],
      },
    ],
  });
  store.saveRecord(rec);

  const calls = [];
  const mikuAgent = {
    async sayAndWait(input) {
      calls.push(input);
      return { text: '又说了一句', error: null };
    },
  };
  const h = createHarness({ rng: makeRng(42), mikuAgent });
  h.orch.startTurn({ sessionId: s, text: '白Miku 再说一句' });
  await waitDone(h.orch, s);

  assert.equal(calls.length, 1);
  assert.deepEqual(calls[0].context.historyLines, [
    { speaker: 'miku', text: '我在呢～' },
    { speaker: 'kanade', text: '旧台词' },
  ]);
  const transcript = h.calls[0].messages[1].content;
  assert.ok(transcript.includes('之前的对话：\n白Miku：我在呢～\n宵崎奏：旧台词'));
  assert.ok(transcript.includes('白Miku：又说了一句'));
});

/* ---------------- F-05：插话取消与整轮预算 ---------------- */

test('F-05：点名插话等待中 stop → 传给 sayAndWait 的 signal 立即中止，锁释放、turn=aborted/user、四人零调用', async () => {
  const calls = [];
  const mikuAgent = {
    sayAndWait(input) {
      calls.push(input);
      return new Promise(() => {}); // 模拟底层还没结束时调用方已不等它
    },
  };
  const h = createHarness({ rng: makeRng(42), mikuAgent });
  const s = 's-miku-stop';
  const startedAt = Date.now();
  h.orch.startTurn({ sessionId: s, text: '白Miku 你怎么看' });
  await waitFor(() => calls.length === 1);
  assert.ok(calls[0].signal && typeof calls[0].signal.addEventListener === 'function');
  assert.equal(calls[0].signal.aborted, false);
  assert.equal(h.orch.stopTurn(s), true);
  await waitDone(h.orch, s);
  assert.equal(calls[0].signal.aborted, true);
  assert.ok(Date.now() - startedAt < 500, 'stop 不应被 45s 的插话等待拖住');
  const turn = store.loadRecord(s).record.turns[0];
  assert.equal(turn.status, 'aborted');
  assert.equal(turn.reason, 'user');
  assert.equal('mikuLines' in turn, false);
  assert.equal(h.calls.length, 0, 'stop 后不应发起任何成员调用');
  assert.equal(h.events.filter((e) => e.event === 'line').length, 0);
});

test('F-05：插话超时 → 传给 sayAndWait 的 signal 被中止，编排继续四人轮次且无 round 0 幽灵台词', async () => {
  const calls = [];
  let lateResolve = null;
  const late = new Promise((resolve) => {
    lateResolve = resolve;
  });
  const mikuAgent = {
    sayAndWait(input) {
      calls.push(input);
      return late;
    },
  };
  const h = createHarness({ rng: makeRng(42), config: { mikuTimeoutMs: 20 }, mikuAgent });
  const s = 's-miku-timeout-abort';
  h.orch.startTurn({ sessionId: s, text: 'miku 在吗' });
  await waitDone(h.orch, s);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].signal.aborted, true, '超时后必须让底层插话任务可取消');
  const turn = store.loadRecord(s).record.turns[0];
  assert.equal(turn.status, 'done');
  assert.equal('mikuLines' in turn, false);
  assert.equal(h.calls.length, 8);
  assert.equal(h.events.filter((e) => e.event === 'line' && e.payload.round === 0).length, 0);
  // 底层迟到返回也不能再被编排器写入 turn（编排器已经不再持有它）
  lateResolve({ text: '迟到的幽灵台词', error: null });
  await new Promise((r) => setTimeout(r, 10));
  const after = store.loadRecord(s).record.turns[0];
  assert.equal('mikuLines' in after, false);
  assert.equal(JSON.stringify(after).includes('迟到的幽灵台词'), false);
});

test('F-05：整轮预算包含白Miku 插话耗时，单次模型调用按剩余预算收紧超时', async () => {
  const mikuAgent = {
    async sayAndWait() {
      await new Promise((r) => setTimeout(r, 200));
      return { text: '插话成功', error: null };
    },
  };
  const h = createHarness({
    rng: makeRng(42),
    config: { turnTimeoutMs: 800, mikuTimeoutMs: 2000, perCallTimeoutMs: 5000 },
    mikuAgent,
  });
  h.setHandler(async () => {
    await new Promise((r) => setTimeout(r, 3000));
    return { text: '太慢了', usage: null };
  });
  const s = 's-miku-total-deadline';
  const startedAt = Date.now();
  h.orch.startTurn({ sessionId: s, text: '白Miku 在吗' });
  await waitDone(h.orch, s);
  const elapsed = Date.now() - startedAt;
  const turn = store.loadRecord(s).record.turns[0];
  assert.equal(turn.status, 'failed');
  assert.equal(turn.reason, 'timeout');
  assert.equal(turn.mikuLines.length, 1, '插话本身完成了，应进入本轮记录');
  assert.equal(h.calls.length, 1, '只剩一次成员调用机会');
  assert.equal(h.signals[0].aborted, true, '单次调用应在整轮 deadline 处被中止');
  assert.ok(elapsed < 1800, `整轮应在预算附近结束（实际 ${elapsed}ms，旧实现会拖过 3 秒）`);
});

test('F-05：最后一次模型调用被整轮预算掐停 → failed/timeout，不能记成 done', async () => {
  const h = createHarness({
    rng: makeRng(42),
    config: { turnTimeoutMs: 160, perCallTimeoutMs: 5000, maxRounds: 1 },
  });
  h.setHandler(async ({ characterId }, callNo) => {
    if (callNo === 4) {
      await new Promise((r) => setTimeout(r, 1000));
      return { text: '迟到的末位台词', usage: null };
    }
    return { text: `${characterId}：好`, usage: null };
  });
  const s = 's-last-call-timeout';
  h.orch.startTurn({ sessionId: s, text: '快一点' });
  await waitDone(h.orch, s);
  const turn = store.loadRecord(s).record.turns[0];
  assert.equal(h.calls.length, 4, '四位成员各调用一次');
  assert.equal(turn.status, 'failed');
  assert.equal(turn.reason, 'timeout');
  assert.equal(turn.rounds.length, 1);
  assert.equal(turn.rounds[0].lines.length, 4);
  assert.equal(turn.rounds[0].lines[3].error, 'TIMEOUT');
  assert.equal(JSON.stringify(turn).includes('迟到的末位台词'), false);
  const turnEvents = h.events.filter((e) => e.event === 'turn');
  assert.equal(turnEvents.length, 1);
  assert.equal(turnEvents[0].payload.status, 'failed');
  assert.equal(turnEvents[0].payload.reason, 'timeout');
});
