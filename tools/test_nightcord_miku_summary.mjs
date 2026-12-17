#!/usr/bin/env node
/* v1.2 P6 · 白Miku 知识库总结 miku-summary.js 单测（node:test，零依赖，零联网）。
 * 假 knowledge 服务按 dsh-knowledge 0.5.3 真实签名实现：
 *   listBases(): BaseSummary[]（同步）
 *   createBase({ name }): Promise<KnowledgeBase{ id, name, ... }>
 *   addTextDocument({ baseId, title, content }): Promise<KnowledgeDocument>
 * 每个用例 DSH_HOME 指向独立临时目录，绝不读写真实 ~/.dsh 与真实知识库。 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

const store = await import('../plugin/src/host/store.js');
const {
  createMikuSummary,
  collectSummaryEntries,
  formatSummaryTitle,
  formatSummaryTime,
  formatSummaryTranscript,
  buildSummaryPrompt,
  buildFallbackSummary,
} = await import('../plugin/src/host/miku-summary.js');

async function withTempHome(fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nc-miku-summary-'));
  const prev = process.env.DSH_HOME;
  process.env.DSH_HOME = dir;
  try {
    return await fn(dir);
  } finally {
    if (prev === undefined) delete process.env.DSH_HOME;
    else process.env.DSH_HOME = prev;
    try {
      fs.rmSync(dir, { recursive: true, force: true });
    } catch {
      // ignore
    }
  }
}

function makeKnowledge({ bases = [], createImpl, addImpl, whenReadyImpl } = {}) {
  const calls = { whenReady: 0, listBases: 0, createBase: [], addTextDocument: [] };
  const state = { bases: bases.slice(), docs: [] };
  let idSeq = 0;
  const svc = {
    whenReady: async () => {
      calls.whenReady += 1;
      if (whenReadyImpl) await whenReadyImpl();
    },
    listBases: () => {
      calls.listBases += 1;
      return state.bases.slice();
    },
    createBase: async (request) => {
      calls.createBase.push(request);
      if (createImpl) return createImpl(request);
      const base = {
        id: `base-${++idSeq}`,
        name: request.name,
        description: request.description || '',
        createdAt: 1,
        updatedAt: 1,
      };
      state.bases.push(base);
      return base;
    },
    addTextDocument: async (request) => {
      calls.addTextDocument.push(request);
      if (addImpl) return addImpl(request);
      const doc = {
        id: `doc-${state.docs.length + 1}`,
        baseId: request.baseId,
        title: request.title,
        sourceType: 'text',
        charCount: request.content.length,
        chunkCount: 1,
      };
      state.docs.push(doc);
      return doc;
    },
  };
  return { svc, calls, state };
}

function makeCtx(knowledge) {
  return {
    get(name) {
      if (name === 'knowledge') return knowledge;
      return undefined;
    },
    inject(names, cb) {
      const scope = {};
      for (const n of names) {
        if (n === 'knowledge' && knowledge) scope.knowledge = knowledge;
      }
      cb(scope);
      return () => {};
    },
  };
}

function saveChatRecord(sessionId) {
  const rec = store.newRecord(sessionId, null);
  rec.turns.push({
    id: 't1',
    status: 'done',
    reason: null,
    care: false,
    user: { text: '今天好累啊', at: '2026-12-17T00:00:00.000Z' },
    startedAt: '2026-12-17T00:00:00.000Z',
    endedAt: '2026-12-17T00:00:01.000Z',
    mikuLines: [{ speaker: 'miku', text: '白Miku 的公开插话～', at: '2026-12-17T00:00:00.500Z' }],
    rounds: [
      {
        n: 1,
        order: ['kanade', 'mafuyu', 'ena', 'mizuki'],
        lines: [
          { speaker: 'kanade', style: '温柔', pass: false, care: false, text: '辛苦了，早点休息', raw: null, ms: 1, error: null, usage: null },
          { speaker: 'mafuyu', style: '平淡', pass: true, care: false, text: '', raw: null, ms: 1, error: null, usage: null },
          { speaker: 'ena', style: '吐槽', pass: false, care: false, text: '别熬夜了啦', raw: null, ms: 1, error: null, usage: null },
          { speaker: 'mizuki', style: '活泼', pass: false, care: false, text: '', raw: null, ms: 1, error: 'TIMEOUT', usage: null },
        ],
      },
    ],
  });
  store.saveRecord(rec);
}

function makeAgent(result) {
  const calls = [];
  return {
    calls,
    sayAndWait: async (input) => {
      calls.push(input);
      if (result instanceof Error) throw result;
      return typeof result === 'function' ? result(input) : result;
    },
  };
}

/* ---------------- 纯函数 ---------------- */

test('collectSummaryEntries：按顺序收集 user.text / mikuLines / rounds 成功行，排除 pass 与 error', () => {
  const rec = {
    turns: [
      {
        user: { text: ' 用户第一句 ' },
        mikuLines: [{ speaker: 'miku', text: '白Miku 插话' }],
        rounds: [
          {
            n: 1,
            lines: [
              { speaker: 'kanade', pass: false, error: null, text: '奏的台词' },
              { speaker: 'mafuyu', pass: true, error: null, text: '被跳过' },
              { speaker: 'ena', pass: false, error: 'TIMEOUT', text: '失败行' },
              { speaker: 'mizuki', pass: false, error: null, text: '   ' },
            ],
          },
        ],
      },
      { user: { text: '' }, rounds: [] },
    ],
  };
  const entries = collectSummaryEntries(rec);
  assert.deepEqual(entries, [
    { speaker: 'user', name: '用户', text: '用户第一句' },
    { speaker: 'miku', name: '白Miku', text: '白Miku 插话' },
    { speaker: 'kanade', name: '宵崎奏', text: '奏的台词' },
  ]);
  assert.deepEqual(collectSummaryEntries(null), []);
  assert.equal(
    formatSummaryTranscript(entries),
    '用户：用户第一句\n白Miku：白Miku 插话\n宵崎奏：奏的台词',
  );
  assert.ok(buildSummaryPrompt('用户：hi').includes('请把下面这次夜聊整理成一篇简洁的总结文档'));
  assert.ok(buildSummaryPrompt('用户：hi').endsWith('\n\n用户：hi'));
});

test('formatSummaryTitle / buildFallbackSummary：标题、时间、成员、用户发言与成员摘录齐全', () => {
  const at = new Date(2026, 11, 18, 2, 5);
  assert.equal(formatSummaryTime(at), '2026-12-18 02:05');
  assert.equal(formatSummaryTitle(at), '夜聊总结 2026-12-18 02:05');

  const md = buildFallbackSummary({
    title: '夜聊总结 2026-12-18 02:05',
    dateText: '2026-12-18 02:05',
    entries: [
      { speaker: 'user', name: '用户', text: '今天好累' },
      { speaker: 'miku', name: '白Miku', text: '我在呢～' },
      { speaker: 'kanade', name: '宵崎奏', text: '辛苦了' },
      { speaker: 'ena', name: '东云绘名', text: '早点睡' },
    ],
  });
  assert.ok(md.startsWith('# 夜聊总结 2026-12-18 02:05\n'));
  assert.ok(md.includes('- 时间：2026-12-18 02:05'));
  assert.ok(md.includes('- 参与成员：白Miku、宵崎奏、东云绘名'));
  assert.ok(md.includes('## 用户说了什么\n- 今天好累'));
  assert.ok(md.includes('- 白Miku：我在呢～'));
  assert.ok(md.includes('- 宵崎奏：辛苦了'));
  assert.ok(md.includes('- 东云绘名：早点睡'));
});

/* ---------------- 总结主流程 ---------------- */

test('库不存在 → 自动创建固定库「Nightcord 夜聊总结」→ addTextDocument 写入（模型总结优先，silent 任务）', async () => {
  await withTempHome(async () => {
    const sid = 'summary-new-base';
    saveChatRecord(sid);
    const { svc, calls } = makeKnowledge();
    const agent = makeAgent({ text: '# 夜聊总结\n\n- 大家互相关心', error: null });
    const summary = createMikuSummary({
      ctx: makeCtx(svc),
      mikuAgent: agent,
      store,
      settings: {},
      warn: () => {},
      serviceWaitMs: 50,
    });

    const result = await summary.summarize({ sessionId: sid });
    assert.equal(result.ok, true);
    assert.equal(result.base, 'Nightcord 夜聊总结');
    assert.match(result.title, /^夜聊总结 \d{4}-\d{2}-\d{2} \d{2}:\d{2}$/);
    assert.equal(result.chars, '# 夜聊总结\n\n- 大家互相关心'.length);

    // agent 调用：silent 任务，提示词带 transcript
    assert.equal(agent.calls.length, 1);
    assert.equal(agent.calls[0].sessionId, sid);
    assert.equal(agent.calls[0].kind, 'private');
    assert.equal(agent.calls[0].silent, true);
    assert.ok(agent.calls[0].text.includes('今天好累啊'));
    assert.ok(agent.calls[0].text.includes('白Miku 的公开插话～'));
    assert.ok(agent.calls[0].text.includes('宵崎奏：辛苦了，早点休息'));
    assert.ok(agent.calls[0].text.includes('东云绘名：别熬夜了啦'));
    assert.equal(agent.calls[0].text.includes('被跳过'), false);
    assert.equal(agent.calls[0].text.includes('TIMEOUT'), false);

    // knowledge 真实签名调用
    assert.equal(calls.whenReady, 1);
    assert.equal(calls.listBases, 1);
    assert.deepEqual(calls.createBase, [{ name: 'Nightcord 夜聊总结' }]);
    assert.equal(calls.addTextDocument.length, 1);
    assert.equal(calls.addTextDocument[0].baseId, 'base-1');
    assert.equal(calls.addTextDocument[0].title, result.title);
    assert.equal(calls.addTextDocument[0].content, '# 夜聊总结\n\n- 大家互相关心');
    summary.dispose();
  });
});

test('库已存在 → 不重复创建，写入已有 baseId；settings.mikuKnowledgeBase 自定义库名生效', async () => {
  await withTempHome(async () => {
    const sid = 'summary-existing';
    saveChatRecord(sid);
    const { svc, calls } = makeKnowledge({
      bases: [
        { id: 'other-base', name: '别的库' },
        { id: 'base-custom', name: '我的夜聊库' },
      ],
    });
    const summary = createMikuSummary({
      ctx: makeCtx(svc),
      mikuAgent: makeAgent({ text: '# 自定义\n\n- 总结正文', error: null }),
      store,
      settings: { mikuKnowledgeBase: '我的夜聊库' },
      warn: () => {},
      serviceWaitMs: 50,
    });
    const result = await summary.summarize({ sessionId: sid });
    assert.equal(result.ok, true);
    assert.equal(result.base, '我的夜聊库');
    assert.equal(calls.createBase.length, 0);
    assert.equal(calls.addTextDocument.length, 1);
    assert.equal(calls.addTextDocument[0].baseId, 'base-custom');
    summary.dispose();
  });
});

test('空记录 / 无记录 → { ok:false, error:"empty" }，不调用 agent 与知识库；非法 sessionId → bad_session', async () => {
  await withTempHome(async () => {
    const { svc, calls } = makeKnowledge();
    const agent = makeAgent({ text: '不应调用', error: null });
    const summary = createMikuSummary({
      ctx: makeCtx(svc),
      mikuAgent: agent,
      store,
      settings: {},
      warn: () => {},
      serviceWaitMs: 50,
    });

    const noRecord = await summary.summarize({ sessionId: 'no-such-session' });
    assert.equal(noRecord.ok, false);
    assert.equal(noRecord.error, 'empty');

    const sid = 'summary-empty';
    store.saveRecord(store.newRecord(sid, null));
    const emptyRec = await summary.summarize({ sessionId: sid });
    assert.equal(emptyRec.ok, false);
    assert.equal(emptyRec.error, 'empty');

    const bad = await summary.summarize({ sessionId: '../evil' });
    assert.equal(bad.ok, false);
    assert.equal(bad.error, 'bad_session');

    assert.equal(agent.calls.length, 0);
    assert.equal(calls.listBases, 0);
    assert.equal(calls.addTextDocument.length, 0);
    summary.dispose();
  });
});

test('agent 失败（返回错误 / 抛异常）→ 本地兜底总结仍写入知识库', async () => {
  await withTempHome(async () => {
    const sid = 'summary-fallback';
    saveChatRecord(sid);
    for (const behavior of [{ text: null, error: 'timeout' }, new Error('agent boom')]) {
      const { svc, calls, state } = makeKnowledge();
      const summary = createMikuSummary({
        ctx: makeCtx(svc),
        mikuAgent: makeAgent(behavior),
        store,
        settings: {},
        warn: () => {},
        serviceWaitMs: 50,
      });
      const result = await summary.summarize({ sessionId: sid });
      assert.equal(result.ok, true);
      assert.equal(result.base, 'Nightcord 夜聊总结');
      assert.equal(calls.addTextDocument.length, 1);
      const doc = calls.addTextDocument[0];
      assert.match(doc.title, /^夜聊总结 \d{4}-\d{2}-\d{2} \d{2}:\d{2}$/);
      assert.ok(doc.content.startsWith(`# ${doc.title}\n`));
      assert.ok(doc.content.includes('- 时间：'));
      assert.ok(doc.content.includes('## 用户说了什么\n- 今天好累啊'));
      assert.ok(doc.content.includes('白Miku：白Miku 的公开插话～'));
      assert.ok(doc.content.includes('宵崎奏：辛苦了，早点休息'));
      assert.ok(doc.content.includes('东云绘名：别熬夜了啦'));
      assert.equal(state.docs.length, 1);
      summary.dispose();
    }
  });
});

test('未接入 agent（mikuAgent=null）→ 直接用本地兜底总结写入', async () => {
  await withTempHome(async () => {
    const sid = 'summary-no-agent';
    saveChatRecord(sid);
    const { svc, calls } = makeKnowledge();
    const summary = createMikuSummary({
      ctx: makeCtx(svc),
      mikuAgent: null,
      store,
      settings: {},
      warn: () => {},
      serviceWaitMs: 50,
    });
    const result = await summary.summarize({ sessionId: sid });
    assert.equal(result.ok, true);
    assert.equal(calls.addTextDocument.length, 1);
    assert.ok(calls.addTextDocument[0].content.includes('今天好累啊'));
    summary.dispose();
  });
});

test('模型总结缺少 Markdown 标题时自动补上「# <title>」', async () => {
  await withTempHome(async () => {
    const sid = 'summary-no-heading';
    saveChatRecord(sid);
    const { svc, calls } = makeKnowledge();
    const summary = createMikuSummary({
      ctx: makeCtx(svc),
      mikuAgent: makeAgent({ text: '大家聊了聊今天的疲惫。', error: null }),
      store,
      settings: {},
      warn: () => {},
      serviceWaitMs: 50,
    });
    const result = await summary.summarize({ sessionId: sid });
    assert.equal(result.ok, true);
    assert.equal(calls.addTextDocument[0].content, `# ${result.title}\n\n大家聊了聊今天的疲惫。`);
    summary.dispose();
  });
});

test('knowledge 不可用（无服务）→ { ok:false, error:"knowledge_unavailable" }，不抛异常', async () => {
  await withTempHome(async () => {
    const sid = 'summary-no-knowledge';
    saveChatRecord(sid);
    const warnings = [];
    const summary = createMikuSummary({
      ctx: { get: () => undefined },
      mikuAgent: makeAgent({ text: '# 总结', error: null }),
      store,
      settings: {},
      warn: (m) => warnings.push(m),
      serviceWaitMs: 10,
    });
    const result = await summary.summarize({ sessionId: sid });
    assert.equal(result.ok, false);
    assert.equal(result.error, 'knowledge_unavailable');
    assert.equal(typeof result.message, 'string');
    summary.dispose();
  });
});

test('knowledge 异步到达（ctx.inject 延迟回调）→ 短等后可用并写入', async () => {
  await withTempHome(async () => {
    const sid = 'summary-late-knowledge';
    saveChatRecord(sid);
    const { svc, calls } = makeKnowledge();
    let deliver = null;
    const ctx = {
      get: () => undefined,
      inject(names, cb) {
        if (names.includes('knowledge')) deliver = () => cb({ knowledge: svc });
        return () => {};
      },
    };
    const summary = createMikuSummary({
      ctx,
      mikuAgent: makeAgent({ text: '# 总结\n\n- 内容', error: null }),
      store,
      settings: {},
      warn: () => {},
      serviceWaitMs: 200,
    });
    const pending = summary.summarize({ sessionId: sid });
    await new Promise((resolve) => setTimeout(resolve, 15));
    assert.ok(deliver, '应通过 ctx.inject 等待 knowledge');
    deliver();
    const result = await pending;
    assert.equal(result.ok, true);
    assert.equal(calls.addTextDocument.length, 1);
    summary.dispose();
  });
});

test('知识库写入失败 / whenReady 失败 → 返回 ok:false + error，warn 记录，不抛异常', async () => {
  await withTempHome(async () => {
    const sid = 'summary-write-fail';
    saveChatRecord(sid);
    {
      const { svc } = makeKnowledge({
        addImpl: async () => {
          throw new Error('disk full');
        },
      });
      const warnings = [];
      const summary = createMikuSummary({
        ctx: makeCtx(svc),
        mikuAgent: makeAgent({ text: '# 总结', error: null }),
        store,
        settings: {},
        warn: (m) => warnings.push(m),
        serviceWaitMs: 50,
      });
      const result = await summary.summarize({ sessionId: sid });
      assert.equal(result.ok, false);
      assert.equal(result.error, 'knowledge_error');
      assert.equal(result.message, 'disk full');
      assert.ok(warnings.some((w) => w.includes('写入知识库失败')));
      summary.dispose();
    }
    {
      const { svc } = makeKnowledge({
        whenReadyImpl: async () => {
          throw new Error('store broken');
        },
      });
      const warnings = [];
      const summary = createMikuSummary({
        ctx: makeCtx(svc),
        mikuAgent: makeAgent({ text: '# 总结', error: null }),
        store,
        settings: {},
        warn: (m) => warnings.push(m),
        serviceWaitMs: 50,
      });
      const result = await summary.summarize({ sessionId: sid });
      assert.equal(result.ok, false);
      assert.equal(result.error, 'knowledge_unavailable');
      assert.equal(result.message, 'store broken');
      assert.ok(warnings.some((w) => w.includes('知识库服务未就绪')));
      summary.dispose();
    }
  });
});
