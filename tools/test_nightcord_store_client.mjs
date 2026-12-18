#!/usr/bin/env node
/* T08 客户端数据层 store-client.js 单测（node:test，零依赖，零联网）。
 * 用 vm 加载 plugin/src/client/store-client.js，mock fetch / SSE 流 / 假定时器 / NC.page / document.baseURI。 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(HERE, '..', 'plugin', 'src', 'client', 'store-client.js');
const SOURCE = fs.readFileSync(SRC, 'utf8');

const BASE = 'https://host/dataops/proxy/3080/';
const STRINGS = {
  quiet: '房间安静了',
  errTimeout: '等太久了，她们没接上话',
  errAuth: '模型鉴权失败，检查一下 DSH 的模型配置',
  errQuota: '模型额度用完了',
  errNetwork: '网络没连上',
  errNoModel: '没有可用的模型，先在 DSH 里选一个默认模型',
  errGeneric: '这次没接上',
  busyClear: '还在生成中，先停止再清空',
  retryHint: '再发一次试试',
};

async function flushMicro() {
  for (let i = 0; i < 8; i += 1) await Promise.resolve();
  await new Promise((resolve) => setImmediate(resolve));
  for (let i = 0; i < 8; i += 1) await Promise.resolve();
}

function makeTimers() {
  let now = 0;
  let seq = 1;
  const tasks = new Map();
  return {
    setTimeout(fn, ms) {
      const id = seq++;
      tasks.set(id, { fn, at: now + (Number(ms) || 0), interval: 0 });
      return id;
    },
    clearTimeout(id) {
      tasks.delete(id);
    },
    setInterval(fn, ms) {
      const id = seq++;
      const iv = Math.max(1, Number(ms) || 1);
      tasks.set(id, { fn, at: now + iv, interval: iv });
      return id;
    },
    clearInterval(id) {
      tasks.delete(id);
    },
    pendingCount() {
      return tasks.size;
    },
    async advance(ms) {
      const target = now + ms;
      let guard = 0;
      while (guard < 500) {
        guard += 1;
        let dueId = null;
        let due = null;
        for (const [id, t] of tasks) {
          if (t.at <= target && (!due || t.at < due.at)) {
            due = t;
            dueId = id;
          }
        }
        if (!due) break;
        now = due.at;
        if (due.interval) due.at = now + due.interval;
        else tasks.delete(dueId);
        due.fn();
        await flushMicro();
      }
      now = target;
      await flushMicro();
    },
  };
}

function makeSseStream(cancelError) {
  const queue = [];
  let waiter = null;
  let closed = false;
  const encoder = new TextEncoder();
  const pushRaw = (obj) => {
    if (waiter) {
      const w = waiter;
      waiter = null;
      w(obj);
    } else {
      queue.push(obj);
    }
  };
  return {
    push(text) {
      if (closed) return;
      pushRaw({ value: encoder.encode(text), done: false });
    },
    close() {
      if (closed) return;
      closed = true;
      pushRaw({ value: undefined, done: true });
    },
    body: {
      getReader() {
        return {
          read() {
            if (queue.length > 0) return Promise.resolve(queue.shift());
            if (closed) return Promise.resolve({ value: undefined, done: true });
            return new Promise((resolve) => {
              waiter = resolve;
            });
          },
          cancel() {
            closed = true;
            if (cancelError) return Promise.reject(cancelError);
            return Promise.resolve();
          },
        };
      },
    },
  };
}

function jsonRes(status, data) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => data,
  };
}

function sseFrame(event, data) {
  return `id: ${data.seq}\nevent: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
}

function makeEnv({ baseURI = BASE, handler = null, cancelError = null } = {}) {
  const timers = makeTimers();
  const pageCalls = [];
  const page = {
    render: (r) => pageCalls.push(['render', r]),
    appendLine: (turnId, round, line) => pageCalls.push(['appendLine', turnId, round, line]),
    setTyping: (s) => pageCalls.push(['setTyping', s]),
    setTurn: (status, reason) => pageCalls.push(['setTurn', status, reason]),
    showCare: (t) => pageCalls.push(['showCare', t]),
    setBanner: (t) => pageCalls.push(['setBanner', t]),
    setEnabled: (f) => pageCalls.push(['setEnabled', f]),
  };
  const requests = [];
  const streams = [];
  const hooks = { handler };

  const fetchMock = (input, init = {}) => {
    const method = String(init.method || 'GET').toUpperCase();
    const url = String(input);
    const req = {
      url,
      method,
      body: init.body ? JSON.parse(init.body) : null,
      headers: init.headers || {},
      signal: init.signal || null,
    };
    requests.push(req);

    if (url.includes('/nightcord-at-25/events')) {
      const stream = makeSseStream(cancelError);
      streams.push(stream);
      if (req.signal) {
        req.signal.addEventListener('abort', () => stream.close());
      }
      if (hooks.handler) {
        const custom = hooks.handler(req, stream);
        if (custom !== undefined) return Promise.resolve(custom);
      }
      return Promise.resolve({ ok: true, status: 200, body: stream.body });
    }
    if (hooks.handler) {
      const custom = hooks.handler(req);
      if (custom !== undefined) return Promise.resolve(custom);
    }
    return Promise.resolve(jsonRes(200, { record: null }));
  };

  const sandbox = {
    NC: { STRINGS },
    document: { baseURI },
    fetch: fetchMock,
    URL,
    TextDecoder,
    AbortController,
    console: { warn: () => {}, log: () => {}, error: () => {} },
    setTimeout: timers.setTimeout,
    clearTimeout: timers.clearTimeout,
    setInterval: timers.setInterval,
    clearInterval: timers.clearInterval,
  };
  vm.createContext(sandbox);
  vm.runInContext(SOURCE, sandbox, { filename: SRC });
  sandbox.NC.client._bind({ page });

  return {
    NC: sandbox.NC,
    client: sandbox.NC.client,
    pageCalls,
    requests,
    streams,
    timers,
    hooks,
    page,
    callsOf: (name) => pageCalls.filter((c) => c[0] === name),
    clearCalls: () => {
      pageCalls.length = 0;
    },
  };
}

/* ---------------- URL 前缀 ---------------- */

test('所有请求 URL 相对 document.baseURI 构造，保留代理前缀，无根绝对路径', async () => {
  const env = makeEnv({
    handler: (req) => {
      if (req.url.includes('/record') && req.method === 'GET') return jsonRes(200, { record: null });
      if (req.url.includes('/turn')) return jsonRes(202, { turnId: 't1', status: 'running' });
      if (req.url.includes('/events')) return undefined;
      return undefined;
    },
  });
  env.client.attach({ sessionId: 's1' });
  await flushMicro();
  env.client.send('你好');
  await flushMicro();

  assert.ok(env.requests.length >= 3);
  for (const req of env.requests) {
    assert.ok(req.url.startsWith(BASE + 'nightcord-at-25/'), `URL 前缀不对：${req.url}`);
    assert.equal(new URL(req.url).pathname.startsWith('/nightcord-at-25/'), false);
  }
  const urls = env.requests.map((r) => r.url);
  assert.ok(urls.some((u) => u.includes('/nightcord-at-25/record?sessionId=s1')));
  assert.ok(urls.some((u) => u.includes('/nightcord-at-25/events?sessionId=s1')));
  assert.ok(urls.some((u) => u.includes('/nightcord-at-25/turn')));
  const turnReq = env.requests.find((r) => r.url.includes('/turn'));
  assert.equal(turnReq.headers.credentials, undefined); // credentials 在 fetch init 上，不在 headers
});

/* ---------------- attach 与 SSE ---------------- */

test('attach：record null → render(null)；SSE hello/typing/line/turn 事件序列正确', async () => {
  let recordCall = 0;
  const doneRecord = {
    v: 1,
    sessionId: 's1',
    updatedAt: '2026-12-17T10:00:00.000Z',
    turns: [
      {
        id: 't1',
        status: 'done',
        reason: null,
        user: { text: '你好', at: '2026-12-17T10:00:00.000Z' },
        rounds: [{ n: 1, order: ['ena'], lines: [{ speaker: 'ena', pass: false, error: null, care: false, text: '嗯。' }] }],
      },
    ],
  };
  const env = makeEnv({
    handler: (req) => {
      if (req.url.includes('/record') && req.method === 'GET') {
        recordCall += 1;
        return jsonRes(200, { record: recordCall === 1 ? null : doneRecord });
      }
      if (req.url.includes('/events')) return undefined;
      return undefined;
    },
  });

  env.client.attach({ sessionId: 's1' });
  await flushMicro();
  assert.equal(env.pageCalls[0][0], 'render');
  assert.equal(env.pageCalls[0][1], null);
  assert.equal(env.client.state.mode, 'idle');
  assert.equal(env.streams.length, 1);

  const stream = env.streams[0];
  stream.push(sseFrame('hello', { seq: 0, running: false }));
  await flushMicro();
  assert.equal(env.client.state.mode, 'sse');

  stream.push(sseFrame('typing', { seq: 1, speaker: 'ena' }));
  await flushMicro();
  const line = { speaker: 'ena', pass: false, care: false, text: '嗯。', error: null };
  stream.push(sseFrame('line', { seq: 2, turnId: 't1', round: 1, line }));
  await flushMicro();
  stream.push(sseFrame('turn', { seq: 3, turnId: 't1', status: 'done', reason: null }));
  await flushMicro();

  const names = env.pageCalls.map((c) => c[0]);
  assert.deepEqual(names.slice(0, 6), ['render', 'setTyping', 'setTyping', 'appendLine', 'setTyping', 'setTurn']);
  assert.deepEqual(env.callsOf('setTyping')[0], ['setTyping', 'ena']);
  assert.deepEqual(env.callsOf('setTyping')[1], ['setTyping', null]);
  assert.deepEqual(JSON.parse(JSON.stringify(env.callsOf('appendLine')[0])), ['appendLine', 't1', 1, line]);
  assert.deepEqual(env.callsOf('setTurn')[0], ['setTurn', 'done', null]);
  assert.equal(env.client.state.busy, false);
  assert.equal(env.client.state.lastSeq, 3);
  // 终态后补一次 GET record 对齐 → 第二次 render(doneRecord)
  const renders = env.callsOf('render');
  assert.equal(renders.length, 2);
  assert.equal(renders[1][1], doneRecord);
  assert.equal(recordCall, 2);
});

test('hello.running === true → setTurn("running")、busy=true', async () => {
  const env = makeEnv();
  env.client.attach({ sessionId: 's1' });
  await flushMicro();
  env.streams[0].push(sseFrame('hello', { seq: 0, running: true }));
  await flushMicro();
  assert.equal(env.client.state.busy, true);
  assert.ok(env.callsOf('setTurn').some((c) => c[1] === 'running'));
});

test('重连时 hello.seq 回退 → 重新 GET record 并 render 对齐', async () => {
  let recordCalls = 0;
  const record = { v: 1, sessionId: 's1', updatedAt: 'x', turns: [] };
  const env = makeEnv({
    handler: (req) => {
      if (req.url.includes('/record') && req.method === 'GET') {
        recordCalls += 1;
        return jsonRes(200, { record });
      }
      return undefined;
    },
  });
  env.client.attach({ sessionId: 's1' });
  await flushMicro();
  const s0 = env.streams[0];
  s0.push(sseFrame('hello', { seq: 10, running: false }));
  await flushMicro();
  assert.equal(recordCalls, 1);
  assert.equal(env.client.state.lastSeq, 10);

  // 流意外结束 → 500ms 后重连
  s0.close();
  await flushMicro();
  await env.timers.advance(500);
  assert.equal(env.streams.length, 2);
  env.streams[1].push(sseFrame('hello', { seq: 5, running: false }));
  await flushMicro();
  assert.equal(recordCalls, 2, 'seq 回退必须重拉 record');
  assert.equal(env.callsOf('render').length, 2);
  // lastSeq 取 max
  assert.equal(env.client.state.lastSeq, 10);
});

test('SSE 连续失败 3 次（初始 + 2 次重试）→ 回退轮询，250ms 后签名变化触发 render', async () => {
  let polledRecord = null;
  const env = makeEnv({
    handler: (req) => {
      if (req.url.includes('/events')) return jsonRes(503, { error: 'unavailable' });
      if (req.url.includes('/record') && req.method === 'GET') return jsonRes(200, { record: polledRecord });
      return undefined;
    },
  });
  env.client.attach({ sessionId: 's1' });
  await flushMicro();
  // 初始失败 → 500ms 重试 → 失败 → 1000ms 重试 → 失败 → 进入轮询
  await env.timers.advance(500);
  await env.timers.advance(1000);
  assert.equal(env.client.state.mode, 'poll');
  const eventsRequests = env.requests.filter((r) => r.url.includes('/events'));
  assert.equal(eventsRequests.length, 3);

  polledRecord = {
    v: 1,
    sessionId: 's1',
    updatedAt: '2026-12-17T10:00:01.000Z',
    turns: [{ id: 't1', status: 'running', reason: null, user: { text: '你好', at: 'x' }, rounds: [] }],
  };
  const rendersBefore = env.callsOf('render').length;
  await env.timers.advance(250);
  assert.equal(env.callsOf('render').length, rendersBefore + 1);
  assert.equal(env.client.state.busy, true);
  assert.ok(env.callsOf('setTurn').some((c) => c[1] === 'running'));

  // 相同签名不再重复 render
  await env.timers.advance(250);
  assert.equal(env.callsOf('render').length, rendersBefore + 1);
});

/* ---------------- 动作 ---------------- */

test('send：首次附带 fingerprint；202 → setTurn running 并拉 record render', async () => {
  let sent = false;
  let recordsAfterSent = 0;
  const env = makeEnv({
    handler: (req) => {
      if (req.url.includes('/turn')) {
        sent = true;
        return jsonRes(202, { turnId: 't1', status: 'running' });
      }
      if (req.url.includes('/record') && req.method === 'GET') {
        if (!sent) return jsonRes(200, { record: null });
        recordsAfterSent += 1;
        const status = recordsAfterSent === 1 ? 'running' : 'done';
        return jsonRes(200, { record: { v: 1, sessionId: 's1', updatedAt: 'y', turns: [{ id: 't1', status, user: { text: '今天好累', at: 'x' }, rounds: [] }] } });
      }
      return undefined;
    },
  });
  env.client.attach({ sessionId: 's1' });
  await flushMicro();
  await env.client.send('  今天好累  ');
  await flushMicro();

  const turnReq = env.requests.find((r) => r.url.includes('/turn'));
  assert.equal(turnReq.method, 'POST');
  assert.equal(turnReq.body.sessionId, 's1');
  assert.equal(turnReq.body.text, '今天好累');
  assert.deepEqual(turnReq.body.fingerprint, { firstUserText: '今天好累', sessionCreatedAt: null });
  assert.ok(env.callsOf('setTurn').some((c) => c[1] === 'running'));
  const renders = env.callsOf('render');
  assert.equal(renders.length, 2);
  assert.equal(renders[1][1].turns[0].user.text, '今天好累');

  // 结束第一轮（清 busy），第二次发送不再附带 fingerprint（recordWasEmpty 已复位）
  env.streams[0].push(sseFrame('hello', { seq: 0, running: false }));
  env.streams[0].push(sseFrame('turn', { seq: 1, turnId: 't1', status: 'done', reason: null }));
  await flushMicro();
  await env.client.send('还在吗');
  await flushMicro();
  const turnReqs = env.requests.filter((r) => r.url.includes('/turn'));
  assert.equal(turnReqs.length, 2);
  assert.equal('fingerprint' in turnReqs[1].body, false);
});

test('send：带 online 选项时请求体带 online 数组；不传则不带该字段', async () => {
  const runningRecord = {
    v: 1, sessionId: 's1', updatedAt: 'y',
    turns: [{ id: 't1', status: 'running', reason: null, user: { text: '在吗', at: 'x' }, rounds: [] }],
  };
  const makeEnvWithTurn = () => {
    let sent = false;
    return makeEnv({
      handler: (req) => {
        if (req.url.includes('/turn')) {
          sent = true;
          return jsonRes(202, { turnId: 't1', status: 'running' });
        }
        if (req.url.includes('/record') && req.method === 'GET') return jsonRes(200, { record: sent ? runningRecord : null });
        return undefined;
      },
    });
  };
  const envA = makeEnvWithTurn();
  envA.client.attach({ sessionId: 's1' });
  await flushMicro();
  await envA.client.send('在吗', { online: ['kanade', 'ena'] });
  await flushMicro();
  const reqA = envA.requests.find((r) => r.url.includes('/turn'));
  assert.deepEqual(Array.from(reqA.body.online), ['kanade', 'ena']);

  const envB = makeEnvWithTurn();
  envB.client.attach({ sessionId: 's1' });
  await flushMicro();
  await envB.client.send('在吗');
  await flushMicro();
  const reqB = envB.requests.find((r) => r.url.includes('/turn'));
  assert.equal('online' in reqB.body, false);
});

test('send：409 保持 busy；503 → errNoModel 且 busy=false；400 → errGeneric；网络异常 → errNetwork', async () => {
  // 409
  const env409 = makeEnv({
    handler: (req) => {
      if (req.url.includes('/turn')) return jsonRes(409, { error: 'busy' });
      return undefined;
    },
  });
  env409.client.attach({ sessionId: 's1' });
  await flushMicro();
  await env409.client.send('hi');
  await flushMicro();
  assert.equal(env409.client.state.busy, true);

  // 503
  const env503 = makeEnv({
    handler: (req) => {
      if (req.url.includes('/turn')) return jsonRes(503, { error: 'no_model' });
      return undefined;
    },
  });
  env503.client.attach({ sessionId: 's1' });
  await flushMicro();
  await env503.client.send('hi');
  await flushMicro();
  assert.equal(env503.client.state.busy, false);
  assert.equal(env503.callsOf('setBanner').pop()[1], STRINGS.errNoModel);

  // 400
  const env400 = makeEnv({
    handler: (req) => {
      if (req.url.includes('/turn')) return jsonRes(400, { error: 'bad_request' });
      return undefined;
    },
  });
  env400.client.attach({ sessionId: 's1' });
  await flushMicro();
  await env400.client.send('hi');
  await flushMicro();
  assert.equal(env400.callsOf('setBanner').pop()[1], STRINGS.errGeneric);

  // 网络异常
  const envNet = makeEnv({
    handler: (req) => {
      if (req.url.includes('/turn')) return Promise.reject(new Error('offline'));
      return undefined;
    },
  });
  envNet.client.attach({ sessionId: 's1' });
  await flushMicro();
  await envNet.client.send('hi');
  await flushMicro();
  assert.equal(envNet.client.state.busy, false);
  assert.equal(envNet.callsOf('setBanner').pop()[1], STRINGS.errNetwork);
});

test('stop：POST /stop；turn(aborted, user) 后 busy=false 且无错误横幅', async () => {
  const env = makeEnv({
    handler: (req) => {
      if (req.url.includes('/stop')) return jsonRes(200, { stopped: true });
      return undefined;
    },
  });
  env.client.attach({ sessionId: 's1' });
  await flushMicro();
  env.streams[0].push(sseFrame('hello', { seq: 0, running: true }));
  await flushMicro();
  await env.client.stop();
  await flushMicro();
  const stopReq = env.requests.find((r) => r.url.includes('/stop'));
  assert.equal(stopReq.method, 'POST');
  assert.deepEqual(stopReq.body, { sessionId: 's1' });

  env.streams[0].push(sseFrame('turn', { seq: 1, turnId: 't1', status: 'aborted', reason: 'user' }));
  await flushMicro();
  assert.equal(env.client.state.busy, false);
  assert.equal(env.callsOf('setBanner').filter((c) => String(c[1]).includes(STRINGS.quiet)).length, 0);
  assert.ok(env.callsOf('setTurn').some((c) => c[1] === 'aborted' && c[2] === 'user'));
});

test('turn failed → 横幅含 quiet + 原因；done → 清横幅', async () => {
  const env = makeEnv();
  env.client.attach({ sessionId: 's1' });
  await flushMicro();
  env.streams[0].push(sseFrame('hello', { seq: 0, running: false }));
  await flushMicro();
  env.streams[0].push(sseFrame('turn', { seq: 1, turnId: 't1', status: 'failed', reason: 'timeout' }));
  await flushMicro();
  const banner = env.callsOf('setBanner').pop()[1];
  assert.equal(banner, '房间安静了 · 等太久了，她们没接上话。再发一次试试');

  env.streams[0].push(sseFrame('turn', { seq: 2, turnId: 't2', status: 'done', reason: null }));
  await flushMicro();
  const lastSetTurn = env.callsOf('setTurn').pop();
  assert.deepEqual(lastSetTurn, ['setTurn', 'done', null]);
});

test('clear：busy 时拒绝并提示；非 busy 删除成功后 render(null) 且 recordWasEmpty 复位', async () => {
  const env = makeEnv({
    handler: (req) => {
      if (req.url.includes('/record') && req.method === 'DELETE') return jsonRes(200, { deleted: true });
      if (req.url.includes('/turn')) return jsonRes(202, { turnId: 't2', status: 'running' });
      return undefined;
    },
  });
  env.client.attach({ sessionId: 's1' });
  await flushMicro();
  env.streams[0].push(sseFrame('hello', { seq: 0, running: true }));
  await flushMicro();
  await env.client.clear();
  await flushMicro();
  assert.equal(env.requests.filter((r) => r.method === 'DELETE').length, 0);
  assert.equal(env.callsOf('setBanner').pop()[1], STRINGS.busyClear);

  // 结束 busy
  env.streams[0].push(sseFrame('turn', { seq: 1, turnId: 't1', status: 'done', reason: null }));
  await flushMicro();
  await env.client.clear();
  await flushMicro();
  assert.equal(env.requests.filter((r) => r.method === 'DELETE').length, 1);
  const lastRender = env.callsOf('render').pop();
  assert.equal(lastRender[1], null);
  assert.equal(env.client.state.lastSeq, 0);

  // recordWasEmpty 复位：下一次 send 重新附带 fingerprint
  await env.client.send('重新开始');
  await flushMicro();
  const turnReq = env.requests.filter((r) => r.url.includes('/turn')).pop();
  assert.deepEqual(turnReq.body.fingerprint, { firstUserText: '重新开始', sessionCreatedAt: null });
});

/* ---------------- detach 与换代 ---------------- */

test('detach：中止流与定时器、后续事件不再触发 page 调用；重新 attach 换代丢弃旧响应', async () => {
  let resolveFirst;
  let recordCalls = 0;
  const env = makeEnv({
    handler: (req) => {
      if (req.url.includes('/record') && req.method === 'GET') {
        recordCalls += 1;
        if (recordCalls === 1) {
          return new Promise((resolve) => {
            resolveFirst = resolve;
          });
        }
        return jsonRes(200, { record: { v: 1, sessionId: 's2', updatedAt: 'z', turns: [] } });
      }
      return undefined;
    },
  });

  env.client.attach({ sessionId: 's1' });
  await flushMicro();
  env.client.attach({ sessionId: 's2' });
  await flushMicro();
  // 第一个会话的响应晚到，必须被丢弃
  resolveFirst(jsonRes(200, { record: { v: 1, sessionId: 's1', updatedAt: 'old', turns: [{ id: 'old' }] } }));
  await flushMicro();
  const renders = env.callsOf('render');
  assert.equal(renders.length, 1);
  assert.equal(renders[0][1].sessionId, 's2');

  // s2 的 SSE 流
  const stream = env.streams[env.streams.length - 1];
  stream.push(sseFrame('hello', { seq: 0, running: false }));
  await flushMicro();
  const callsBefore = env.pageCalls.length;
  env.client.detach();
  await flushMicro();
  assert.equal(env.client.state.attached, false);
  assert.equal(env.client.state.mode, 'idle');
  assert.equal(env.client.state.sessionId, null, 'detach 必须清掉旧夜聊 sessionId（F-02 防串会话）');
  stream.push(sseFrame('typing', { seq: 1, speaker: 'ena' }));
  await flushMicro();
  assert.equal(env.pageCalls.length, callsBefore, 'detach 后事件不再触发 page');
  assert.equal(env.timers.pendingCount(), 0, 'detach 后无残留定时器');

  // 重新 attach 新会话：state.sessionId 立刻跟到新值，不会留着旧 A
  env.client.attach({ sessionId: 's3' });
  await flushMicro();
  assert.equal(env.client.state.sessionId, 's3');
});

test('源码约束：无 import/export、无根绝对 fetch、无 EventSource、无 innerHTML、无远程 URL', () => {
  assert.equal(/^\s*(import|export)\b/m.test(SOURCE), false);
  assert.equal(/fetch\(\s*['"`]\//.test(SOURCE), false);
  assert.equal(/\bEventSource\b/.test(SOURCE), false);
  assert.equal(/\binnerHTML\b/.test(SOURCE), false);
  assert.equal(/https?:\/\//i.test(SOURCE), false);
  assert.equal(/\blocalStorage\b/.test(SOURCE), false);
  assert.equal(/\bdocument\.(querySelector|createElement|getElementById|body)\b/.test(SOURCE), false);
});

test('hello.running=false 且本地 busy（turn 事件错过）→ 拉 record 同步终态并解除 busy', async () => {
  let recordCalls = 0;
  const failedRecord = {
    v: 1,
    sessionId: 's1',
    updatedAt: '2026-12-17T10:00:02.000Z',
    turns: [{ id: 't1', status: 'failed', reason: 'error', user: { text: '你们在吗？', at: 'x' }, rounds: [] }],
  };
  const env = makeEnv({
    handler: (req) => {
      if (req.url.includes('/record') && req.method === 'GET') {
        recordCalls += 1;
        return jsonRes(200, { record: recordCalls === 1 ? null : failedRecord });
      }
      return undefined;
    },
  });
  env.client.attach({ sessionId: 's1' });
  await flushMicro();
  // 模拟：先收到 running=true → busy；随后 hello.running=false（例如 turn 事件在 SSE 建连前就发完了）
  env.streams[0].push(sseFrame('hello', { seq: 0, running: true }));
  await flushMicro();
  assert.equal(env.client.state.busy, true);
  env.streams[0].push(sseFrame('hello', { seq: 1, running: false }));
  await flushMicro();
  assert.equal(env.client.state.busy, false);
  assert.ok(env.callsOf('setTurn').some((c) => c[1] === 'failed' && c[2] === 'error'));
  assert.ok(env.callsOf('setBanner').some((c) => String(c[1]).includes(STRINGS.quiet)));
});

test('send 202 后 record 最后一条仍 running → busy 保持 true、不弹横幅（生成中 GET /record 不得误判 reload）', async () => {
  let sent = false;
  const runningRecord = {
    v: 1,
    sessionId: 's1',
    updatedAt: 'y',
    turns: [{ id: 't1', status: 'running', reason: null, user: { text: '你们好', at: 'x' }, rounds: [] }],
  };
  const env = makeEnv({
    handler: (req) => {
      if (req.url.includes('/turn')) {
        sent = true;
        return jsonRes(202, { turnId: 't1', status: 'running' });
      }
      if (req.url.includes('/record') && req.method === 'GET') {
        return jsonRes(200, { record: sent ? runningRecord : null });
      }
      return undefined;
    },
  });
  env.client.attach({ sessionId: 's1' });
  await flushMicro();
  await env.client.send('你们好');
  await flushMicro();
  assert.equal(env.client.state.busy, true);
  assert.equal(env.callsOf('setBanner').filter((c) => c[1]).length, 0);
  assert.equal(env.callsOf('setTurn').some((c) => c[1] === 'aborted' || c[1] === 'failed'), false);
});

test('send 202 后 record 已是 failed（8ms 快速失败）→ 立即解除 busy 并显示横幅', async () => {
  let sent = false;
  const failedRecord = {
    v: 1,
    sessionId: 's1',
    updatedAt: '2026-12-17T10:00:02.000Z',
    turns: [{ id: 't1', status: 'failed', reason: 'error', user: { text: '你们在吗？', at: 'x' }, rounds: [] }],
  };
  const env = makeEnv({
    handler: (req) => {
      if (req.url.includes('/turn')) {
        sent = true;
        return jsonRes(202, { turnId: 't1', status: 'running' });
      }
      if (req.url.includes('/record') && req.method === 'GET') {
        return jsonRes(200, { record: sent ? failedRecord : null });
      }
      return undefined;
    },
  });
  env.client.attach({ sessionId: 's1' });
  await flushMicro();
  await env.client.send('你们在吗？');
  await flushMicro();
  assert.equal(env.client.state.busy, false);
  assert.ok(env.callsOf('setTurn').some((c) => c[1] === 'failed' && c[2] === 'error'));
  assert.ok(env.callsOf('setBanner').some((c) => String(c[1]).includes(STRINGS.quiet)));
});

test('detach：pump 在换代时调用 reader.cancel() 的 Promise 拒绝不产生 unhandledRejection', async () => {
  const unhandled = [];
  const onUnhandled = (reason) => unhandled.push(reason);
  process.on('unhandledRejection', onUnhandled);
  try {
    const env = makeEnv({ cancelError: new Error('BodyStreamBuffer was aborted') });
    env.client.attach({ sessionId: 's1' });
    await flushMicro();
    assert.equal(env.streams.length, 1);
    env.client.detach();
    await flushMicro();
    await new Promise((resolve) => setTimeout(resolve, 10));
    assert.deepEqual(unhandled, []);
    assert.equal(env.timers.pendingCount(), 0);
  } finally {
    process.off('unhandledRejection', onUnhandled);
  }
});
