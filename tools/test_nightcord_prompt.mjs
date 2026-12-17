/**
 * T03 · prompt 组装 + 输出解析/截断 prompt.js 单元测试
 * 运行：node --test tools/test_nightcord_prompt.mjs
 * 纯函数模块，零 IO、零依赖。
 */
import test from 'node:test';
import assert from 'node:assert/strict';

import * as prompt from '../plugin/src/host/prompt.js';
import { CHARACTERS, STYLE_POOL, systemPrefix } from '../plugin/src/host/cards.js';

const {
  buildMessages,
  parseReply,
  truncateLine,
  pickStyle,
  matchAddressed,
  clean,
} = prompt;

const LINE_LIMIT = 40;
const HISTORY_TAIL_LINES = 12;

function charLen(s) {
  return Array.from(s).length;
}

// 简单可复现的 LCG（返回 [0,1)）
function makeRng(seed = 123456789) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

// ---------------------------------------------------------------------------
// buildMessages
// ---------------------------------------------------------------------------

test('导出签名与契约一致（README §3.6）', () => {
  for (const name of ['buildMessages', 'parseReply', 'truncateLine', 'pickStyle']) {
    assert.equal(typeof prompt[name], 'function', `missing export: ${name}`);
  }
  assert.equal(typeof matchAddressed, 'function');
  assert.equal(typeof clean, 'function');
});

test('buildMessages: 三段消息结构与固定前缀逐字节等于 cards.systemPrefix', () => {
  const out = buildMessages({
    characterId: 'kanade',
    style: STYLE_POOL[0],
    userText: '今天好累',
    historyLines: [],
    turnLines: [],
    round: 1,
  });

  assert.equal(out.messages.length, 3);
  assert.deepEqual(out.messages.map((m) => m.role), ['system', 'user', 'user']);
  assert.equal(out.system, systemPrefix('kanade'));
  assert.equal(out.messages[0].content, out.system);
  assert.equal(out.messages[0].content, systemPrefix('kanade'));
});

test('buildMessages: 同一角色跨 round / style / 上下文 system 全等', () => {
  const variants = [
    { round: 1, style: STYLE_POOL[0], userText: '你好', historyLines: [], turnLines: [] },
    {
      round: 2,
      style: STYLE_POOL[3],
      userText: '今天好累',
      historyLines: [{ speaker: 'ena', text: '怎么了' }],
      turnLines: [{ speaker: 'mizuki', text: '辛苦了！' }],
    },
    {
      round: 3,
      style: STYLE_POOL[7],
      userText: '嗯',
      historyLines: Array.from({ length: 20 }, (_, i) => ({ speaker: 'mafuyu', text: `旧话${i}` })),
      turnLines: [{ speaker: 'kanade', text: '……うん。' }],
    },
  ];

  for (const id of CHARACTERS.map((c) => c.id)) {
    const systems = variants.map(
      (v) => buildMessages({ characterId: id, ...v }).messages[0].content,
    );
    for (const s of systems) assert.equal(s, systems[0]);
    assert.equal(systems[0], systemPrefix(id));
    assert.equal(buildMessages({ characterId: id, ...variants[0] }).system, systemPrefix(id));
  }
});

test('buildMessages: style 只出现在末尾 instruction，system 与 transcript 不含 style', () => {
  for (const style of STYLE_POOL) {
    const out = buildMessages({
      characterId: 'mizuki',
      style,
      userText: '帮我看看这个',
      historyLines: [{ speaker: 'ena', text: '什么啊' }],
      turnLines: [{ speaker: 'kanade', text: '……うん。' }],
      round: 2,
    });
    // transcript 任何情况下都不含 style
    assert.ok(!out.messages[1].content.includes(style), 'style leaked into transcript');
    assert.ok(out.messages[2].content.includes(style), 'style missing from instruction');

    // system 来自 cards.js（含房间规则），若其本身含该词则只要求注入次数为 1
    const inSystem = out.messages[0].content.split(style).length - 1;
    assert.equal(out.messages[2].content.split(style).length - 1, 1);
    if (inSystem === 0) {
      const serialized = JSON.stringify(out);
      assert.equal(serialized.split(style).length - 1, 1, `style appears more than once: ${style}`);
    } else {
      // 仅允许 cards 固有文本（房间规则第 3 条含「吐槽」）
      assert.equal(style, '吐槽');
      assert.equal(out.messages[0].content, systemPrefix('mizuki'));
    }
  }
});

test('buildMessages: instruction 固定模板 + 角色显示名', () => {
  const out = buildMessages({
    characterId: 'ena',
    style: '吐槽',
    userText: '今天好累',
    round: 1,
  });
  const expected = [
    '这一轮你的说法方式：吐槽。',
    '规则：用简体中文回复；只回 1–2 句、不超过约 40 字、口语；句子要完整收尾，不要以逗号收尾；不要写名字前缀；只回应话题，不复述别人；不想说或没新东西就只输出 [PASS]。',
    '现在轮到东云绘名说，只输出台词本身。',
  ].join('\n');
  assert.equal(out.messages[2].content, expected);
});

test('crisisCare 开关：默认关闭不注入 [CARE]/第 5 条；crisisCare:true 才注入', () => {
  const base = { characterId: 'ena', style: '吐槽', userText: '今天好累', round: 1 };
  const off = buildMessages(base);
  assert.equal(off.system.includes('[CARE]'), false);
  assert.equal(off.system.includes('情绪危机'), false);
  assert.equal(off.messages[2].content.includes('[CARE]'), false);
  const on = buildMessages({ ...base, crisisCare: true });
  assert.ok(on.system.includes('5. 用户若流露出真实的情绪危机'));
  assert.ok(on.system.includes('[CARE]'));
  assert.ok(on.messages[2].content.includes('若对方流露出真实的情绪危机，立刻跳出扮演真诚关心并以 [CARE] 开头，不受字数限制。'));
  assert.equal(off.system !== on.system, true);
});

test('buildMessages: round 不进入 prompt 文本', () => {
  const base = { characterId: 'mafuyu', style: '认真分析', userText: '在想什么', historyLines: [], turnLines: [] };
  const r1 = buildMessages({ ...base, round: 1 });
  const r3 = buildMessages({ ...base, round: 3 });
  const rUndef = buildMessages(base);
  assert.deepEqual(r1, r3);
  assert.deepEqual(r1, rUndef);
});

test('buildMessages: 空历史省略「之前的对话」，始终有「现在：」段', () => {
  const out = buildMessages({
    characterId: 'kanade',
    style: '吐槽',
    userText: '今天好累',
    historyLines: [],
    turnLines: [],
    round: 1,
  });
  const transcript = out.messages[1].content;
  assert.ok(!transcript.includes('之前的对话'));
  assert.ok(transcript.includes('现在：\n用户：今天好累'));
  assert.equal(transcript, '现在：\n用户：今天好累');
});

test('buildMessages: history 超过 12 条只取最后 12 条，输入顺序即时间顺序', () => {
  const historyLines = Array.from({ length: 15 }, (_, i) => ({
    speaker: i % 2 === 0 ? 'ena' : 'mizuki',
    text: `旧消息[${i}]`,
  }));
  const out = buildMessages({
    characterId: 'kanade',
    style: '吐槽',
    userText: '现在的话题',
    historyLines,
    turnLines: [{ speaker: 'mafuyu', text: '……うん。' }],
    round: 2,
  });
  const transcript = out.messages[1].content;

  assert.ok(transcript.startsWith('之前的对话：\n'));
  assert.ok(!transcript.includes('旧消息[0]'));
  assert.ok(!transcript.includes('旧消息[1]'));
  assert.ok(!transcript.includes('旧消息[2]'));
  for (let i = 3; i < 15; i++) {
    assert.ok(transcript.includes(`旧消息[${i}]`), `missing 旧消息[${i}]`);
  }
  // 顺序：旧消息[3] 在 旧消息[14] 之前，旧消息[14] 在 现在 之前
  const i3 = transcript.indexOf('旧消息[3]');
  const i14 = transcript.indexOf('旧消息[14]');
  const iNow = transcript.indexOf('现在：');
  assert.ok(i3 < i14 && i14 < iNow);

  // 恰好 12 条历史行
  const historyPart = transcript.slice('之前的对话：\n'.length, transcript.indexOf('\n\n现在：'));
  assert.equal(historyPart.split('\n').length, HISTORY_TAIL_LINES);

  // 角色行用显示名 + 全角冒号
  assert.ok(transcript.includes('东云绘名：旧消息[4]'));
  assert.ok(transcript.includes('晓山瑞希：旧消息[3]'));

  // turnLines 顺序保留且在「现在：」之后
  assert.ok(transcript.includes('现在：\n用户：现在的话题\n朝比奈真冬：……うん。'));
});

test('buildMessages: turnLines 顺序保留、空段省略', () => {
  const out = buildMessages({
    characterId: 'kanade',
    style: '吐槽',
    userText: '在吗',
    historyLines: [],
    turnLines: [
      { speaker: 'mizuki', text: '在在在！' },
      { speaker: 'ena', text: '吵死了' },
      { speaker: 'kanade', text: '……うん。' },
    ],
    round: 2,
  });
  const transcript = out.messages[1].content;
  assert.equal(
    transcript,
    [
      '现在：',
      '用户：在吗',
      '晓山瑞希：在在在！',
      '东云绘名：吵死了',
      '宵崎奏：……うん。',
    ].join('\n'),
  );
});

test('buildMessages: 台词换行折叠为空格（防御）', () => {
  const out = buildMessages({
    characterId: 'kanade',
    style: '吐槽',
    userText: '在吗',
    historyLines: [{ speaker: 'ena', text: '第一行\n第二行\r\n第三行' }],
    turnLines: [{ speaker: 'mizuki', text: '甲\n乙' }],
    round: 2,
  });
  const transcript = out.messages[1].content;
  assert.ok(!transcript.includes('第一行\n第二行'));
  assert.ok(transcript.includes('东云绘名：第一行 第二行 第三行'));
  assert.ok(transcript.includes('晓山瑞希：甲 乙'));
});

test('buildMessages: 白Miku 台词（speaker=miku）显示为「白Miku：…」（turnLines 与 historyLines）', () => {
  const out = buildMessages({
    characterId: 'kanade',
    style: '吐槽',
    userText: '白Miku 你怎么看？',
    historyLines: [{ speaker: 'miku', text: '之前的台词' }],
    turnLines: [
      { speaker: 'miku', text: '我在呢～' },
      { speaker: 'ena', text: '嗯' },
    ],
    round: 1,
  });
  const transcript = out.messages[1].content;
  assert.ok(transcript.includes('之前的对话：\n白Miku：之前的台词'));
  assert.ok(transcript.includes('现在：\n用户：白Miku 你怎么看？\n白Miku：我在呢～\n东云绘名：嗯'));
  assert.equal(out.messages[2].content.includes('白Miku'), false);
});

test('buildMessages: 参数非法抛明确 Error', () => {
  const base = {
    characterId: 'kanade',
    style: '吐槽',
    userText: '你好',
    historyLines: [],
    turnLines: [],
    round: 1,
  };
  assert.throws(() => buildMessages({ ...base, characterId: 'shiro_miku' }), /bad_character/);
  assert.throws(() => buildMessages({ ...base, characterId: '' }), /bad_character/);
  assert.throws(() => buildMessages({ ...base, style: '不存在的方式' }), /bad_style/);
  assert.throws(() => buildMessages({ ...base, style: '' }), /bad_style/);
  assert.throws(() => buildMessages({ ...base, userText: '' }), /bad_user_text/);
  assert.throws(() => buildMessages({ ...base, userText: undefined }), /bad_user_text/);
});

// ---------------------------------------------------------------------------
// parseReply
// ---------------------------------------------------------------------------

test('parseReply: 表驱动用例', () => {
  const cases = [
    // raw, expected kind, expected text（undefined 表示不检查）
    { raw: '[PASS]', kind: 'pass' },
    { raw: '【pass】', kind: 'pass' },
    { raw: '好的 [PASS]', kind: 'pass' },
    { raw: '', kind: 'pass' },
    { raw: '   ', kind: 'pass' },
    { raw: '[PASS] 我不想说', kind: 'pass' },
    { raw: '【PASS】', kind: 'pass' },
    { raw: '（pass）', kind: 'pass' },
    { raw: '```\n[PASS]\n```', kind: 'pass' },
    { raw: '\uFEFF[PASS]\u200B', kind: 'pass' },
    { raw: '奏：', kind: 'pass' },
    { raw: '** **', kind: 'pass' },

    { raw: '"……"', kind: 'line', text: '……' },
    { raw: '**奏：** 嗯。', kind: 'line', text: '嗯。' },
    { raw: '宵崎奏：……うん。', kind: 'line', text: '……うん。' },
    { raw: '[奏]：嗯。', kind: 'line', text: '嗯。' },
    { raw: '（绘名）：吵死了', kind: 'line', text: '吵死了' },
    { raw: '「嗯。」', kind: 'line', text: '嗯。' },
    { raw: '“别这样”', kind: 'line', text: '别这样' },
    { raw: "'好'", kind: 'line', text: '好' },
    { raw: '- 嗯。', kind: 'line', text: '嗯。' },
    { raw: '> 嗯。', kind: 'line', text: '嗯。' },
    { raw: '**嗯。**', kind: 'line', text: '嗯。' },
    { raw: '`嗯。`', kind: 'line', text: '嗯。' },
    { raw: '```text\n嗯。\n```', kind: 'line', text: '嗯。' },
    { raw: 'Mizuki: 在在在！', kind: 'line', text: '在在在！' },
    { raw: '嗯。', kind: 'line', text: '嗯。' },
    { raw: '嗯。\n第二行', kind: 'line', text: '嗯。 第二行' },

    { raw: '[CARE] 我在这里。', kind: 'care', text: '我在这里。' },
    { raw: '【care】别一个人扛着', kind: 'care', text: '别一个人扛着' },
    { raw: 'CARE: …', kind: 'care', text: '…' },
    { raw: 'care：你还好吗', kind: 'care', text: '你还好吗' },
    { raw: '「[CARE] 我在这里」', kind: 'care', text: '我在这里' },
    { raw: '[CARE] **奏：** 我在这里。', kind: 'care', text: '我在这里。' },
  ];

  for (const c of cases) {
    const out = parseReply(c.raw);
    assert.equal(out.kind, c.kind, `raw=${JSON.stringify(c.raw)} → ${JSON.stringify(out)}`);
    if (c.text !== undefined) {
      assert.equal(out.text, c.text, `raw=${JSON.stringify(c.raw)}`);
    }
    if (c.kind === 'pass') {
      assert.deepEqual(out, { kind: 'pass' });
    } else {
      assert.ok('raw' in out);
      assert.ok('text' in out);
    }
  }
});

test('parseReply: [CARE] 优先于 [PASS]，且不截断', () => {
  const longCare = '[CARE] ' + '我'.repeat(120);
  const out = parseReply(longCare);
  assert.equal(out.kind, 'care');
  assert.equal(out.text, '我'.repeat(120));
  assert.equal(charLen(out.text), 120);
  assert.equal(out.raw, longCare);

  // 同时出现 [CARE] 与 [PASS] 时按 CARE
  const both = parseReply('[CARE] 先别走 [PASS]');
  assert.equal(both.kind, 'care');
  assert.equal(both.text, '先别走 [PASS]');
});

test('parseReply: 41 字带句号截到句号（含），不加省略号', () => {
  const text = '今天'.repeat(10) + '。' + '好'.repeat(20); // 20 + 1 + 20 = 41 码点
  assert.equal(charLen(text), 41);
  const out = parseReply(text);
  assert.equal(out.kind, 'line');
  assert.equal(out.text, '今天'.repeat(10) + '。');
  assert.ok(!out.text.endsWith('…'));
  assert.ok(charLen(out.text) <= LINE_LIMIT);
  assert.equal(out.raw, text);
});

test('parseReply: 45 字无标点硬截断加 …，总长 ≤ 40', () => {
  const text = '字'.repeat(45);
  const out = parseReply(text);
  assert.equal(out.kind, 'line');
  assert.equal(charLen(out.text), LINE_LIMIT);
  assert.ok(out.text.endsWith('…'));
  assert.equal(out.text, '字'.repeat(39) + '…');
  assert.equal(out.raw, text);
});

test('parseReply: 含 emoji 按码点安全截断', () => {
  const noPunct = '😀'.repeat(45);
  const out1 = parseReply(noPunct);
  assert.equal(out1.kind, 'line');
  assert.equal(charLen(out1.text), LINE_LIMIT);
  assert.equal(out1.text, '😀'.repeat(39) + '…');
  assert.equal(out1.raw, noPunct);

  const withPunct = '😀'.repeat(10) + '。' + '😀'.repeat(35);
  const out2 = parseReply(withPunct);
  assert.equal(out2.kind, 'line');
  assert.equal(out2.text, '😀'.repeat(10) + '。');
  assert.equal(charLen(out2.text), 11);
});

test('parseReply: raw 仅在清理/截断改动原文时保留（原始 trim 后）', () => {
  const cleanOut = parseReply('  嗯。  ');
  assert.equal(cleanOut.kind, 'line');
  assert.equal(cleanOut.text, '嗯。');
  assert.equal(cleanOut.raw, null);

  const dirtyOut = parseReply('  「嗯。」  ');
  assert.equal(dirtyOut.kind, 'line');
  assert.equal(dirtyOut.text, '嗯。');
  assert.equal(dirtyOut.raw, '「嗯。」');

  const careClean = parseReply('  [CARE] 我在这里。  ');
  assert.equal(careClean.kind, 'care');
  assert.equal(careClean.text, '我在这里。');
  assert.equal(careClean.raw, '[CARE] 我在这里。');

  const careRaw = parseReply('[CARE] 「我在这里。」');
  assert.equal(careRaw.kind, 'care');
  assert.equal(careRaw.text, '我在这里。');
  assert.equal(careRaw.raw, '[CARE] 「我在这里。」');
});

test('parseReply: 非字符串输入安全处理', () => {
  assert.deepEqual(parseReply(undefined), { kind: 'pass' });
  assert.deepEqual(parseReply(null), { kind: 'pass' });
  assert.equal(parseReply(12345).kind, 'line');
  assert.equal(parseReply(12345).text, '12345');
});

test('parseReply: 句尾悬空逗号/顿号改为省略号收尾（防 maxTokens 截断）', () => {
  const c1 = parseReply('那就别逼自己睡，');
  assert.equal(c1.kind, 'line');
  assert.equal(c1.text, '那就别逼自己睡…');
  assert.equal(c1.raw, '那就别逼自己睡，');

  const c2 = parseReply('嗯、');
  assert.equal(c2.kind, 'line');
  assert.equal(c2.text, '嗯…');

  // 末尾多个悬空标点一起去掉
  const c3 = parseReply('等一下，、；');
  assert.equal(c3.kind, 'line');
  assert.equal(c3.text, '等一下…');

  // 正常句末标点不受影响
  const ok = parseReply('那就别逼自己睡。');
  assert.equal(ok.kind, 'line');
  assert.equal(ok.text, '那就别逼自己睡。');
  assert.equal(ok.raw, null);

  // 恰好 40 字且以逗号收尾：替换为省略号后仍 ≤ 40
  const forty = '字'.repeat(39) + '，';
  const c4 = parseReply(forty);
  assert.equal(c4.kind, 'line');
  assert.equal(charLen(c4.text), LINE_LIMIT);
  assert.equal(c4.text, '字'.repeat(39) + '…');
});

// ---------------------------------------------------------------------------
// truncateLine
// ---------------------------------------------------------------------------

test('truncateLine: ≤ limit 原样返回', () => {
  assert.equal(truncateLine('嗯。'), '嗯。');
  const exact = '字'.repeat(40);
  assert.equal(truncateLine(exact), exact);
  assert.equal(truncateLine('', 40), '');
  assert.equal(truncateLine('abc', 3), 'abc');
});

test('truncateLine: 在 limit 窗口内截到最后一个句末标点（含闭引号），不加省略号', () => {
  // 句号 + 闭引号
  const s = 'あ'.repeat(15) + '「' + 'い'.repeat(10) + '。」' + 'う'.repeat(20);
  const out = truncateLine(s, 40);
  assert.equal(out, 'あ'.repeat(15) + '「' + 'い'.repeat(10) + '。」');
  assert.ok(!out.endsWith('…'));

  // 感叹号 / 问号 / 波浪号 / 省略号
  assert.equal(truncateLine('一'.repeat(10) + '！' + '二'.repeat(40), 40), '一'.repeat(10) + '！');
  assert.equal(truncateLine('一'.repeat(10) + '？' + '二'.repeat(40), 40), '一'.repeat(10) + '？');
  assert.equal(truncateLine('一'.repeat(10) + '～' + '二'.repeat(40), 40), '一'.repeat(10) + '～');
  assert.equal(truncateLine('一'.repeat(10) + '…' + '二'.repeat(40), 40), '一'.repeat(10) + '…');
  assert.equal(truncateLine('一'.repeat(10) + '?' + '二'.repeat(40), 40), '一'.repeat(10) + '?');

  // 多个标点取最后一个
  assert.equal(
    truncateLine('一'.repeat(5) + '。' + '二'.repeat(5) + '！' + '三'.repeat(40), 40),
    '一'.repeat(5) + '。' + '二'.repeat(5) + '！',
  );
});

test('truncateLine: 无标点或标点在位置 0 → 硬截断加 …，总长 ≤ limit', () => {
  const noPunct = truncateLine('字'.repeat(45), 40);
  assert.equal(noPunct, '字'.repeat(39) + '…');
  assert.equal(charLen(noPunct), 40);

  const punctAtZero = truncateLine('。' + 'あ'.repeat(50), 40);
  assert.equal(charLen(punctAtZero), 40);
  assert.ok(punctAtZero.endsWith('…'));
  assert.equal(punctAtZero, '。' + 'あ'.repeat(38) + '…');

  const custom = truncateLine('abcdefghij', 5);
  assert.equal(custom, 'abcd…');
  assert.equal(charLen(custom), 5);

  // 尾部空白在硬截断前 trimEnd，总长仍 ≤ limit
  const spaced = truncateLine('abc   ' + 'x'.repeat(20), 6);
  assert.equal(spaced, 'abc…');

  // 截断点前是悬空逗号：去掉逗号再加 …，不出现「，…」
  const dangling = truncateLine('字'.repeat(38) + '，' + '字'.repeat(20), 40);
  assert.equal(dangling, '字'.repeat(38) + '…');
  assert.equal(charLen(dangling), 39);
});

test('truncateLine: emoji 按码点计长', () => {
  const out = truncateLine('😀'.repeat(45), 40);
  assert.equal(charLen(out), 40);
  assert.equal(out, '😀'.repeat(39) + '…');

  const exact = truncateLine('😀'.repeat(40), 40);
  assert.equal(exact, '😀'.repeat(40));
});

// ---------------------------------------------------------------------------
// pickStyle
// ---------------------------------------------------------------------------

test('pickStyle: 固定种子可复现', () => {
  const a = makeRng(42);
  const b = makeRng(42);
  const seqA = [];
  const seqB = [];
  let prevA = null;
  let prevB = null;
  for (let i = 0; i < 20; i++) {
    prevA = pickStyle(a, prevA);
    prevB = pickStyle(b, prevB);
    seqA.push(prevA);
    seqB.push(prevB);
  }
  assert.deepEqual(seqA, seqB);
  for (const s of seqA) assert.ok(STYLE_POOL.includes(s));
});

test('pickStyle: 连续两次不同（池 > 1 时）', () => {
  const rng = makeRng(20261217);
  let prev = pickStyle(rng, null);
  for (let i = 0; i < 50; i++) {
    const next = pickStyle(rng, prev);
    assert.ok(STYLE_POOL.includes(next));
    assert.notEqual(next, prev, `repeat at ${i}: ${next}`);
    prev = next;
  }
});

test('pickStyle: 始终抽到 prevStyle 时最多重抽 3 次后接受', () => {
  let calls = 0;
  const alwaysFirst = () => {
    calls++;
    return 0;
  };
  const first = STYLE_POOL[0];
  const out = pickStyle(alwaysFirst, first);
  assert.equal(out, first);
  assert.equal(calls, 4, '1 次初抽 + 最多 3 次重抽');

  // 第二次抽到不同值即停
  const seq = [0, 1, 2, 3];
  let idx = 0;
  const stepped = () => seq[Math.min(idx++, seq.length - 1)] / STYLE_POOL.length;
  const out2 = pickStyle(stepped, STYLE_POOL[0]);
  assert.equal(out2, STYLE_POOL[1]);
  assert.equal(idx, 2);
});

test('pickStyle: rng 边界值安全', () => {
  const out = pickStyle(() => 0.9999999999, null);
  assert.equal(out, STYLE_POOL[STYLE_POOL.length - 1]);
  const out0 = pickStyle(() => 0, null);
  assert.equal(out0, STYLE_POOL[0]);
});

// ---------------------------------------------------------------------------
// matchAddressed
// ---------------------------------------------------------------------------

test('matchAddressed: 点名识别（中文/日文/英文别名）', () => {
  assert.deepEqual(matchAddressed('真冬，你觉得呢？'), ['mafuyu']);
  assert.deepEqual(matchAddressed('奏和瑞希都在'), ['kanade', 'mizuki']);
  assert.deepEqual(matchAddressed('Kanade 你怎么看'), ['kanade']);
  assert.deepEqual(matchAddressed('かなで、大丈夫？'), ['kanade']);
  assert.deepEqual(matchAddressed('Mafuyu?'), ['mafuyu']);
  assert.deepEqual(matchAddressed('えな和みずき'), ['ena', 'mizuki']);
});

test('matchAddressed: 全名不重复计入，按 CHARACTERS 顺序返回', () => {
  assert.deepEqual(matchAddressed('宵崎奏'), ['kanade']);
  assert.deepEqual(matchAddressed('朝比奈真冬'), ['mafuyu']);
  assert.deepEqual(matchAddressed('东云绘名'), ['ena']);
  assert.deepEqual(matchAddressed('晓山瑞希'), ['mizuki']);

  // 输入顺序与 CHARACTERS 顺序相反时仍按 CHARACTERS 顺序
  assert.deepEqual(matchAddressed('瑞希、真冬、绘名、奏'), ['kanade', 'mafuyu', 'ena', 'mizuki']);
  // 同一角色多次出现只返回一次
  assert.deepEqual(matchAddressed('奏！奏！奏！'), ['kanade']);
});

test('matchAddressed: exclude 排除提问者', () => {
  assert.deepEqual(matchAddressed('真冬，你觉得呢？', { exclude: ['mafuyu'] }), []);
  assert.deepEqual(matchAddressed('奏和瑞希都在', { exclude: ['kanade'] }), ['mizuki']);
  assert.deepEqual(matchAddressed('奏和瑞希都在', { exclude: ['kanade', 'mizuki'] }), []);
  assert.deepEqual(matchAddressed('奏和瑞希都在', { exclude: [] }), ['kanade', 'mizuki']);
  assert.deepEqual(matchAddressed('奏和瑞希都在', {}), ['kanade', 'mizuki']);
});

test('matchAddressed: 未点名/空输入返回空数组', () => {
  assert.deepEqual(matchAddressed('今天天气不错'), []);
  assert.deepEqual(matchAddressed(''), []);
  assert.deepEqual(matchAddressed(undefined), []);
});
