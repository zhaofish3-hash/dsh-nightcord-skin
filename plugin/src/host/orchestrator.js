/**
 * Nightcord 夜聊室 · 严格串行编排器（T04）
 *
 * 一个用户回合 = 一次严格串行的多轮多角色调用：
 *   取锁/建 turn → Round 1 洗牌逐人调用 → Round 2 洗牌（轻约束）逐人调用 →
 *   （必要时）Round 3 ≤2 人各 1 次 → 收尾落盘。
 * 不碰 HTTP/SSE（经 emit 回调转交 T05）、不直接调模型（经注入的 callModel）。
 * 随机性只走注入的 rng，时间只走注入的 now / Date.now（超时判定）。
 */
import { CHARACTERS } from './cards.js';
import {
  buildMessages,
  parseReply,
  truncateLine,
  pickStyle,
  matchAddressed,
} from './prompt.js';
import { mentionsMiku } from './miku.js';

const MAX_ROUNDS = 3;
const CARE_LIMIT = 300;
const PER_CALL_TIMEOUT_MS = 20000;
const TURN_TIMEOUT_MS = 90000;
const MIKU_INSERT_TIMEOUT_MS = 45000;
const MAX_CONSECUTIVE_FAILS = 2;
const MAX_TOTAL_FAILS = 3;
const HISTORY_TAIL_LINES = 12;
const PURPOSE = 'nightcord-chat';
const MAX_USER_TEXT = 2000;
const PLUGIN_ID = 'dsh-skin-nightcord-at-25';

const CLOSING_QUOTES = new Set(['」', '』', '”', '"', "'", '’']);

function codedError(code) {
  return Object.assign(new Error(code), { code });
}

/**
 * 给异步步骤加超时：返回 { timedOut } | { aborted } | { value } | { error }，永不抛出。
 * signal 中止时立刻 resolve（调用方据此快速收尾）；onTimeout 用于取消底层任务。
 */
function withTimeout(promise, ms, signal, onTimeout) {
  return new Promise((resolve) => {
    let settled = false;
    let timer = null;
    const cleanup = () => {
      if (timer !== null) {
        clearTimeout(timer);
        timer = null;
      }
      if (signal) signal.removeEventListener('abort', onAbort);
    };
    const finish = (outcome) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(outcome);
    };
    const onAbort = () => finish({ aborted: true });
    if (signal) {
      if (signal.aborted) {
        resolve({ aborted: true });
        return;
      }
      signal.addEventListener('abort', onAbort, { once: true });
    }
    timer = setTimeout(() => {
      if (settled) return;
      try {
        if (typeof onTimeout === 'function') onTimeout();
      } catch {
        // ignore
      }
      finish({ timedOut: true });
    }, ms);
    if (timer && typeof timer.unref === 'function') timer.unref();
    Promise.resolve(promise).then(
      (value) => {
        finish({ timedOut: false, value });
      },
      (error) => {
        finish({ timedOut: false, error });
      },
    );
  });
}

/** Fisher–Yates 洗牌，只消费 rng() */
function shuffle(items, rng) {
  const arr = items.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const v = Number(rng());
    const r = Number.isFinite(v) ? Math.floor(v * (i + 1)) : 0;
    const j = Math.min(i, Math.max(0, r));
    if (j !== i) {
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
  }
  return arr;
}

function makeLine({ speaker, style, pass, care, text, raw, ms, error, usage }) {
  return { speaker, style, pass, care, text, raw, ms, error, usage };
}

function normalizeUsage(usage) {
  if (usage == null || typeof usage !== 'object') return null;
  const out = { ...usage };
  if (out.inputTokens === undefined) out.inputTokens = null;
  if (out.outputTokens === undefined) out.outputTokens = null;
  return out;
}

/** 取末尾字符是否为问号（先去掉尾部空白与闭引号） */
function endsWithQuestion(text) {
  let s = String(text ?? '').trim();
  while (s.length > 0) {
    const last = s[s.length - 1];
    if (/\s/.test(last) || CLOSING_QUOTES.has(last)) {
      s = s.slice(0, -1);
      continue;
    }
    break;
  }
  if (!s) return false;
  const c = s[s.length - 1];
  return c === '?' || c === '？';
}

/** 之前所有 turn 的成功台词（pass=false && error=null && text 非空）+ 公开的 mikuLines，取最后 12 条 */
function collectHistoryLines(record, currentTurn) {
  const out = [];
  for (const t of record.turns) {
    if (!t || t === currentTurn) continue;
    if (Array.isArray(t.mikuLines)) {
      for (const l of t.mikuLines) {
        if (l && typeof l.text === 'string' && l.text !== '') {
          out.push({ speaker: typeof l.speaker === 'string' && l.speaker ? l.speaker : 'miku', text: l.text });
        }
      }
    }
    if (!Array.isArray(t.rounds)) continue;
    for (const r of t.rounds) {
      if (!r || !Array.isArray(r.lines)) continue;
      for (const l of r.lines) {
        if (l && !l.pass && l.error == null && typeof l.text === 'string' && l.text !== '') {
          out.push({ speaker: l.speaker, text: l.text });
        }
      }
    }
  }
  return out.length > HISTORY_TAIL_LINES ? out.slice(-HISTORY_TAIL_LINES) : out;
}

/** 把客户端原始指纹归一化为哈希指纹；已是哈希指纹则原样返回 */
function normalizeFingerprint(store, fingerprint) {
  if (fingerprint == null || typeof fingerprint !== 'object') return null;
  if (Object.prototype.hasOwnProperty.call(fingerprint, 'firstUserTextHash')) return fingerprint;
  if (store && typeof store.fingerprintOf === 'function') {
    return store.fingerprintOf({
      firstUserText: fingerprint.firstUserText,
      sessionCreatedAt: fingerprint.sessionCreatedAt,
    });
  }
  return fingerprint;
}

/**
 * 创建编排器实例。
 * @param {{ store: any, callModel: Function, emit?: Function, rng?: () => number, now?: () => string, config?: any, mikuAgent?: any }} deps
 * @returns {{ startTurn: Function, stopTurn: Function, isRunning: Function, dispose: Function }}
 */
export function createOrchestrator({
  store,
  callModel,
  emit,
  rng = Math.random,
  now = () => new Date().toISOString(),
  config = {},
  mikuAgent = null,
  getSettings = () => ({}),
} = {}) {
  if (!store) throw new Error('store is required');
  if (typeof callModel !== 'function') throw new Error('callModel is required');

  const perCallTimeoutMs =
    Number.isFinite(config.perCallTimeoutMs) && config.perCallTimeoutMs > 0
      ? config.perCallTimeoutMs
      : PER_CALL_TIMEOUT_MS;
  const turnTimeoutMs =
    Number.isFinite(config.turnTimeoutMs) && config.turnTimeoutMs > 0
      ? config.turnTimeoutMs
      : TURN_TIMEOUT_MS;
  const mikuTimeoutMs =
    Number.isFinite(config.mikuTimeoutMs) && config.mikuTimeoutMs > 0
      ? config.mikuTimeoutMs
      : MIKU_INSERT_TIMEOUT_MS;
  const rawMaxRounds = Number(config.maxRounds ?? MAX_ROUNDS);
  const maxRounds = Number.isFinite(rawMaxRounds)
    ? Math.min(MAX_ROUNDS, Math.max(1, Math.floor(rawMaxRounds)))
    : MAX_ROUNDS;

  /** sessionId → { controller, turnId, done } */
  const locks = new Map();

  function safeEmit(eventName, payload) {
    if (typeof emit !== 'function') return;
    try {
      emit(eventName, payload);
    } catch {
      // 传输层异常不得影响编排
    }
  }

  /**
   * 单次模型调用：emit typing 已由调用方发；本函数负责组合信号、超时与结果归一化。
   * 返回 { text, usage, ms } | { error, ms } | { aborted: true, ms }
   */
  async function callModelOnce({ characterId, style, round, messages, controller, sessionId, turnId, timeoutMs }) {
    const started = Date.now();
    const callTimeoutMs = Number.isFinite(timeoutMs) && timeoutMs > 0
      ? Math.min(perCallTimeoutMs, timeoutMs)
      : perCallTimeoutMs;
    const callController = new AbortController();
    let timeoutFired = false;
    let abortResolve = null;
    const abortPromise = new Promise((resolve) => {
      abortResolve = resolve;
    });

    const onCallAbort = () => abortResolve({ aborted: true });
    if (callController.signal.aborted) onCallAbort();
    else callController.signal.addEventListener('abort', onCallAbort, { once: true });

    const onParentAbort = () => {
      try {
        callController.abort(controller.signal.reason ?? 'abort');
      } catch {
        callController.abort();
      }
    };
    if (controller.signal.aborted) onParentAbort();
    else controller.signal.addEventListener('abort', onParentAbort, { once: true });

    const timer = setTimeout(() => {
      timeoutFired = true;
      try {
        callController.abort('timeout');
      } catch {
        callController.abort();
      }
    }, callTimeoutMs);

    const meta = { sessionId, turnId, round, style, purpose: PURPOSE };
    const modelPromise = Promise.resolve()
      .then(() => callModel({ characterId, messages, signal: callController.signal, meta }))
      .then(
        (res) => ({ kind: 'ok', res }),
        (err) => ({ kind: 'throw', err }),
      );

    let outcome;
    try {
      outcome = await Promise.race([modelPromise, abortPromise]);
    } finally {
      clearTimeout(timer);
      controller.signal.removeEventListener('abort', onParentAbort);
      callController.signal.removeEventListener('abort', onCallAbort);
    }
    const ms = Math.max(0, Date.now() - started);

    if (outcome && outcome.aborted) {
      if (controller.signal.aborted) return { aborted: true, ms };
      return { error: 'TIMEOUT', ms };
    }
    if (outcome.kind === 'throw') {
      if (controller.signal.aborted) return { aborted: true, ms };
      if (timeoutFired) return { error: 'TIMEOUT', ms };
      return { error: 'UNKNOWN', ms };
    }
    const res = outcome.res;
    if (res == null || typeof res !== 'object') return { error: 'UNKNOWN', ms };
    if (res.error != null && res.error !== '' && res.error !== false) {
      return { error: String(res.error), ms };
    }
    return {
      text: typeof res.text === 'string' ? res.text : String(res.text ?? ''),
      usage: res.usage ?? null,
      ms,
    };
  }

  /** 第 3 轮候选（≤2 人，去重、排除提问者、随机顺序）；不触发返回 [] */
  function pickRound3Candidates(turn, activeIds = null) {
    const r2 = turn.rounds.find((r) => r && r.n === 2);
    if (!r2) return [];
    const allIds = Array.isArray(activeIds) && activeIds.length > 0
      ? activeIds
      : CHARACTERS.map((c) => c.id);
    const lines = Array.isArray(r2.lines) ? r2.lines : [];
    const successLines = lines.filter((l) => l && !l.pass && l.error == null && l.text);
    // a：本轮至少 2 个在线成员没产出成功台词（4 人时等价于 successLines < 3；在线人少时按比例收紧）
    const a = successLines.length <= allIds.length - 2;
    const last = successLines.length > 0 ? successLines[successLines.length - 1] : null;

    let b = false;
    let named = [];
    if (last) {
      named = matchAddressed(last.text, { exclude: [last.speaker] }).filter((id) => allIds.includes(id));
      b = endsWithQuestion(last.text) && (named.length > 0 || !/[你您大家]/.test(last.text));
    }
    if (!a && !b) return [];

    const passed = r2.order.filter((id) =>
      lines.some((l) => l && l.speaker === id && l.pass === true),
    );
    const successSpeakers = new Set(successLines.map((l) => l.speaker));

    let cand = [];
    if (b && named.length > 0) {
      // 仅 b 点名，或 a∧b：先取被点名者，a 时用 PASS 者补足到 2
      cand = named.slice();
      if (a) {
        for (const id of passed) {
          if (cand.length >= 2) break;
          if (!cand.includes(id)) cand.push(id);
        }
      }
    } else if (a) {
      // 仅 a：PASS 者随机至多 2 人；无 PASS 则 Round 2 未成功发言者随机至多 2 人
      if (passed.length > 0) {
        cand = shuffle(passed, rng).slice(0, 2);
      } else {
        const silent = allIds.filter((id) => !successSpeakers.has(id));
        cand = shuffle(silent, rng).slice(0, 2);
      }
    } else if (b) {
      // 仅 b 未点名：Round 2 未成功发言者随机至多 2 人；为空则除提问者外随机 1 人
      const questioner = last.speaker;
      const silent = allIds.filter((id) => !successSpeakers.has(id) && id !== questioner);
      if (silent.length > 0) {
        cand = shuffle(silent, rng).slice(0, 2);
      } else {
        const others = allIds.filter((id) => id !== questioner);
        cand = shuffle(others, rng).slice(0, 1);
      }
    }

    const questioner = last ? last.speaker : null;
    const dedup = [];
    for (const id of cand) {
      if (id && id !== questioner && !dedup.includes(id)) dedup.push(id);
    }
    const limited = dedup.slice(0, 2);
    if (limited.length === 0) return [];
    return shuffle(limited, rng);
  }

  /**
   * 后台执行完整回合（严格串行）。任何路径都经 finish 收尾。
   */
  async function executeTurn(state) {
    const { sessionId, record, turn, controller, finish, activeIds } = state;
    const turnId = turn.id;
    const historyLines = collectHistoryLines(record, turn);
    let crisisCare = false;
    try {
      const live = typeof getSettings === 'function' ? getSettings() : null;
      crisisCare = !!(live && live.crisisCare === true);
    } catch {
      crisisCare = false;
    }
    const turnLines = [];
    const prevStyle = new Map();
    let consecutiveFails = 0;
    let totalFails = 0;
    let turnDeadline = Date.now() + turnTimeoutMs;

    const abortOutcome = () => {
      if (controller.signal.reason === 'user') finish('aborted', 'user');
      else finish('failed', 'error');
    };

    const canProceed = () => {
      if (state.finished) return false;
      if (controller.signal.aborted) {
        abortOutcome();
        return false;
      }
      if (Date.now() >= turnDeadline) {
        finish('failed', 'timeout');
        return false;
      }
      return true;
    };

    const runRound = async (n, order) => {
      const roundObj = { n, order: [...order], lines: [] };
      turn.rounds.push(roundObj);
      store.saveRecord(record);

      for (const speaker of order) {
        if (!canProceed()) return false;

        safeEmit('typing', { sessionId, speaker });

        const style = pickStyle(rng, prevStyle.get(speaker));
        prevStyle.set(speaker, style);

        const { messages } = buildMessages({
          characterId: speaker,
          style,
          userText: turn.user.text,
          historyLines,
          turnLines,
          round: n,
          crisisCare,
        });

        // 单次调用也要守住整轮预算：剩余时间不足 20s 时按剩余时间超时
        const remainingForCall = turnDeadline - Date.now();
        if (remainingForCall <= 0) {
          finish('failed', 'timeout');
          return false;
        }
        const budgetBound = remainingForCall <= perCallTimeoutMs;
        const res = await callModelOnce({
          characterId: speaker,
          style,
          round: n,
          messages,
          controller,
          sessionId,
          turnId,
          timeoutMs: remainingForCall,
        });

        if (state.finished) return false;
        if (res.aborted || controller.signal.aborted) {
          abortOutcome();
          return false;
        }

        const ms = res.ms;

        // 单次失败
        if (res.error) {
          const line = makeLine({
            speaker,
            style,
            pass: false,
            care: false,
            text: '',
            raw: null,
            ms,
            error: res.error,
            usage: null,
          });
          roundObj.lines.push(line);
          store.saveRecord(record);
          // 这次 TIMEOUT 是被整轮预算夹短的：无论是否最后一位，都按整轮超时收尾，不能记成 done
          if (res.error === 'TIMEOUT' && budgetBound) {
            finish('failed', 'timeout');
            return false;
          }
          consecutiveFails++;
          totalFails++;
          if (consecutiveFails >= MAX_CONSECUTIVE_FAILS || totalFails >= MAX_TOTAL_FAILS) {
            finish('failed', 'error');
            return false;
          }
          continue;
        }

        // 成功：清零连续失败计数
        consecutiveFails = 0;
        const usage = normalizeUsage(res.usage);
        const parsed = parseReply(res.text);

        if (parsed.kind === 'pass') {
          const line = makeLine({
            speaker,
            style,
            pass: true,
            care: false,
            text: '',
            raw: null,
            ms,
            error: null,
            usage,
          });
          roundObj.lines.push(line);
          store.saveRecord(record);
          continue;
        }

        if (parsed.kind === 'care') {
          const text = truncateLine(parsed.text, CARE_LIMIT);
          let raw = parsed.raw ?? null;
          if (raw == null && text !== parsed.text) raw = String(res.text ?? '').trim();
          const line = makeLine({
            speaker,
            style,
            pass: false,
            care: true,
            text,
            raw,
            ms,
            error: null,
            usage,
          });
          roundObj.lines.push(line);
          turnLines.push({ speaker, text });
          store.saveRecord(record);
          safeEmit('line', { sessionId, turnId, round: n, line });
          safeEmit('care', { sessionId, turnId });
          turn.care = true;
          finish('done', null);
          return false;
        }

        const text = parsed.text;
        const line = makeLine({
          speaker,
          style,
          pass: false,
          care: false,
          text,
          raw: parsed.raw ?? null,
          ms,
          error: null,
          usage,
        });
        roundObj.lines.push(line);
        turnLines.push({ speaker, text });
        store.saveRecord(record);
        safeEmit('line', { sessionId, turnId, round: n, line });
      }

      return true;
    };

    try {
      const ids = activeIds;

      // P5：用户点名白Miku → 先让她公开插话（气泡 + turn.mikuLines + 本轮 turnLines），失败/超时静默跳过
      if (mentionsMiku(turn.user.text) && mikuAgent && typeof mikuAgent.sayAndWait === 'function') {
        const mikuStarted = Date.now();
        let mikuText = '';
        const mikuController = new AbortController();
        const onParentAbort = () => {
          try {
            mikuController.abort(controller.signal.reason ?? 'abort');
          } catch {
            mikuController.abort();
          }
        };
        if (controller.signal.aborted) onParentAbort();
        else controller.signal.addEventListener('abort', onParentAbort, { once: true });
        try {
          if (!canProceed()) return;
          const remainingMs = turnDeadline - Date.now();
          const mikuWaitMs = Math.max(1, Math.min(mikuTimeoutMs, remainingMs));
          const waited = await withTimeout(
            Promise.resolve().then(() => mikuAgent.sayAndWait({
              sessionId,
              text: turn.user.text,
              kind: 'public',
              context: { userText: turn.user.text, historyLines: historyLines.slice() },
              signal: mikuController.signal,
            })),
            mikuWaitMs,
            controller.signal,
            () => {
              try {
                mikuController.abort('timeout');
              } catch {
                mikuController.abort();
              }
            },
          );
          if (state.finished) return;
          if (waited.aborted || controller.signal.aborted) {
            abortOutcome();
            return;
          }
          if (controller.signal.aborted) {
            abortOutcome();
            return;
          }
          if (waited.timedOut) {
            try { console.warn(`[${PLUGIN_ID}] 白Miku 公开插话超时，跳过本次插话`); } catch { /* ignore */ }
          } else if (waited.error) {
            try { console.warn(`[${PLUGIN_ID}] 白Miku 公开插话失败，跳过本次插话`, waited.error); } catch { /* ignore */ }
          } else {
            const res = waited.value;
            if (res && typeof res.text === 'string' && res.text.trim()) {
              mikuText = res.text.trim();
            } else if (res && res.error) {
              try { console.warn(`[${PLUGIN_ID}] 白Miku 公开插话未拿到文本（${res.error}），跳过本次插话`); } catch { /* ignore */ }
            }
          }
        } catch (err) {
          try { console.warn(`[${PLUGIN_ID}] 白Miku 公开插话异常，跳过本次插话`, err); } catch { /* ignore */ }
        } finally {
          controller.signal.removeEventListener('abort', onParentAbort);
        }
        if (mikuText) {
          const mikuMs = Math.max(0, Date.now() - mikuStarted);
          turn.mikuLines = [{ speaker: 'miku', text: mikuText, at: now() }];
          turnLines.push({ speaker: 'miku', text: mikuText });
          try {
            store.saveRecord(record);
          } catch {
            // 落盘失败不阻塞四人对话
          }
          safeEmit('line', {
            sessionId,
            turnId,
            round: 0,
            line: {
              speaker: 'miku',
              style: '',
              pass: false,
              care: false,
              text: mikuText,
              raw: null,
              ms: mikuMs,
              error: null,
              usage: null,
            },
          });
        }
        // 白Miku 插话耗时计入整轮预算，不再重置 turnDeadline
      }

      // Round 1：无约束洗牌（只含在线成员）
      const order1 = shuffle(ids, rng);
      if (!(await runRound(1, order1))) return;

      // Round 2：轻约束（首位 ≠ R1 首位 且 末位 ≠ R1 末位），冲突重洗一次，仍冲突接受；单人时跳过约束
      if (maxRounds >= 2) {
        let order2 = shuffle(ids, rng);
        if (
          ids.length >= 2 &&
          (order2[0] === order1[0] ||
            order2[order2.length - 1] === order1[order1.length - 1])
        ) {
          order2 = shuffle(ids, rng);
        }
        if (!(await runRound(2, order2))) return;
      }

      // Round 3：仅 Round 2 正常跑完且 maxRounds >= 3 时判定；每人 1 次后直接结束
      if (maxRounds >= 3) {
        const cand = pickRound3Candidates(turn, ids);
        if (cand.length > 0) {
          if (!(await runRound(3, cand))) return;
        }
      }

      finish('done', null);
    } catch {
      finish('failed', 'error');
    } finally {
      if (!state.finished) finish('failed', 'error');
    }
  }

  /**
   * 同步完成校验、取锁、载入/对账记录、建 turn 并落盘，随后后台异步跑完整回合。
   * @param {{ sessionId: string, text: string, fingerprint?: any }} input
   * @returns {{ turnId: string }}
   */
  function startTurn({ sessionId, text, fingerprint, online } = {}) {
    if (!store.validateSessionId(sessionId)) throw codedError('bad_session');
    if (typeof text !== 'string') throw codedError('bad_request');
    let cleanText = text.trim();
    if (!cleanText) throw codedError('bad_request');
    const chars = Array.from(cleanText);
    if (chars.length > MAX_USER_TEXT) cleanText = chars.slice(0, MAX_USER_TEXT).join('');
    if (locks.has(sessionId)) throw codedError('busy');

    // 在线成员（侧栏开关）：不传 = 全员在线；传了就必须至少 1 人且只保留合法角色
    const allIds = CHARACTERS.map((c) => c.id);
    let activeIds = allIds;
    if (online !== undefined && online !== null) {
      if (!Array.isArray(online)) throw codedError('bad_request');
      const wanted = new Set(online.map((x) => String(x)));
      activeIds = allIds.filter((id) => wanted.has(id));
      if (activeIds.length === 0) throw codedError('bad_request');
    }

    const fp = normalizeFingerprint(store, fingerprint);
    const loaded = store.loadRecord(sessionId);
    const reconciled = store.reconcileFingerprint(loaded.record, fp, sessionId);
    const record = reconciled.record;

    let maxSuffix = 0;
    for (const t of record.turns) {
      const m = t && typeof t.id === 'string' ? /^t(\d+)$/.exec(t.id) : null;
      if (m) {
        const n = parseInt(m[1], 10);
        if (Number.isFinite(n) && n > maxSuffix) maxSuffix = n;
      }
    }
    const turnId = `t${maxSuffix + 1}`;

    const turn = {
      id: turnId,
      status: 'running',
      reason: null,
      care: false,
      user: { text: cleanText, at: now() },
      startedAt: now(),
      endedAt: null,
      rounds: [],
    };
    record.turns.push(turn);
    store.saveRecord(record);

    const controller = new AbortController();
    const state = {
      sessionId,
      record,
      turn,
      controller,
      activeIds,
      finished: false,
      finish: null,
    };

    // 收尾：幂等，只生效一次
    const finish = (status, reason) => {
      if (state.finished) return;
      state.finished = true;
      const finalReason = reason ?? null;
      turn.status = status;
      turn.reason = finalReason;
      turn.endedAt = now();
      try {
        store.pruneTurns(record);
        store.saveRecord(record);
      } catch {
        // 落盘失败不阻塞收尾与锁释放
      }
      safeEmit('turn', { sessionId, turnId, status, reason: finalReason });
      const current = locks.get(sessionId);
      if (current && current.turnId === turnId) locks.delete(sessionId);
    };
    state.finish = finish;

    const lock = { controller, turnId, done: null };
    locks.set(sessionId, lock);

    const done = Promise.resolve()
      .then(() => executeTurn(state))
      .catch(() => {
        finish('failed', 'error');
      })
      .finally(() => {
        if (!state.finished) finish('failed', 'error');
      });
    lock.done = done;

    return { turnId };
  }

  function stopTurn(sessionId) {
    const lock = locks.get(sessionId);
    if (!lock) return false;
    try {
      lock.controller.abort('user');
    } catch {
      // 忽略 abort 异常
    }
    return true;
  }

  function isRunning(sessionId) {
    return locks.has(sessionId);
  }

  /** 该会话当前运行中的 turnId；空闲返回 null（供 GET /record 区分「活着的 running」与「崩溃残留的 running」） */
  function currentTurnId(sessionId) {
    const lock = locks.get(sessionId);
    return lock ? lock.turnId : null;
  }

  function dispose() {
    for (const lock of locks.values()) {
      try {
        lock.controller.abort('dispose');
      } catch {
        // 忽略 abort 异常
      }
    }
  }

  return { startTurn, stopTurn, isRunning, currentTurnId, dispose };
}
