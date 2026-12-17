/* nc-probe 宿主半（T00 真机探针，开发用，不进发布物）。
 * 只做四件事：注册探针路由、SSE 转发、模型调用探针、延迟基准。
 * 所有路由默认鉴权（required），不设 anonymous。 */

const ROUTE = '/nc-probe';
const PROBE_VERSION = '0.0.1';
const PROBE_SYSTEM = '你是宵崎奏，深夜电台里安静温柔的那个女孩。说话轻、短、有点犹豫，句尾常带「……」。只回一句话，不超过 40 字。';
const PROBE_USER = '今天好累。';

export const inject = ['webServer', 'llm'];

export function apply(ctx) {
  const disposers = [];
  const hub = createHub();

  const reg = (route) => {
    try {
      const dispose = ctx.webServer.register(route);
      disposers.push(dispose);
    } catch (error) {
      console.warn('[nc-probe] 注册路由失败', route.path, error?.message || error);
    }
  };

  reg({
    kind: 'exact', path: ROUTE + '/version',
    handler: (req, res) => json(res, 200, {
      plugin: 'nc-probe', version: PROBE_VERSION, node: process.version, pid: process.pid,
      hasLlm: !!ctx.llm, hasWebServer: !!ctx.webServer,
      hasAgentDefaultModel: !!safeGet(ctx, 'agentDefaultModel'),
    }),
  });

  reg({
    kind: 'exact', path: ROUTE + '/config',
    handler: (req, res) => json(res, 200, { enabled: true }),
  });

  reg({
    kind: 'exact', path: ROUTE + '/events',
    resource: (request) => sseResponse(request, hub),
  });

  reg({
    kind: 'exact', path: ROUTE + '/push',
    handler: async (req, res) => {
      const body = await readJson(req);
      const sessionId = String(body?.sessionId || 'test');
      hub.emitFor(sessionId, 'line', {
        turnId: 'probe', round: 1,
        line: { speaker: 'kanade', style: '探针', pass: false, care: false, text: '这是探针推送的一条 line 事件。', raw: null, ms: 0, error: null, usage: null },
      });
      json(res, 200, { pushed: true, sessionId });
    },
  });

  reg({
    kind: 'exact', path: ROUTE + '/llm',
    handler: async (req, res) => {
      const body = await readJson(req);
      const result = await probeLlm(ctx, body || {});
      json(res, 200, result);
    },
  });

  reg({
    kind: 'exact', path: ROUTE + '/bench',
    handler: async (req, res) => {
      const body = await readJson(req);
      const result = await probeBench(ctx, body || {});
      json(res, 200, result);
    },
  });

  console.log('[nc-probe] 已注册探针路由（' + ROUTE + '/*）');

  return () => {
    for (const dispose of disposers.reverse()) {
      try { dispose(); } catch { /* ignore */ }
    }
    hub.closeAll();
  };
}

/* ---------------- hub / SSE ---------------- */

function createHub() {
  const subs = new Map(); // sessionId -> Set<send>
  return {
    subscribe(sessionId, send) {
      if (!subs.has(sessionId)) subs.set(sessionId, new Set());
      subs.get(sessionId).add(send);
      return () => {
        const set = subs.get(sessionId);
        if (!set) return;
        set.delete(send);
        if (set.size === 0) subs.delete(sessionId);
      };
    },
    emitFor(sessionId, event, payload) {
      const set = subs.get(sessionId);
      if (!set) return;
      for (const send of [...set]) {
        try { send(event, payload); } catch { /* ignore */ }
      }
    },
    closeAll() { subs.clear(); },
  };
}

function sseResponse(request, hub) {
  let url;
  try { url = new URL(request.url, 'http://placeholder'); } catch { url = null; }
  const sessionId = url?.searchParams?.get('sessionId') || 'test';
  const encoder = new TextEncoder();
  let cleanup = () => {};

  const stream = new ReadableStream({
    start(controller) {
      let seq = 0;
      let closed = false;
      const send = (event, payload) => {
        if (closed) return;
        const withSeq = { seq: ++seq, ...payload };
        try {
          controller.enqueue(encoder.encode(`id: ${seq}\nevent: ${event}\ndata: ${JSON.stringify(withSeq)}\n\n`));
        } catch { /* stream closed */ }
      };
      const close = () => {
        if (closed) return;
        closed = true;
        clearInterval(timer);
        unsubscribe();
        try { controller.close(); } catch { /* ignore */ }
      };
      const timer = setInterval(() => send('ping', {}), 15000);
      const unsubscribe = hub.subscribe(sessionId, send);
      cleanup = close;
      send('hello', { running: false });
      try { request.signal?.addEventListener?.('abort', close); } catch { /* ignore */ }
    },
    cancel() { cleanup(); },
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

/* ---------------- model probes ---------------- */

function safeGet(ctx, name) {
  try { return typeof ctx.get === 'function' ? ctx.get(name) : ctx[name]; } catch { return undefined; }
}

function resolveRoute(ctx) {
  try {
    const svc = safeGet(ctx, 'agentDefaultModel') || ctx.agentDefaultModel;
    const sel = svc?.currentSelection?.();
    if (sel?.provider && sel?.model) return { provider: sel.provider, model: sel.model, reasoningEffort: sel.reasoningEffort };
  } catch (error) {
    console.warn('[nc-probe] agentDefaultModel 读取失败', error?.message || error);
  }
  return null;
}

async function probeLlm(ctx, body) {
  const mode = body.mode === 'default' || body.mode === 'off' ? body.mode : 'low';
  const system = typeof body.system === 'string' && body.system ? body.system : PROBE_SYSTEM;
  const user = typeof body.user === 'string' && body.user ? body.user : PROBE_USER;
  const maxTokens = Number.isFinite(body.maxTokens) ? body.maxTokens : 160;
  const temperature = Number.isFinite(body.temperature) ? body.temperature : 0.9;
  const route = resolveRoute(ctx);
  if (!route) return { ok: false, error: 'NO_MODEL', hint: 'agentDefaultModel.currentSelection() 为空' };

  let reasoningEffort;
  let modelInfo = null;
  let infoError = null;
  if (mode === 'low') {
    try {
      modelInfo = await ctx.llm.resolveModelInfo(route.provider, route.model);
      const first = modelInfo?.reasoning?.efforts?.[0];
      if (first?.id) reasoningEffort = first.id;
    } catch (error) {
      infoError = String(error?.message || error);
    }
  }

  const options = {
    provider: route.provider,
    model: route.model,
    system,
    messages: [{ role: 'user', content: user }],
    temperature,
    maxTokens,
    purpose: 'nightcord-chat-probe',
    ...(reasoningEffort ? { reasoningEffort } : {}),
  };

  const t0 = Date.now();
  let ttftMs = null;
  let text = '';
  let usage = null;
  let finish = null;
  const chunkTypes = {};
  const errors = [];
  try {
    for await (const chunk of ctx.llm.stream(options)) {
      const type = chunk?.type || 'unknown';
      chunkTypes[type] = (chunkTypes[type] || 0) + 1;
      if (type === 'text-delta') {
        if (ttftMs === null) ttftMs = Date.now() - t0;
        text += chunk.text || '';
      } else if (type === 'usage') {
        usage = chunk.usage ?? null;
      } else if (type === 'finish') {
        finish = chunk.reason ?? null;
      }
    }
  } catch (error) {
    errors.push(String(error?.code || error?.message || error));
  }

  return {
    ok: !!(finish && finish.kind === 'stop'),
    mode,
    provider: route.provider,
    model: route.model,
    reasoningEffort: reasoningEffort ?? null,
    efforts: modelInfo?.reasoning?.efforts?.map((e) => e?.id ?? e) ?? null,
    defaultEffort: modelInfo?.reasoning?.defaultEffort ?? null,
    infoError,
    ttftMs,
    totalMs: Date.now() - t0,
    finish,
    text,
    textLength: Array.from(text).length,
    usage,
    chunkTypes,
    errors,
  };
}

async function probeBench(ctx, body) {
  const count = Math.min(12, Math.max(1, Number.isFinite(body.count) ? Math.floor(body.count) : 8));
  const mode = body.mode === 'default' ? 'default' : 'low';
  const route = resolveRoute(ctx);
  if (!route) return { ok: false, error: 'NO_MODEL' };

  let reasoningEffort;
  let efforts = null;
  if (mode === 'low') {
    try {
      const info = await ctx.llm.resolveModelInfo(route.provider, route.model);
      efforts = info?.reasoning?.efforts?.map((e) => e?.id ?? e) ?? null;
      const first = info?.reasoning?.efforts?.[0];
      if (first?.id) reasoningEffort = first.id;
    } catch { /* ignore */ }
  }

  const lines = [];
  const rows = [];
  const benchStart = Date.now();
  for (let i = 1; i <= count; i += 1) {
    const transcript = lines.length
      ? `之前的对话：\n${lines.join('\n')}\n\n现在：\n用户：${PROBE_USER}`
      : `现在：\n用户：${PROBE_USER}`;
    const options = {
      provider: route.provider, model: route.model,
      system: PROBE_SYSTEM,
      messages: [{ role: 'user', content: transcript + '\n\n这一轮你的说法方式：随口接一句。\n现在轮到宵崎奏说，只输出台词本身。' }],
      temperature: 0.9, maxTokens: 160, purpose: 'nightcord-chat-probe',
      ...(reasoningEffort ? { reasoningEffort } : {}),
    };
    const t0 = Date.now();
    let ttftMs = null;
    let text = '';
    let usage = null;
    let finish = null;
    try {
      for await (const chunk of ctx.llm.stream(options)) {
        if (chunk?.type === 'text-delta') {
          if (ttftMs === null) ttftMs = Date.now() - t0;
          text += chunk.text || '';
        } else if (chunk?.type === 'usage') usage = chunk.usage ?? null;
        else if (chunk?.type === 'finish') finish = chunk.reason ?? null;
      }
    } catch (error) {
      rows.push({ i, error: String(error?.code || error?.message || error), totalMs: Date.now() - t0 });
      continue;
    }
    const clean = text.replace(/\s+/g, ' ').trim();
    lines.push(`宵崎奏：${clean}`);
    rows.push({ i, ttftMs, totalMs: Date.now() - t0, finishKind: finish?.kind ?? null, textLength: Array.from(clean).length, usage });
  }
  return {
    ok: true, mode, count, provider: route.provider, model: route.model,
    reasoningEffort: reasoningEffort ?? null, efforts,
    totalMs: Date.now() - benchStart, rows,
  };
}

/* ---------------- http helpers ---------------- */

function json(res, status, payload) {
  try {
    const body = JSON.stringify(payload);
    res.writeHead(status, {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    });
    res.end(body);
  } catch { /* response already gone */ }
}

function readJson(req) {
  return new Promise((resolve) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > 64 * 1024) { resolve(null); try { req.destroy(); } catch { /* ignore */ } return; }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (chunks.length === 0) return resolve({});
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))); } catch { resolve(null); }
    });
    req.on('error', () => resolve(null));
  });
}
