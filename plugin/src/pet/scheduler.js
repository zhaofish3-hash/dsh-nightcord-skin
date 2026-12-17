/**
 * 动作池 + 调度器（纯逻辑，无 DOM / 无 PIXI，可在 Node 里直接单测）。
 *
 * 规则来源：evidence/miku-motion-selection.json 的 transition 段 + M0 实测。
 *   - idle 池三个动作可互相直接切换；idle 轮换间隔 8–20s（从上一个动作复位完成算）
 *   - 情绪 / 特殊动作播完必须先淡回中位并静置 ≥0.5s（fade + settle），才能播下一个
 *   - 禁止相邻组合：happy14-glad ↔ cool01-thumb、cool01-thumb ↔ normal15-tilthead、
 *     normal07-sigh ↔ cute12-tilthead、happy14 家族 ↔ normal04 / cute12 家族
 *   - sleep / shakehead 必须先完整淡出再静置（HARD_RESET），不能与任何动作直接互切
 *   - special 池：自动 thumb 低频（90–180s），用户显式触发有冷却；久无交互自动 sleep
 *
 * 修复（M1 遗留）：
 *   旧版 canSwitchDirectly 用「家族必须完全相同」判断，把 idle 池内 normal04 ↔ normal15
 *   也判成禁止，叠加 `lastMotion ?? pick` 的首帧自比，导致 M1 实际从未播过任何动作。
 *   现按证据改为只禁止 happy14 ↔ normal04 / cute12，并拆出 canFollow（复位后）语义。
 */

export const POOLS = {
  idle: ['w-normal04-tilthead', 'w-normal15-tilthead', 'w-cute12-tilthead'],
  positive: ['w-normal15-greeting', 'w-normal15-nod', 'w-normal04-relief', 'w-happy14-glad'],
  shy: ['w-normal15-shy', 'w-normal04-blushed'],
  negative: ['w-normal08-sad', 'w-normal07-sigh'],
  special: ['w-adult15-sleep', 'w-cool01-thumb', 'w-normal15-shakehead'],
};

/** 需要拉长 fade 到 1.0s 的动作（物理甩动风险 + 睡眠需完全淡出） */
export const LONG_FADE = new Set([
  'w-cool01-thumb', 'w-happy14-glad', 'w-adult15-sleep', 'w-normal07-sigh',
]);

/** 时间参数（毫秒） */
export const INTERVALS = {
  idleMin: 8000,
  idleMax: 20000,
  toEmotion: 4000,
  special: 60000,
  /** 动作播完后的静置时长（fade 之后再等这么久） */
  settle: 500,
  /** 自动情绪间隔（复位完成后算） */
  emotionMin: 35000,
  emotionMax: 70000,
  /** 自动 special（thumb）间隔 */
  specialAutoMin: 90000,
  specialAutoMax: 180000,
  /** 用户显式触发 special（双击）的冷却 */
  specialExplicitCooldown: 10000,
  /** 拖拽反馈 shakehead 的冷却 */
  shakeheadCooldown: 20000,
  /** 无交互多久后自动 sleep */
  sleepAfter: 180000,
};

/** 动作的淡出时长（毫秒） */
export function fadeFor(name) {
  return LONG_FADE.has(name) ? 1000 : 500;
}

/** 姿态家族：w-normal04-tilthead → normal04 */
export function familyOf(name) {
  const m = /^w-([a-z]+\d*)-/.exec(name ?? '');
  return m ? m[1] : '';
}

/** 禁止相邻出现的组合（对称） */
const FORBIDDEN_PAIRS = [
  ['w-happy14-glad', 'w-cool01-thumb'],
  ['w-cool01-thumb', 'w-normal15-tilthead'],
  ['w-normal07-sigh', 'w-cute12-tilthead'],
];

/** 必须先完整淡出 + 静置，不能与任何动作直接切换 */
const HARD_RESET = new Set(['w-adult15-sleep', 'w-normal15-shakehead']);

/** 跨家族禁止：happy14 的 ParamLegLZ 固定为 7，与 normal04 / cute12（0）切换会滑腿 */
const FAMILY_BLOCK = [['happy14', 'normal04'], ['happy14', 'cute12']];

function isForbiddenPair(a, b) {
  return FORBIDDEN_PAIRS.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
}

function isFamilyBlocked(a, b) {
  const fa = familyOf(a);
  const fb = familyOf(b);
  return FAMILY_BLOCK.some(([x, y]) => (fa === x && fb === y) || (fa === y && fb === x));
}

/**
 * 动作进行中能否直接切到下一个（会打断当前动作）。
 * sleep / shakehead 与任何动作都不允许直接切换（必须先完整淡出 + 静置）。
 */
export function canSwitchDirectly(from, to) {
  if (!from) return true;
  if (from === to) return false;
  if (HARD_RESET.has(from) || HARD_RESET.has(to)) return false;
  if (isForbiddenPair(from, to)) return false;
  if (isFamilyBlocked(from, to)) return false;
  return true;
}

/**
 * 当前动作已经走完「播完 → fade → 静置 0.5s」后，能否接下一个。
 * 与 canSwitchDirectly 的区别：sleep / shakehead 已经完整淡出并复位，之后可接任意动作。
 */
export function canFollow(from, to) {
  if (!from) return true;
  if (from === to) return false;
  if (HARD_RESET.has(from) || HARD_RESET.has(to)) return true;
  if (isForbiddenPair(from, to)) return false;
  if (isFamilyBlocked(from, to)) return false;
  return true;
}

/** 从池里挑一个可接在 lastMotion 后面的动作 */
export function pickFromPool(pool, lastMotion, rng = Math.random) {
  const names = POOLS[pool] ?? [];
  const allowed = names.filter((n) => canFollow(lastMotion, n));
  const list = allowed.length ? allowed : names.filter((n) => n !== lastMotion);
  if (!list.length) return names[0] ?? null;
  const i = Math.min(list.length - 1, Math.floor(rng() * list.length));
  return list[i];
}

/** 自动情绪池权重：positive 0.5 / shy 0.3 / negative 0.2 */
const AUTO_POOLS = [
  ['positive', 0.5],
  ['shy', 0.3],
  ['negative', 0.2],
];

/**
 * 创建调度器。
 *
 * @param {object} [options]
 * @param {Record<string, number>} [options.durations] 动作时长表（毫秒）
 * @param {() => number} [options.rng] 随机数源（测试可注入固定种子）
 */
export function createScheduler(options = {}) {
  const { durations = {}, rng = Math.random } = options;
  const rand = (min, max) => min + rng() * (max - min);
  const range = ([min, max]) => rand(min, max);

  let started = false;
  /** 正在播放 / 复位的动作；null 表示 ready */
  let current = null;
  let lastMotion = null;
  let lastPool = null;
  let nextIdleAt = 0;
  let nextEmotionAt = 0;
  let nextSpecialAt = 0;
  let lastInteractionAt = 0;
  let lastSleepAt = -Infinity;
  let lastSpecialAt = -Infinity;
  let lastShakeheadAt = -Infinity;
  /** 用户触发、等当前动作复位后再播的请求（最多 1 个，新的覆盖旧的） */
  let pending = null;

  function start(now) {
    if (started) return;
    started = true;
    lastInteractionAt = now;
    nextIdleAt = now + range([INTERVALS.idleMin, INTERVALS.idleMax]);
    nextEmotionAt = now + range([INTERVALS.emotionMin, INTERVALS.emotionMax]);
    nextSpecialAt = now + range([INTERVALS.specialAutoMin, INTERVALS.specialAutoMax]);
  }

  function play(pool, name, now) {
    const dur = durations[name] ?? 2800;
    const readyAt = now + dur + fadeFor(name) + INTERVALS.settle;
    current = { pool, name, startedAt: now, motionEndsAt: now + dur, readyAt };
    lastMotion = name;
    lastPool = pool;
    // 任何动作复位后，下一个 idle 在 8–20s 后
    nextIdleAt = readyAt + range([INTERVALS.idleMin, INTERVALS.idleMax]);
    if (pool !== 'idle') {
      // 情绪 / 特殊动作之后，自动情绪顺延
      nextEmotionAt = readyAt + range([INTERVALS.emotionMin, INTERVALS.emotionMax]);
    }
    if (pool === 'special') {
      lastSpecialAt = now;
      nextSpecialAt = readyAt + range([INTERVALS.specialAutoMin, INTERVALS.specialAutoMax]);
    }
    return { pool, name };
  }

  function pickAutoPool() {
    let x = rng();
    for (const [pool, weight] of AUTO_POOLS) {
      if (x < weight) return pool;
      x -= weight;
    }
    return 'positive';
  }

  /**
   * 推进调度。now 为毫秒时间戳（同一时间基准即可）。
   * @param {number} now
   * @returns {{pool:string,name:string}|null} 需要立即播放的动作
   */
  function tick(now) {
    if (!started) start(now);
    if (current) {
      if (now < current.readyAt) return null;
      current = null;
    }

    // 1) 用户触发的请求优先
    if (pending) {
      const req = pending;
      pending = null;
      const name = req.name ?? pickFromPool(req.pool, lastMotion, rng);
      if (name) return play(req.pool, name, now);
    }

    // 2) 长时间无交互 → 睡眠
    if (
      now - lastInteractionAt >= INTERVALS.sleepAfter
      && now - lastSleepAt >= INTERVALS.sleepAfter
    ) {
      lastSleepAt = now;
      lastInteractionAt = now; // 睡完重新计时
      return play('special', 'w-adult15-sleep', now);
    }

    // 3) 自动 special（低频 thumb）
    if (now >= nextSpecialAt) {
      if (canFollow(lastMotion, 'w-cool01-thumb')) {
        return play('special', 'w-cool01-thumb', now);
      }
      nextSpecialAt = now + 15000; // 被禁止组合挡住，15s 后再试
    }

    // 4) 自动情绪
    if (now >= nextEmotionAt) {
      const pool = pickAutoPool();
      const name = pickFromPool(pool, lastMotion, rng);
      if (name) return play(pool, name, now);
      nextEmotionAt = now + 10000;
    }

    // 5) idle 轮换
    if (now >= nextIdleAt) {
      const name = pickFromPool('idle', lastMotion, rng);
      if (name) return play('idle', name, now);
      nextIdleAt = now + range([INTERVALS.idleMin, INTERVALS.idleMax]);
    }

    return null;
  }

  /** 用户交互：重置无操作计时（拖拽、点击等） */
  function touch(now) {
    lastInteractionAt = now;
  }

  /**
   * 用户触发的情绪请求（单击 / 双击 / 拖拽反馈）。
   * 不打断当前动作，排队到当前动作复位后播放。
   * @returns {boolean} 是否被接受（冷却中会被拒绝）
   */
  function request(pool, name, now) {
    touch(now);
    if (pool === 'special') {
      if (name === 'w-normal15-shakehead') {
        if (now - lastShakeheadAt < INTERVALS.shakeheadCooldown) return false;
        lastShakeheadAt = now;
      } else if (now - lastSpecialAt < INTERVALS.specialExplicitCooldown) {
        return false;
      }
    }
    pending = { pool, name: name ?? null };
    return true;
  }

  /** 调试 / 测试用状态快照 */
  function getState(now) {
    return {
      started,
      current,
      lastMotion,
      lastPool,
      pending,
      nextIdleAt,
      nextEmotionAt,
      nextSpecialAt,
      lastInteractionAt,
      lastSleepAt,
      lastSpecialAt,
      lastShakeheadAt,
      ready: !current || (now !== undefined && now >= current.readyAt),
    };
  }

  return { start, tick, touch, request, getState };
}
