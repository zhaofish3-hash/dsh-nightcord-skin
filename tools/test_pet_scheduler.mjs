/**
 * 桌宠调度器单测（纯 Node，不依赖 DSH / PIXI；已并入 tools/test_pet_scheduler.mjs）。
 * 用法：node --test tools/test_pet_scheduler.mjs
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  POOLS, INTERVALS, canSwitchDirectly, canFollow, pickFromPool, createScheduler,
} from '../plugin/src/pet/scheduler.js';

/** 固定种子 LCG，保证结果可复现 */
function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

const allNames = Object.values(POOLS).flat();
const durations = Object.fromEntries(allNames.map((n) => [n, 2600]));

test('规则：idle 可互相直切；happy14 与 normal04/cute12 禁止；sleep/shakehead 须完整淡出', () => {
  assert.equal(canSwitchDirectly('w-normal04-tilthead', 'w-normal15-tilthead'), true);
  assert.equal(canSwitchDirectly('w-normal04-tilthead', 'w-normal04-tilthead'), false);
  assert.equal(canFollow('w-happy14-glad', 'w-normal04-tilthead'), false);
  assert.equal(canFollow('w-happy14-glad', 'w-cute12-tilthead'), false);
  assert.equal(canFollow('w-normal15-nod', 'w-normal04-tilthead'), true);
  assert.equal(canFollow('w-happy14-glad', 'w-cool01-thumb'), false);
  assert.equal(canSwitchDirectly('w-adult15-sleep', 'w-normal15-tilthead'), false);
  assert.equal(canFollow('w-adult15-sleep', 'w-normal15-tilthead'), true);
  assert.equal(canFollow('w-normal15-shakehead', 'w-normal15-nod'), true);
  assert.equal(canSwitchDirectly('w-normal07-sigh', 'w-cute12-tilthead'), false);
  // pickFromPool 不会连续两次给同一个
  const rng = seeded(42);
  let prev = 'w-normal04-tilthead';
  for (let i = 0; i < 50; i++) {
    const pick = pickFromPool('idle', prev, rng);
    assert.notEqual(pick, prev);
    assert.ok(POOLS.idle.includes(pick));
    prev = pick;
  }
});

test('空闲起步：首个动作是 idle，且落在 8–20s 窗口内', () => {
  const s = createScheduler({ durations, rng: seeded(1) });
  s.start(0);
  let t = 0;
  let action = null;
  while (t <= 25000 && !action) { t += 100; action = s.tick(t); }
  assert.ok(action, '应当触发首个 idle');
  assert.equal(action.pool, 'idle');
  assert.ok(POOLS.idle.includes(action.name));
  assert.ok(t >= INTERVALS.idleMin && t <= INTERVALS.idleMax + 100);
});

test('忙期内不重复触发，复位完成后也不会立刻接下一个', () => {
  const s = createScheduler({ durations, rng: seeded(2) });
  s.start(0);
  let t = 0, first = null;
  while (t <= 25000 && !first) { t += 50; first = s.tick(t); }
  assert.ok(first);
  const readyAt = s.getState(t).current.readyAt;
  for (let x = t + 50; x < readyAt; x += 50) assert.equal(s.tick(x), null, `忙期 ${x} 不应触发`);
  assert.equal(s.tick(readyAt + 100), null, 'ready 后应等 idle 间隔，而不是立刻播');
});

test('长时间挂机：自动情绪出现，动作不重叠、不连续重复', () => {
  const s = createScheduler({ durations, rng: seeded(3) });
  s.start(0);
  const seen = [];
  let busyUntil = 0;
  for (let t = 0; t <= 120000; t += 100) {
    const a = s.tick(t);
    if (!a) continue;
    assert.ok(t >= busyUntil - 1, `t=${t} 不应在上一个动作复位前播放（busyUntil=${busyUntil}）`);
    busyUntil = s.getState(t).current.readyAt;
    seen.push({ t, ...a });
  }
  assert.ok(seen.some((a) => a.pool === 'idle'), '应有 idle');
  const emo = seen.filter((a) => ['positive', 'shy', 'negative'].includes(a.pool));
  assert.ok(emo.length >= 1, '120s 内应至少有一次自动情绪');
  for (let i = 1; i < seen.length; i++) assert.notEqual(seen[i].name, seen[i - 1].name);
});

test('久无交互 → 自动 sleep；持续交互则不会睡', () => {
  const s = createScheduler({ durations, rng: seeded(4) });
  s.start(0);
  const actions = [];
  for (let t = 0; t <= 200000; t += 100) {
    const a = s.tick(t);
    if (a) actions.push({ t, ...a });
  }
  const sleep = actions.find((a) => a.name === 'w-adult15-sleep');
  assert.ok(sleep, '180s 无交互后应出现 sleep');
  assert.ok(sleep.t >= INTERVALS.sleepAfter && sleep.t <= INTERVALS.sleepAfter + 20000);

  const s2 = createScheduler({ durations, rng: seeded(5) });
  s2.start(0);
  let slept = false;
  for (let t = 0; t <= 250000; t += 100) {
    if (t % 30000 === 0) s2.touch(t);
    const a = s2.tick(t);
    if (a?.name === 'w-adult15-sleep') { slept = true; break; }
  }
  assert.equal(slept, false, '每 30s 交互一次不应进入 sleep');
});

test('单击请求排队：不打断当前动作，复位后立即播放', () => {
  const s = createScheduler({ durations, rng: seeded(6) });
  s.start(0);
  let t = 0, first = null;
  while (t <= 25000 && !first) { t += 50; first = s.tick(t); }
  assert.ok(first);
  const readyAt = s.getState(t).current.readyAt;
  assert.equal(s.request('shy', null, t + 100), true);
  assert.equal(s.tick(t + 200), null, '当前动作未结束，不打断');
  const next = s.tick(readyAt + 1);
  assert.ok(next, '复位后应播放排队的情绪');
  assert.equal(next.pool, 'shy');
  assert.ok(POOLS.shy.includes(next.name));
});

test('双击 special 有冷却；shakehead 冷却更长', () => {
  const s = createScheduler({ durations, rng: seeded(7) });
  s.start(0);
  assert.equal(s.request('special', 'w-cool01-thumb', 1000), true);
  const a = s.tick(1000);
  assert.equal(a.name, 'w-cool01-thumb');
  const readyAt = s.getState(1000).current.readyAt;
  assert.equal(s.request('special', 'w-cool01-thumb', readyAt + 500), false, '10s 冷却内应拒绝');
  assert.equal(s.request('special', 'w-cool01-thumb', readyAt + 11000), true);
  assert.equal(s.request('special', 'w-normal15-shakehead', 5000), true);
  assert.equal(s.request('special', 'w-normal15-shakehead', 10000), false);
  assert.equal(s.request('special', 'w-normal15-shakehead', 26000), true);
});

test('sleep 复位后可继续正常 idle', () => {
  const s = createScheduler({ durations, rng: seeded(8) });
  s.start(0);
  let t = 0, sleep = null;
  while (t <= 200000 && !sleep) {
    t += 100;
    const a = s.tick(t);
    if (a?.name === 'w-adult15-sleep') sleep = a;
  }
  assert.ok(sleep);
  const readyAt = s.getState(t).current.readyAt;
  let next = null;
  for (let x = readyAt; x < readyAt + 25000 && !next; x += 100) next = s.tick(x);
  assert.ok(next, 'sleep 复位后应能继续 idle');
  assert.equal(next.pool, 'idle');
});

test('时钟一致性：start/tick/touch 同一基准时，不会一挂载就 sleep', () => {
  const s = createScheduler({ durations, rng: seeded(9) });
  const base = 5000; // 任意起点（模拟页面已打开一段时间）
  s.start(base);
  for (let t = base; t <= base + 5000; t += 16) {
    assert.equal(s.tick(t), null, '前 5 秒不应触发任何动作（含 sleep）');
  }
});

