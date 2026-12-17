import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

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
  const injected = { agents: null, tools: null, computerUse: null, cua: null, knowledge: null, subagent: null, deepseekAccount: null };
  for (const name of Object.keys(injected)) {
    try {
      if (typeof ctx.inject === 'function') {
        ctx.inject([name], (scope) => { injected[name] = scope[name] || true; });
      }
    } catch { /* ignore */ }
  }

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

  /* ---------- v1.2 探针：白Miku agent / 工具 / CUA / 知识库 可用性 ---------- */

  const resultFile = () => {
    const home = process.env.DSH_HOME || path.join(os.homedir(), '.dsh');
    return path.join(home, 'nightcord-at-25', 'v12-probe.json');
  };

  reg({
    kind: 'exact', path: ROUTE + '/v12',
    handler: async (req, res) => {
      const names = [
        'agents', 'agentLoop', 'agent-loop', 'agentDefaultModel', 'tools', 'toolRegistry', 'tool-registry',
        'computerUse', 'computer-use', 'cua', 'subagent', 'knowledge', 'sessionData', 'sessions',
        'sessionStore', 'storage', 'settings', 'userApproval', 'approval', 'permissionPresets',
        'skills', 'skill', 'mcpManager', 'persona', 'personas', 'llm', 'webServer',
        'deepseekAccount', 'account', 'deepseekAuth', 'auth', 'agentTeam', 'cuaWindows',
        'computerUseWindows', 'agentLoop',
      ];
      const services = {};
      for (const name of names) {
        let v;
        try { v = typeof ctx.get === 'function' ? ctx.get(name) : undefined; } catch (e) { v = undefined; }
        if (v === undefined || v === null) { services[name] = { present: false }; continue; }
        const info = { present: true, type: typeof v };
        if (typeof v === 'object' || typeof v === 'function') {
          try { info.keys = Object.keys(v).slice(0, 40); } catch { info.keys = null; }
          const fns = [];
          for (const k of info.keys || []) {
            try { if (typeof v[k] === 'function') fns.push(k); } catch { /* ignore */ }
          }
          info.functions = fns.slice(0, 40);
        }
        services[name] = info;
      }
      let ctxKeys = null;
      try { ctxKeys = Object.keys(ctx).slice(0, 80); } catch { ctxKeys = null; }
      const injectedInfo = {};
      for (const [k, v] of Object.entries(injected)) {
        if (!v) { injectedInfo[k] = { ok: false }; continue; }
        const info = { ok: true, keys: v && typeof v === 'object' ? Object.keys(v).slice(0, 40) : null };
        try {
          const proto = Object.getPrototypeOf(v);
          info.proto = proto ? Object.getOwnPropertyNames(proto).slice(0, 60) : null;
        } catch { info.proto = null; }
        injectedInfo[k] = info;
      }
      // tools 服务：尝试列出已注册工具名
      try {
        const t = injected.tools;
        if (t) {
          try {
            if (typeof t.names === 'function') injectedInfo.tools.names = t.names();
            else if (typeof t.registered === 'function') injectedInfo.tools.names = t.registered();
            else if (typeof t.getAll === 'function') injectedInfo.tools.names = t.getAll();
          } catch (e) { injectedInfo.tools.namesError = String(e && e.message || e); }
          try {
            if (typeof t.read === 'function') {
              const r = t.read();
              injectedInfo.tools.readKeys = r && typeof r === 'object' ? Object.keys(r).slice(0, 60) : String(r).slice(0, 200);
            }
          } catch (e) { injectedInfo.tools.readError = String(e && e.message || e); }
          try {
            if (injected.deepseekAccount) {
              const lp = injected.deepseekAccount.lastProfile;
              injectedInfo.deepseekAccount = {
                ok: true,
                lastProfileKeys: lp && typeof lp === 'object' ? Object.keys(lp) : null,
                lastProfile: (() => { try { return JSON.parse(JSON.stringify(lp)); } catch { return String(lp); } })(),
              };
            }
          } catch (e) { injectedInfo.deepseekAccount = { ok: false, error: String(e && e.message || e) }; }
          const detail = [];
          for (const field of ['registrations', 'unscoped', 'roots', 'layers']) {
            const v = t[field];
            if (v instanceof Map) {
              detail.push({ field, kind: 'Map', size: v.size, keys: Array.from(v.keys()).slice(0, 120) });
            } else if (Array.isArray(v)) {
              detail.push({ field, kind: 'Array', size: v.length, sample: v.slice(0, 30).map((x) => (typeof x === 'string' ? x : (x && (x.name || x.id)) || String(x).slice(0, 40))) });
            } else if (v && typeof v === 'object') {
              detail.push({ field, kind: 'Object', keys: Object.keys(v).slice(0, 80) });
            }
          }
          injectedInfo.tools.detail = detail;
        }
      } catch (e) { injectedInfo.tools.detailError = String(e && e.message || e); }
      json(res, 200, {
        plugin: 'nc-probe', v12: true, node: process.version, pid: process.pid,
        model: resolveRoute(ctx),
        ctxGetType: typeof ctx.get,
        ctxKeys,
        services,
        injected: injectedInfo,
      });
    },
  });

  reg({
    kind: 'exact', path: ROUTE + '/v12-agent',
    handler: async (req, res) => {
      const body = (await readJson(req)) || {};
      const agents = safeGet(ctx, 'agents');
      const out = { ok: false, agentsPresent: !!agents };
      if (!agents || typeof agents.create !== 'function') {
        out.error = 'agents.create 不可用';
        return json(res, 200, out);
      }
      const route = resolveRoute(ctx) || {};
      const provider = body.provider || route.provider;
      const model = body.model || route.model;
      const sessionId = body.sessionId || ('nc-probe-miku-' + Date.now());
      let listBefore = null;
      let listAfter = null;
      try {
        if (typeof agents.list === 'function') {
          const l = await Promise.resolve(agents.list());
          listBefore = Array.isArray(l) ? l.length : (l && typeof l === 'object' ? Object.keys(l).length : null);
        }
      } catch { /* ignore */ }
      let handle = null;
      try {
        handle = await agents.create({
          sessionId,
          agentOptions: { provider, model },
        });
        out.created = true;
        out.sessionId = sessionId;
        out.handleKeys = handle && typeof handle === 'object' ? Object.keys(handle).slice(0, 40) : null;
        const agent = handle && handle.agent;
        out.agentKeys = agent && typeof agent === 'object' ? Object.keys(agent).slice(0, 40) : null;
        out.agentFns = agent ? ['followup', 'steer', 'inject', 'cancel', 'whenIdle'].filter((k) => typeof agent[k] === 'function') : [];
        out.agentModel = agent && agent.model && typeof agent.model.current === 'function'
          ? (() => { try { return agent.model.current(); } catch { return null; } })()
          : null;
        try {
          if (typeof agents.list === 'function') {
            const l = await Promise.resolve(agents.list());
            listAfter = Array.isArray(l) ? l.length : (l && typeof l === 'object' ? Object.keys(l).length : null);
          }
        } catch { /* ignore */ }
        out.listBefore = listBefore;
        out.listAfter = listAfter;
        out.ok = true;
      } catch (error) {
        out.error = String(error && (error.stack || error.message) || error);
      } finally {
        if (handle && typeof handle.dispose === 'function') {
          try { await handle.dispose(); out.disposed = true; } catch (error) { out.disposeError = String(error && (error.message || error)); }
        }
      }
      json(res, 200, out);
    },
  });

  reg({
    kind: 'exact', path: ROUTE + '/v12-agent-llm',
    handler: async (req, res) => {
      const out = await probeAgentLlm(ctx);
      json(res, 200, out);
    },
  });

  reg({
    kind: 'exact', path: ROUTE + '/v12-result',
    handler: async (req, res) => {
      const method = String(req.method || 'GET').toUpperCase();
      if (method === 'POST') {
        const body = await readJson(req);
        try {
          fs.mkdirSync(path.dirname(resultFile()), { recursive: true });
          fs.writeFileSync(resultFile(), JSON.stringify(body || {}, null, 2), 'utf8');
          json(res, 200, { ok: true, file: resultFile() });
        } catch (error) {
          json(res, 500, { ok: false, error: String(error && error.message || error) });
        }
        return;
      }
      try {
        const raw = fs.readFileSync(resultFile(), 'utf8');
        res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
        res.end(raw);
      } catch {
        json(res, 404, { ok: false, error: 'no result yet' });
      }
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

/**
 * 复现「白Miku 式」agent 请求（agents.create + preset mount + followup），
 * 通过包裹 llm.prepareCall 返回的 stream 捕获失败时的完整 cause 链。
 */
async function probeAgentLlm(ctx) {
  const out = { ok: false, causes: [] };
  const agents = safeGet(ctx, 'agents');
  if (!agents || typeof agents.create !== 'function') {
    out.error = 'agents unavailable';
    return out;
  }
  const llm = ctx.llm || safeGet(ctx, 'llm');
  let restore = null;
  const causes = [];
  const calls = { prepareCall: 0, stream: 0, llmStream: 0, deltas: 0 };
  out.calls = calls;
  out.llmPresent = !!llm;
  out.llmKeys = llm ? Object.keys(llm).slice(0, 20) : null;
  const wrapStream = (origStream, tag) => function patchedStream(opts) {
    calls[tag] += 1;
    out.lastOptsKeys = opts && typeof opts === 'object' ? Object.keys(opts).slice(0, 30) : null;
    const inner = origStream(opts);
    return (async function* () {
      try {
        for await (const chunk of inner) { if (chunk && chunk.type === 'text-delta') calls.deltas += 1; yield chunk; }
      } catch (e) {
        const chain = [];
        let cur = e;
        for (let i = 0; i < 6 && cur; i += 1) {
          chain.push({
            name: cur.name,
            message: String(cur.message || '').slice(0, 300),
            code: cur.code,
            stack: String(cur.stack || '').split('\n').slice(0, 5).join(' | ').slice(0, 700),
          });
          cur = cur.cause;
        }
        causes.push(chain);
        throw e;
      }
    })();
  };
  // 关键：llm 运行时会吞掉适配器异常（转成 finish 错误块），所以要包在适配器 generate 上抓 cause
  try {
    const adapters = llm && llm.adapters;
    const reg = adapters && typeof adapters.get === 'function' ? adapters.get('deepseek-account') : null;
    const adapter = reg && reg.adapter;
    out.adapterFound = !!adapter;
    if (adapter && typeof adapter.generate === 'function') {
      const origGen = adapter.generate;
      adapter.generate = function patchedGenerate(...args) {
        const inner = origGen.apply(this, args);
        return (async function* () {
          try {
            for await (const chunk of inner) yield chunk;
          } catch (e) {
            const chain = [];
            let cur = e;
            for (let i = 0; i < 8 && cur; i += 1) {
              chain.push({
                name: cur.name,
                message: String(cur.message || '').slice(0, 400),
                code: cur.code,
                errno: cur.errno,
                syscall: cur.syscall,
                address: cur.address,
                port: cur.port,
                stack: String(cur.stack || '').split('\n').slice(0, 6).join(' | ').slice(0, 800),
              });
              cur = cur.cause;
            }
            causes.push(chain);
            throw e;
          }
        })();
      };
      const prevRestore = restore;
      restore = () => { adapter.generate = origGen; if (prevRestore) prevRestore(); };
    }
  } catch (e) {
    out.adapterWrapError = String(e && e.message || e);
  }
  try {
    if (llm && typeof llm.stream === 'function') {
      const origStreamFn = llm.stream;
      llm.stream = function patchedLlmStream(opts) {
        return wrapStream(origStreamFn, 'llmStream').call(this, opts);
      };
      if (!restore) restore = () => {};
      const prevRestore = restore;
      restore = () => { llm.stream = origStreamFn; prevRestore(); };
    }
    if (llm && typeof llm.prepareCall === 'function') {
      const orig = llm.prepareCall;
      llm.prepareCall = async function patchedPrepareCall(...args) {
        calls.prepareCall += 1;
        const prep = await orig.apply(this, args);
        out.prepKeys = prep && typeof prep === 'object' ? Object.keys(prep).slice(0, 30) : null;
        if (prep && typeof prep.stream === 'function') {
          // prep 对象是冻结的，不能直接改属性：返回浅拷贝并替换 stream
          const origStream = prep.stream;
          const wrapped = wrapStream(origStream, 'stream');
          try {
            return { ...prep, stream: wrapped };
          } catch (e) {
            out.copyError = String(e && e.message || e);
            return prep;
          }
        }
        return prep;
      };
      const prevRestore = restore;
      restore = () => { llm.prepareCall = orig; prevRestore(); };
    }
  } catch (e) {
    out.wrapError = String(e && e.message || e);
  }
  const sid = 'nc-probe-llm-' + Date.now();
  const dshHome = process.env.DSH_HOME || path.join(os.homedir(), '.dsh');
  const cwd = path.join(dshHome, 'nightcord-at-25', 'miku');
  let handle = null;
  try {
    const route = resolveRoute(ctx) || {};
    const presets = safeGet(ctx, 'agentPresets');
    handle = await agents.create({
      sessionId: sid,
      agentOptions: { provider: route.provider, model: route.model, reasoningEffort: route.reasoningEffort },
      meta: { cwd, agentPreset: 'standard' },
      setup: async (agentCtx) => {
        try {
          if (presets && typeof presets.mount === 'function') await presets.mount(agentCtx, 'standard');
        } catch (e) { out.mountError = String(e && e.message || e); }
      },
    });
    out.created = true;
    const agent = handle.agent;
    const t0 = Date.now();
    try {
      const turn = (async () => {
        await agent.followup({ role: 'user', content: [{ type: 'text', text: '你好' }], source: { kind: 'nc-probe' } });
        await agent.whenIdle();
      })();
      const raced = await Promise.race([
        turn.then(() => 'done', (e) => 'threw: ' + String(e && e.message || e)),
        new Promise((r) => setTimeout(() => r('timeout'), 15000)),
      ]);
      out.turn = raced;
    } catch (e) {
      out.turnError = String(e && (e.stack || e.message) || e);
    }
    out.ms = Date.now() - t0;
    out.causes = causes.slice(0, 2);
    // 会话事件摘要（帮助判断 turn 是否真的调了模型）
    try {
      const sess = agent.session;
      if (sess) {
        out.sessionKeys = Object.keys(sess).slice(0, 30);
        if (typeof sess.deriveMessages === 'function') {
          const msgs = sess.deriveMessages();
          out.messageSummary = Array.isArray(msgs) ? msgs.map((m) => ({ role: m && m.role, types: Array.isArray(m && m.content) ? m.content.map((b) => b && b.type) : typeof (m && m.content) })).slice(0, 12) : null;
        }
        if (Array.isArray(sess.events)) {
          out.eventTypes = sess.events.slice(-20).map((e) => e && e.type);
        }
      }
    } catch (e) { out.sessionSummaryError = String(e && e.message || e); }
    out.ok = true;
  } catch (e) {
    out.error = String(e && (e.stack || e.message) || e).slice(0, 1200);
  } finally {
    try { if (restore) restore(); } catch { /* ignore */ }
    try {
      if (handle && typeof handle.dispose === 'function') { await handle.dispose(); out.disposed = true; }
    } catch (e) { out.disposeError = String(e && e.message || e); }
    out.sessionId = sid;
    // 保留探针会话目录供排查（用完后手动清理 sessions/*/nc-probe-llm-*）
  }
  return out;
}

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
