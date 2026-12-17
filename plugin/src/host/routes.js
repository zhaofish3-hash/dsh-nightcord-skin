/**
 * Nightcord 夜聊室 · 宿主路由与模型调用（T05）
 *
 * 职责：
 *  - createHub()：编排器事件 → 按 sessionId 路由的 SSE 事件总线（加 seq、剥离 sessionId）。
 *  - registerRoutes(ctx, deps)：注册夜聊/白Miku/用户资料本地路由（全部默认鉴权，不设 anonymous）。
 *  - resolveModel / createCallModel：解析模型路由并用 ctx.llm.stream 调一次模型。
 *
 * 所有宿主 API 均以 docs/tasks/notes/T00-spike.md 记录的签名实现；任何一步失败都降级，
 * 不向上抛异常（apply 层另有总 try/catch）。
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readSettings, patchSettings, effectiveConfig } from './settings.js';
import { createMikuHub, validateMikuSay, collectPublicHistoryLines, isSummaryIntent, MIKU_HISTORY_LIMIT } from './miku.js';
import { readMemory } from './miku-memory.js';

const ROUTE_PREFIX = '/nightcord-at-25';
/** 桌宠模型资源路由（与 plugin/src/pet/PetView.js 的 ROUTE 对应） */
const PET_ROUTE = '/white-miku-pet';
/** 桌宠模型目录：plugin/lib/assets/model（不内联，由本路由从磁盘读取） */
const PET_MODEL_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'lib', 'assets', 'model');
const PET_ASSET_TYPES = {
  '.moc3': 'application/octet-stream',
  '.png': 'image/png',
  '.json': 'application/json; charset=utf-8',
  '.physics3': 'application/json; charset=utf-8',
};
const TEMPERATURE = 0.9;
const MAX_TOKENS = 320;
const PURPOSE = 'nightcord-chat';
const BODY_LIMIT = 16 * 1024;
const PING_INTERVAL_MS = 15000;

/* ---------------- HTTP 小工具 ---------------- */

function json(res, status, payload) {
  try {
    if (res.writableEnded) return;
    const body = JSON.stringify(payload);
    res.writeHead(status, {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    });
    res.end(body);
  } catch {
    // 响应已关闭则忽略
  }
}

function errorBody(code, message) {
  return { error: code, message: message || code };
}

/** 读取 JSON body；超过上限 / 非法 JSON 返回 null */
function readJson(req, limit = BODY_LIMIT) {
  return new Promise((resolve) => {
    let size = 0;
    let done = false;
    const chunks = [];
    const finish = (value) => {
      if (done) return;
      done = true;
      resolve(value);
    };
    try {
      req.on('data', (chunk) => {
        const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk));
        size += buf.length;
        if (size > limit) {
          finish(null);
          try {
            req.destroy();
          } catch {
            // ignore
          }
          return;
        }
        chunks.push(buf);
      });
      req.on('end', () => {
        if (chunks.length === 0) return finish({});
        try {
          finish(JSON.parse(Buffer.concat(chunks).toString('utf8')));
        } catch {
          finish(null);
        }
      });
      req.on('error', () => finish(null));
    } catch {
      finish(null);
    }
  });
}

function methodOf(req) {
  return String((req && req.method) || 'GET').toUpperCase();
}

function queryOf(req) {
  try {
    const url = new URL(String(req.url || '/'), 'http://localhost');
    return url.searchParams;
  } catch {
    return new URLSearchParams();
  }
}

function safeGet(ctx, name) {
  try {
    if (typeof ctx.get === 'function') {
      const value = ctx.get(name);
      if (value !== undefined) return value;
    }
  } catch {
    // ignore
  }
  try {
    return ctx[name];
  } catch {
    return undefined;
  }
}

/**
 * 读取宿主登录账号资料（ctx.get('deepseekAccount').lastProfile.profile.value）。
 * 只取 name / avatarUrl，绝不透传 token / contact / id；未登录或异常返回 null。
 * @param {any} ctx
 * @returns {{ name: string, avatarUrl: string } | null}
 */
export function readAccountProfile(ctx) {
  try {
    const account = safeGet(ctx, 'deepseekAccount');
    const last = account && account.lastProfile;
    const profile = last && last.profile;
    const value = profile && profile.value;
    if (!value || typeof value !== 'object') return null;
    const name = typeof value.name === 'string' ? value.name : '';
    const avatarUrl = typeof value.avatarUrl === 'string' ? value.avatarUrl : '';
    if (!name && !avatarUrl) return null;
    return { name, avatarUrl };
  } catch {
    return null;
  }
}

/* ---------------- 事件总线 ---------------- */

/**
 * 创建事件 hub：orchestrator 的 emit 直接传 hub.emit。
 * payload 必须带 sessionId（T04 保证）；按 sessionId 路由给订阅者，剥离 sessionId 并加全局递增 seq。
 * @returns {{ emit: Function, subscribe: Function, currentSeq: Function, nextSeq: Function, closeAll: Function }}
 */
export function createHub() {
  /** @type {Map<string, Set<Function>>} */
  const subs = new Map();
  let seq = 0;

  return {
    emit(event, payload) {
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

/* ---------------- 模型路由与调用 ---------------- */

/**
 * 解析模型路由：① config 显式 provider/model → ② agentDefaultModel.currentSelection() → ③ null。
 * 每次 turn 开始解析一次，不缓存过期值。
 * @param {any} ctx
 * @param {any} [config]
 * @returns {{ provider: string, model: string, reasoningEffort?: string } | null}
 */
export function resolveModel(ctx, config = {}) {
  if (config && typeof config.provider === 'string' && config.provider && typeof config.model === 'string' && config.model) {
    const route = { provider: config.provider, model: config.model };
    if (typeof config.reasoningEffort === 'string' && config.reasoningEffort) {
      route.reasoningEffort = config.reasoningEffort;
    }
    return route;
  }
  try {
    const svc = safeGet(ctx, 'agentDefaultModel');
    const selection = svc && typeof svc.currentSelection === 'function' ? svc.currentSelection() : null;
    if (selection && typeof selection.provider === 'string' && selection.provider && typeof selection.model === 'string' && selection.model) {
      const route = { provider: selection.provider, model: selection.model };
      if (typeof selection.reasoningEffort === 'string' && selection.reasoningEffort) {
        route.reasoningEffort = selection.reasoningEffort;
      }
      return route;
    }
  } catch {
    // 服务不可用视为没有默认模型
  }
  return null;
}

/** 把适配器 failure.code 映射成对外错误码 */
export function mapFailure(code) {
  const c = String(code == null ? '' : code).toUpperCase();
  if (c === 'RATE_LIMIT') return 'RATE_LIMIT';
  if (c === 'AUTH' || c === 'INVALID_CREDENTIAL' || c === 'MISSING_CREDENTIAL') return 'AUTH';
  if (c === 'QUOTA' || c === 'ACCOUNT_QUOTA') return 'QUOTA';
  if (c === 'CONTEXT_WINDOW_EXCEEDED') return 'CONTEXT';
  if (c === 'NO_ADAPTER' || c === 'UNKNOWN_MODEL' || c === 'MODEL_UNSUPPORTED') return 'NO_MODEL';
  if (c === 'UNSUPPORTED_REASONING_EFFORT' || c === 'UNSUPPORTED_OPTION' || c === 'INVALID_REQUEST') return 'BAD_OPTION';
  if (c === 'EMPTY_RESPONSE' || c === 'INVALID_RESPONSE' || c === 'MALFORMED_RESPONSE') return 'BAD_RESPONSE';
  if (c === 'TIMEOUT') return 'TIMEOUT';
  if (c === 'ABORTED') return 'ABORTED';
  return 'NETWORK';
}

function isTimeoutReason(reason) {
  if (reason === 'timeout' || reason === 'TimeoutError') return true;
  if (reason && typeof reason === 'object' && (reason.name === 'TimeoutError' || reason.code === 'TIMEOUT')) return true;
  return false;
}

/**
 * 创建 callModel 闭包（由 index.js 注入 orchestrator）。
 * callModel({ characterId, messages, signal, meta }) → Promise<{ text, usage, error? }>，永不抛出。
 * @param {any} ctx
 * @param {{ config?: any }} [opts]
 */
export function createCallModel(ctx, { config = {} } = {}) {
  return async function callModel({ characterId, messages, signal, meta } = {}) {
    try {
      const route = resolveModel(ctx, config);
      if (!route) return { text: '', usage: null, error: 'NO_MODEL' };

      // reasoning 压到最低档（模型不支持 reasoning 元数据时静默省略）
      let reasoningEffort = route.reasoningEffort;
      if (!reasoningEffort) {
        try {
          const llm = safeGet(ctx, 'llm');
          if (llm && typeof llm.resolveModelInfo === 'function') {
            const info = await llm.resolveModelInfo(route.provider, route.model, signal);
            const first = info && info.reasoning && Array.isArray(info.reasoning.efforts)
              ? info.reasoning.efforts[0]
              : null;
            if (first && typeof first.id === 'string' && first.id) reasoningEffort = first.id;
            else if (typeof first === 'string' && first) reasoningEffort = first;
          }
        } catch {
          // 无 reasoning 元数据：省略字段
        }
      }

      const list = Array.isArray(messages) ? messages : [];
      const systemParts = list
        .filter((m) => m && m.role === 'system' && typeof m.content === 'string' && m.content)
        .map((m) => m.content);
      const system = systemParts.length > 0 ? systemParts.join('\n\n') : undefined;
      // DSH LLM 的 messages 要求 content 为 ContentBlock[]（如 [{type:'text',text}]），
      // 直接传字符串会被适配器拒绝（INVALID_REQUEST/UNSUPPORTED_CONTENT）；这里统一转成块格式。
      const chatMessages = list
        .filter((m) => m && m.role !== 'system')
        .map((m) => ({
          role: m.role || 'user',
          content: Array.isArray(m.content)
            ? m.content
            : [{ type: 'text', text: String(m.content == null ? '' : m.content) }],
        }));

      const options = {
        provider: route.provider,
        model: route.model,
        ...(system ? { system } : {}),
        messages: chatMessages,
        temperature: TEMPERATURE,
        maxTokens: MAX_TOKENS,
        ...(reasoningEffort ? { reasoningEffort } : {}),
        ...(meta && meta.sessionId ? { sessionId: meta.sessionId } : {}),
        purpose: PURPOSE,
        ...(signal ? { signal } : {}),
      };

      let text = '';
      let usage = null;
      let finish = null;
      const llm = safeGet(ctx, 'llm');
      if (!llm || typeof llm.stream !== 'function') {
        return { text: '', usage: null, error: 'NO_MODEL' };
      }
      for await (const chunk of llm.stream(options)) {
        if (!chunk || typeof chunk !== 'object') continue;
        if (chunk.type === 'text-delta') {
          if (typeof chunk.text === 'string') text += chunk.text;
        } else if (chunk.type === 'usage') {
          usage = chunk.usage ?? null;
        } else if (chunk.type === 'finish') {
          finish = chunk.reason ?? null;
        }
      }

      if (finish && typeof finish === 'object') {
        const kind = finish.kind;
        if (kind === 'error') {
          const failure = finish.failure || {};
          try {
            console.warn(
              '[dsh-skin-nightcord-at-25] 模型调用失败：',
              failure.code || 'UNKNOWN',
              failure.message || '',
            );
          } catch { /* ignore */ }
          return { text: '', usage, error: mapFailure(failure.code) };
        }
        if (kind === 'aborted') {
          const timedOut = !!(signal && signal.aborted && isTimeoutReason(signal.reason));
          return { text: '', usage, error: timedOut ? 'TIMEOUT' : 'ABORTED' };
        }
      }
      return { text, usage };
    } catch (err) {
      const reason = signal && signal.aborted ? signal.reason : null;
      if (signal && signal.aborted) {
        return { text: '', usage: null, error: isTimeoutReason(reason) ? 'TIMEOUT' : 'ABORTED' };
      }
      void characterId;
      void err;
      return { text: '', usage: null, error: 'UNKNOWN' };
    }
  };
}

/* ---------------- 路由注册 ---------------- */

function sseResponse(request, sessionId, hub, orchestrator) {
  const encoder = new TextEncoder();
  let cleanup = () => {};

  const stream = new ReadableStream({
    start(controller) {
      let closed = false;
      let timer = null;
      let unsubscribe = () => {};

      const write = (event, data) => {
        if (closed) return;
        try {
          const id = data && data.seq !== undefined ? data.seq : hub.currentSeq ? hub.currentSeq() : 0;
          controller.enqueue(
            encoder.encode(`id: ${id}\nevent: ${event}\ndata: ${JSON.stringify(data)}\n\n`),
          );
        } catch {
          // 流已关闭
        }
      };

      const close = () => {
        if (closed) return;
        closed = true;
        if (timer !== null) {
          clearInterval(timer);
          timer = null;
        }
        try {
          unsubscribe();
        } catch {
          // ignore
        }
        try {
          controller.close();
        } catch {
          // ignore
        }
      };

      const send = (event, payload) => write(event, payload);
      unsubscribe = hub.subscribe(sessionId, send);
      cleanup = close;

      let running = false;
      try {
        running = !!(orchestrator && typeof orchestrator.isRunning === 'function' && orchestrator.isRunning(sessionId));
      } catch {
        running = false;
      }
      write('hello', { seq: hub.currentSeq ? hub.currentSeq() : 0, running });

      timer = setInterval(() => {
        write('ping', { seq: hub.currentSeq ? hub.currentSeq() : 0 });
      }, PING_INTERVAL_MS);
      if (timer && typeof timer.unref === 'function') timer.unref();

      try {
        if (request && request.signal && typeof request.signal.addEventListener === 'function') {
          if (request.signal.aborted) close();
          else request.signal.addEventListener('abort', close, { once: true });
        }
      } catch {
        // ignore
      }
    },
    cancel() {
      cleanup();
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      'content-type': 'text/event-stream; charset=utf-8',
      'cache-control': 'no-cache, no-transform',
      'connection': 'keep-alive',
      'x-accel-buffering': 'no',
    },
  });
}

/**
 * 注册全部夜聊路由，返回 disposer。
 * @param {any} ctx
 * @param {{ orchestrator: any, config: any, store: any, hub: any }} deps
 * @returns {() => void}
 */
export function registerRoutes(ctx, deps) {
  const { orchestrator, config = {}, store, hub } = deps || {};
  // 白Miku 通道 hub（P3 骨架）：由 index.js 传入以便 P4 agent 复用；直接调用时自建一个
  const mikuHub = (deps && deps.mikuHub) || createMikuHub();
  const nightcordEnabled = config.enabled !== false;
  const petEnabled = config.petEnabled !== false;
  // 生效配置的底稿：优先用调用方传入的 cordis config；直接调用 registerRoutes 时退回 config 本身
  const baseConfig = config.cordisConfig && typeof config.cordisConfig === 'object'
    ? config.cordisConfig
    : config;
  const readCurrentSettings = () => {
    try {
      return readSettings();
    } catch {
      return {};
    }
  };
  const disposers = [];

  const reg = (route) => {
    try {
      const dispose = ctx.webServer.register(route);
      if (typeof dispose === 'function') disposers.push(dispose);
    } catch (err) {
      console.warn(`[dsh-skin-nightcord-at-25] 注册路由失败 ${route && route.path}:`, err);
    }
  };

  const wrap = (fn) => async (req, res) => {
    try {
      await fn(req, res);
    } catch (err) {
      console.warn('[dsh-skin-nightcord-at-25] 路由处理异常:', err);
      try {
        if (!res.writableEnded) json(res, 500, errorBody('internal', '内部错误'));
      } catch {
        // ignore
      }
    }
  };

  /* 1. GET /config —— 宿主半可用即注册；同时回报夜聊与桌宠两个开关 */
  reg({
    kind: 'exact',
    path: `${ROUTE_PREFIX}/config`,
    handler: wrap(async (req, res) => {
      if (methodOf(req) !== 'GET' && methodOf(req) !== 'HEAD') {
        return json(res, 405, errorBody('method_not_allowed', '仅支持 GET'));
      }
      json(res, 200, { enabled: nightcordEnabled, petEnabled });
    }),
  });

  /* 1b. GET|POST /settings —— 运行时设置读写（与 /config 一样，只要 registerRoutes 被调用就注册） */
  reg({
    kind: 'exact',
    path: `${ROUTE_PREFIX}/settings`,
    handler: wrap(async (req, res) => {
      const method = methodOf(req);
      if (method === 'GET' || method === 'HEAD') {
        const settings = readCurrentSettings();
        return json(res, 200, { settings, effective: effectiveConfig(baseConfig, settings) });
      }
      if (method !== 'POST') {
        return json(res, 405, errorBody('method_not_allowed', '仅支持 GET / POST'));
      }
      const body = await readJson(req);
      if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return json(res, 400, errorBody('bad_settings', '请求体必须是 JSON 对象'));
      }
      let settings;
      try {
        settings = patchSettings(body);
      } catch (err) {
        if (err && err.code === 'bad_settings') {
          return json(res, 400, errorBody('bad_settings', err.message));
        }
        throw err;
      }
      return json(res, 200, { settings, effective: effectiveConfig(baseConfig, settings) });
    }),
  });

  /* 1c. GET /me —— 当前 DSH 登录账号资料（与 /config 一样，只要 registerRoutes 被调用就注册）
   * 只返回 name / avatarUrl，绝不暴露 token / contact / id；未登录或读取失败 → profile:null */
  reg({
    kind: 'exact',
    path: `${ROUTE_PREFIX}/me`,
    handler: wrap(async (req, res) => {
      if (methodOf(req) !== 'GET' && methodOf(req) !== 'HEAD') {
        return json(res, 405, errorBody('method_not_allowed', '仅支持 GET'));
      }
      json(res, 200, { ok: true, profile: readAccountProfile(ctx) });
    }),
  });

  if (nightcordEnabled) {
  /* 2. POST /turn */
  reg({
    kind: 'exact',
    path: `${ROUTE_PREFIX}/turn`,
    handler: wrap(async (req, res) => {
      if (methodOf(req) !== 'POST') {
        return json(res, 405, errorBody('method_not_allowed', '仅支持 POST'));
      }
      const body = await readJson(req);
      if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return json(res, 400, errorBody('bad_request', '请求体必须是 JSON 对象'));
      }
      const { sessionId, text, fingerprint, online } = body;
      if (!store.validateSessionId(sessionId)) {
        return json(res, 400, errorBody('bad_session', 'sessionId 非法'));
      }
      if (typeof text !== 'string' || !text.trim()) {
        return json(res, 400, errorBody('bad_request', 'text 不能为空'));
      }
      if (online !== undefined && online !== null && !Array.isArray(online)) {
        return json(res, 400, errorBody('bad_request', 'online 必须是角色 id 数组'));
      }
      if (!resolveModel(ctx, config)) {
        return json(res, 503, errorBody('no_model', '未配置模型'));
      }

      let fp = null;
      if (fingerprint && typeof fingerprint === 'object') {
        if (Object.prototype.hasOwnProperty.call(fingerprint, 'firstUserTextHash')) {
          fp = fingerprint;
        } else {
          try {
            fp = store.fingerprintOf({
              firstUserText: fingerprint.firstUserText,
              sessionCreatedAt: fingerprint.sessionCreatedAt,
            });
          } catch {
            fp = null;
          }
        }
      }

      try {
        const { turnId } = orchestrator.startTurn({ sessionId, text, fingerprint: fp, online });
        json(res, 202, { turnId, status: 'running' });
      } catch (err) {
        const code = err && err.code;
        if (code === 'busy') return json(res, 409, errorBody('busy', '已有进行中的回合'));
        if (code === 'bad_session') return json(res, 400, errorBody('bad_session', 'sessionId 非法'));
        if (code === 'bad_request') return json(res, 400, errorBody('bad_request', '请求参数非法'));
        throw err;
      }
    }),
  });

  /* 3. POST /stop */
  reg({
    kind: 'exact',
    path: `${ROUTE_PREFIX}/stop`,
    handler: wrap(async (req, res) => {
      if (methodOf(req) !== 'POST') {
        return json(res, 405, errorBody('method_not_allowed', '仅支持 POST'));
      }
      const body = await readJson(req);
      if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return json(res, 400, errorBody('bad_request', '请求体必须是 JSON 对象'));
      }
      const { sessionId } = body;
      if (!store.validateSessionId(sessionId)) {
        return json(res, 400, errorBody('bad_session', 'sessionId 非法'));
      }
      const stopped = !!(orchestrator && typeof orchestrator.stopTurn === 'function' && orchestrator.stopTurn(sessionId));
      json(res, 200, { stopped });
    }),
  });

  /* 4. GET /record?sessionId=… */
  reg({
    kind: 'exact',
    path: `${ROUTE_PREFIX}/record`,
    handler: wrap(async (req, res) => {
      const method = methodOf(req);
      const sessionId = queryOf(req).get('sessionId');
      if (method === 'GET' || method === 'HEAD') {
        if (!store.validateSessionId(sessionId)) {
          return json(res, 400, errorBody('bad_session', 'sessionId 非法'));
        }
        // 生成中读取记录时，必须告诉 loadRecord 哪个 turn 还活着，否则崩溃恢复会把 running 误改成 aborted/reload
        const activeTurnId = orchestrator && typeof orchestrator.currentTurnId === 'function'
          ? orchestrator.currentTurnId(sessionId)
          : null;
        const loaded = store.loadRecord(sessionId, activeTurnId ? { activeTurnId } : undefined);
        return json(res, 200, { record: (loaded && loaded.record) || null });
      }
      if (method === 'DELETE') {
        if (!store.validateSessionId(sessionId)) {
          return json(res, 400, errorBody('bad_session', 'sessionId 非法'));
        }
        if (orchestrator && typeof orchestrator.isRunning === 'function' && orchestrator.isRunning(sessionId)) {
          return json(res, 409, errorBody('busy', '该会话正在生成中'));
        }
        // 清空默认自动备份（<sid>.<ts>.cleared.json）；backupOnClear 以当前 settings.json 生效值为准
        if (typeof store.clearRecord === 'function') {
          const liveSettings = readCurrentSettings();
          const liveBackup = effectiveConfig(baseConfig, liveSettings).backupOnClear !== false;
          const result = store.clearRecord(sessionId, { backup: liveBackup }) || {};
          return json(res, 200, { deleted: !!result.deleted, backup: result.backup || null });
        }
        const deleted = !!store.deleteRecord(sessionId);
        return json(res, 200, { deleted, backup: null });
      }
      return json(res, 405, errorBody('method_not_allowed', '仅支持 GET / DELETE'));
    }),
  });

  /* 5. GET /events?sessionId=… (SSE) */
  reg({
    kind: 'exact',
    path: `${ROUTE_PREFIX}/events`,
    resource: (request) => {
      let sessionId = null;
      try {
        const url = new URL(String((request && request.url) || '/'), 'http://localhost');
        sessionId = url.searchParams.get('sessionId');
      } catch {
        sessionId = null;
      }
      if (!store.validateSessionId(sessionId)) {
        return new Response(JSON.stringify(errorBody('bad_session', 'sessionId 非法')), {
          status: 400,
          headers: { 'content-type': 'application/json; charset=utf-8' },
        });
      }
      return sseResponse(request, sessionId, hub, orchestrator);
    },
  });

  /* 5b. GET /miku/events?sessionId=… (SSE，白Miku 气泡通道；事件：miku-say / miku-state) */
  reg({
    kind: 'exact',
    path: `${ROUTE_PREFIX}/miku/events`,
    resource: (request) => {
      let sessionId = null;
      try {
        const url = new URL(String((request && request.url) || '/'), 'http://localhost');
        sessionId = url.searchParams.get('sessionId');
      } catch {
        sessionId = null;
      }
      if (!store.validateSessionId(sessionId)) {
        return new Response(JSON.stringify(errorBody('bad_session', 'sessionId 非法')), {
          status: 400,
          headers: { 'content-type': 'application/json; charset=utf-8' },
        });
      }
      // 白Miku 通道没有夜聊回合状态：hello 固定 running:false
      return sseResponse(request, sessionId, mikuHub, { isRunning: () => false });
    },
  });

  /* 5c. POST /miku/say —— 用户私聊输入：交给白Miku 独立 agent（回复走 /miku/events SSE） */
  reg({
    kind: 'exact',
    path: `${ROUTE_PREFIX}/miku/say`,
    handler: wrap(async (req, res) => {
      if (methodOf(req) !== 'POST') {
        return json(res, 405, errorBody('method_not_allowed', '仅支持 POST'));
      }
      const body = await readJson(req);
      const checked = validateMikuSay(body, store.validateSessionId);
      if (!checked.ok) {
        return json(res, 400, errorBody(checked.error, checked.message));
      }
      const mikuAgent = deps && deps.mikuAgent;
      const mikuSummary = deps && deps.mikuSummary;
      // 总结意图（v1.2 P6）：不走普通对话，直接异步总结并推 system 气泡提示结果
      if (mikuSummary && typeof mikuSummary.summarize === 'function' && isSummaryIntent(checked.text)) {
        const pushSummaryBubble = (text) => {
          try {
            mikuHub.say(checked.sessionId, {
              kind: 'private',
              system: true,
              text,
              at: new Date().toISOString(),
            });
          } catch {
            // ignore
          }
        };
        void Promise.resolve()
          .then(() => mikuSummary.summarize({ sessionId: checked.sessionId }))
          .then(
            (result) => {
              if (result && result.ok) {
                pushSummaryBubble(`已把本次夜聊总结写入知识库「${result.base}」：${result.title}`);
              } else {
                const reason = (result && (result.error || result.message)) || '未知错误';
                pushSummaryBubble(`总结没写成：${reason}`);
              }
            },
            (err) => {
              const reason = err && typeof err.message === 'string' && err.message ? err.message : '未知错误';
              pushSummaryBubble(`总结没写成：${reason}`);
            },
          );
        return json(res, 202, { ok: true, action: 'summarize', queued: true });
      }
      if (!mikuAgent || typeof mikuAgent.say !== 'function') {
        return json(res, 501, errorBody('not_implemented', '白Miku agent 未接入'));
      }
      // 私聊不写 record、不触发四人回复；但把夜聊室最近公开台词带给白Miku 当上下文
      let historyLines = [];
      try {
        const loaded = store.loadRecord(checked.sessionId);
        historyLines = collectPublicHistoryLines(loaded && loaded.record, MIKU_HISTORY_LIMIT);
      } catch {
        historyLines = [];
      }
      const context = { userText: checked.text, historyLines };
      let result = null;
      try {
        result = await mikuAgent.say({
          sessionId: checked.sessionId,
          text: checked.text,
          kind: 'private',
          context,
        });
      } catch (err) {
        const message = err && typeof err.message === 'string' && err.message ? err.message : '白Miku 暂时不可用';
        return json(res, 503, errorBody('miku_unavailable', message));
      }
      if (!result || result.ok === false) {
        const message = result && typeof result.message === 'string' && result.message
          ? result.message
          : '白Miku 暂时不可用';
        return json(res, 503, errorBody('miku_unavailable', message));
      }
      return json(res, 202, { ok: true, queued: true });
    }),
  });

  /* 5d. GET /miku/status —— 白Miku agent 状态（未注入 → { ready:false }） */
  reg({
    kind: 'exact',
    path: `${ROUTE_PREFIX}/miku/status`,
    handler: wrap(async (req, res) => {
      if (methodOf(req) !== 'GET' && methodOf(req) !== 'HEAD') {
        return json(res, 405, errorBody('method_not_allowed', '仅支持 GET'));
      }
      const mikuAgent = deps && deps.mikuAgent;
      if (mikuAgent && typeof mikuAgent.status === 'function') {
        return json(res, 200, mikuAgent.status());
      }
      return json(res, 200, { ready: false });
    }),
  });

  /* 5e. GET /miku/memory —— 本地记忆全文（读不到返回空串；仅 nightcordEnabled 时注册） */
  reg({
    kind: 'exact',
    path: `${ROUTE_PREFIX}/miku/memory`,
    handler: wrap(async (req, res) => {
      if (methodOf(req) !== 'GET' && methodOf(req) !== 'HEAD') {
        return json(res, 405, errorBody('method_not_allowed', '仅支持 GET'));
      }
      const text = readMemory();
      return json(res, 200, { ok: true, text, chars: text.length });
    }),
  });

  /* 5f. POST /miku/summarize —— 总结本次夜聊并写入知识库（未注入 mikuSummary → 501；知识库不可用 → 503） */
  reg({
    kind: 'exact',
    path: `${ROUTE_PREFIX}/miku/summarize`,
    handler: wrap(async (req, res) => {
      if (methodOf(req) !== 'POST') {
        return json(res, 405, errorBody('method_not_allowed', '仅支持 POST'));
      }
      const body = await readJson(req);
      if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return json(res, 400, errorBody('bad_request', '请求体必须是 JSON 对象'));
      }
      if (!store.validateSessionId(body.sessionId)) {
        return json(res, 400, errorBody('bad_session', 'sessionId 非法'));
      }
      const mikuSummary = deps && deps.mikuSummary;
      if (!mikuSummary || typeof mikuSummary.summarize !== 'function') {
        return json(res, 501, errorBody('not_implemented', '白Miku 总结功能未接入'));
      }
      let result = null;
      try {
        result = await mikuSummary.summarize({ sessionId: body.sessionId });
      } catch (err) {
        const message = err && typeof err.message === 'string' && err.message ? err.message : '白Miku 总结失败';
        return json(res, 503, errorBody('summary_unavailable', message));
      }
      if (result && result.ok) {
        return json(res, 200, { ok: true, base: result.base, title: result.title });
      }
      const code = (result && result.error) || 'summary_failed';
      const payload = { ok: false, error: code };
      if (result && typeof result.message === 'string' && result.message) payload.message = result.message;
      if (code === 'knowledge_unavailable' || code === 'knowledge_error' || code === 'miku_unavailable') {
        return json(res, 503, payload);
      }
      return json(res, 200, payload);
    }),
  });

  /* 5g. POST /miku/reset —— 清空白Miku 会话（dispose 旧 handle 并以同一 sessionId 重建；保留 memory.md） */
  reg({
    kind: 'exact',
    path: `${ROUTE_PREFIX}/miku/reset`,
    handler: wrap(async (req, res) => {
      if (methodOf(req) !== 'POST') {
        return json(res, 405, errorBody('method_not_allowed', '仅支持 POST'));
      }
      const mikuAgent = deps && deps.mikuAgent;
      if (!mikuAgent || typeof mikuAgent.reset !== 'function') {
        return json(res, 503, errorBody('miku_unavailable', '白Miku 未接入'));
      }
      try {
        const result = await mikuAgent.reset();
        if (result && result.ok === false) {
          if (result.error === 'busy') {
            return json(res, 409, errorBody('busy', result.message || '白Miku 正在回复，请稍后再清空会话'));
          }
          return json(res, 503, errorBody('miku_unavailable', result.message || result.error || '白Miku 重置失败'));
        }
      } catch (err) {
        const message = err && typeof err.message === 'string' && err.message ? err.message : '白Miku 重置失败';
        return json(res, 503, errorBody('miku_unavailable', message));
      }
      return json(res, 200, { ok: true });
    }),
  });

  } // end if (nightcordEnabled)

  /* 6. 桌宠模型资源路由（/white-miku-pet/*，默认鉴权；与旧独立桌宠插件同名，装合并版前须卸载旧插件） */
  if (petEnabled) {
    reg({
      kind: 'prefix',
      path: PET_ROUTE,
      handler: (req, res) => {
        try {
          const url = new URL(req.url ?? '/', 'http://dsh.internal');
          let rel = '';
          try {
            rel = decodeURIComponent(url.pathname).replace(new RegExp(`^${PET_ROUTE}/?`), '');
          } catch {
            rel = '';
          }
          if (rel === '' || rel.includes('..')) {
            res.writeHead(404);
            res.end('not found');
            return;
          }
          const file = path.normalize(path.join(PET_MODEL_ROOT, rel));
          if (file !== PET_MODEL_ROOT && !file.startsWith(PET_MODEL_ROOT + path.sep)) {
            res.writeHead(403);
            res.end('outside root');
            return;
          }
          let stat;
          try {
            stat = fs.statSync(file);
          } catch {
            res.writeHead(404);
            res.end('not found');
            return;
          }
          if (stat.isDirectory()) {
            res.writeHead(404);
            res.end('not found');
            return;
          }
          const dot = file.lastIndexOf('.');
          const type = dot < 0
            ? 'application/octet-stream'
            : (PET_ASSET_TYPES[file.slice(dot).toLowerCase()] ?? 'application/octet-stream');
          res.writeHead(200, {
            'content-type': type,
            'content-length': String(stat.size),
            'cache-control': 'no-store',
          });
          if (methodOf(req) === 'HEAD') {
            res.end();
            return;
          }
          res.end(fs.readFileSync(file));
        } catch (error) {
          try {
            res.writeHead(500);
            res.end(String(error));
          } catch {
            // ignore
          }
        }
      },
    });
  }

  let disposed = false;
  return () => {
    if (disposed) return;
    disposed = true;
    for (const dispose of disposers.reverse()) {
      try {
        dispose();
      } catch {
        // ignore
      }
    }
  };
}
