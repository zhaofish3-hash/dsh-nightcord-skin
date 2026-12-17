#!/usr/bin/env node
/* T02 精简人格卡 / 房间规则 / 说法池 单测（node:test，零依赖）。 */
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CHARACTERS,
  CARDS,
  ROOM_RULES,
  STYLE_POOL,
  MEMBER_HANDLES,
  MEMBER_HANDLES_HEADER,
  systemPrefix,
} from '../plugin/src/host/cards.js';

const IDS = ['kanade', 'mafuyu', 'ena', 'mizuki'];

test('CHARACTERS：顺序固定 奏/真冬/绘名/瑞希，显示名与别名符合契约', () => {
  assert.deepEqual(CHARACTERS.map((c) => c.id), IDS);
  assert.deepEqual(CHARACTERS.map((c) => c.name), ['宵崎奏', '朝比奈真冬', '东云绘名', '晓山瑞希']);
  const aliases = Object.fromEntries(CHARACTERS.map((c) => [c.id, c.aliases]));
  assert.deepEqual(aliases.kanade, ['奏', 'かなで', 'Kanade', '宵崎']);
  assert.deepEqual(aliases.mafuyu, ['真冬', 'まふゆ', '雪', 'Mafuyu', '朝比奈']);
  assert.deepEqual(aliases.ena, ['绘名', 'えな', 'Ena', '东云']);
  assert.deepEqual(aliases.mizuki, ['瑞希', 'みずき', 'Mizuki', '晓山']);
});

test('4 张人格卡正文 600–900 字（不含空白），且不含元话术', () => {
  for (const id of IDS) {
    const card = CARDS[id].systemPrefix;
    assert.equal(typeof card, 'string');
    const length = card.replace(/\s/g, '').length;
    assert.ok(length >= 600 && length <= 900, `${id} 正文字数 ${length} 不在 600–900`);
    assert.equal(/本卡|提示词|设定文档|系统提示/.test(card), false, `${id} 正文含元话术`);
  }
});

test('systemPrefix：= 卡片正文 + 空行 + ROOM_RULES + 空行 + 成员网名，两次调用全等', () => {
  for (const id of IDS) {
    const a = systemPrefix(id);
    const b = systemPrefix(id);
    assert.equal(a, b);
    assert.equal(
      a,
      CARDS[id].systemPrefix + '\n\n' + ROOM_RULES + '\n\n' + MEMBER_HANDLES_HEADER + '\n' + MEMBER_HANDLES,
    );
    assert.ok(a.startsWith(CARDS[id].systemPrefix));
    assert.ok(a.endsWith(MEMBER_HANDLES));
  }
});

test('MEMBER_HANDLES：4 人网名对照（K / 雪 / enana / Amia），每个 systemPrefix 都带全', () => {
  for (const [name, handle] of [
    ['宵崎奏', 'K'],
    ['朝比奈真冬', '雪'],
    ['东云绘名', 'enana'],
    ['晓山瑞希', 'Amia'],
  ]) {
    assert.ok(MEMBER_HANDLES.includes(`${name}：网名 ${handle}`), `缺 ${name} → ${handle}`);
  }
  for (const id of IDS) {
    const prefix = systemPrefix(id);
    for (const handle of ['K', '雪', 'enana', 'Amia']) {
      assert.ok(prefix.includes(handle), `${id} 的前缀缺网名 ${handle}`);
    }
    // 不允许再出现日文假名称呼（えななん 已音译为 enana）
    assert.equal(/えななん/.test(prefix.split('## 台词示例')[0]), false, `${id} 前缀仍有 えななん`);
  }
});

test('ROOM_RULES：5 条编号规则，含 [PASS] 与 [CARE] 说明', () => {
  const lines = ROOM_RULES.split('\n').filter((l) => l.trim());
  assert.equal(lines.length, 5);
  for (let i = 0; i < 5; i += 1) {
    assert.ok(lines[i].startsWith(`${i + 1}. `), `第 ${i + 1} 条编号缺失`);
  }
  assert.ok(ROOM_RULES.includes('[PASS]'));
  assert.ok(ROOM_RULES.includes('[CARE]'));
  assert.ok(ROOM_RULES.includes('不要自己编造电话号码'));
  // 第 4 条明确简体中文口径（防日中混排）
  assert.ok(ROOM_RULES.includes('一律用简体中文说话'));
});

test('人格卡：说话方式/相处段落不含日文假名，避免模型日中混排', () => {
  for (const id of IDS) {
    const head = CARDS[id].systemPrefix.split('## 台词示例')[0];
    const kana = head.match(/[\u3040-\u30ff]+/g) || [];
    assert.deepEqual(kana, [], `${id} 仍有日文假名：${kana.join('、')}`);
  }
});

test('STYLE_POOL：8 条说法方式', () => {
  assert.equal(STYLE_POOL.length, 8);
  assert.equal(new Set(STYLE_POOL).size, 8);
  for (const style of STYLE_POOL) assert.equal(typeof style, 'string');
});
