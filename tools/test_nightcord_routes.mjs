#!/usr/bin/env node
/* T05 宿主路由 / 模型调用 / 入口 单测（node:test，零依赖，零联网）。
 * DSH_HOME 指向 os.tmpdir() 临时目录，绝不读写真实 ~/.dsh。 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

const TMP_HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'nc-routes-'));
process.env.DSH_HOME = TMP_HOME;

const { apply } = await import('../plugin/index.js');
const {
  createHub,
  registerRoutes,
  resolveModel,
  createCallModel,
  mapFailure,
} = await import('../plugin/src/host/routes.js');
const store = await import('../plugin/src/host/store.js');
const { createMikuHub, mentionsMiku, collectPublicHistoryLines, isSummaryIntent } = await import('../plugin/src/host/miku.js');
const { createOrchestrator } = await import('../plugin/src/host/orchestrator.js');

const SETTINGS_FILE = path.join(TMP_HOME, 'nightcord-at-25', 'settings.json');

function resetSettingsFile() {
  try {
    fs.rmSync(SETTINGS_FILE, { force: true });
  } catch {
    // ignore
  }
}

function writeSettingsFile(obj) {
  fs.mkdirSync(path.dirname(SETTINGS_FILE), { recursive: true });
  fs.writeFileSync(SETTINGS_FILE, JSON.stringify(obj), 'utf8');
}

test.after(() => {
  resetSettingsFile();
  try {
    fs.rmSync(TMP_HOME, { recursive: true, force: true });
  } catch {
    // ignore
  }
});

/* ---------------- 测试桩 ---------------- */

function makeRes() {
  const res = {
    statusCode: 0,
    headers: null,
    body: '',
    writableEnded: false,
    writeHead(status, headers) {
      res.statusCode = status;
      res.headers = headers || {};
      return res;
    },
    end(body) {
      if (body !== undefined) res.body += String(body);
      res.writableEnded = true;
      return res;
    },
    json() {
      try {
        return JSON.parse(res.body);
      } catch {
        return null;
      }
    },
  };
  return res;
}

function makeReq({ method = 'GET', url = '/', body = null, rawBody = null } = {}) {
  const listeners = new Map();
  let scheduled = false;
  const emit = (type, arg) => {
    for (const fn of listeners.get(type) || []) fn(arg);
  };
  const schedule = () => {
    if (scheduled) return;
    scheduled = true;
    setImmediate(() => {
      if (rawBody !== null) {
        emit('data', Buffer.from(rawBody, 'utf8'));
      } else if (body !== null && body !== undefined) {
        emit('data', Buffer.from(JSON.stringify(body), 'utf8'));
      }
      emit('end');
    });
  };
  return {
    method,
    url,
    on(type, fn) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
      if (type === 'end') schedule();
      return this;
    },
    destroy() {},
  };
}

function makeStream(chunks) {
  return {
    async *[Symbol.asyncIterator]() {
      for (const chunk of chunks) yield chunk;
    },
  };
}

function makeCtx({ selection = { provider: 'deepseek', model: 'deepseek-chat' }, streamFactory, info, account, noDefaultModel = false } = {}) {
  const routes = new Map();
  const registerCalls = [];
  const ctx = {
    webServer: {
      register(route) {
        registerCalls.push(route);
        routes.set(route.path, route);
        return () => routes.delete(route.path);
      },
    },
    llm: {
      resolveModelInfo: async () => info ?? { reasoning: { efforts: [{ id: 'low' }, { id: 'high' }] } },
      stream(options) {
        ctx.llmCalls.push(options);
        if (streamFactory) return streamFactory(options);
        return makeStream([
          { type: 'text-delta', text: '你好' },
          { type: 'usage', usage: { inputTokens: 10, outputTokens: 5 } },
          { type: 'finish', reason: { kind: 'stop' } },
        ]);
      },
      calls: [],
    },
    llmCalls: [],
    get(name) {
      if (name === 'agentDefaultModel') {
        if (noDefaultModel) return undefined;
        return { currentSelection: () => selection };
      }
      if (name === 'deepseekAccount') return account;
      return undefined;
    },
    effect(fn) {
      ctx.disposers.push(fn());
    },
    disposers: [],
  };
  return { ctx, routes, registerCalls };
}

async function callHandler(route, req) {
  const res = makeRes();
  await route.handler(req, res);
  return res;
}

async function readSseFrame(reader) {
  const { value } = await reader.read();
  return new TextDecoder().decode(value);
}

/* ---------------- 入口 / 开关 ---------------- */

test('apply：两个开关都关时零注册零副作用', () => {
  const { ctx, registerCalls } = makeCtx();
  apply(ctx, { nightcordChat: false, whiteMikuPet: false });
  assert.equal(registerCalls.length, 0);
});

test('apply：nightcordChat=false 只保留 /config、/settings、/me 与桌宠资源路由', async () => {
  const { ctx, registerCalls, routes } = makeCtx();
  apply(ctx, { nightcordChat: false });
  assert.equal(registerCalls.length, 4);
  assert.deepEqual([...routes.keys()].sort(), [
    '/nightcord-at-25/config',
    '/nightcord-at-25/me',
    '/nightcord-at-25/settings',
    '/white-miku-pet',
  ]);
  const res = await callHandler(routes.get('/nightcord-at-25/config'), makeReq({ method: 'GET' }));
  assert.deepEqual(res.json(), { enabled: false, petEnabled: true });
});

test('apply：whiteMikuPet=false 时不注册桌宠资源路由', () => {
  const { ctx, registerCalls, routes } = makeCtx();
  apply(ctx, { whiteMikuPet: false });
  assert.equal(registerCalls.length, 13);
  assert.equal(routes.has('/white-miku-pet'), false);
});

test('apply 注册 14 条路径（夜聊 5 路径 + config/settings/me + 白Miku 6 条 + 桌宠资源），全部默认鉴权（无 anonymous）', () => {
  const { ctx, registerCalls, routes } = makeCtx();
  const dispose = apply(ctx, {});
  // 夜聊 6 组 HTTP 契约（record 的 GET/DELETE 共用路径 → 5 条）+ config/settings/me 3 条 + 白Miku 6 条（events/say/status/memory/summarize/reset）+ 桌宠模型资源 /white-miku-pet → 共 14 条注册 / 14 个路径
  assert.equal(registerCalls.length, 14);
  const paths = [...routes.keys()].sort();
  assert.deepEqual(paths, [
    '/nightcord-at-25/config',
    '/nightcord-at-25/events',
    '/nightcord-at-25/me',
    '/nightcord-at-25/miku/events',
    '/nightcord-at-25/miku/memory',
    '/nightcord-at-25/miku/reset',
    '/nightcord-at-25/miku/say',
    '/nightcord-at-25/miku/status',
    '/nightcord-at-25/miku/summarize',
    '/nightcord-at-25/record',
    '/nightcord-at-25/settings',
    '/nightcord-at-25/stop',
    '/nightcord-at-25/turn',
    '/white-miku-pet',
  ]);
  for (const route of registerCalls) {
    assert.notEqual(route.auth, 'anonymous');
    assert.equal(route.auth, undefined);
    assert.ok(route.kind === 'exact' || route.kind === 'prefix');
  }
  assert.ok(routes.has('/nightcord-at-25/config'));
  // 清理后路由全部注销
  dispose();
  assert.equal(routes.size, 0);
});

test('apply 在坏 ctx / 缺服务时降级不抛异常', () => {
  assert.doesNotThrow(() => apply(null, {}));
  assert.doesNotThrow(() => apply({}, {}));
  assert.doesNotThrow(() => apply({ webServer: {} }, {}));
  assert.doesNotThrow(() => apply({ webServer: { register() { throw new Error('boom'); } }, llm: {} }, {}));
});

/* ---------------- 模型解析与调用 ---------------- */

test('resolveModel 优先级：config 显式 → agentDefaultModel → null', () => {
  const { ctx } = makeCtx({ selection: { provider: 'p1', model: 'm1' } });
  assert.deepEqual(resolveModel(ctx, {}), { provider: 'p1', model: 'm1' });
  assert.deepEqual(
    resolveModel(ctx, { provider: 'p2', model: 'm2', reasoningEffort: 'low' }),
    { provider: 'p2', model: 'm2', reasoningEffort: 'low' },
  );
  assert.equal(resolveModel({ get: () => ({ currentSelection: () => null }) }, {}), null);
  assert.equal(resolveModel({}, {}), null);
});

test('callModel 正常流：文本/usage/关键 options，无 tools', async () => {
  const { ctx, registerCalls } = makeCtx();
  const callModel = createCallModel(ctx, {});
  const controller = new AbortController();
  const messages = [
    { role: 'system', content: 'SYS' },
    { role: 'user', content: 'U1' },
    { role: 'user', content: 'U2' },
  ];
  const out = await callModel({
    characterId: 'ena',
    messages,
    signal: controller.signal,
    meta: { sessionId: 's1', turnId: 't1', round: 1, style: '吐槽', purpose: 'nightcord-chat' },
  });
  assert.equal(out.error, undefined);
  assert.equal(out.text, '你好');
  assert.deepEqual(out.usage, { inputTokens: 10, outputTokens: 5 });
  const opts = ctx.llmCalls[0];
  assert.equal(opts.provider, 'deepseek');
  assert.equal(opts.model, 'deepseek-chat');
  assert.equal(opts.purpose, 'nightcord-chat');
  assert.equal(opts.sessionId, 's1');
  assert.equal(opts.temperature, 0.9);
  assert.equal(opts.maxTokens, 320);
  assert.equal(opts.system, 'SYS');
  assert.equal(opts.reasoningEffort, 'low');
  assert.equal(opts.signal, controller.signal);
  assert.equal(opts.messages.length, 2);
  assert.ok(opts.messages.every((m) => m.role !== 'system'));
  // DSH LLM 要求 content 为 ContentBlock[]（不能是字符串）
  assert.deepEqual(opts.messages[0].content, [{ type: 'text', text: 'U1' }]);
  assert.deepEqual(opts.messages[1].content, [{ type: 'text', text: 'U2' }]);
  assert.equal('tools' in opts, false);
  void registerCalls;
});

test('callModel 无模型路由返回 NO_MODEL', async () => {
  const { ctx } = makeCtx({ selection: null });
  const callModel = createCallModel(ctx, {});
  const out = await callModel({ characterId: 'ena', messages: [], meta: {} });
  assert.equal(out.error, 'NO_MODEL');
  assert.equal(ctx.llmCalls.length, 0);
});

test('callModel 错误 finish → 错误码映射正确', async () => {
  const cases = [
    ['RATE_LIMIT', 'RATE_LIMIT'],
    ['INVALID_CREDENTIAL', 'AUTH'],
    ['MISSING_CREDENTIAL', 'AUTH'],
    ['ACCOUNT_QUOTA', 'QUOTA'],
    ['CONTEXT_WINDOW_EXCEEDED', 'CONTEXT'],
    ['NO_ADAPTER', 'NO_MODEL'],
    ['UNKNOWN_MODEL', 'NO_MODEL'],
    ['UNSUPPORTED_REASONING_EFFORT', 'BAD_OPTION'],
    ['UNSUPPORTED_OPTION', 'BAD_OPTION'],
    ['EMPTY_RESPONSE', 'BAD_RESPONSE'],
    ['TRANSPORT', 'NETWORK'],
    ['SOMETHING_ELSE', 'NETWORK'],
  ];
  for (const [raw, expected] of cases) {
    const { ctx } = makeCtx({
      streamFactory: () =>
        makeStream([
          { type: 'text-delta', text: '半截' },
          { type: 'finish', reason: { kind: 'error', failure: { code: raw, message: 'x' } } },
        ]),
    });
    const callModel = createCallModel(ctx, {});
    const out = await callModel({ characterId: 'ena', messages: [], meta: { sessionId: 's1' } });
    assert.equal(out.error, expected, raw);
    assert.equal(out.text, '');
  }
  assert.equal(mapFailure('QUOTA'), 'QUOTA');
});

test('callModel abort：timeout 原因 → TIMEOUT，其它 → ABORTED', async () => {
  const c1 = new AbortController();
  c1.abort('timeout');
  const { ctx: ctx1 } = makeCtx({
    streamFactory: () => makeStream([{ type: 'finish', reason: { kind: 'aborted', failure: { code: 'ABORTED' } } }]),
  });
  const out1 = await createCallModel(ctx1, {})({
    characterId: 'ena',
    messages: [],
    signal: c1.signal,
    meta: { sessionId: 's1' },
  });
  assert.equal(out1.error, 'TIMEOUT');

  const c2 = new AbortController();
  c2.abort('user');
  const { ctx: ctx2 } = makeCtx({
    streamFactory: () => makeStream([{ type: 'finish', reason: { kind: 'aborted', failure: { code: 'ABORTED' } } }]),
  });
  const out2 = await createCallModel(ctx2, {})({
    characterId: 'ena',
    messages: [],
    signal: c2.signal,
    meta: { sessionId: 's1' },
  });
  assert.equal(out2.error, 'ABORTED');
});

test('callModel 流抛异常时不抛出，返回错误码', async () => {
  const { ctx } = makeCtx({
    streamFactory: () => ({
      async *[Symbol.asyncIterator]() {
        throw new Error('network down');
      },
    }),
  });
  const out = await createCallModel(ctx, {})({ characterId: 'ena', messages: [], meta: { sessionId: 's1' } });
  assert.equal(out.error, 'UNKNOWN');
  assert.equal(out.text, '');
});

test('callModel 缺 resolveModelInfo 时省略 reasoningEffort', async () => {
  const { ctx } = makeCtx();
  ctx.llm.resolveModelInfo = undefined;
  await createCallModel(ctx, {})({ characterId: 'ena', messages: [], meta: { sessionId: 's1' } });
  assert.equal('reasoningEffort' in ctx.llmCalls[0], false);
});

/* ---------------- HTTP 路由 ---------------- */

test('GET /config 返回 {enabled:true}，非 GET 405', async () => {
  const { ctx, routes } = makeCtx();
  apply(ctx, {});
  const route = routes.get('/nightcord-at-25/config');
  const ok = await callHandler(route, makeReq({ method: 'GET', url: '/nightcord-at-25/config' }));
  assert.equal(ok.statusCode, 200);
  assert.deepEqual(ok.json(), { enabled: true, petEnabled: true });
  const bad = await callHandler(route, makeReq({ method: 'POST' }));
  assert.equal(bad.statusCode, 405);
});

test('POST /turn：202 → 二次 409；坏 JSON / 非法 sessionId / 空文本 400；无模型 503', async () => {
  let release;
  const gate = new Promise((resolve) => {
    release = resolve;
  });
  const { ctx, routes } = makeCtx({
    streamFactory: () => ({
      async *[Symbol.asyncIterator]() {
        await gate;
        yield { type: 'text-delta', text: '嗯' };
        yield { type: 'finish', reason: { kind: 'stop' } };
      },
    }),
  });
  const sessionId = `route-turn-${Date.now()}`;
  apply(ctx, {});
  const route = routes.get('/nightcord-at-25/turn');

  // 坏 JSON
  const badJson = await callHandler(route, makeReq({ method: 'POST', rawBody: '{not json' }));
  assert.equal(badJson.statusCode, 400);
  assert.equal(badJson.json().error, 'bad_request');

  // 非法 sessionId
  const badSid = await callHandler(route, makeReq({ method: 'POST', body: { sessionId: '../evil', text: 'hi' } }));
  assert.equal(badSid.statusCode, 400);
  assert.equal(badSid.json().error, 'bad_session');

  // 空文本
  const emptyText = await callHandler(route, makeReq({ method: 'POST', body: { sessionId, text: '   ' } }));
  assert.equal(emptyText.statusCode, 400);
  assert.equal(emptyText.json().error, 'bad_request');

  // 202
  const first = await callHandler(
    route,
    makeReq({ method: 'POST', body: { sessionId, text: '今天好累', fingerprint: { firstUserText: '今天好累' } } }),
  );
  assert.equal(first.statusCode, 202);
  const body = first.json();
  assert.equal(body.status, 'running');
  assert.equal(body.turnId, 't1');

  // 二次 409
  const second = await callHandler(route, makeReq({ method: 'POST', body: { sessionId, text: '再来' } }));
  assert.equal(second.statusCode, 409);
  assert.equal(second.json().error, 'busy');

  // 等本轮自然结束（放行 mock 流）
  release();
  await new Promise((resolve) => setTimeout(resolve, 120));

  // 无模型 503
  const { ctx: ctxNoModel, routes: routesNoModel } = makeCtx({ selection: null });
  apply(ctxNoModel, {});
  const noModel = await callHandler(
    routesNoModel.get('/nightcord-at-25/turn'),
    makeReq({ method: 'POST', body: { sessionId: `nomodel-${Date.now()}`, text: 'hi' } }),
  );
  assert.equal(noModel.statusCode, 503);
  assert.equal(noModel.json().error, 'no_model');
});

test('apply：无默认模型服务但 cordis config 显式 provider/model → /turn 202，真实调用吃同一路由（F-06）', async () => {
  resetSettingsFile();
  const { ctx, routes } = makeCtx({ noDefaultModel: true });
  const dispose = apply(ctx, { provider: 'cfg-provider', model: 'cfg-model', reasoningEffort: 'low' });
  const route = routes.get('/nightcord-at-25/turn');
  const res = await callHandler(
    route,
    makeReq({ method: 'POST', body: { sessionId: `cfg-model-${Date.now()}`, text: '不用默认模型也能发' } }),
  );
  assert.equal(res.statusCode, 202, res.body);
  const deadline = Date.now() + 2000;
  while (ctx.llmCalls.length === 0 && Date.now() < deadline) {
    await new Promise((resolve) => setTimeout(resolve, 5));
  }
  assert.ok(ctx.llmCalls.length >= 1, '应真正发起模型调用');
  assert.equal(ctx.llmCalls[0].provider, 'cfg-provider');
  assert.equal(ctx.llmCalls[0].model, 'cfg-model');
  assert.equal(ctx.llmCalls[0].reasoningEffort, 'low');
  assert.equal(typeof dispose, 'function');
  dispose();
});

test('POST /stop、GET /record、DELETE /record（含 busy 409）往返', async () => {
  const { ctx, routes } = makeCtx();
  const sessionId = `route-rec-${Date.now()}`;
  apply(ctx, {});
  const turnRoute = routes.get('/nightcord-at-25/turn');
  const recordRoute = routes.get('/nightcord-at-25/record');
  const stopRoute = routes.get('/nightcord-at-25/stop');

  // 先写一条记录并等其完成
  const started = await callHandler(turnRoute, makeReq({ method: 'POST', body: { sessionId, text: '你好' } }));
  assert.equal(started.statusCode, 202);
  await new Promise((resolve) => setTimeout(resolve, 100));

  const got = await callHandler(recordRoute, makeReq({ method: 'GET', url: `/nightcord-at-25/record?sessionId=${sessionId}` }));
  assert.equal(got.statusCode, 200);
  const record = got.json().record;
  assert.equal(record.sessionId, sessionId);
  assert.ok(record.turns.length >= 1);
  assert.equal(record.turns[0].status, 'done');

  // 非法 sessionId
  const badGet = await callHandler(recordRoute, makeReq({ method: 'GET', url: '/nightcord-at-25/record?sessionId=bad%20id' }));
  assert.equal(badGet.statusCode, 400);
  assert.equal(badGet.json().error, 'bad_session');

  // stop：无进行中 turn 返回 stopped:false
  const stopped = await callHandler(stopRoute, makeReq({ method: 'POST', body: { sessionId } }));
  assert.equal(stopped.statusCode, 200);
  assert.equal(stopped.json().stopped, false);

  // DELETE 往返
  const del = await callHandler(recordRoute, makeReq({ method: 'DELETE', url: `/nightcord-at-25/record?sessionId=${sessionId}` }));
  assert.equal(del.statusCode, 200);
  assert.equal(del.json().deleted, true);
  const delAgain = await callHandler(recordRoute, makeReq({ method: 'DELETE', url: `/nightcord-at-25/record?sessionId=${sessionId}` }));
  assert.equal(delAgain.json().deleted, false);
  const after = await callHandler(recordRoute, makeReq({ method: 'GET', url: `/nightcord-at-25/record?sessionId=${sessionId}` }));
  assert.equal(after.json().record, null);
});

test('POST /turn 接受 online 数组并只让在线成员发言；空数组/非数组 400', async () => {
  const { ctx, routes } = makeCtx();
  apply(ctx, {});
  const turnRoute = routes.get('/nightcord-at-25/turn');
  const recordRoute = routes.get('/nightcord-at-25/record');
  const sid = `route-online-${Date.now()}`;

  const bad1 = await callHandler(turnRoute, makeReq({ method: 'POST', body: { sessionId: sid, text: 'hi', online: [] } }));
  assert.equal(bad1.statusCode, 400);
  const bad2 = await callHandler(turnRoute, makeReq({ method: 'POST', body: { sessionId: sid, text: 'hi', online: 'kanade' } }));
  assert.equal(bad2.statusCode, 400);

  const ok = await callHandler(turnRoute, makeReq({ method: 'POST', body: { sessionId: sid, text: 'hi', online: ['kanade', 'mizuki'] } }));
  assert.equal(ok.statusCode, 202);
  for (let i = 0; i < 150; i += 1) {
    const r = await callHandler(recordRoute, makeReq({ method: 'GET', url: `/nightcord-at-25/record?sessionId=${sid}` }));
    const t = r.json().record && r.json().record.turns.at(-1);
    if (t && t.status !== 'running') break;
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
  const got = await callHandler(recordRoute, makeReq({ method: 'GET', url: `/nightcord-at-25/record?sessionId=${sid}` }));
  const turn = got.json().record.turns.at(-1);
  assert.equal(turn.status, 'done');
  assert.ok(turn.rounds.length >= 2);
  for (const r of turn.rounds) assert.deepEqual([...r.order].sort(), ['kanade', 'mizuki']);
});

test('DELETE /record 默认先备份为 .cleared.json；backupOnClear=false 时直接删除', async () => {
  const dir = path.join(TMP_HOME, 'nightcord-at-25', 'sessions');

  // 默认开启备份
  const { ctx, routes } = makeCtx();
  const sidA = `route-clear-a-${Date.now()}`;
  apply(ctx, {});
  const turnRoute = routes.get('/nightcord-at-25/turn');
  const recordRoute = routes.get('/nightcord-at-25/record');
  const started = await callHandler(turnRoute, makeReq({ method: 'POST', body: { sessionId: sidA, text: '你好' } }));
  assert.equal(started.statusCode, 202);
  for (let i = 0; i < 100; i += 1) {
    const r = await callHandler(recordRoute, makeReq({ method: 'GET', url: `/nightcord-at-25/record?sessionId=${sidA}` }));
    const t = r.json().record && r.json().record.turns.at(-1);
    if (t && t.status !== 'running') break;
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
  const del = await callHandler(recordRoute, makeReq({ method: 'DELETE', url: `/nightcord-at-25/record?sessionId=${sidA}` }));
  assert.equal(del.statusCode, 200);
  const body = del.json();
  assert.equal(body.deleted, true);
  assert.match(body.backup, new RegExp(`^${sidA}\\.\\d+\\.cleared\\.json$`));
  assert.equal(fs.existsSync(path.join(dir, `${sidA}.json`)), false);
  assert.ok(fs.readFileSync(path.join(dir, body.backup), 'utf8').includes('你好'));

  // backupOnClear:false → 直接删除，不产生 .cleared 文件
  const { ctx: ctx2, routes: routes2 } = makeCtx();
  const sidB = `route-clear-b-${Date.now()}`;
  apply(ctx2, { backupOnClear: false });
  const turnRoute2 = routes2.get('/nightcord-at-25/turn');
  const recordRoute2 = routes2.get('/nightcord-at-25/record');
  const started2 = await callHandler(turnRoute2, makeReq({ method: 'POST', body: { sessionId: sidB, text: '你好' } }));
  assert.equal(started2.statusCode, 202);
  for (let i = 0; i < 100; i += 1) {
    const r = await callHandler(recordRoute2, makeReq({ method: 'GET', url: `/nightcord-at-25/record?sessionId=${sidB}` }));
    const t = r.json().record && r.json().record.turns.at(-1);
    if (t && t.status !== 'running') break;
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
  const del2 = await callHandler(recordRoute2, makeReq({ method: 'DELETE', url: `/nightcord-at-25/record?sessionId=${sidB}` }));
  assert.equal(del2.statusCode, 200);
  assert.deepEqual(del2.json(), { deleted: true, backup: null });
  assert.equal(fs.existsSync(path.join(dir, `${sidB}.json`)), false);
  assert.equal(
    fs.readdirSync(dir).some((n) => n.startsWith(`${sidB}.`) && n.endsWith('.cleared.json')),
    false,
  );
});

test('DELETE /record 在 turn 进行中返回 409 busy', async () => {
  let release;
  const gate = new Promise((resolve) => {
    release = resolve;
  });
  const { ctx, routes } = makeCtx({
    streamFactory: () => ({
      async *[Symbol.asyncIterator]() {
        await gate;
        yield { type: 'text-delta', text: '好了' };
        yield { type: 'finish', reason: { kind: 'stop' } };
      },
    }),
  });
  const sessionId = `route-busy-${Date.now()}`;
  apply(ctx, {});
  const turnRoute = routes.get('/nightcord-at-25/turn');
  const recordRoute = routes.get('/nightcord-at-25/record');
  const stopRoute = routes.get('/nightcord-at-25/stop');

  const started = await callHandler(turnRoute, makeReq({ method: 'POST', body: { sessionId, text: '在吗' } }));
  assert.equal(started.statusCode, 202);

  const del = await callHandler(recordRoute, makeReq({ method: 'DELETE', url: `/nightcord-at-25/record?sessionId=${sessionId}` }));
  assert.equal(del.statusCode, 409);
  assert.equal(del.json().error, 'busy');

  const stop = await callHandler(stopRoute, makeReq({ method: 'POST', body: { sessionId } }));
  assert.equal(stop.json().stopped, true);

  release();
  await new Promise((resolve) => setTimeout(resolve, 120));
});

test('GET /record 在 turn 进行中保留 running（不误报 aborted/reload）', async () => {
  let release;
  const gate = new Promise((resolve) => {
    release = resolve;
  });
  const { ctx, routes } = makeCtx({
    streamFactory: () => ({
      async *[Symbol.asyncIterator]() {
        await gate;
        yield { type: 'text-delta', text: '好了' };
        yield { type: 'finish', reason: { kind: 'stop' } };
      },
    }),
  });
  const sessionId = `route-running-${Date.now()}`;
  apply(ctx, {});
  const turnRoute = routes.get('/nightcord-at-25/turn');
  const recordRoute = routes.get('/nightcord-at-25/record');

  const started = await callHandler(turnRoute, makeReq({ method: 'POST', body: { sessionId, text: '在吗' } }));
  assert.equal(started.statusCode, 202);
  const turnId = started.json().turnId;

  // 生成中读记录：最后一条 turn 必须仍是 running，而不是被崩溃恢复改成 aborted/reload
  const during = await callHandler(recordRoute, makeReq({ method: 'GET', url: `/nightcord-at-25/record?sessionId=${sessionId}` }));
  assert.equal(during.statusCode, 200);
  const last = during.json().record.turns.at(-1);
  assert.equal(last.id, turnId);
  assert.equal(last.status, 'running');
  assert.equal(last.reason, null);
  assert.equal(last.endedAt, null);

  release();
  for (let i = 0; i < 100; i += 1) {
    const res = await callHandler(recordRoute, makeReq({ method: 'GET', url: `/nightcord-at-25/record?sessionId=${sessionId}` }));
    const t = res.json().record.turns.at(-1);
    if (t.status !== 'running') break;
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
  const after = await callHandler(recordRoute, makeReq({ method: 'GET', url: `/nightcord-at-25/record?sessionId=${sessionId}` }));
  assert.equal(after.json().record.turns.at(-1).status, 'done');
});

/* ---------------- 运行时设置路由（v1.2 P2） ---------------- */

test('GET /settings：默认值（settings 为空对象，effective 为默认配置），非 GET/POST 405', async () => {
  resetSettingsFile();
  try {
    const { ctx, routes } = makeCtx();
    apply(ctx, {});
    const route = routes.get('/nightcord-at-25/settings');
    assert.ok(route);
    assert.equal(route.kind, 'exact');
    assert.notEqual(route.auth, 'anonymous');
    const res = await callHandler(route, makeReq({ method: 'GET', url: '/nightcord-at-25/settings' }));
    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.json(), {
      settings: {},
      effective: {
        nightcordChat: true,
        whiteMikuPet: true,
        backupOnClear: true,
        mikuAutoMemory: true,
        crisisCare: false,
        mikuModel: '',
        mikuKnowledgeBase: 'Nightcord 夜聊总结',
        petScale: 1,
        petOpacity: 1,
      },
    });
    const put = await callHandler(route, makeReq({ method: 'PUT' }));
    assert.equal(put.statusCode, 405);
  } finally {
    resetSettingsFile();
  }
});

test('POST /settings：合法部分更新 200 并落盘；非法键/类型/JSON 400 bad_settings', async () => {
  resetSettingsFile();
  try {
    const { ctx, routes } = makeCtx();
    apply(ctx, {});
    const route = routes.get('/nightcord-at-25/settings');

    const ok = await callHandler(
      route,
      makeReq({ method: 'POST', body: { petScale: 1.2, nightcordChat: false, mikuModel: 'm-1' } }),
    );
    assert.equal(ok.statusCode, 200);
    const body = ok.json();
    assert.deepEqual(body.settings, { petScale: 1.2, nightcordChat: false, mikuModel: 'm-1' });
    assert.equal(body.effective.petScale, 1.2);
    assert.equal(body.effective.nightcordChat, false);
    assert.equal(body.effective.mikuModel, 'm-1');
    assert.equal(body.effective.whiteMikuPet, true);
    assert.deepEqual(JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf8')), body.settings);

    // 部分更新保留已有值
    const second = await callHandler(route, makeReq({ method: 'POST', body: { petOpacity: 0.6 } }));
    assert.equal(second.statusCode, 200);
    assert.deepEqual(second.json().settings, {
      petScale: 1.2,
      nightcordChat: false,
      mikuModel: 'm-1',
      petOpacity: 0.6,
    });

    // GET 反映最新设置
    const got = await callHandler(route, makeReq({ method: 'GET' }));
    assert.equal(got.statusCode, 200);
    assert.deepEqual(got.json().settings, second.json().settings);
    assert.equal(got.json().effective.petOpacity, 0.6);

    // 非法：未知键 / 类型 / 范围 / 非法 JSON / 非对象
    const cases = [
      { method: 'POST', body: { bogus: true } },
      { method: 'POST', body: { nightcordChat: 'yes' } },
      { method: 'POST', body: { petScale: 9 } },
      { method: 'POST', body: { mikuModel: 1 } },
      { method: 'POST', rawBody: '{not json' },
      { method: 'POST', body: [] },
      { method: 'POST', rawBody: '"str"' },
    ];
    for (const req of cases) {
      const bad = await callHandler(route, makeReq(req));
      assert.equal(bad.statusCode, 400, JSON.stringify(req));
      assert.equal(bad.json().error, 'bad_settings');
      assert.ok(typeof bad.json().message === 'string' && bad.json().message.length > 0);
    }
    // 非法请求不得改动已保存设置
    assert.deepEqual(JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf8')), second.json().settings);
  } finally {
    resetSettingsFile();
  }
});

test('settings.json 里 nightcordChat=false 时下次启动仍注册 /config、/settings、/me 与桌宠资源路由', async () => {
  resetSettingsFile();
  try {
    writeSettingsFile({ nightcordChat: false });
    const { ctx, routes, registerCalls } = makeCtx();
    apply(ctx, {});
    assert.deepEqual([...routes.keys()].sort(), [
      '/nightcord-at-25/config',
      '/nightcord-at-25/me',
      '/nightcord-at-25/settings',
      '/white-miku-pet',
    ]);
    assert.equal(registerCalls.length, 4);
    const config = await callHandler(routes.get('/nightcord-at-25/config'), makeReq({ method: 'GET' }));
    assert.deepEqual(config.json(), { enabled: false, petEnabled: true });
    const got = await callHandler(routes.get('/nightcord-at-25/settings'), makeReq({ method: 'GET' }));
    assert.equal(got.statusCode, 200);
    assert.deepEqual(got.json().settings, { nightcordChat: false });
    assert.equal(got.json().effective.nightcordChat, false);
    assert.equal(got.json().effective.whiteMikuPet, true);
    // 右键菜单可把它重新打开
    const reopened = await callHandler(
      routes.get('/nightcord-at-25/settings'),
      makeReq({ method: 'POST', body: { nightcordChat: true } }),
    );
    assert.equal(reopened.statusCode, 200);
    assert.equal(reopened.json().effective.nightcordChat, true);

    // 两者都关（settings 覆盖 cordis）→ 仍保持零注册
    writeSettingsFile({ nightcordChat: false, whiteMikuPet: false });
    const { ctx: ctxOff, registerCalls: callsOff } = makeCtx();
    apply(ctxOff, {});
    assert.equal(callsOff.length, 0);
  } finally {
    resetSettingsFile();
  }
});

test('POST /settings 运行时把 backupOnClear 改为 false 后 DELETE /record 不再产生 .cleared.json', async () => {
  resetSettingsFile();
  try {
    const { ctx, routes } = makeCtx();
    apply(ctx, {});
    const settingsRoute = routes.get('/nightcord-at-25/settings');
    const recordRoute = routes.get('/nightcord-at-25/record');
    const dir = path.join(TMP_HOME, 'nightcord-at-25', 'sessions');

    const off = await callHandler(settingsRoute, makeReq({ method: 'POST', body: { backupOnClear: false } }));
    assert.equal(off.statusCode, 200);
    assert.equal(off.json().effective.backupOnClear, false);

    const sidA = `route-clear-rt-a-${Date.now()}`;
    store.saveRecord(store.newRecord(sidA, null));
    const delA = await callHandler(recordRoute, makeReq({ method: 'DELETE', url: `/nightcord-at-25/record?sessionId=${sidA}` }));
    assert.equal(delA.statusCode, 200);
    assert.deepEqual(delA.json(), { deleted: true, backup: null });
    assert.equal(fs.existsSync(path.join(dir, `${sidA}.json`)), false);
    assert.equal(
      fs.readdirSync(dir).some((n) => n.startsWith(`${sidA}.`) && n.endsWith('.cleared.json')),
      false,
    );

    // 改回 true 立即生效
    const on = await callHandler(settingsRoute, makeReq({ method: 'POST', body: { backupOnClear: true } }));
    assert.equal(on.statusCode, 200);
    const sidB = `route-clear-rt-b-${Date.now()}`;
    store.saveRecord(store.newRecord(sidB, null));
    const delB = await callHandler(recordRoute, makeReq({ method: 'DELETE', url: `/nightcord-at-25/record?sessionId=${sidB}` }));
    assert.equal(delB.statusCode, 200);
    const bodyB = delB.json();
    assert.equal(bodyB.deleted, true);
    assert.match(bodyB.backup, new RegExp(`^${sidB}\\.\\d+\\.cleared\\.json$`));
  } finally {
    resetSettingsFile();
  }
});

/* ---------------- 桌宠模型资源路由 ---------------- */

test('桌宠资源路由：读取 model3.json、拒绝路径穿越、缺失文件 404', async () => {
  const { ctx, routes } = makeCtx();
  apply(ctx, {});
  const route = routes.get('/white-miku-pet');
  assert.ok(route);
  assert.equal(route.kind, 'prefix');
  assert.notEqual(route.auth, 'anonymous');

  // 200：真实 model3.json
  const res = makeRes();
  await route.handler(makeReq({ method: 'GET', url: '/white-miku-pet/v2_21miku_night_t01.model3.json' }), res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.headers['content-type'], 'application/json; charset=utf-8');
  assert.ok(res.body.includes('v2_21miku_night_t01.moc3'));

  // 路径穿越 / 空路径 → 404
  for (const bad of ['/white-miku-pet/', '/white-miku-pet/../package.json', '/white-miku-pet/..%2F..%2Fpackage.json']) {
    const r = makeRes();
    await route.handler(makeReq({ method: 'GET', url: bad }), r);
    assert.equal(r.statusCode, 404, bad);
  }

  // 缺失文件 → 404
  const missing = makeRes();
  await route.handler(makeReq({ method: 'GET', url: '/white-miku-pet/no-such-file.json' }), missing);
  assert.equal(missing.statusCode, 404);
});

/* ---------------- hub 与 SSE ---------------- */

test('createHub：按 sessionId 路由、剥离 sessionId、seq 单调递增', () => {
  const hub = createHub();
  const a = [];
  const b = [];
  const offA = hub.subscribe('sa', (event, payload) => a.push([event, payload]));
  hub.subscribe('sb', (event, payload) => b.push([event, payload]));

  hub.emit('typing', { sessionId: 'sa', speaker: 'ena' });
  hub.emit('line', { sessionId: 'sa', turnId: 't1', round: 1, line: { speaker: 'ena', text: '嗯' } });
  hub.emit('turn', { sessionId: 'sb', turnId: 't9', status: 'done', reason: null });
  hub.emit('turn', { sessionId: 'nobody', turnId: 't2', status: 'done', reason: null });

  assert.equal(a.length, 2);
  assert.equal(a[0][0], 'typing');
  assert.deepEqual(a[0][1], { speaker: 'ena', seq: 1 });
  assert.equal('sessionId' in a[0][1], false);
  assert.equal(a[1][1].seq, 2);
  assert.equal(b.length, 1);
  assert.equal(b[0][1].seq, 3);
  assert.equal('sessionId' in b[0][1], false);

  offA();
  hub.emit('typing', { sessionId: 'sa', speaker: 'kanade' });
  assert.equal(a.length, 2);
  assert.equal(b.length, 1);
});

test('SSE /events：首帧 hello，事件顺序与剥离 sessionId，断连清理', async () => {
  const { ctx, routes } = makeCtx();
  const sessionId = `sse-${Date.now()}`;
  const hub = createHub();
  const fakeOrchestrator = {
    startTurn() { return { turnId: 't1' }; },
    stopTurn() { return false; },
    isRunning: () => false,
    dispose() {},
  };
  const store = {
    validateSessionId: (id) => typeof id === 'string' && /^[A-Za-z0-9_-]{1,128}$/.test(id),
    loadRecord: () => ({ record: null, fresh: true }),
    deleteRecord: () => false,
    fingerprintOf: () => null,
  };
  void ctx;
  const webRoutes = new Map();
  const rctx = { webServer: { register: (r) => { webRoutes.set(r.path, r); return () => webRoutes.delete(r.path); } } };
  const dispose = registerRoutes(rctx, { orchestrator: fakeOrchestrator, config: { enabled: true }, store, hub });

  const eventsRoute = webRoutes.get('/nightcord-at-25/events');
  assert.ok(eventsRoute && typeof eventsRoute.resource === 'function');

  // 非法 sessionId → 400
  const bad = eventsRoute.resource({ url: '/nightcord-at-25/events?sessionId=..%2Fx', signal: new AbortController().signal });
  assert.equal(bad.status, 400);

  const controller = new AbortController();
  const response = eventsRoute.resource({ url: `/nightcord-at-25/events?sessionId=${sessionId}`, signal: controller.signal });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('content-type'), 'text/event-stream; charset=utf-8');
  assert.equal(response.headers.get('cache-control'), 'no-cache, no-transform');

  const reader = response.body.getReader();
  const hello = await readSseFrame(reader);
  assert.match(hello, /^id: \d+\nevent: hello\ndata: \{.*"running":false.*\}\n\n$/);

  hub.emit('typing', { sessionId, speaker: 'ena' });
  hub.emit('line', { sessionId, turnId: 't1', round: 1, line: { speaker: 'ena', text: '嗯' } });
  hub.emit('turn', { sessionId, turnId: 't1', status: 'done', reason: null });

  const f1 = await readSseFrame(reader);
  const f2 = await readSseFrame(reader);
  const f3 = await readSseFrame(reader);
  assert.match(f1, /event: typing\ndata: \{.*"speaker":"ena".*"seq":\d+.*\}/);
  assert.match(f2, /event: line\n/);
  assert.match(f3, /event: turn\ndata: \{.*"status":"done".*"reason":null.*\}/);
  for (const frame of [f1, f2, f3]) {
    assert.equal(frame.includes('"sessionId"'), false, 'SSE 事件必须剥离 sessionId');
  }
  const seqOf = (frame) => Number(JSON.parse(frame.split('data: ')[1]).seq);
  assert.ok(seqOf(f1) < seqOf(f2) && seqOf(f2) < seqOf(f3));

  // 断连：abort 后 hub 不再保留订阅者
  controller.abort();
  await new Promise((resolve) => setTimeout(resolve, 20));
  hub.emit('typing', { sessionId, speaker: 'kanade' });
  // 已关闭的流不应再吐出数据
  const after = await reader.read();
  assert.equal(after.done, true);

  dispose();
  assert.equal(webRoutes.size, 0);
});

/* ---------------- 白Miku 通道骨架（v1.2 P3） ---------------- */

test('GET /miku/events：首帧 hello(running:false)、15s ping、miku-say / miku-state 推送与断连清理', async () => {
  const sessionId = `miku-sse-${Date.now()}`;
  const mikuHub = createMikuHub();
  const webRoutes = new Map();
  const rctx = {
    webServer: {
      register: (r) => { webRoutes.set(r.path, r); return () => webRoutes.delete(r.path); },
    },
  };
  const fakeStore = {
    validateSessionId: (id) => typeof id === 'string' && /^[A-Za-z0-9_-]{1,128}$/.test(id),
    loadRecord: () => ({ record: null, fresh: true }),
    deleteRecord: () => false,
    fingerprintOf: () => null,
  };
  const dispose = registerRoutes(rctx, {
    orchestrator: { isRunning: () => true },
    config: { enabled: true },
    store: fakeStore,
    hub: createHub(),
    mikuHub,
  });

  const eventsRoute = webRoutes.get('/nightcord-at-25/miku/events');
  assert.ok(eventsRoute && typeof eventsRoute.resource === 'function');
  assert.equal(eventsRoute.kind, 'exact');
  assert.notEqual(eventsRoute.auth, 'anonymous');

  // 非法 sessionId → 400
  const bad = eventsRoute.resource({ url: '/nightcord-at-25/miku/events?sessionId=..%2Fx', signal: new AbortController().signal });
  assert.equal(bad.status, 400);

  // 捕获 setInterval 参数验证 15s ping，同时保持真实定时器可清理
  const realSetInterval = globalThis.setInterval;
  let captured = null;
  globalThis.setInterval = (fn, ms) => {
    captured = { fn, ms };
    const timer = realSetInterval(() => {}, 60000);
    if (timer && typeof timer.unref === 'function') timer.unref();
    return timer;
  };
  const controller = new AbortController();
  let response;
  try {
    response = eventsRoute.resource({
      url: `/nightcord-at-25/miku/events?sessionId=${sessionId}`,
      signal: controller.signal,
    });
  } finally {
    globalThis.setInterval = realSetInterval;
  }
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('content-type'), 'text/event-stream; charset=utf-8');
  assert.ok(captured, '必须启动 ping 定时器');
  assert.equal(captured.ms, 15000);

  const reader = response.body.getReader();
  const hello = await readSseFrame(reader);
  assert.match(hello, /^id: \d+\nevent: hello\ndata: \{.*"running":false.*\}\n\n$/);

  // 手动触发 ping 定时器回调
  captured.fn();
  const ping = await readSseFrame(reader);
  assert.match(ping, /^id: \d+\nevent: ping\ndata: \{.*"seq":\d+.*\}\n\n$/);

  // hub 推送 miku-say / miku-state（payload 字段定死）
  mikuHub.say(sessionId, { text: '晚上好', kind: 'private' });
  const sayFrame = await readSseFrame(reader);
  assert.match(sayFrame, /event: miku-say\n/);
  const sayData = JSON.parse(sayFrame.split('data: ')[1]);
  assert.equal(sayData.text, '晚上好');
  assert.equal(sayData.kind, 'private');
  assert.equal(typeof sayData.at, 'string');
  assert.ok(sayData.at.length > 0);
  assert.equal('sessionId' in sayData, false);
  assert.equal('pending' in sayData, false);
  assert.equal(typeof sayData.seq, 'number');

  mikuHub.say(sessionId, { text: '被点名了', kind: 'public', pending: true });
  const sayFrame2 = await readSseFrame(reader);
  const sayData2 = JSON.parse(sayFrame2.split('data: ')[1]);
  assert.equal(sayData2.kind, 'public');
  assert.equal(sayData2.pending, true);
  assert.equal('system' in sayData2, false);

  // system:true 透传（P4 agent 失败/超时系统提示）
  mikuHub.say(sessionId, { text: '白Miku 暂时没接上（timeout）', kind: 'private', system: true });
  const sayFrame3 = await readSseFrame(reader);
  const sayData3 = JSON.parse(sayFrame3.split('data: ')[1]);
  assert.equal(sayData3.text, '白Miku 暂时没接上（timeout）');
  assert.equal(sayData3.system, true);
  assert.equal(sayData3.kind, 'private');

  mikuHub.state(sessionId, true);
  const stateFrame = await readSseFrame(reader);
  assert.match(stateFrame, /event: miku-state\n/);
  const stateData = JSON.parse(stateFrame.split('data: ')[1]);
  assert.equal(stateData.thinking, true);
  assert.equal('sessionId' in stateData, false);

  // 别的 session 的事件不会串到这个连接
  mikuHub.say('other-session', { text: '不应出现', kind: 'private' });

  // 断连清理
  controller.abort();
  await new Promise((resolve) => setTimeout(resolve, 20));
  const after = await reader.read();
  assert.equal(after.done, true);

  dispose();
  assert.equal(webRoutes.size, 0);
});

test('POST /miku/say：参数校验（缺 sessionId / 空 text / 超长 / 坏 JSON → 400）；未注入 mikuAgent → 501 占位', async () => {
  const { ctx, routes } = makeCtx();
  registerRoutes(ctx, { config: { enabled: true, petEnabled: false }, store, hub: createHub() });
  const route = routes.get('/nightcord-at-25/miku/say');
  assert.ok(route);
  assert.equal(route.kind, 'exact');
  assert.notEqual(route.auth, 'anonymous');

  const sid = `miku-say-${Date.now()}`;

  const wrongMethod = await callHandler(route, makeReq({ method: 'GET' }));
  assert.equal(wrongMethod.statusCode, 405);
  assert.equal(wrongMethod.json().error, 'method_not_allowed');

  const badJson = await callHandler(route, makeReq({ method: 'POST', rawBody: '{not json' }));
  assert.equal(badJson.statusCode, 400);
  assert.equal(badJson.json().error, 'bad_request');

  const cases = [
    [{ text: '你好' }, 'bad_session'],
    [{ sessionId: '../evil', text: '你好' }, 'bad_session'],
    [{ sessionId: '', text: '你好' }, 'bad_session'],
    [{ sessionId: sid }, 'bad_request'],
    [{ sessionId: sid, text: '' }, 'bad_request'],
    [{ sessionId: sid, text: '   ' }, 'bad_request'],
    [{ sessionId: sid, text: 123 }, 'bad_request'],
    [{ sessionId: sid, text: 'a'.repeat(2001) }, 'bad_request'],
    [[], 'bad_request'],
  ];
  for (const [body, code] of cases) {
    const res = await callHandler(route, makeReq({ method: 'POST', body }));
    assert.equal(res.statusCode, 400, JSON.stringify(body));
    assert.equal(res.json().error, code, JSON.stringify(body));
    assert.ok(typeof res.json().message === 'string' && res.json().message.length > 0);
  }

  // 合法请求（含 2000 字上限）→ 未注入 mikuAgent 时 501 占位
  const ok = await callHandler(route, makeReq({ method: 'POST', body: { sessionId: sid, text: '在吗' } }));
  assert.equal(ok.statusCode, 501);
  assert.deepEqual(ok.json(), { error: 'not_implemented', message: '白Miku agent 未接入' });

  const maxLen = await callHandler(route, makeReq({ method: 'POST', body: { sessionId: sid, text: 'a'.repeat(2000) } }));
  assert.equal(maxLen.statusCode, 501);
});

test('POST /miku/say：注入 fake mikuAgent → 202 {ok:true,queued:true} 且 agent.say 被调用；不可用/抛错 → 503 miku_unavailable', async () => {
  const calls = [];
  const makeFake = (impl) => ({
    say(input) {
      calls.push(input);
      return impl(input);
    },
  });

  // 成功 → 202（不等待回复，回复走 SSE）
  {
    const { ctx, routes } = makeCtx();
    const dispose = registerRoutes(ctx, {
      config: { enabled: true, petEnabled: false },
      store,
      hub: createHub(),
      mikuAgent: makeFake(async () => ({ ok: true, queued: true })),
    });
    const route = routes.get('/nightcord-at-25/miku/say');
    const res = await callHandler(route, makeReq({ method: 'POST', body: { sessionId: 'sess-ok', text: ' 你好 ' } }));
    assert.equal(res.statusCode, 202);
    assert.deepEqual(res.json(), { ok: true, queued: true });
    assert.equal(calls.length, 1);
    assert.deepEqual(calls[0], {
      sessionId: 'sess-ok',
      text: ' 你好 ',
      kind: 'private',
      context: { userText: ' 你好 ', historyLines: [] },
    });
    dispose();
  }

  // agent 返回 ok:false → 503
  {
    const { ctx, routes } = makeCtx();
    registerRoutes(ctx, {
      config: { enabled: true, petEnabled: false },
      store,
      hub: createHub(),
      mikuAgent: makeFake(async () => ({ ok: false, error: 'miku_unavailable', message: '白Miku 尚未就绪' })),
    });
    const route = routes.get('/nightcord-at-25/miku/say');
    const res = await callHandler(route, makeReq({ method: 'POST', body: { sessionId: 'sess-off', text: '在吗' } }));
    assert.equal(res.statusCode, 503);
    assert.equal(res.json().error, 'miku_unavailable');
    assert.equal(res.json().message, '白Miku 尚未就绪');
  }

  // agent 抛错 → 503
  {
    const { ctx, routes } = makeCtx();
    registerRoutes(ctx, {
      config: { enabled: true, petEnabled: false },
      store,
      hub: createHub(),
      mikuAgent: makeFake(async () => {
        throw new Error('agent boom');
      }),
    });
    const route = routes.get('/nightcord-at-25/miku/say');
    const res = await callHandler(route, makeReq({ method: 'POST', body: { sessionId: 'sess-boom', text: '在吗' } }));
    assert.equal(res.statusCode, 503);
    assert.equal(res.json().error, 'miku_unavailable');
    assert.equal(res.json().message, 'agent boom');
  }
});

test('POST /miku/say：apply 后无 agents 服务 → 503 miku_unavailable（不挂起、不伪造回复）', async () => {
  const { ctx, routes } = makeCtx();
  const dispose = apply(ctx, {});
  const route = routes.get('/nightcord-at-25/miku/say');
  const res = await callHandler(route, makeReq({ method: 'POST', body: { sessionId: 'sess-noagents', text: '在吗' } }));
  assert.equal(res.statusCode, 503);
  assert.equal(res.json().error, 'miku_unavailable');
  assert.equal(typeof res.json().message, 'string');
  dispose();
});

test('GET /miku/status：注入 mikuAgent → 返回 status()；未注入 → {ready:false}；非 GET → 405', async () => {
  {
    const { ctx, routes } = makeCtx();
    const fakeStatus = {
      ready: true,
      sessionId: 'miku-nightcord-at-25',
      model: { provider: 'p', model: 'm' },
      presetMounted: true,
      busy: false,
      lastError: null,
    };
    registerRoutes(ctx, {
      config: { enabled: true, petEnabled: false },
      store,
      hub: createHub(),
      mikuAgent: { say: async () => ({ ok: true, queued: true }), status: () => fakeStatus },
    });
    const route = routes.get('/nightcord-at-25/miku/status');
    assert.ok(route);
    assert.equal(route.kind, 'exact');
    assert.notEqual(route.auth, 'anonymous');
    const res = await callHandler(route, makeReq({ method: 'GET' }));
    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.json(), fakeStatus);
    const wrong = await callHandler(route, makeReq({ method: 'POST', body: {} }));
    assert.equal(wrong.statusCode, 405);
    assert.equal(wrong.json().error, 'method_not_allowed');
  }
  {
    const { ctx, routes } = makeCtx();
    registerRoutes(ctx, { config: { enabled: true, petEnabled: false }, store, hub: createHub() });
    const route = routes.get('/nightcord-at-25/miku/status');
    const res = await callHandler(route, makeReq({ method: 'GET' }));
    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.json(), { ready: false });
  }
});

test('GET /me：只返回登录账号 name/avatarUrl，绝不泄露 token/contact/id；未登录 → profile:null；非 GET → 405', async () => {
  const secretAccount = {
    lastProfile: {
      token: 'SECRET-TOKEN-123',
      profile: {
        status: 'ready',
        value: {
          id: 'user-id-secret',
          name: 'IMAWANOKIWA',
          avatarUrl: 'https://static.deepseek.com/user-avatar/c-test',
          contact: 'secret@example.com',
        },
      },
    },
  };
  {
    const { ctx, routes } = makeCtx({ account: secretAccount });
    apply(ctx, {});
    const route = routes.get('/nightcord-at-25/me');
    assert.ok(route);
    assert.equal(route.kind, 'exact');
    assert.notEqual(route.auth, 'anonymous');
    const res = await callHandler(route, makeReq({ method: 'GET' }));
    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.json(), {
      ok: true,
      profile: { name: 'IMAWANOKIWA', avatarUrl: 'https://static.deepseek.com/user-avatar/c-test' },
    });
    const raw = res.body;
    for (const forbidden of ['SECRET-TOKEN-123', 'secret@example.com', 'user-id-secret', 'token', 'contact']) {
      assert.equal(raw.includes(forbidden), false, `响应不得包含 ${forbidden}`);
    }
    const wrong = await callHandler(route, makeReq({ method: 'POST', body: {} }));
    assert.equal(wrong.statusCode, 405);
    assert.equal(wrong.json().error, 'method_not_allowed');
  }
  {
    // 未登录
    const { ctx, routes } = makeCtx();
    apply(ctx, {});
    const res = await callHandler(routes.get('/nightcord-at-25/me'), makeReq({ method: 'GET' }));
    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.json(), { ok: true, profile: null });
  }
  {
    // nightcordChat=false 仍注册 /me
    const { ctx, routes } = makeCtx({ account: secretAccount });
    apply(ctx, { nightcordChat: false });
    const res = await callHandler(routes.get('/nightcord-at-25/me'), makeReq({ method: 'GET' }));
    assert.equal(res.statusCode, 200);
    assert.equal(res.json().profile.name, 'IMAWANOKIWA');
  }
});

test('nightcordChat=false 时不注册 miku 路由（/miku/events、/miku/say、/miku/status、/miku/memory、/miku/summarize、/miku/reset 均不存在）', () => {
  const { ctx, routes } = makeCtx();
  apply(ctx, { nightcordChat: false });
  assert.equal(routes.has('/nightcord-at-25/miku/events'), false);
  assert.equal(routes.has('/nightcord-at-25/miku/say'), false);
  assert.equal(routes.has('/nightcord-at-25/miku/status'), false);
  assert.equal(routes.has('/nightcord-at-25/miku/memory'), false);
  assert.equal(routes.has('/nightcord-at-25/miku/summarize'), false);
  assert.equal(routes.has('/nightcord-at-25/miku/reset'), false);
  assert.equal(routes.has('/nightcord-at-25/events'), false);
});

/* ---------------- P5：群聊联动与可见性边界 ---------------- */

test('collectPublicHistoryLines：按时间顺序合并 mikuLines + 成功台词，排除 pass/error，只留最近 12 条', () => {
  const rec = {
    turns: [
      {
        id: 't1',
        mikuLines: [{ speaker: 'miku', text: '公开插话' }],
        rounds: [
          {
            n: 1,
            lines: [
              { speaker: 'kanade', pass: false, error: null, text: 'L01' },
              { speaker: 'mafuyu', pass: true, error: null, text: '' },
              { speaker: 'ena', pass: false, error: 'TIMEOUT', text: '' },
            ],
          },
        ],
      },
      {
        id: 't2',
        rounds: [
          {
            n: 1,
            lines: Array.from({ length: 12 }, (_, i) => ({
              speaker: 'mizuki',
              pass: false,
              error: null,
              text: `L${String(i + 2).padStart(2, '0')}`,
            })),
          },
        ],
      },
    ],
  };
  const lines = collectPublicHistoryLines(rec);
  assert.equal(lines.length, 12);
  assert.equal(lines[0].text, 'L02');
  assert.equal(lines[11].text, 'L13');
  const all = collectPublicHistoryLines(rec, 100);
  assert.deepEqual(all[0], { speaker: 'miku', text: '公开插话' });
  assert.deepEqual(all[1], { speaker: 'kanade', text: 'L01' });
  assert.equal(all.some((l) => l.text === '' || l.speaker === 'mafuyu' || l.speaker === 'ena'), false);
  assert.deepEqual(collectPublicHistoryLines(null), []);
  assert.equal(mentionsMiku('白Miku 在吗'), true);
  assert.equal(mentionsMiku('今天好累'), false);
});

test('P5：POST /miku/say 私聊不写 record，context.historyLines 带最近公开台词（含 mikuLines）', async () => {
  const { ctx, routes } = makeCtx();
  const calls = [];
  const mikuAgent = {
    say: async (input) => {
      calls.push(input);
      return { ok: true, queued: true };
    },
  };
  const dispose = registerRoutes(ctx, {
    config: { enabled: true, petEnabled: false },
    store,
    hub: createHub(),
    mikuAgent,
  });
  const sid = `route-p5-priv-${Date.now()}`;
  const rec = store.newRecord(sid, null);
  rec.turns.push({
    id: 't1',
    status: 'done',
    reason: null,
    care: false,
    user: { text: '白Miku 在吗', at: '2026-12-17T00:00:00.000Z' },
    startedAt: '2026-12-17T00:00:00.000Z',
    endedAt: '2026-12-17T00:00:01.000Z',
    mikuLines: [{ speaker: 'miku', text: '我在呢～', at: '2026-12-17T00:00:00.500Z' }],
    rounds: [
      {
        n: 1,
        order: ['kanade'],
        lines: [
          { speaker: 'kanade', style: '温柔', pass: false, care: false, text: '辛苦了', raw: null, ms: 1, error: null, usage: null },
          { speaker: 'ena', style: '吐槽', pass: true, care: false, text: '', raw: null, ms: 1, error: null, usage: null },
        ],
      },
    ],
  });
  store.saveRecord(rec);
  const before = JSON.stringify(store.loadRecord(sid).record);

  const route = routes.get('/nightcord-at-25/miku/say');
  const res = await callHandler(route, makeReq({ method: 'POST', body: { sessionId: sid, text: '悄悄问一句' } }));
  assert.equal(res.statusCode, 202);
  assert.deepEqual(res.json(), { ok: true, queued: true });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].kind, 'private');
  assert.equal(calls[0].text, '悄悄问一句');
  assert.equal(calls[0].context.userText, '悄悄问一句');
  assert.deepEqual(calls[0].context.historyLines, [
    { speaker: 'miku', text: '我在呢～' },
    { speaker: 'kanade', text: '辛苦了' },
  ]);
  // 私聊不写 record、不产生新 turn
  assert.equal(JSON.stringify(store.loadRecord(sid).record), before);
  dispose();
});

test('P5：/turn 点名白Miku → 经 orchestrator 调 mikuAgent.sayAndWait(kind:public)；私聊不触发四人且带公开上下文', async () => {
  const { ctx, routes } = makeCtx();
  const mikuCalls = [];
  const mikuAgent = {
    sayAndWait: async (input) => {
      mikuCalls.push(input);
      return { text: '我在呢～', error: null };
    },
    say: async (input) => {
      mikuCalls.push(input);
      return { ok: true, queued: true };
    },
  };
  const hub = createHub();
  const callModel = createCallModel(ctx, {});
  const orchestrator = createOrchestrator({ store, callModel, emit: hub.emit, rng: () => 0.3, mikuAgent });
  const dispose = registerRoutes(ctx, {
    orchestrator,
    config: { enabled: true, petEnabled: false },
    store,
    hub,
    mikuAgent,
  });
  const turnRoute = routes.get('/nightcord-at-25/turn');
  const recordRoute = routes.get('/nightcord-at-25/record');
  const sayRoute = routes.get('/nightcord-at-25/miku/say');
  const sid = `route-p5-${Date.now()}`;

  const started = await callHandler(
    turnRoute,
    makeReq({ method: 'POST', body: { sessionId: sid, text: '白Miku 你怎么看？' } }),
  );
  assert.equal(started.statusCode, 202);
  for (let i = 0; i < 200; i += 1) {
    const r = await callHandler(recordRoute, makeReq({ method: 'GET', url: `/nightcord-at-25/record?sessionId=${sid}` }));
    const t = r.json().record && r.json().record.turns.at(-1);
    if (t && t.status !== 'running') break;
    await new Promise((resolve) => setTimeout(resolve, 10));
  }

  assert.equal(mikuCalls.length, 1);
  assert.equal(mikuCalls[0].sessionId, sid);
  assert.equal(mikuCalls[0].text, '白Miku 你怎么看？');
  assert.equal(mikuCalls[0].kind, 'public');
  assert.deepEqual(mikuCalls[0].context, { userText: '白Miku 你怎么看？', historyLines: [] });

  const recRes = await callHandler(recordRoute, makeReq({ method: 'GET', url: `/nightcord-at-25/record?sessionId=${sid}` }));
  const rec = recRes.json().record;
  const turn = rec.turns.at(-1);
  assert.equal(turn.status, 'done');
  assert.equal(turn.mikuLines.length, 1);
  assert.equal(turn.mikuLines[0].speaker, 'miku');
  assert.equal(turn.mikuLines[0].text, '我在呢～');

  // 私聊：不写 record、不触发四人；带夜聊室最近公开台词（含 mikuLines）
  const beforeTurns = rec.turns.length;
  const priv = await callHandler(sayRoute, makeReq({ method: 'POST', body: { sessionId: sid, text: '悄悄问一句' } }));
  assert.equal(priv.statusCode, 202);
  assert.equal(mikuCalls.length, 2);
  assert.equal(mikuCalls[1].kind, 'private');
  assert.equal(mikuCalls[1].text, '悄悄问一句');
  assert.equal(mikuCalls[1].context.userText, '悄悄问一句');
  const hist = mikuCalls[1].context.historyLines;
  assert.ok(hist.length <= 12 && hist.length > 0);
  assert.ok(hist.some((l) => l.speaker === 'miku' && l.text === '我在呢～'));
  assert.ok(hist.some((l) => l.speaker === 'kanade' && l.text === '你好'));

  const after = await callHandler(recordRoute, makeReq({ method: 'GET', url: `/nightcord-at-25/record?sessionId=${sid}` }));
  assert.equal(after.json().record.turns.length, beforeTurns);
  assert.equal(after.json().record.turns.at(-1).mikuLines.length, 1);
  dispose();
});


/* ---------------- P6：本地记忆 / 知识库总结 / 会话重置 ---------------- */

test('isSummaryIntent：动词 + 对象 / 短句「总结一下」命中；长文本与普通聊天不命中', () => {
  assert.equal(isSummaryIntent('总结一下这次聊天'), true);
  assert.equal(isSummaryIntent('帮我汇总今天的夜聊'), true);
  assert.equal(isSummaryIntent('整理一下对话记录'), true);
  assert.equal(isSummaryIntent('把这次聊天总结进知识库'), true);
  assert.equal(isSummaryIntent('总结一下'), true);
  assert.equal(isSummaryIntent('总结'), true);
  assert.equal(isSummaryIntent('帮我总结下吧'), true);

  assert.equal(isSummaryIntent('今天好累'), false);
  assert.equal(isSummaryIntent('在吗'), false);
  assert.equal(isSummaryIntent('总结'), true);
  assert.equal(isSummaryIntent(''), false);
  assert.equal(isSummaryIntent(null), false);
  assert.equal(isSummaryIntent(123), false);
  // 长文本（如粘贴的聊天记录）不当作指令
  assert.equal(isSummaryIntent('总结' + '聊天'.repeat(40)), false);
});

test('GET /miku/memory：读不到返回空串，读到返回 {ok:true,text,chars}；非 GET → 405', async () => {
  const memDir = path.join(TMP_HOME, 'nightcord-at-25', 'miku');
  const memFile = path.join(memDir, 'memory.md');
  try {
    fs.rmSync(memFile, { force: true });
  } catch {
    // ignore
  }
  const { ctx, routes } = makeCtx();
  const dispose = registerRoutes(ctx, { config: { enabled: true, petEnabled: false }, store, hub: createHub() });
  const route = routes.get('/nightcord-at-25/miku/memory');
  assert.ok(route);
  assert.equal(route.kind, 'exact');
  assert.notEqual(route.auth, 'anonymous');

  const empty = await callHandler(route, makeReq({ method: 'GET' }));
  assert.equal(empty.statusCode, 200);
  assert.deepEqual(empty.json(), { ok: true, text: '', chars: 0 });

  fs.mkdirSync(memDir, { recursive: true });
  fs.writeFileSync(memFile, '- [2026-12-18 01:00] 用户：在吗 / 白Miku：在呢～\n', 'utf8');
  const got = await callHandler(route, makeReq({ method: 'GET' }));
  assert.equal(got.statusCode, 200);
  const body = got.json();
  assert.equal(body.ok, true);
  assert.equal(body.text, '- [2026-12-18 01:00] 用户：在吗 / 白Miku：在呢～');
  assert.equal(body.chars, body.text.length);

  const wrong = await callHandler(route, makeReq({ method: 'POST', body: {} }));
  assert.equal(wrong.statusCode, 405);
  assert.equal(wrong.json().error, 'method_not_allowed');

  try {
    fs.rmSync(memFile, { force: true });
  } catch {
    // ignore
  }
  dispose();
});

test('POST /miku/summarize：未注入 → 501；fake summary ok → 200；不可用 → 503；空记录 → 200 ok:false；参数非法 400', async () => {
  const sid = `route-sum-${Date.now()}`;
  // 未注入
  {
    const { ctx, routes } = makeCtx();
    registerRoutes(ctx, { config: { enabled: true, petEnabled: false }, store, hub: createHub() });
    const route = routes.get('/nightcord-at-25/miku/summarize');
    assert.ok(route);
    assert.equal(route.kind, 'exact');
    assert.notEqual(route.auth, 'anonymous');
    const res = await callHandler(route, makeReq({ method: 'POST', body: { sessionId: sid } }));
    assert.equal(res.statusCode, 501);
    assert.equal(res.json().error, 'not_implemented');
  }

  // 注入 fake summary
  {
    const calls = [];
    const { ctx, routes } = makeCtx();
    const dispose = registerRoutes(ctx, {
      config: { enabled: true, petEnabled: false },
      store,
      hub: createHub(),
      mikuSummary: {
        summarize: async (input) => {
          calls.push(input);
          if (input.sessionId === 'sum-unavailable') return { ok: false, error: 'knowledge_unavailable', message: '知识库服务不可用' };
          if (input.sessionId === 'sum-empty') return { ok: false, error: 'empty', message: '本次夜聊还没有可总结的内容' };
          if (input.sessionId === 'sum-boom') throw new Error('boom');
          return { ok: true, base: 'Nightcord 夜聊总结', title: '夜聊总结 2026-12-18 02:00', chars: 12 };
        },
      },
    });
    const route = routes.get('/nightcord-at-25/miku/summarize');

    const wrong = await callHandler(route, makeReq({ method: 'GET' }));
    assert.equal(wrong.statusCode, 405);

    const badJson = await callHandler(route, makeReq({ method: 'POST', rawBody: '{not json' }));
    assert.equal(badJson.statusCode, 400);
    assert.equal(badJson.json().error, 'bad_request');

    const badSid = await callHandler(route, makeReq({ method: 'POST', body: { sessionId: '../evil' } }));
    assert.equal(badSid.statusCode, 400);
    assert.equal(badSid.json().error, 'bad_session');

    const ok = await callHandler(route, makeReq({ method: 'POST', body: { sessionId: sid } }));
    assert.equal(ok.statusCode, 200);
    assert.deepEqual(ok.json(), { ok: true, base: 'Nightcord 夜聊总结', title: '夜聊总结 2026-12-18 02:00' });
    assert.deepEqual(calls[0], { sessionId: sid });

    const unavailable = await callHandler(route, makeReq({ method: 'POST', body: { sessionId: 'sum-unavailable' } }));
    assert.equal(unavailable.statusCode, 503);
    assert.equal(unavailable.json().ok, false);
    assert.equal(unavailable.json().error, 'knowledge_unavailable');
    assert.equal(unavailable.json().message, '知识库服务不可用');

    const empty = await callHandler(route, makeReq({ method: 'POST', body: { sessionId: 'sum-empty' } }));
    assert.equal(empty.statusCode, 200);
    assert.deepEqual(empty.json(), { ok: false, error: 'empty', message: '本次夜聊还没有可总结的内容' });

    const boom = await callHandler(route, makeReq({ method: 'POST', body: { sessionId: 'sum-boom' } }));
    assert.equal(boom.statusCode, 503);
    assert.equal(boom.json().error, 'summary_unavailable');
    assert.equal(boom.json().message, 'boom');
    dispose();
  }
});

test('POST /miku/say：命中总结意图 → 202 action:summarize 并异步推 system 气泡，不调用 mikuAgent.say', async () => {
  const sid = `route-say-sum-${Date.now()}`;
  const mikuHub = createMikuHub();
  const events = [];
  const off = mikuHub.subscribe(sid, (event, payload) => events.push({ event, payload }));
  const agentCalls = [];
  const summaryCalls = [];
  let summaryResult = { ok: true, base: 'Nightcord 夜聊总结', title: '夜聊总结 2026-12-18 02:00' };
  const { ctx, routes } = makeCtx();
  const dispose = registerRoutes(ctx, {
    config: { enabled: true, petEnabled: false },
    store,
    hub: createHub(),
    mikuHub,
    mikuAgent: {
      say: async (input) => {
        agentCalls.push(input);
        return { ok: true, queued: true };
      },
    },
    mikuSummary: {
      summarize: async (input) => {
        summaryCalls.push(input);
        return summaryResult;
      },
    },
  });
  const route = routes.get('/nightcord-at-25/miku/say');

  const res = await callHandler(route, makeReq({ method: 'POST', body: { sessionId: sid, text: '总结一下这次聊天' } }));
  assert.equal(res.statusCode, 202);
  assert.deepEqual(res.json(), { ok: true, action: 'summarize', queued: true });
  assert.equal(agentCalls.length, 0);
  for (let i = 0; i < 100 && events.length === 0; i += 1) await new Promise((r) => setTimeout(r, 5));
  assert.equal(summaryCalls.length, 1);
  assert.deepEqual(summaryCalls[0], { sessionId: sid });
  assert.equal(events.length, 1);
  assert.equal(events[0].event, 'miku-say');
  assert.equal(events[0].payload.kind, 'private');
  assert.equal(events[0].payload.system, true);
  assert.equal(events[0].payload.text, '已把本次夜聊总结写入知识库「Nightcord 夜聊总结」：夜聊总结 2026-12-18 02:00');

  // 失败结果 → system 气泡「总结没写成：<error>」
  events.length = 0;
  summaryResult = { ok: false, error: 'empty' };
  const res2 = await callHandler(route, makeReq({ method: 'POST', body: { sessionId: sid, text: '帮我汇总今天的夜聊' } }));
  assert.equal(res2.statusCode, 202);
  for (let i = 0; i < 100 && events.length === 0; i += 1) await new Promise((r) => setTimeout(r, 5));
  assert.equal(events.length, 1);
  assert.equal(events[0].payload.system, true);
  assert.equal(events[0].payload.text, '总结没写成：empty');

  // 非总结意图仍走普通 agent
  const res3 = await callHandler(route, makeReq({ method: 'POST', body: { sessionId: sid, text: '在吗' } }));
  assert.equal(res3.statusCode, 202);
  assert.deepEqual(res3.json(), { ok: true, queued: true });
  assert.equal(agentCalls.length, 1);
  assert.equal(agentCalls[0].text, '在吗');

  off();
  dispose();
});

test('POST /miku/reset：fake mikuAgent.reset 被调用 → 200 {ok:true}；未注入 / 失败 / 抛错 → 503；非 POST → 405', async () => {
  const sid = `route-reset-${Date.now()}`;
  {
    let resetCalls = 0;
    const { ctx, routes } = makeCtx();
    registerRoutes(ctx, {
      config: { enabled: true, petEnabled: false },
      store,
      hub: createHub(),
      mikuAgent: {
        reset: async () => {
          resetCalls += 1;
          return { ok: true };
        },
      },
    });
    const route = routes.get('/nightcord-at-25/miku/reset');
    assert.ok(route);
    assert.equal(route.kind, 'exact');
    assert.notEqual(route.auth, 'anonymous');
    const ok = await callHandler(route, makeReq({ method: 'POST', body: {} }));
    assert.equal(ok.statusCode, 200);
    assert.deepEqual(ok.json(), { ok: true });
    assert.equal(resetCalls, 1);
    const wrong = await callHandler(route, makeReq({ method: 'GET' }));
    assert.equal(wrong.statusCode, 405);
  }
  {
    const { ctx, routes } = makeCtx();
    registerRoutes(ctx, { config: { enabled: true, petEnabled: false }, store, hub: createHub(), mikuAgent: { say: async () => ({ ok: true }) } });
    const res = await callHandler(routes.get('/nightcord-at-25/miku/reset'), makeReq({ method: 'POST', body: { sessionId: sid } }));
    assert.equal(res.statusCode, 503);
    assert.equal(res.json().error, 'miku_unavailable');
  }
  {
    const { ctx, routes } = makeCtx();
    registerRoutes(ctx, {
      config: { enabled: true, petEnabled: false },
      store,
      hub: createHub(),
      mikuAgent: { reset: async () => ({ ok: false, error: 'miku_unavailable', message: '白Miku 重新创建失败' }) },
    });
    const res = await callHandler(routes.get('/nightcord-at-25/miku/reset'), makeReq({ method: 'POST', body: {} }));
    assert.equal(res.statusCode, 503);
    assert.equal(res.json().message, '白Miku 重新创建失败');
  }
  {
    const { ctx, routes } = makeCtx();
    registerRoutes(ctx, {
      config: { enabled: true, petEnabled: false },
      store,
      hub: createHub(),
      mikuAgent: { reset: async () => ({ ok: false, error: 'busy', message: '白Miku 正在回复，请稍后再清空会话' }) },
    });
    const res = await callHandler(routes.get('/nightcord-at-25/miku/reset'), makeReq({ method: 'POST', body: {} }));
    assert.equal(res.statusCode, 409);
    assert.equal(res.json().error, 'busy');
    assert.equal(res.json().message, '白Miku 正在回复，请稍后再清空会话');
  }
  {
    const { ctx, routes } = makeCtx();
    registerRoutes(ctx, {
      config: { enabled: true, petEnabled: false },
      store,
      hub: createHub(),
      mikuAgent: {
        reset: async () => {
          throw new Error('reset boom');
        },
      },
    });
    const res = await callHandler(routes.get('/nightcord-at-25/miku/reset'), makeReq({ method: 'POST', body: {} }));
    assert.equal(res.statusCode, 503);
    assert.equal(res.json().message, 'reset boom');
  }
});
