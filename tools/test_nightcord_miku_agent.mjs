#!/usr/bin/env node
/* v1.2 P4 白Miku 独立 agent 单测（node:test，零依赖，零联网）。
 * 用假的 agents / agentPresets / hub 服务对象注入 createMikuAgent，
 * 覆盖：启动创建、模型解析（默认 / settings.mikuModel）、preset 绑定与降级、
 * persona 注入（systemPrompt.section / 前缀降级 / 本地记忆）、say 回复捕获（事件流 / 会话历史）、
 * 串行队列、错误与超时路径、status()、dispose()。 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test, { before, after } from 'node:test';

// 注意：不改全局 DSH_HOME（汇总入口里会影响其它测试文件）；工作目录/记忆文件由 harness 注入临时路径。
const {
  createMikuAgent,
  parseMikuModel,
  resolveMikuRoute,
  buildMikuPersonaText,
  buildMikuContextBlock,
  readMikuMemory,
  MIKU_AGENT_SESSION_ID,
  MIKU_PERSONA,
  MIKU_MEMORY_MAX_CHARS,
} = await import('../plugin/src/host/miku-agent.js');

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const TEMP_DIRS = [];
after(() => {
  for (const dir of TEMP_DIRS.splice(0)) {
    try {
      fs.rmSync(dir, { recursive: true, force: true });
    } catch {
      // ignore
    }
  }
});

async function waitFor(predicate, ms = 1500) {
  const start = Date.now();
  while (Date.now() - start < ms) {
    if (predicate()) return true;
    await sleep(5);
  }
  return !!predicate();
}

function makeHarness(options = {}) {
  const sid = options.sessionId || MIKU_AGENT_SESSION_ID;
  const calls = {
    create: [],
    resume: [],
    mount: [],
    sections: [],
    followups: [],
    cancel: [],
    warnings: [],
    hubSay: [],
    hubState: [],
    dispose: 0,
  };
  const selection = options.selection === undefined
    ? { provider: 'deepseek-account', model: 'deepseek-flash' }
    : options.selection;
  const agentPresets = options.agentPresets === null ? null : {
    mount: async (agentCtx, id) => {
      calls.mount.push({ agentCtx, id });
      if (options.mountError) throw options.mountError;
      return { id: id || 'standard' };
    },
    list: async () => [{ id: 'standard' }],
  };
  const systemPrompt = options.noSystemPrompt ? null : {
    section(opts) {
      calls.sections.push(opts);
    },
    getSectionOrder: () => 0,
  };
  const hub = {
    say(sessionId, opts) {
      calls.hubSay.push({ sessionId, ...opts });
    },
    state(sessionId, thinking) {
      calls.hubState.push({ sessionId, thinking });
    },
  };
  const messages = Array.isArray(options.messages) ? options.messages.slice() : [];
  let currentIdle = null;
  let createCount = 0;
  let liveAgent = null;
  const listeners = new Map();
  let active = 0;
  let maxActive = 0;

  function emitStream(payload) {
    for (const fn of [...(listeners.get('agent/assistant-stream') || [])]) fn(payload);
  }

  function makeAgentCtx() {
    return {
      get(name) {
        if (name === 'systemPrompt') return systemPrompt || undefined;
        if (name === 'agentPresets') return agentPresets || undefined;
        return undefined;
      },
      systemPrompt: systemPrompt || undefined,
    };
  }

  function makeAgent(id, opts) {
    const agent = {
      id,
      model: {
        current: () => ({
          provider: (opts.agentOptions && opts.agentOptions.provider) || 'deepseek-account',
          model: (opts.agentOptions && opts.agentOptions.model) || 'deepseek-flash',
        }),
      },
      session: { deriveMessages: () => messages.slice() },
      followups: [],
      status: 'idle',
      followup(msg) {
        calls.followups.push(msg);
        agent.followups.push(msg);
        if (options.followupError) throw options.followupError;
        active += 1;
        if (active > maxActive) maxActive = active;
        let resolveIdle;
        let rejectIdle;
        const idle = new Promise((res, rej) => {
          resolveIdle = res;
          rejectIdle = rej;
        });
        currentIdle = { promise: idle, resolve: resolveIdle, reject: rejectIdle };
        const finish = (fn, delay) => {
          const t = setTimeout(() => {
            active -= 1;
            fn();
          }, delay);
          if (t && typeof t.unref === 'function') t.unref();
        };
        const behavior = options.behavior || 'stream';
        if (behavior === 'throwIdle') {
          finish(() => rejectIdle(new Error('idle boom')), options.delay || 0);
          return;
        }
        if (behavior === 'hang') {
          agent._hang = true;
          return;
        }
        if (behavior === 'empty') {
          emitStream({ agent, frame: { type: 'start', attemptId: 'a1', revision: 1, turn: 1, step: 1 } });
          emitStream({
            agent,
            frame: {
              type: 'end',
              attemptId: 'a1',
              revision: 2,
              index: 0,
              outcome: { kind: 'committed', eventType: 'assistant/attempt', seq: 5 },
            },
          });
          finish(() => resolveIdle(), options.delay || 0);
          return;
        }
        if (behavior === 'session') {
          messages.push({ role: 'assistant', content: [{ type: 'text', text: options.reply || '来自会话历史' }] });
          finish(() => resolveIdle(), options.delay || 0);
          return;
        }
        const reply = Array.isArray(options.replies)
          ? options.replies[(calls.followups.length - 1) % options.replies.length]
          : (typeof options.reply === 'string' ? options.reply : '晚上好～');
        const attemptId = `a${calls.followups.length}`;
        emitStream({ agent, frame: { type: 'start', attemptId, revision: 1, turn: 1, step: 1 } });
        const half = Math.ceil(reply.length / 2);
        emitStream({
          agent,
          frame: {
            type: 'chunk',
            attemptId,
            revision: 2,
            index: 0,
            time: Date.now(),
            chunk: { type: 'text-delta', index: 0, text: reply.slice(0, half) },
          },
        });
        emitStream({
          agent,
          frame: {
            type: 'chunk',
            attemptId,
            revision: 3,
            index: 1,
            time: Date.now(),
            chunk: { type: 'text-delta', index: 0, text: reply.slice(half) },
          },
        });
        emitStream({
          agent,
          frame: {
            type: 'end',
            attemptId,
            revision: 4,
            index: 2,
            outcome: { kind: 'committed', eventType: 'assistant/message', seq: 7 },
          },
        });
        finish(() => resolveIdle(), options.delay || 0);
      },
      cancel(cause) {
        calls.cancel.push(cause);
        if (agent._hang && !options.ignoreCancel) {
          agent._hang = false;
          const idle = currentIdle;
          setTimeout(() => {
            active -= 1;
            if (idle) idle.resolve();
          }, 1);
        }
      },
      whenIdle() {
        return currentIdle ? currentIdle.promise : Promise.resolve();
      },
    };
    return agent;
  }

  const agents = {
    get(id) {
      if (options.existingAgent && id === sid) return options.existingAgent;
      return liveAgent && liveAgent.id === id ? liveAgent : undefined;
    },
    list: () => (liveAgent ? [liveAgent] : []),
    async create(opts) {
      createCount += 1;
      calls.create.push(opts);
      if (options.createFailures && createCount <= options.createFailures) throw new Error('create failed');
      if (options.createError && !(options.createFailOnce && createCount > 1)) {
        if (options.createRaceAgent) liveAgent = options.createRaceAgent;
        throw options.createError;
      }
      const agent = makeAgent(opts.sessionId, opts);
      if (typeof opts.setup === 'function') await opts.setup(makeAgentCtx(), agent);
      liveAgent = agent;
      return {
        agent,
        dispose: async () => {
          calls.dispose += 1;
          liveAgent = null;
        },
      };
    },
    async resume(opts) {
      calls.resume.push(opts);
      if (options.resumeError) throw options.resumeError;
      const agent = makeAgent(opts.resumeSessionId, opts);
      if (typeof opts.setup === 'function') await opts.setup(makeAgentCtx(), agent);
      liveAgent = agent;
      return {
        agent,
        dispose: async () => {
          calls.dispose += 1;
          liveAgent = null;
        },
      };
    },
  };

  const ctx = {
    get(name) {
      if (name === 'agents') return agents;
      if (name === 'agentPresets') return agentPresets || undefined;
      if (name === 'agentDefaultModel') return selection ? { currentSelection: () => selection } : undefined;
      return undefined;
    },
    inject(names, cb) {
      const scope = {};
      for (const n of names) {
        if (n === 'agents') scope.agents = agents;
        if (n === 'agentPresets') scope.agentPresets = agentPresets || undefined;
      }
      cb(scope);
      return () => {};
    },
    on(event, fn) {
      if (!listeners.has(event)) listeners.set(event, new Set());
      listeners.get(event).add(fn);
      return () => listeners.get(event).delete(fn);
    },
  };

  const tempDir = options.memoryPath ? null : fs.mkdtempSync(path.join(os.tmpdir(), 'nc-miku-agent-'));
  if (tempDir) TEMP_DIRS.push(tempDir);
  const memoryFile = options.memoryPath || path.join(tempDir, 'memory.md');

  const api = createMikuAgent({
    ctx,
    hub,
    settings: options.settings || {},
    getSettings: options.getSettings,
    cordisConfig: options.cordisConfig || {},
    warn: (m, e) => calls.warnings.push(e ? `${m}: ${e.message || e}` : m),
    timeoutMs: options.timeoutMs,
    serviceWaitMs: options.serviceWaitMs === undefined ? 100 : options.serviceWaitMs,
    presetId: options.presetId,
    memoryPath: memoryFile,
    workspaceDir: path.join(tempDir || path.dirname(memoryFile), 'miku-ws'),
    sessionId: sid,
    sessionsRoot: options.sessionsRoot,
  });

  return {
    api,
    calls,
    hub,
    ctx,
    options,
    emitStream,
    messages,
    listeners,
    memoryFile,
    get agent() { return liveAgent; },
    get maxActive() { return maxActive; },
    get active() { return active; },
  };
}

/* ---------------- 人设正文契约 ---------------- */

test('MIKU_PERSONA：正文（台词示例之前）零日文假名；台词示例 5–8 句逐字引用母本', () => {
  const head = MIKU_PERSONA.split('## 台词示例')[0];
  const kana = head.match(/[\u3040-\u30ff]+/g) || [];
  assert.deepEqual(kana, [], `MIKU_PERSONA 正文仍有日文假名：${kana.join('、')}`);
  const section = MIKU_PERSONA.split('## 台词示例')[1].split('## 边界')[0];
  const lines = section.split('\n').filter((l) => l.trim().startsWith('- '));
  assert.ok(lines.length >= 5 && lines.length <= 8, `台词示例 ${lines.length} 句不在 5–8`);
  const quotes = lines.map((l) => {
    const m = l.split('（关于')[0].match(/「[^」]+」/);
    assert.ok(m, `台词示例缺引号原句：${l}`);
    return m[0];
  });
  assert.deepEqual(quotes, [
    '「ここはセカイだよ、奏」',
    '「ずっと隣にいる。」',
    '「いいよ。わたしは、まふゆのために歌う。」',
    '「……少しだけ、寂しさが消えた気がする」',
    '「見つけてもらえて——よかったね」',
    '「本当は……また、来てほしい……」',
    '「わたしは……この絵、好き」',
    '「瑞希が、そうしてほしいなら」',
  ]);
});

/* ---------------- 模型解析 ---------------- */

test('parseMikuModel：provider:model / provider/model / 无分隔符沿用默认 provider / 空串回落默认', () => {
  const fallback = { provider: 'deepseek-account', model: 'deepseek-flash' };
  assert.deepEqual(parseMikuModel('', fallback), fallback);
  assert.deepEqual(parseMikuModel('  ', fallback), fallback);
  assert.deepEqual(parseMikuModel('p1:m1', fallback), { provider: 'p1', model: 'm1' });
  assert.deepEqual(parseMikuModel('p2/m2', fallback), { provider: 'p2', model: 'm2' });
  assert.deepEqual(parseMikuModel('m3', fallback), { provider: 'deepseek-account', model: 'm3' });
  assert.deepEqual(parseMikuModel('p1:m1', null), { provider: 'p1', model: 'm1' });
  assert.equal(parseMikuModel('m3', null), null);
});

test('resolveMikuRoute：settings.mikuModel 覆盖 > 默认模型', () => {
  const ctx = { get: (n) => (n === 'agentDefaultModel' ? { currentSelection: () => ({ provider: 'def', model: 'm' }) } : undefined) };
  assert.deepEqual(resolveMikuRoute(ctx, {}, {}), { provider: 'def', model: 'm' });
  assert.deepEqual(resolveMikuRoute(ctx, { mikuModel: 'ov:x' }, {}), { provider: 'ov', model: 'x' });
  assert.deepEqual(resolveMikuRoute(ctx, { mikuModel: 'ov/x' }, {}), { provider: 'ov', model: 'x' });
});

/* ---------------- 启动创建 / preset / persona ---------------- */

test('会话竞争：create 报 already exists 但实时 agent 已出现 → 稍等后复用并补注入人设', async () => {
  const sections = [];
  const raceAgent = {
    id: MIKU_AGENT_SESSION_ID,
    ctx: { systemPrompt: { section: (o) => sections.push(o) } },
    session: { deriveMessages: () => [] },
    model: { current: () => ({ provider: 'deepseek-account', model: 'deepseek-flash' }) },
  };
  const h = makeHarness({
    createError: new Error('session "miku-nightcord-at-25" already exists'),
    createRaceAgent: raceAgent,
  });
  assert.equal(await waitFor(() => h.api.status().ready), true);
  assert.equal(h.calls.create.length, 1);
  assert.equal(h.calls.resume.length, 0, '拿到实时 agent 后不再尝试 resume');
  assert.equal(h.api.status().lastError, null);
  assert.equal(sections.length, 1, '复用别人的 agent 时应补注入白Miku 人设段');
  assert.equal(sections[0].name, 'deployment:persona-prefix');
});

test('crisisCare 设置：默认关闭 followup 不含关怀规则；开启后追加【补充规则】', async () => {
  const off = makeHarness();
  assert.equal(await waitFor(() => off.api.status().ready), true);
  await off.api.sayAndWait({ sessionId: 's1', text: '在吗' });
  const offText = off.calls.followups[0].content[0].text;
  assert.equal(offText.includes('【补充规则】'), false);
  assert.equal(offText.includes('[CARE]'), false);

  const on = makeHarness({ getSettings: () => ({ crisisCare: true }) });
  assert.equal(await waitFor(() => on.api.status().ready), true);
  await on.api.sayAndWait({ sessionId: 's1', text: '在吗' });
  const onText = on.calls.followups[0].content[0].text;
  assert.ok(onText.includes('【补充规则】'));
  assert.ok(onText.includes('情绪危机'));
  assert.ok(onText.includes('专业帮助'));
  // 人设正文不再硬编码危机关怀
  assert.equal(MIKU_PERSONA.includes('立刻跳出扮演'), false);
});

test('旧会话 resume 校验失败 → 隔离为 .broken-<ts> 后重建（保留原数据不删除）', async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nc-miku-agent-quarantine-'));
  const sessionsRoot = path.join(tmp, 'sessions');
  const brokenDir = path.join(sessionsRoot, '--bucket--', MIKU_AGENT_SESSION_ID);
  fs.mkdirSync(brokenDir, { recursive: true });
  fs.writeFileSync(path.join(brokenDir, 'session.v4.jsonl.zstd'), 'x');
  const h = makeHarness({
    createError: new Error('session "miku-nightcord-at-25" already exists'),
    createFailOnce: true,
    resumeError: new Error('stored session "miku-nightcord-at-25" failed validation: Error: session event at seq 8 message must have role "user"'),
    sessionsRoot,
  });
  assert.equal(await waitFor(() => h.api.status().ready), true);
  assert.equal(h.api.status().lastError, null);
  assert.equal(h.calls.create.length, 2, '隔离后再次 create');
  assert.equal(h.calls.resume.length, 1, 'resume 校验失败不再重试');
  assert.equal(fs.existsSync(brokenDir), false, '旧目录应被移走');
  const bucketDir = path.join(sessionsRoot, '--bucket--');
  const brokenName = fs.readdirSync(bucketDir).find((n) => n.startsWith(`${MIKU_AGENT_SESSION_ID}.broken-`));
  assert.ok(brokenName, '应生成 .broken-<ts> 隔离目录');
  assert.equal(fs.readFileSync(path.join(bucketDir, brokenName, 'session.v4.jsonl.zstd'), 'utf8'), 'x', '隔离目录保留原数据');
  fs.rmSync(tmp, { recursive: true, force: true });
});

test('create 失败（已持久化）→ resume 成功；两者都失败时错误信息同时包含 create 与 resume 原因', async () => {
  const ok = makeHarness({ createError: new Error('session "miku-nightcord-at-25" already exists') });
  assert.equal(await waitFor(() => ok.api.status().ready), true);
  assert.equal(ok.calls.create.length, 1);
  assert.equal(ok.calls.resume.length, 1);
  assert.equal(ok.api.status().lastError, null);

  const bad = makeHarness({
    createError: new Error('session "miku-nightcord-at-25" already exists'),
    resumeError: new Error('resume boom'),
  });
  assert.equal(await waitFor(() => !!bad.api.status().lastError), true);
  const msg = bad.api.status().lastError;
  assert.ok(msg.includes('create:') && msg.includes('already exists'), msg);
  assert.ok(msg.includes('resume:') && msg.includes('resume boom'), msg);
  assert.equal(bad.calls.resume.length, 2, 'resume 失败后会重试一次');
});

test('启动即创建：sessionId 固定、agentOptions 来自默认模型、setup 调 agentPresets.mount(agentCtx,"standard") 并注入人设段', async () => {
  const h = makeHarness();
  assert.equal(await waitFor(() => h.api.status().ready), true);
  assert.equal(h.calls.create.length, 1);
  const opts = h.calls.create[0];
  assert.equal(opts.sessionId, MIKU_AGENT_SESSION_ID);
  assert.deepEqual(opts.agentOptions, { provider: 'deepseek-account', model: 'deepseek-flash' });
  assert.equal(typeof opts.setup, 'function');
  // 会话头必须带 cwd（否则 UI 读历史报 session/not-found）并记录 preset
  assert.equal(typeof opts.meta.cwd, 'string');
  assert.ok(opts.meta.cwd.length > 0);
  assert.equal(opts.meta.agentPreset, 'standard');
  assert.equal(fs.existsSync(opts.meta.cwd), true, 'cwd 目录应已创建');

  assert.equal(h.calls.mount.length, 1);
  assert.equal(h.calls.mount[0].id, 'standard');
  assert.ok(h.calls.mount[0].agentCtx, 'mount 应收到 setup 的 agentCtx');
  assert.equal(h.calls.sections.length, 1);
  const sec = h.calls.sections[0];
  assert.equal(sec.name, 'deployment:persona-prefix');
  assert.equal(sec.order, 0);
  assert.equal(sec.interpolate, false);
  assert.equal(sec.text, MIKU_PERSONA);
  assert.ok(sec.text.includes('初音未来'));
  assert.ok(sec.text.includes('白Miku'));
  assert.ok(sec.text.includes('ずっと隣にいる。'), '台词示例应逐字引用原角色卡');
  assert.ok(sec.text.includes('敏感议题') && sec.text.includes('不加安全提示'), '边界应保留母本「敏感议题…忠实呈现，不加安全提示」');
  const personaLength = sec.text.replace(/\s/g, '').length;
  assert.ok(personaLength >= 2000 && personaLength <= 3000, `人设字数 ${personaLength} 应在 2000–3000`);
  assert.ok(sec.text.includes('## 情境反应'), '人设应包含情境反应段');
  assert.ok(sec.text.includes('房间规则优先于以上人设'), '边界段应声明房间规则优先');

  const st = h.api.status();
  assert.equal(st.ready, true);
  assert.equal(st.sessionId, MIKU_AGENT_SESSION_ID);
  assert.deepEqual(st.model, { provider: 'deepseek-account', model: 'deepseek-flash' });
  assert.equal(st.presetMounted, true);
  assert.equal(st.busy, false);
  assert.equal(st.lastError, null);
  await h.api.dispose();
});

test('settings.mikuModel 覆盖模型（provider:model 与 provider/model 两种格式）', async () => {
  const h1 = makeHarness({ settings: { mikuModel: 'deepseek-account:deepseek-flash' } });
  assert.equal(await waitFor(() => h1.api.status().ready), true);
  assert.deepEqual(h1.calls.create[0].agentOptions, { provider: 'deepseek-account', model: 'deepseek-flash' });
  assert.deepEqual(h1.api.status().model, { provider: 'deepseek-account', model: 'deepseek-flash' });
  await h1.api.dispose();

  const h2 = makeHarness({
    settings: { mikuModel: 'custom/model-x' },
    selection: { provider: 'def', model: 'def-model' },
  });
  assert.equal(await waitFor(() => h2.api.status().ready), true);
  assert.deepEqual(h2.calls.create[0].agentOptions, { provider: 'custom', model: 'model-x' });
  await h2.api.dispose();
});

test('F-06 同源：无默认模型时，cordis config 显式 provider/model 也用于白Miku 会话（与夜聊 /turn 一致）', async () => {
  const h = makeHarness({
    selection: null,
    cordisConfig: { provider: 'cfg-provider', model: 'cfg-model', reasoningEffort: 'low' },
  });
  assert.equal(await waitFor(() => h.api.status().ready), true);
  assert.equal(h.calls.create.length, 1);
  assert.deepEqual({ ...h.calls.create[0].agentOptions }, {
    provider: 'cfg-provider',
    model: 'cfg-model',
    reasoningEffort: 'low',
  });
  assert.deepEqual(h.api.status().model, { provider: 'cfg-provider', model: 'cfg-model' });
  await h.api.dispose();
});

test('preset 绑定失败（mount 抛错）→ 降级无工具对话：presetMounted=false、warn、仍注入人设且 ready', async () => {
  const h = makeHarness({ mountError: new Error('preset boom') });
  assert.equal(await waitFor(() => h.api.status().ready), true);
  const st = h.api.status();
  assert.equal(st.presetMounted, false);
  assert.equal(st.ready, true);
  assert.ok(h.calls.warnings.some((w) => w.includes('agent preset')), '应记录 preset 降级告警');
  assert.equal(h.calls.sections.length, 1);
  assert.equal(h.calls.sections[0].text, MIKU_PERSONA);
  await h.api.dispose();
});

test('systemPrompt.section 不可用 → 人设降级为 followup 消息前缀（【设定】…【用户】…）', async () => {
  const h = makeHarness({ noSystemPrompt: true });
  assert.equal(await waitFor(() => h.api.status().ready), true);
  assert.equal(h.calls.sections.length, 0);
  const res = await h.api.say({ sessionId: 's1', text: '你好' });
  assert.deepEqual(res, { ok: true, queued: true });
  assert.equal(await waitFor(() => h.calls.hubSay.length >= 1), true);
  const msg = h.calls.followups[0];
  assert.equal(msg.role, 'user');
  assert.equal(msg.content.length, 1);
  assert.equal(msg.content[0].type, 'text');
  assert.ok(msg.content[0].text.startsWith('【设定】\n'));
  assert.ok(msg.content[0].text.includes(MIKU_PERSONA));
  assert.ok(msg.content[0].text.includes('\n\n【用户】\n你好'));
  await h.api.dispose();
});

test('本地记忆：memory.md 存在时拼进人设；超限取最新整行（与写端上限同源）；不存在时跳过', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nc-miku-mem-'));
  try {
    const file = path.join(dir, 'memory.md');
    assert.equal(readMikuMemory(file), '');
    assert.equal(buildMikuPersonaText(file), MIKU_PERSONA);

    fs.writeFileSync(file, '记住：K 喜欢咖啡。\n', 'utf8');
    assert.equal(readMikuMemory(file), '记住：K 喜欢咖啡。');
    const text = buildMikuPersonaText(file);
    assert.ok(text.startsWith(MIKU_PERSONA));
    assert.ok(text.includes('【关于大家的记忆】\n记住：K 喜欢咖啡。'));

    // 构造超过存储上限的多行记忆：最新条目必须在，旧条目与半行都不能混进来
    const lines = Array.from({ length: 120 }, (_, i) => `- [2026-12-18 00:00] 第${String(i).padStart(3, '0')}条 ${'x'.repeat(50)}`);
    const raw = `${lines.join('\n')}\n`;
    fs.writeFileSync(file, raw, 'utf8');
    const mem = readMikuMemory(file);
    assert.ok(mem.length <= MIKU_MEMORY_MAX_CHARS);
    assert.equal(mem.endsWith(lines[lines.length - 1]), true);
    assert.equal(mem.includes(lines[0]), false);
    assert.deepEqual(mem.split('\n'), lines.slice(lines.length - mem.split('\n').length));
    const longText = buildMikuPersonaText(file);
    assert.equal(longText, `${MIKU_PERSONA}\n\n【关于大家的记忆】\n${mem}`);
    // 最新单行自身超限：不注入半行
    fs.writeFileSync(file, `最旧的完整行\n${'Y'.repeat(MIKU_MEMORY_MAX_CHARS + 100)}`, 'utf8');
    assert.equal(readMikuMemory(file), '');
    assert.equal(buildMikuPersonaText(file), MIKU_PERSONA);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('记忆文件经 memoryPath 注入到人设段', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nc-miku-mem2-'));
  try {
    const file = path.join(dir, 'memory.md');
    fs.writeFileSync(file, '雪喜欢草莓蛋糕。', 'utf8');
    const h = makeHarness({ memoryPath: file });
    assert.equal(await waitFor(() => h.api.status().ready), true);
    assert.ok(h.calls.sections[0].text.includes('雪喜欢草莓蛋糕。'));
    await h.api.dispose();
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

/* ---------------- say：回复捕获 / 队列 / 错误 ---------------- */

test('say()：followup 带 content + source，assistant-stream 回复经 hub.say 推为 private，miku-state 思考态 true→false', async () => {
  const h = makeHarness({ reply: '晚上好呀～' });
  assert.equal(await waitFor(() => h.api.status().ready), true);
  const res = await h.api.say({ sessionId: 'sess-1', text: '在吗' });
  assert.deepEqual(res, { ok: true, queued: true });
  assert.equal(await waitFor(() => h.calls.hubSay.length >= 1), true);
  assert.equal(await waitFor(() => h.api.status().busy === false), true);

  assert.equal(h.calls.followups.length, 1);
  assert.deepEqual(h.calls.followups[0].content, [{ type: 'text', text: '在吗' }]);
  assert.deepEqual(h.calls.followups[0].source, { kind: 'nightcord-at-25' });

  assert.equal(h.calls.hubSay.length, 1);
  const said = h.calls.hubSay[0];
  assert.equal(said.sessionId, 'sess-1');
  assert.equal(said.text, '晚上好呀～');
  assert.equal(said.kind, 'private');
  assert.equal(typeof said.at, 'string');
  assert.equal(said.system, undefined);

  assert.deepEqual(h.calls.hubState, [
    { sessionId: 'sess-1', thinking: true },
    { sessionId: 'sess-1', thinking: false },
  ]);
  assert.equal(h.api.status().lastError, null);
  await h.api.dispose();
});

test('回复兜底：assistant-stream 没拿到文本时读 session.deriveMessages() 新增 assistant 消息', async () => {
  const h = makeHarness({
    behavior: 'session',
    reply: '从会话历史里拿到的回复',
    messages: [{ role: 'assistant', content: [{ type: 'text', text: '旧回复' }] }],
  });
  assert.equal(await waitFor(() => h.api.status().ready), true);
  await h.api.say({ sessionId: 'sess-2', text: '再说一次' });
  assert.equal(await waitFor(() => h.calls.hubSay.length >= 1), true);
  assert.equal(h.calls.hubSay[0].text, '从会话历史里拿到的回复');
  assert.equal(h.calls.hubSay[0].system, undefined);
  await h.api.dispose();
});

test('串行队列：连续两次 say 不并发（maxActive===1），各自推送回复', async () => {
  const h = makeHarness({ reply: '嗯～', delay: 20 });
  assert.equal(await waitFor(() => h.api.status().ready), true);
  const r1 = await h.api.say({ sessionId: 'sess-q', text: '第一句' });
  const r2 = await h.api.say({ sessionId: 'sess-q', text: '第二句' });
  assert.equal(r1.ok, true);
  assert.equal(r2.ok, true);
  assert.equal(await waitFor(() => h.calls.hubSay.length >= 2, 2000), true);
  assert.equal(await waitFor(() => h.api.status().busy === false), true);
  assert.equal(h.maxActive, 1, '两轮不得并发');
  assert.equal(h.calls.followups.length, 2);
  assert.equal(h.calls.followups[0].content[0].text, '第一句');
  assert.equal(h.calls.followups[1].content[0].text, '第二句');
  assert.equal(h.calls.hubSay.length, 2);
  assert.ok(h.calls.hubSay.every((s) => s.kind === 'private'));
  await h.api.dispose();
});

test('followup 抛错 → 推 system 提示（不伪造台词），state 仍回到 false', async () => {
  const h = makeHarness({ followupError: Object.assign(new Error('followup boom'), { code: 'E_FOLLOW' }) });
  assert.equal(await waitFor(() => h.api.status().ready), true);
  const res = await h.api.say({ sessionId: 'sess-err', text: '在吗' });
  assert.equal(res.ok, true);
  assert.equal(await waitFor(() => h.calls.hubSay.length >= 1), true);
  assert.equal(await waitFor(() => h.api.status().busy === false), true);
  const said = h.calls.hubSay[0];
  assert.equal(said.kind, 'private');
  assert.equal(said.system, true);
  assert.ok(said.text.startsWith('白Miku 暂时没接上（'));
  assert.ok(said.text.includes('E_FOLLOW'));
  assert.equal(h.calls.hubState[h.calls.hubState.length - 1].thinking, false);
  assert.equal(h.api.status().lastError, 'followup boom');
  await h.api.dispose();
});

test('whenIdle 抛错 → 推 system 提示，不伪造台词', async () => {
  const h = makeHarness({ behavior: 'throwIdle' });
  assert.equal(await waitFor(() => h.api.status().ready), true);
  await h.api.say({ sessionId: 'sess-idle-err', text: '在吗' });
  assert.equal(await waitFor(() => h.calls.hubSay.length >= 1), true);
  const said = h.calls.hubSay[0];
  assert.equal(said.system, true);
  assert.ok(said.text.includes('idle boom'));
  assert.equal(h.calls.hubState[h.calls.hubState.length - 1].thinking, false);
  await h.api.dispose();
});

test('模型尝试失败（committed assistant/attempt，无文本）→ 推 model_error 系统提示，不伪造台词', async () => {
  const h = makeHarness({ behavior: 'empty' });
  assert.equal(await waitFor(() => h.api.status().ready), true);
  await h.api.say({ sessionId: 'sess-empty', text: '在吗' });
  assert.equal(await waitFor(() => h.calls.hubSay.length >= 1), true);
  const said = h.calls.hubSay[0];
  assert.equal(said.system, true);
  assert.equal(said.text, '白Miku 暂时没接上（model_error）');
  assert.equal(h.api.status().lastError, 'model_error');
  await h.api.dispose();
});

test('超时（60s 默认，测试注入 30ms）：调用 agent.cancel({kind:"user"}) 并推 timeout 系统提示', async () => {
  const h = makeHarness({ behavior: 'hang', timeoutMs: 30 });
  assert.equal(await waitFor(() => h.api.status().ready), true);
  await h.api.say({ sessionId: 'sess-timeout', text: '在吗' });
  assert.equal(await waitFor(() => h.calls.hubSay.length >= 1, 2000), true);
  assert.equal(await waitFor(() => h.api.status().busy === false, 2000), true);
  assert.equal(h.calls.cancel.length, 1);
  assert.deepEqual(h.calls.cancel[0], { kind: 'user' });
  const said = h.calls.hubSay[0];
  assert.equal(said.system, true);
  assert.equal(said.text, '白Miku 暂时没接上（timeout）');
  assert.equal(h.api.status().lastError, 'timeout');
  assert.equal(h.calls.hubState[h.calls.hubState.length - 1].thinking, false);
  await h.api.dispose();
});

test('启动创建失败：记录 warn 与 lastError，首次 say 重试创建并成功', async () => {
  const h = makeHarness({ createFailures: 1, resumeError: new Error('resume failed') });
  assert.equal(await waitFor(() => h.api.status().lastError !== null), true);
  assert.equal(h.api.status().ready, false);
  assert.equal(h.calls.create.length, 1);
  assert.ok(h.calls.warnings.some((w) => w.includes('会话创建失败')));

  const res = await h.api.say({ sessionId: 'sess-retry', text: '再试一次' });
  assert.deepEqual(res, { ok: true, queued: true });
  assert.equal(h.calls.create.length, 2);
  assert.equal(await waitFor(() => h.calls.hubSay.length >= 1), true);
  assert.equal(h.calls.hubSay[0].text, '晚上好～');
  assert.equal(h.api.status().ready, true);
  assert.equal(h.api.status().lastError, null);
  await h.api.dispose();
});

test('创建持续失败：say 返回 {ok:false,error:"miku_unavailable"}，不抛异常', async () => {
  const h = makeHarness({ createError: new Error('no agents'), resumeError: new Error('no agents') });
  assert.equal(await waitFor(() => h.api.status().lastError !== null), true);
  const res = await h.api.say({ sessionId: 'sess-fail', text: '在吗' });
  assert.equal(res.ok, false);
  assert.equal(res.error, 'miku_unavailable');
  assert.equal(typeof res.message, 'string');
  assert.equal(h.calls.hubSay.length, 0);
  await h.api.dispose();
});

/* ---------------- sayAndWait / context（v1.2 P5） ---------------- */

test('sayAndWait()：等待本轮完成返回回复文本，仍推 hub.say(kind) 与 miku-state；public 类型透传', async () => {
  const h = makeHarness({ reply: '我在呢～' });
  assert.equal(await waitFor(() => h.api.status().ready), true);
  const res = await h.api.sayAndWait({ sessionId: 'sess-wait', text: '白Miku 在吗', kind: 'public' });
  assert.deepEqual(res, { text: '我在呢～', error: null });
  assert.equal(h.calls.hubSay.length, 1);
  assert.equal(h.calls.hubSay[0].kind, 'public');
  assert.equal(h.calls.hubSay[0].text, '我在呢～');
  assert.deepEqual(h.calls.hubState, [
    { sessionId: 'sess-wait', thinking: true },
    { sessionId: 'sess-wait', thinking: false },
  ]);
  assert.equal(h.api.status().busy, false);
  await h.api.dispose();
});

test('F-10 mikuModel：status 反映当前/待生效；reset 重读实时设置并让新模型真正生效', async () => {
  let live = { mikuModel: 'provider-a:model-old' };
  const h = makeHarness({ getSettings: () => live });
  assert.equal(await waitFor(() => h.api.status().ready), true);
  assert.deepEqual(h.api.status().model, { provider: 'provider-a', model: 'model-old' });
  assert.equal(h.api.status().modelPending, false);
  assert.deepEqual(h.api.status().pendingModel, { provider: 'provider-a', model: 'model-old' });

  // 保存新设置后：正在运行的会话不变，但 status 明确显示待生效
  live = { mikuModel: 'provider-b:model-new' };
  const pending = h.api.status();
  assert.deepEqual(pending.model, { provider: 'provider-a', model: 'model-old' });
  assert.deepEqual(pending.pendingModel, { provider: 'provider-b', model: 'model-new' });
  assert.equal(pending.modelPending, true);
  assert.equal(h.calls.create[h.calls.create.length - 1].agentOptions.provider, 'provider-a');

  // 空闲时重置：重建必须用新模型，重建后 pending 消失
  const res = await h.api.reset();
  assert.deepEqual(res, { ok: true });
  assert.equal(h.calls.create.length, 2);
  assert.deepEqual(h.calls.create[1].agentOptions, { provider: 'provider-b', model: 'model-new' });
  const after = h.api.status();
  assert.deepEqual(after.model, { provider: 'provider-b', model: 'model-new' });
  assert.equal(after.modelPending, false);

  // 清空 mikuModel → pendingModel 回落默认选择，重置后回到默认
  live = { mikuModel: '' };
  assert.equal(h.api.status().modelPending, true);
  assert.deepEqual(h.api.status().pendingModel, { provider: 'deepseek-account', model: 'deepseek-flash' });
  await h.api.reset();
  assert.deepEqual(h.api.status().model, { provider: 'deepseek-account', model: 'deepseek-flash' });
  assert.equal(h.api.status().modelPending, false);
  await h.api.dispose();
});

test('F-05 取消宽限到期仍未 idle → 后续回合先拒绝，旧 attempt 迟到帧不能变成下一轮回复', async () => {
  const h = makeHarness({ behavior: 'hang', timeoutMs: 20, ignoreCancel: true });
  assert.equal(await waitFor(() => h.api.status().ready), true);
  const oldAgent = h.agent;
  const first = await h.api.sayAndWait({ sessionId: 'sess-stall', text: '第一轮', kind: 'private' });
  assert.equal(first.error, 'timeout');
  // cancel 被忽略、宽限 2s 到期：agentStalled 生效，下一轮必须被挡住而不是复用旧 attempt 状态
  const second = await h.api.sayAndWait({ sessionId: 'sess-stall', text: '第二轮', kind: 'private' });
  assert.equal(second.text, null);
  assert.equal(second.error, 'busy');
  assert.equal(h.calls.followups.length, 1, '停滞期间不得再 followup 到同一 agent');
  emitCommittedReply(h, oldAgent, 'stale-stalled', '旧回合迟到');
  assert.equal(h.calls.hubSay.some((s) => s.text === '旧回合迟到'), false);

  // 旧 whenIdle 真正结束后才放行下一轮
  h.options.ignoreCancel = false;
  oldAgent.cancel({ kind: 'user' });
  await sleep(20);
  h.options.behavior = 'stream';
  h.options.reply = '第三轮正常回复';
  const third = await h.api.sayAndWait({ sessionId: 'sess-stall', text: '第三轮', kind: 'private' });
  assert.equal(third.error, null);
  assert.equal(third.text, '第三轮正常回复');
  assert.equal(JSON.stringify(h.calls.hubSay).includes('旧回合迟到'), false);
  await h.api.dispose();
});

test('sayAndWait()：失败 / 超时 / 不可用返回 { text:null, error }，不抛异常、不伪造台词', async () => {
  {
    const h = makeHarness({ behavior: 'empty' });
    assert.equal(await waitFor(() => h.api.status().ready), true);
    const res = await h.api.sayAndWait({ sessionId: 'sess-w-null', text: '在吗', kind: 'public' });
    assert.equal(res.text, null);
    assert.equal(res.error, 'model_error');
    assert.equal(h.calls.hubSay.length, 1);
    assert.equal(h.calls.hubSay[0].system, true);
    assert.equal(h.calls.hubSay[0].kind, 'public');
    await h.api.dispose();
  }
  {
    const h = makeHarness({ followupError: new Error('boom') });
    assert.equal(await waitFor(() => h.api.status().ready), true);
    const res = await h.api.sayAndWait({ sessionId: 'sess-w-err', text: '在吗' });
    assert.equal(res.text, null);
    assert.equal(typeof res.error, 'string');
    assert.equal(res.error.length > 0, true);
    await h.api.dispose();
  }
  {
    const h = makeHarness({ behavior: 'hang', timeoutMs: 25 });
    assert.equal(await waitFor(() => h.api.status().ready), true);
    const res = await h.api.sayAndWait({ sessionId: 'sess-w-timeout', text: '在吗' });
    assert.equal(res.text, null);
    assert.equal(res.error, 'timeout');
    await h.api.dispose();
  }
  {
    const h = makeHarness({ createError: new Error('no agents'), resumeError: new Error('no agents') });
    assert.equal(await waitFor(() => h.api.status().lastError !== null), true);
    const res = await h.api.sayAndWait({ sessionId: 'sess-w-unavail', text: '在吗' });
    assert.equal(res.text, null);
    assert.equal(res.error, 'miku_unavailable');
    await h.api.dispose();
  }
});

test('sayAndWait 与 say 共用串行队列：私聊 + 公开不并发（maxActive===1）', async () => {
  const h = makeHarness({ replies: ['私聊回复', '公开回复'], delay: 15 });
  assert.equal(await waitFor(() => h.api.status().ready), true);
  const priv = await h.api.say({ sessionId: 'sess-q2', text: '私聊' });
  assert.deepEqual(priv, { ok: true, queued: true });
  const pub = await h.api.sayAndWait({ sessionId: 'sess-q2', text: '公开', kind: 'public' });
  assert.deepEqual(pub, { text: '公开回复', error: null });
  assert.equal(h.maxActive, 1, '私聊与公开不得并发');
  assert.equal(h.calls.hubSay.length, 2);
  assert.equal(h.calls.hubSay[0].kind, 'private');
  assert.equal(h.calls.hubSay[0].text, '私聊回复');
  assert.equal(h.calls.hubSay[1].kind, 'public');
  assert.equal(h.calls.hubSay[1].text, '公开回复');
  assert.equal(await waitFor(() => h.api.status().busy === false), true);
  await h.api.dispose();
});

test('context.historyLines 拼进 followup 文本为「夜聊室最近的对话」块；无 context 时跳过', async () => {
  const h = makeHarness({ reply: '嗯～' });
  assert.equal(await waitFor(() => h.api.status().ready), true);
  await h.api.sayAndWait({
    sessionId: 'sess-ctx',
    text: '白Miku 你怎么看？',
    kind: 'public',
    context: {
      userText: '白Miku 你怎么看？',
      historyLines: [
        { speaker: 'kanade', text: '今天好累' },
        { speaker: 'miku', text: '我在呢～' },
      ],
    },
  });
  const text1 = h.calls.followups[0].content[0].text;
  assert.equal(
    text1,
    '【夜聊室最近的对话】\n宵崎奏：今天好累\n白Miku：我在呢～\n\n白Miku 你怎么看？',
  );
  assert.equal(text1.includes('【设定】'), false);

  await h.api.sayAndWait({ sessionId: 'sess-ctx', text: '没有上下文' });
  const text2 = h.calls.followups[1].content[0].text;
  assert.equal(text2, '没有上下文');
  await h.api.dispose();
});

test('buildMikuContextBlock：最多保留 12 条、折叠换行、空 context 返回空串', () => {
  assert.equal(buildMikuContextBlock(null), '');
  assert.equal(buildMikuContextBlock({}), '');
  assert.equal(buildMikuContextBlock({ historyLines: [] }), '');
  const lines = Array.from({ length: 15 }, (_, i) => ({ speaker: 'ena', text: `第${i}句` }));
  const block = buildMikuContextBlock({ historyLines: lines });
  assert.ok(block.startsWith('【夜聊室最近的对话】\n'));
  assert.equal(block.includes('第0句'), false);
  assert.equal(block.includes('第2句'), false);
  assert.ok(block.includes('东云绘名：第3句'));
  assert.ok(block.includes('东云绘名：第14句'));
  assert.equal(block.split('\n').length, 1 + 12);
  assert.equal(
    buildMikuContextBlock({ historyLines: [{ speaker: 'miku', text: '甲\n乙' }] }),
    '【夜聊室最近的对话】\n白Miku：甲 乙',
  );
});

/* ---------------- dispose ---------------- */

test('dispose()：调用 handle.dispose()、移除事件监听、status.ready=false，且幂等', async () => {
  const h = makeHarness();
  assert.equal(await waitFor(() => h.api.status().ready), true);
  const p1 = h.api.dispose();
  const p2 = h.api.dispose();
  await Promise.all([p1, p2]);
  assert.equal(h.calls.dispose, 1);
  assert.equal(h.api.status().ready, false);
  assert.equal(h.listeners.get('agent/assistant-stream').size, 0);
  const res = await h.api.say({ sessionId: 'sess-disposed', text: '在吗' });
  assert.equal(res.ok, false);
  assert.equal(res.error, 'miku_unavailable');
});

/* ---------------- 自动记忆 / silent / reset（v1.2 P6） ---------------- */

test('自动记忆：默认开启，私聊与公开成功回复都追加一行到 memory.md（各截断 200 字）', async () => {
  const h = makeHarness({ reply: '晚上好呀～', delay: 1 });
  assert.equal(await waitFor(() => h.api.status().ready), true);
  assert.equal(fs.existsSync(h.memoryFile), false);

  await h.api.say({ sessionId: 'sess-mem', text: '在吗' });
  assert.equal(await waitFor(() => h.calls.hubSay.length >= 1), true);
  assert.equal(await waitFor(() => h.api.status().busy === false), true);
  const first = fs.readFileSync(h.memoryFile, 'utf8');
  assert.match(first, /^- \[\d{4}-\d{2}-\d{2} \d{2}:\d{2}\] 用户：在吗 \/ 白Miku：晚上好呀～\n$/);

  const longText = '长'.repeat(300);
  await h.api.sayAndWait({ sessionId: 'sess-mem', text: longText, kind: 'public' });
  const lines = fs.readFileSync(h.memoryFile, 'utf8').trim().split('\n');
  assert.equal(lines.length, 2);
  assert.ok(lines[1].includes(`用户：${'长'.repeat(199)}… / 白Miku：晚上好呀～`));
  // 文件总量不超过 8000 字
  assert.ok(fs.readFileSync(h.memoryFile, 'utf8').trim().length <= 8000);
  await h.api.dispose();
});

test('自动记忆开关：mikuAutoMemory:false 不写；getSettings 动态返回 false 也不写', async () => {
  {
    const h = makeHarness({ settings: { mikuAutoMemory: false }, reply: '嗯', delay: 1 });
    assert.equal(await waitFor(() => h.api.status().ready), true);
    await h.api.say({ sessionId: 'sess-off', text: '在吗' });
    assert.equal(await waitFor(() => h.calls.hubSay.length >= 1), true);
    assert.equal(await waitFor(() => h.api.status().busy === false), true);
    assert.equal(fs.existsSync(h.memoryFile), false);
    await h.api.dispose();
  }
  {
    let live = { mikuAutoMemory: true };
    const h = makeHarness({ getSettings: () => live, reply: '嗯', delay: 1 });
    assert.equal(await waitFor(() => h.api.status().ready), true);
    await h.api.say({ sessionId: 'sess-live', text: '第一句' });
    assert.equal(await waitFor(() => h.calls.hubSay.length >= 1), true);
    assert.equal(await waitFor(() => h.api.status().busy === false), true);
    assert.equal(fs.readFileSync(h.memoryFile, 'utf8').includes('第一句'), true);

    live = { mikuAutoMemory: false };
    await h.api.say({ sessionId: 'sess-live', text: '第二句' });
    assert.equal(await waitFor(() => h.calls.hubSay.length >= 2), true);
    assert.equal(await waitFor(() => h.api.status().busy === false), true);
    const text = fs.readFileSync(h.memoryFile, 'utf8');
    assert.equal(text.includes('第一句'), true);
    assert.equal(text.includes('第二句'), false);
    await h.api.dispose();
  }
});

test('自动记忆：runTurn 失败（model_error / followup 抛错）不写记忆', async () => {
  {
    const h = makeHarness({ behavior: 'empty' });
    assert.equal(await waitFor(() => h.api.status().ready), true);
    await h.api.say({ sessionId: 'sess-fail-mem', text: '在吗' });
    assert.equal(await waitFor(() => h.calls.hubSay.length >= 1), true);
    assert.equal(await waitFor(() => h.api.status().busy === false), true);
    assert.equal(fs.existsSync(h.memoryFile), false);
    await h.api.dispose();
  }
  {
    const h = makeHarness({ followupError: new Error('boom') });
    assert.equal(await waitFor(() => h.api.status().ready), true);
    await h.api.say({ sessionId: 'sess-fail-mem2', text: '在吗' });
    assert.equal(await waitFor(() => h.calls.hubSay.length >= 1), true);
    assert.equal(await waitFor(() => h.api.status().busy === false), true);
    assert.equal(fs.existsSync(h.memoryFile), false);
    await h.api.dispose();
  }
});

test('silent:true：sayAndWait 返回文本但不推 hub.say、不写记忆；失败也不推 system 提示', async () => {
  {
    const h = makeHarness({ reply: '# 总结\n\n- 要点', delay: 1 });
    assert.equal(await waitFor(() => h.api.status().ready), true);
    const res = await h.api.sayAndWait({ sessionId: 'sess-silent', text: '总结任务', kind: 'private', silent: true });
    assert.deepEqual(res, { text: '# 总结\n\n- 要点', error: null });
    assert.equal(h.calls.hubSay.length, 0);
    assert.equal(fs.existsSync(h.memoryFile), false);
    await h.api.dispose();
  }
  {
    const h = makeHarness({ behavior: 'empty' });
    assert.equal(await waitFor(() => h.api.status().ready), true);
    const res = await h.api.sayAndWait({ sessionId: 'sess-silent-err', text: '总结任务', silent: true });
    assert.equal(res.text, null);
    assert.equal(res.error, 'model_error');
    assert.equal(h.calls.hubSay.length, 0);
    await h.api.dispose();
  }
});

test('reset()：dispose 旧 handle 并以同一 sessionId 重建，保留 memory.md，status 恢复 ready', async () => {
  const h = makeHarness({ reply: '嗯', delay: 1 });
  assert.equal(await waitFor(() => h.api.status().ready), true);
  await h.api.say({ sessionId: 'sess-reset', text: '记住这句' });
  assert.equal(await waitFor(() => h.api.status().busy === false), true);
  assert.equal(fs.readFileSync(h.memoryFile, 'utf8').includes('记住这句'), true);

  const res = await h.api.reset();
  assert.deepEqual(res, { ok: true });
  assert.equal(h.calls.dispose, 1);
  assert.equal(h.calls.create.length, 2);
  assert.equal(h.calls.create[1].sessionId, MIKU_AGENT_SESSION_ID);
  assert.equal(h.api.status().ready, true);
  assert.equal(h.api.status().presetMounted, true);
  assert.equal(fs.readFileSync(h.memoryFile, 'utf8').includes('记住这句'), true);

  // 重置后仍可正常对话
  await h.api.say({ sessionId: 'sess-reset', text: '还在吗' });
  assert.equal(await waitFor(() => h.calls.hubSay.length >= 2), true);
  assert.equal(await waitFor(() => h.api.status().busy === false), true);
  await h.api.dispose();
});

test('reset()：重建失败返回 {ok:false,error,message}，不抛异常；dispose 后 reset 返回 miku_unavailable', async () => {
  const h = makeHarness({ createFailures: 2, resumeError: new Error('resume failed') });
  assert.equal(await waitFor(() => h.api.status().lastError !== null), true);
  // 第 1 次 create 失败是启动；reset 里第 2 次 create 也失败（createFailures=2）
  const res = await h.api.reset();
  assert.equal(res.ok, false);
  assert.equal(typeof res.error, 'string');
  assert.equal(typeof res.message, 'string');
  await h.api.dispose();
  const after = await h.api.reset();
  assert.equal(after.ok, false);
  assert.equal(after.error, 'miku_unavailable');
});

/* ---------------- F-04 / F-05：回合归属、reset 忙拒绝、取消 ---------------- */

function emitCommittedReply(h, agent, attemptId, text) {
  h.emitStream({ agent, frame: { type: 'start', attemptId, revision: 1, turn: 1, step: 1 } });
  h.emitStream({
    agent,
    frame: { type: 'chunk', attemptId, revision: 2, index: 0, chunk: { type: 'text-delta', index: 0, text } },
  });
  h.emitStream({
    agent,
    frame: {
      type: 'end',
      attemptId,
      revision: 3,
      index: 1,
      outcome: { kind: 'committed', eventType: 'assistant/message', seq: 7 },
    },
  });
}

test('F-04 reset()：正在回复时返回 busy 且零副作用；原回合仍能正常收到回复', async () => {
  const h = makeHarness({ behavior: 'hang', timeoutMs: 5000 });
  assert.equal(await waitFor(() => h.api.status().ready), true);
  const oldAgent = h.agent;
  const createsBefore = h.calls.create.length;
  await h.api.say({ sessionId: 'sess-reset-busy', text: '在吗' });
  assert.equal(await waitFor(() => h.api.status().busy === true && h.calls.followups.length === 1), true);

  const res = await h.api.reset();
  assert.equal(res.ok, false);
  assert.equal(res.error, 'busy');
  assert.equal(typeof res.message, 'string');
  assert.equal(h.calls.dispose, 0, '忙时不得 dispose 旧 handle');
  assert.equal(h.calls.create.length, createsBefore, '忙时不得创建新 agent');
  assert.equal(h.api.status().ready, true);
  assert.equal(h.api._internal.agent, oldAgent);

  // 被拒绝的 reset 不影响原回合：它照样收到回复并收尾
  emitCommittedReply(h, oldAgent, 'busy-a1', '还在～');
  oldAgent.cancel({ kind: 'user' });
  assert.equal(await waitFor(() => h.calls.hubSay.some((s) => s.text === '还在～')), true);
  assert.equal(await waitFor(() => h.api.status().busy === false), true);
  assert.equal(h.calls.hubSay.filter((s) => s.system === true).length, 0);

  // 空闲后 reset 仍能正常执行
  const ok = await h.api.reset();
  assert.deepEqual(ok, { ok: true });
  assert.equal(h.calls.dispose, 1);
  await h.api.dispose();
});

test('F-04 reset()：并发两次 reset，第二个返回 busy，只 dispose/重建一次', async () => {
  const h = makeHarness();
  assert.equal(await waitFor(() => h.api.status().ready), true);
  const first = h.api.reset();
  const second = await h.api.reset();
  assert.equal(second.ok, false);
  assert.equal(second.error, 'busy');
  assert.deepEqual(await first, { ok: true });
  assert.equal(h.calls.dispose, 1);
  assert.equal(h.calls.create.length, 2);
  assert.equal(h.api.status().ready, true);
  await h.api.dispose();
});

test('F-04 adoptExisting：宿主恢复的会话没有可靠 dispose → reset 明确 reset_unsupported，不假装成功', async () => {
  const existingAgent = {
    id: MIKU_AGENT_SESSION_ID,
    ctx: { systemPrompt: { section() {} } },
    session: { deriveMessages: () => [] },
    model: { current: () => ({ provider: 'deepseek-account', model: 'deepseek-flash' }) },
  };
  const h = makeHarness({ existingAgent });
  assert.equal(await waitFor(() => h.api.status().ready), true);
  assert.equal(h.api._internal.agent, existingAgent);
  const res = await h.api.reset();
  assert.equal(res.ok, false);
  assert.equal(res.error, 'reset_unsupported');
  assert.equal(h.calls.create.length, 0);
  assert.equal(h.calls.dispose, 0);
  assert.equal(h.api._internal.agent, existingAgent);
  assert.equal(h.api.status().ready, true);
  await h.api.dispose();
});

test('F-05 取消：sayAndWait 的 signal 中止 → cancel、零气泡、零记忆；迟到 committed 帧不污染下一轮', async () => {
  const h = makeHarness({ behavior: 'hang', timeoutMs: 5000 });
  assert.equal(await waitFor(() => h.api.status().ready), true);
  const oldAgent = h.agent;
  const ac = new AbortController();
  const pending = h.api.sayAndWait({
    sessionId: 'sess-miku-abort',
    text: '点名插话',
    kind: 'public',
    signal: ac.signal,
  });
  assert.equal(await waitFor(() => h.calls.followups.length === 1), true);
  ac.abort('user');
  // 取消后底层流仍迟到 committed 帧（同步发，赶在取消收敛前）
  emitCommittedReply(h, oldAgent, 'late-abort', '不该出现的幽灵台词');
  const res = await pending;
  assert.equal(res.text, null);
  assert.equal(res.error, 'aborted');
  assert.equal(h.calls.cancel.length, 1, '取消应调用 agent.cancel');
  assert.equal(h.calls.hubSay.length, 0, '已取消的公开插话不得推任何气泡');
  assert.equal(fs.existsSync(h.memoryFile), false, '已取消的回合不得写自动记忆');
  assert.equal(await waitFor(() => h.api.status().busy === false), true);
  const states = h.calls.hubState;
  assert.equal(states.length >= 2 && states[0].thinking === true && states[states.length - 1].thinking === false, true);

  // 下一轮恢复正常：上一轮的幽灵文本不能混进来
  h.options.behavior = 'stream';
  h.options.reply = '新的回复';
  const next = await h.api.sayAndWait({ sessionId: 'sess-miku-after', text: '还在吗', kind: 'private' });
  assert.equal(next.error, null);
  assert.equal(next.text, '新的回复');
  assert.equal(h.calls.hubSay.length, 1);
  assert.equal(h.calls.hubSay[0].text, '新的回复');
  assert.equal(JSON.stringify(h.calls.hubSay).includes('幽灵'), false);
  await h.api.dispose();
});

test('F-05 超时：agent 自身超时取消后，迟到 committed 帧不推公开气泡、不写记忆', async () => {
  const h = makeHarness({ behavior: 'hang', timeoutMs: 25 });
  assert.equal(await waitFor(() => h.api.status().ready), true);
  const oldAgent = h.agent;
  const res = await h.api.sayAndWait({ sessionId: 'sess-miku-timeout', text: '超时测试', kind: 'public' });
  assert.equal(res.text, null);
  assert.equal(res.error, 'timeout');
  assert.equal(h.calls.cancel.length, 1);
  const saysAfterTimeout = h.calls.hubSay.length;
  assert.equal(saysAfterTimeout, 1, '只应有一条 timeout 系统提示');
  assert.equal(h.calls.hubSay[0].system, true);

  emitCommittedReply(h, oldAgent, 'late-timeout', '超时后迟到的台词');
  await sleep(10);
  assert.equal(h.calls.hubSay.length, saysAfterTimeout, '迟到帧不得追加公开气泡');
  assert.equal(fs.existsSync(h.memoryFile), false);
  await h.api.dispose();
});

test('F-04/F-05 归属：缺少 payload.agent 的 assistant-stream 帧不计入本轮文本', async () => {
  const h = makeHarness({ behavior: 'hang', timeoutMs: 5000 });
  assert.equal(await waitFor(() => h.api.status().ready), true);
  const oldAgent = h.agent;
  await h.api.say({ sessionId: 'sess-no-agent', text: '在吗' });
  assert.equal(await waitFor(() => h.calls.followups.length === 1), true);
  // 不带 agent 的帧：不能证明属于白Miku 本轮，应忽略
  h.emitStream({ frame: { type: 'start', attemptId: 'no-agent', revision: 1, turn: 1, step: 1 } });
  h.emitStream({ frame: { type: 'chunk', attemptId: 'no-agent', revision: 2, chunk: { type: 'text-delta', text: '别的 Agent' } } });
  h.emitStream({
    frame: {
      type: 'end',
      attemptId: 'no-agent',
      revision: 3,
      outcome: { kind: 'committed', eventType: 'assistant/message', seq: 7 },
    },
  });
  // 本轮没有有效文本 → 取消让它收尾，不应把无归属帧当作回复
  oldAgent.cancel({ kind: 'user' });
  assert.equal(await waitFor(() => h.api.status().busy === false), true);
  assert.equal(h.calls.hubSay.some((s) => s.text === '别的 Agent'), false);
  assert.equal(h.api.status().busy, false);
  await h.api.dispose();
});
