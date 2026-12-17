/**
 * Nightcord 夜聊室 · 白Miku 通道骨架（v1.2 P3）
 *
 * 职责：
 *  - createMikuHub()：按 sessionId 路由的白Miku 事件总线（独立于夜聊 orchestrator 的 hub）。
 *    事件名与 payload 先定死，P4 的独立 agent 回复直接通过 hub.say / hub.state 推送：
 *      · miku-say   { text, kind: 'public' | 'private', at, pending?: boolean }
 *      · miku-state { thinking: boolean }
 *  - validateMikuSay()：POST /miku/say 的请求体校验（sessionId 合法、text 非空且 ≤ 2000 字）。
 *
 * 路由注册仍在 routes.js 的 nightcordEnabled 分组内（与夜聊路由同组、默认鉴权）。
 */

export const MIKU_EVENT_SAY = 'miku-say';
export const MIKU_EVENT_STATE = 'miku-state';
export const MIKU_MAX_TEXT = 2000;
/** 私聊上下文里携带的夜聊室公开台词条数上限 */
export const MIKU_HISTORY_LIMIT = 12;

/** 总结意图：动词 + 对象（或短句「总结一下 / 总结吧」等） */
const SUMMARY_VERB_RE = /总结|汇总|整理/;
const SUMMARY_OBJECT_RE = /聊天|夜聊|对话|记录|今天|这次|本次|知识库|会话|内容/;
const SUMMARY_SHORT_RE = /(?:总结|汇总|整理)(?:一下|下|吧|呗)*[。.!！~～\s]*$/;

/**
 * 判断私聊文本是否是「总结本次夜聊」意图（v1.2 P6）。
 * 规则：文本 ≤ 60 字且含「总结/汇总/整理」，并且
 *   ① 含「聊天/夜聊/对话/记录/今天/这次/本次/知识库/会话/内容」之一；或
 *   ② 是短句（≤ 12 字）以「总结一下 / 总结下 / 总结吧 / 总结」等收尾。
 * 超过 60 字的长文本（例如粘贴的聊天记录）不当作指令。
 * @param {unknown} text
 * @returns {boolean}
 */
export function isSummaryIntent(text) {
  if (typeof text !== 'string') return false;
  const t = text.trim();
  if (!t || t.length > 60) return false;
  if (!SUMMARY_VERB_RE.test(t)) return false;
  if (SUMMARY_OBJECT_RE.test(t)) return true;
  return t.length <= 12 && SUMMARY_SHORT_RE.test(t);
}

/**
 * 白Miku 别名表（P5 群聊点名触发）。匹配时整体转小写，中文语境不要求词边界。
 * 说明：`白miku` / `白ミク` 等较长别名已被 `miku` / `ミク` 覆盖，保留是为了表达完整意图。
 */
export const MIKU_ALIASES = Object.freeze([
  '白miku',
  '白ミク',
  '白初音',
  '初音未来',
  '初音',
  'miku',
  'ミク',
  'hatsune',
]);

/**
 * 判断用户文本是否提到白Miku（大小写不敏感子串匹配）。
 * @param {unknown} text
 * @returns {boolean}
 */
export function mentionsMiku(text) {
  if (typeof text !== 'string' || !text) return false;
  const src = text.toLowerCase();
  for (const alias of MIKU_ALIASES) {
    if (src.includes(alias)) return true;
  }
  return false;
}

/**
 * 从夜聊记录里按时间顺序整理最近 N 条公开台词（历史 rounds 成功行 + 各 turn 的 mikuLines）。
 * 用于私聊气泡的上下文（白Miku 能看到夜聊室公开对话，但私聊不写入 record）。
 * @param {any} record
 * @param {number} [limit]
 * @returns {Array<{ speaker: string, text: string }>}
 */
export function collectPublicHistoryLines(record, limit = MIKU_HISTORY_LIMIT) {
  const out = [];
  const turns = record && Array.isArray(record.turns) ? record.turns : [];
  for (const t of turns) {
    if (!t || typeof t !== 'object') continue;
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
  const n = Number.isFinite(Number(limit)) && Number(limit) > 0 ? Math.floor(Number(limit)) : MIKU_HISTORY_LIMIT;
  return out.length > n ? out.slice(-n) : out;
}

/**
 * 创建白Miku 事件 hub：emit 按 sessionId 路由给订阅者，剥离 sessionId 并加全局递增 seq。
 * @returns {{
 *   emit: (event: string, payload: any) => void,
 *   say: (sessionId: string, opts?: any) => void,
 *   state: (sessionId: string, thinking: boolean) => void,
 *   subscribe: (sessionId: string, send: Function) => Function,
 *   currentSeq: () => number,
 *   nextSeq: () => number,
 *   closeAll: () => void,
 * }}
 */
export function createMikuHub() {
  /** @type {Map<string, Set<Function>>} */
  const subs = new Map();
  let seq = 0;

  function emit(event, payload) {
    const sessionId = payload && typeof payload === 'object' ? payload.sessionId : null;
    const n = ++seq;
    if (!sessionId) return;
    const set = subs.get(sessionId);
    if (!set || set.size === 0) return;
    const out = { ...payload, seq: n };
    delete out.sessionId;
    for (const send of [...set]) {
      try {
        send(event, out);
      } catch {
        // 单个订阅者异常不影响其它连接
      }
    }
  }

  return {
    emit,
    /** 推一条白Miku 气泡台词（P4 agent 回复 / P5 群聊被点名时调用） */
    say(sessionId, opts) {
      const o = opts && typeof opts === 'object' ? opts : {};
      const payload = {
        sessionId,
        text: String(o.text == null ? '' : o.text),
        kind: o.kind === 'public' ? 'public' : 'private',
        at: typeof o.at === 'string' && o.at ? o.at : new Date().toISOString(),
      };
      if (o.pending === true) payload.pending = true;
      if (o.system === true) payload.system = true;
      emit(MIKU_EVENT_SAY, payload);
    },
    /** 推思考态（气泡显示「…」） */
    state(sessionId, thinking) {
      emit(MIKU_EVENT_STATE, { sessionId, thinking: !!thinking });
    },
    subscribe(sessionId, send) {
      if (!sessionId || typeof send !== 'function') return () => {};
      if (!subs.has(sessionId)) subs.set(sessionId, new Set());
      subs.get(sessionId).add(send);
      let active = true;
      return () => {
        if (!active) return;
        active = false;
        const set = subs.get(sessionId);
        if (!set) return;
        set.delete(send);
        if (set.size === 0) subs.delete(sessionId);
      };
    },
    currentSeq() {
      return seq;
    },
    nextSeq() {
      seq += 1;
      return seq;
    },
    closeAll() {
      subs.clear();
    },
  };
}

/**
 * 校验 POST /miku/say 请求体。
 * @param {any} body
 * @param {(id: any) => boolean} validateSessionId
 * @returns {{ ok: true, sessionId: string, text: string } | { ok: false, error: string, message: string }}
 */
export function validateMikuSay(body, validateSessionId) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, error: 'bad_request', message: '请求体必须是 JSON 对象' };
  }
  const check = typeof validateSessionId === 'function' ? validateSessionId : () => false;
  if (!check(body.sessionId)) {
    return { ok: false, error: 'bad_session', message: 'sessionId 非法' };
  }
  if (typeof body.text !== 'string' || !body.text.trim()) {
    return { ok: false, error: 'bad_request', message: 'text 不能为空' };
  }
  if (body.text.length > MIKU_MAX_TEXT) {
    return { ok: false, error: 'bad_request', message: `text 不能超过 ${MIKU_MAX_TEXT} 字` };
  }
  return { ok: true, sessionId: body.sessionId, text: body.text };
}
