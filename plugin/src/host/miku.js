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
