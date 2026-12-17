#!/usr/bin/env node
/* T02 精简人格卡 / 房间规则 / 说法池 单测（node:test，零依赖）。 */
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CHARACTERS,
  CARDS,
  ROOM_RULES,
  ROOM_RULES_BASE,
  roomRulesFor,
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

// 各卡「台词示例」逐字引用母本「八、台詞例」的原句（日文一字不改，只示意语气）
const EXPECTED_QUOTES = {
  kanade: [
    '「わたしの曲が、お父さんを苦しめてた……。」',
    '「どんな人でも救える曲を」',
    '「……昨日から何も食べてない。」',
    '「大丈夫だよ、雪。」',
    '「絵名の絵が、ニーゴには必要だよ」',
    '「わたし達にとって、瑞希は瑞希で、何も変わらないから」',
    '「ひゃあっ……！」',
    '「……また一緒に、見られたね」',
  ],
  mafuyu: [
    '「……んー。私は、みんなが好きなように過ごしてほしいな。」',
    '「……わからない」',
    '「私は、ただ、消えたいんだ」',
    '「うん。私はえななんの絵、好きだよ」',
    '「……奏、少しは食べないと」',
    '「それなら、続ければいいんじゃない」',
    '「『見つけてくれて、ありがとう』」',
    '「ニーゴには、ずっといたい。」',
  ],
  ena: [
    '「私は——描きたいから描く。」',
    '「私は——やっぱり、絵を描き続けたい」',
    '「友達だからに決まってるでしょ」',
    '「だって——瑞希は、大切な友達だから！！」',
    '「一緒にいようよ、瑞希」',
    '「……それで、Kは幸せになれるの？」',
    '「私は……奏に、もっと楽になってほしい」',
    '「雪……あんたは嫌いだけど、あんたの曲はやっぱり好きだよ」',
  ],
  mizuki: [
    '「ボクは、ボクでいたいだけなのに」',
    '「ボクがこの格好、好きだからです。」',
    '「もう無理だって思ったら、逃げていいって」',
    '「誰でもない。まふゆ自身のために」',
    '「あはは。えななんって、実は友達想いだもんね～」',
    '「……それが、すっごく救われるような気がするんだ」',
    '「服には、そういう力があるんじゃないかって」',
    '「みんなと過ごすこの時間が、大好きだ」',
  ],
};

function quoteLines(card) {
  const section = card.split('## 台词示例')[1].split('## 边界')[0];
  return section.split('\n').filter((l) => l.trim().startsWith('- '));
}

test('4 张人格卡正文 2000–3000 字（不含空白），且不含元话术', () => {
  for (const id of IDS) {
    const card = CARDS[id].systemPrefix;
    assert.equal(typeof card, 'string');
    const length = card.replace(/\s/g, '').length;
    assert.ok(length >= 2000 && length <= 3000, `${id} 正文字数 ${length} 不在 2000–3000`);
    assert.equal(/本卡|提示词|设定文档|系统提示/.test(card), false, `${id} 正文含元话术`);
    // 结构：新增「情境反应」段，边界段声明房间规则优先
    assert.ok(card.includes('## 情境反应'), `${id} 缺少情境反应段`);
    assert.ok(card.includes('## 边界'), `${id} 缺少边界段`);
    assert.ok(card.includes('房间规则优先于以上人设'), `${id} 边界未声明房间规则优先`);
    // 母本「敏感议题」条款回归：忠实呈现（02/03/04 明确「不加安全提示」，与 crisisCare 默认关一致）
    assert.ok(card.includes('敏感议题'), `${id} 缺少敏感议题条款`);
    assert.ok(card.includes('忠实呈现'), `${id} 敏感议题未声明忠实呈现`);
    if (id !== 'kanade') assert.ok(card.includes('不加安全提示'), `${id} 敏感议题缺少「不加安全提示」`);
  }
});

test('人格卡台词示例：每张 5–8 句，逐字引用母本「八、台詞例」原句', () => {
  for (const id of IDS) {
    const lines = quoteLines(CARDS[id].systemPrefix);
    assert.ok(lines.length >= 5 && lines.length <= 8, `${id} 台词示例 ${lines.length} 句不在 5–8`);
    const quotes = lines.map((l) => {
      const m = l.split('（关于')[0].match(/「[^」]+」/);
      assert.ok(m, `${id} 台词示例缺引号原句：${l}`);
      return m[0];
    });
    assert.deepEqual(quotes, EXPECTED_QUOTES[id], `${id} 台词示例与原卡原句不一致`);
  }
});

test('systemPrefix：= 卡片正文 + 空行 + 房间规则（默认前 4 条）+ 空行 + 成员网名，两次调用全等', () => {
  for (const id of IDS) {
    const a = systemPrefix(id);
    const b = systemPrefix(id);
    assert.equal(a, b);
    assert.equal(
      a,
      CARDS[id].systemPrefix + '\n\n' + ROOM_RULES_BASE + '\n\n' + MEMBER_HANDLES_HEADER + '\n' + MEMBER_HANDLES,
    );
    assert.ok(a.startsWith(CARDS[id].systemPrefix));
    assert.ok(a.endsWith(MEMBER_HANDLES));
  }
});

test('crisisCare 开关：默认关闭时前缀不含第 5 条/[CARE]；crisisCare:true 才注入', () => {
  for (const id of IDS) {
    const off = systemPrefix(id);
    assert.equal(off.includes('[CARE]'), false);
    assert.equal(off.includes('5. 用户若流露出真实的情绪危机'), false);
    const on = systemPrefix(id, { crisisCare: true });
    assert.equal(
      on,
      CARDS[id].systemPrefix + '\n\n' + ROOM_RULES + '\n\n' + MEMBER_HANDLES_HEADER + '\n' + MEMBER_HANDLES,
    );
    assert.ok(on.includes('[CARE]'));
    assert.ok(on.endsWith(MEMBER_HANDLES));
    // 人设正文不再硬编码危机关怀（完全由房间规则开关控制）
    assert.equal(CARDS[id].systemPrefix.includes('立刻跳出扮演'), false);
  }
  assert.equal(roomRulesFor({}), ROOM_RULES_BASE);
  assert.equal(roomRulesFor({ crisisCare: false }), ROOM_RULES_BASE);
  assert.equal(roomRulesFor({ crisisCare: true }), ROOM_RULES);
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
