// Nightcord 夜聊室 · prompt 组装 + 输出解析/截断（T03）
// 纯函数模块：零 IO、零全局状态、无随机源（rng 注入），只依赖 ./cards.js。
// 契约见 docs/tasks/README.md §3.6 与 docs/tasks/T03-prompt-parse.md。

import { CHARACTERS, STYLE_POOL, systemPrefix } from './cards.js';

export const LINE_LIMIT = 40;
export const HISTORY_TAIL_LINES = 12;
export const PASS_TOKEN = '[PASS]';
export const CARE_TOKEN = '[CARE]';

const CHARACTER_IDS = new Set(CHARACTERS.map((c) => c.id));
const STYLE_SET = new Set(STYLE_POOL);

/** 不参与四人角色表但会出现在 transcript 里的说话人显示名（白Miku 公开插话） */
const EXTRA_SPEAKER_NAMES = { miku: '白Miku' };

function characterName(speaker) {
  const c = CHARACTERS.find((item) => item.id === speaker);
  if (c) return c.name;
  if (typeof speaker === 'string' && Object.prototype.hasOwnProperty.call(EXTRA_SPEAKER_NAMES, speaker)) {
    return EXTRA_SPEAKER_NAMES[speaker];
  }
  return String(speaker ?? '');
}

function foldLine(text) {
  return String(text ?? '')
    .replace(/[\r\n]+/g, ' ')
    .trim();
}

function formatSpeakerLine(line) {
  const speaker = line && typeof line === 'object' ? line.speaker : '';
  const text = line && typeof line === 'object' ? foldLine(line.text) : '';
  if (!text) return '';
  return `${characterName(speaker)}：${text}`;
}

function normalizeLines(lines, limitTail) {
  if (!Array.isArray(lines)) return [];
  const out = lines.map(formatSpeakerLine).filter(Boolean);
  if (limitTail && out.length > limitTail) return out.slice(-limitTail);
  return out;
}

export function buildMessages({ characterId, style, userText, historyLines, turnLines, round, crisisCare } = {}) {
  if (!CHARACTER_IDS.has(characterId)) throw new Error('bad_character');
  if (!STYLE_SET.has(style)) throw new Error('bad_style');
  if (typeof userText !== 'string' || userText.trim() === '') throw new Error('bad_user_text');

  const system = systemPrefix(characterId, { crisisCare: crisisCare === true });
  const history = normalizeLines(historyLines, HISTORY_TAIL_LINES);
  const turns = normalizeLines(turnLines, 0);

  let transcript = '';
  if (history.length > 0) {
    transcript += `之前的对话：\n${history.join('\n')}\n\n`;
  }
  transcript += `现在：\n用户：${userText}`;
  if (turns.length > 0) {
    transcript += `\n${turns.join('\n')}`;
  }

  let ruleLine = '规则：用简体中文回复；只回 1–2 句、不超过约 40 字、口语；句子要完整收尾，不要以逗号收尾；不要写名字前缀；只回应话题，不复述别人；不想说或没新东西就只输出 [PASS]。';
  if (crisisCare === true) {
    ruleLine += '若对方流露出真实的情绪危机，立刻跳出扮演真诚关心并以 [CARE] 开头，不受字数限制。';
  }
  const instruction = [
    `这一轮你的说法方式：${style}。`,
    ruleLine,
    `现在轮到${characterName(characterId)}说，只输出台词本身。`,
  ].join('\n');

  const messages = [
    { role: 'system', content: system },
    { role: 'user', content: transcript },
    { role: 'user', content: instruction },
  ];

  // round 仅用于记录/调试，不进入 prompt 文本
  void round;

  return { messages, system };
}

// ---------------------------------------------------------------------------
// parseReply
// ---------------------------------------------------------------------------

const ZERO_WIDTH_RE = /[\uFEFF\u200B-\u200D\u2060]/g;

const NAME_PREFIX_1 = /^(宵崎奏|朝比奈真冬|东云绘名|晓山瑞希|奏|真冬|绘名|瑞希|Kanade|Mafuyu|Ena|Mizuki)\s*[:：]\s*/i;
const NAME_PREFIX_2 = /^[\[【(（]\s*(奏|真冬|绘名|瑞希|Kanade|Mafuyu|Ena|Mizuki)\s*[\]】)）]\s*[:：]?\s*/i;

const QUOTE_PAIRS = [
  ['"', '"'],
  ["'", "'"],
  ['“', '”'],
  ['「', '」'],
  ['『', '』'],
];

function stripPairedQuotes(s) {
  let out = s;
  let changed = true;
  while (changed && out.length >= 2) {
    changed = false;
    for (const [open, close] of QUOTE_PAIRS) {
      if (out.startsWith(open) && out.endsWith(close)) {
        out = out.slice(open.length, out.length - close.length).trim();
        changed = true;
        break;
      }
    }
  }
  return out;
}

function stripLeadingMarkers(s) {
  // 行首 "- " / "> " 与残留 markdown 标记
  return s
    .replace(/^[ \t]*(?:-[ \t]+|>[ \t]?)/, '')
    .replace(/^[ \t]*(?:\*\*|__|`)+[ \t]*/, '')
    .trim();
}

export function clean(text) {
  let s = String(text ?? '')
    .replace(ZERO_WIDTH_RE, '')
    .trim();

  for (let i = 0; i < 2; i++) {
    const before = s;
    s = stripLeadingMarkers(s);
    s = s.replace(NAME_PREFIX_1, '').trim();
    s = s.replace(NAME_PREFIX_2, '').trim();
    s = stripPairedQuotes(s);
    if (s === before) break;
  }

  // 去掉每行行首的 "- " / "> " 后统一折叠空白
  s = s
    .split(/\r?\n/)
    .map((line) => line.replace(/^[ \t]*(?:-[ \t]+|>[ \t]?)/, ''))
    .join(' ');
  s = s.replace(/\*\*/g, '').replace(/__/g, '').replace(/`/g, '');
  s = stripPairedQuotes(s);
  s = s.replace(/\s+/g, ' ').trim();
  return s;
}

function normalizeReplyText(rawText) {
  let s = String(rawText ?? '')
    .replace(ZERO_WIDTH_RE, '')
    .trim();

  // 整段 ``` 代码围栏（允许带语言标识与换行）
  s = s.replace(/^```[A-Za-z0-9_+-]*[ \t]*\r?\n?/, '');
  s = s.replace(/\r?\n?[ \t]*```$/, '');
  s = s.trim();

  // 首尾成对的 ** / __ / * 以及成对引号（允许「[CARE] …」这类包裹）
  for (let round = 0; round < 3; round++) {
    const before = s;
    for (const mark of ['**', '__', '*']) {
      if (s.length >= mark.length * 2 && s.startsWith(mark) && s.endsWith(mark)) {
        s = s.slice(mark.length, s.length - mark.length).trim();
      }
    }
    s = stripPairedQuotes(s);
    if (s === before) break;
  }
  return s;
}

const CARE_BRACKET_RE = /^[*_`\s"'“”「『]*[\[【(（]\s*care\s*[\]】)）]\s*/i;
const CARE_COLON_RE = /^[*_`\s"'“”「『（(]*care\s*[:：]\s*/i;
const PASS_BRACKET_RE = /^[*_`\s"'“”「『]*[\[【(（]\s*pass\s*[\]】)）]/i;
const PASS_INLINE_RE = /\[pass\]|【pass】/i;

export function parseReply(rawText) {
  const originalTrimmed = String(rawText ?? '').trim();
  const normalized = normalizeReplyText(rawText);

  // 1) CARE 优先
  let rest = null;
  let m = CARE_BRACKET_RE.exec(normalized);
  if (m) rest = normalized.slice(m[0].length);
  if (rest === null) {
    m = CARE_COLON_RE.exec(normalized);
    if (m) rest = normalized.slice(m[0].length);
  }
  if (rest !== null) {
    const text = clean(rest);
    if (!text) return { kind: 'pass' };
    return {
      kind: 'care',
      text,
      raw: text !== originalTrimmed ? originalTrimmed : null,
    };
  }

  // 2) PASS：开头标记 / 前 12 个字符内出现 [PASS]【PASS】 / 清理后为空
  const head = normalized.slice(0, 12);
  if (PASS_BRACKET_RE.test(normalized) || PASS_INLINE_RE.test(head)) {
    return { kind: 'pass' };
  }

  // 3) 清理 + 截断
  const cleaned = clean(normalized);
  if (!cleaned) return { kind: 'pass' };

  let text = truncateLine(cleaned, LINE_LIMIT);
  if (!text) return { kind: 'pass' };

  // 防御：模型被 maxTokens 截断时可能留下悬空逗号/顿号收尾（如「那就别逼自己睡，」），改成省略号收尾
  if (DANGLING_TAIL_RE.test(text)) {
    text = text.replace(DANGLING_TAIL_RE, '').trimEnd() + '…';
  }

  return {
    kind: 'line',
    text,
    raw: text !== originalTrimmed ? originalTrimmed : null,
  };
}

// ---------------------------------------------------------------------------
// truncateLine
// ---------------------------------------------------------------------------

const SENTENCE_END = new Set(['。', '！', '？', '!', '?', '…', '～', '~']);
const CLOSING_QUOTES = new Set(['」', '』', '”', '"']);
// 句尾悬空标点：模型被截断或没说完时可能以这些收尾
const DANGLING_TAIL_RE = /[，,、；;：:]+$/;

export function truncateLine(text, limit = LINE_LIMIT) {
  const str = String(text ?? '');
  const chars = Array.from(str);
  if (limit <= 0) return '';
  if (chars.length <= limit) return str;

  const windowChars = chars.slice(0, limit);

  for (let i = limit - 1; i > 0; i--) {
    const c = windowChars[i];
    if (SENTENCE_END.has(c)) {
      return windowChars.slice(0, i + 1).join('');
    }
    if (CLOSING_QUOTES.has(c) && i - 1 > 0 && SENTENCE_END.has(windowChars[i - 1])) {
      return windowChars.slice(0, i + 1).join('');
    }
  }

  // 硬截断：总长 ≤ limit（先去掉句尾悬空标点，避免出现「，…」）
  const head = windowChars.slice(0, Math.max(0, limit - 1)).join('').replace(DANGLING_TAIL_RE, '').trimEnd();
  return head + '…';
}

// ---------------------------------------------------------------------------
// pickStyle / matchAddressed
// ---------------------------------------------------------------------------

export function pickStyle(rng, prevStyle) {
  if (typeof rng !== 'function') throw new Error('bad_rng');
  const pool = STYLE_POOL;
  const draw = () => {
    const v = Number(rng());
    const idx = Number.isFinite(v) ? Math.min(pool.length - 1, Math.max(0, Math.floor(v * pool.length))) : 0;
    return pool[idx];
  };

  let style = draw();
  let retries = 0;
  while (style === prevStyle && retries < 3) {
    style = draw();
    retries++;
  }
  return style;
}

const ADDRESS_ENTRIES = (() => {
  const entries = [];
  for (const c of CHARACTERS) {
    for (const alias of c.aliases || []) {
      if (alias) entries.push({ alias: alias.toLowerCase(), id: c.id });
    }
  }
  // 最长别名优先
  entries.sort((a, b) => b.alias.length - a.alias.length);
  return entries;
})();

export function matchAddressed(text, { exclude } = {}) {
  const src = String(text ?? '').toLowerCase();
  if (!src) return [];
  const excluded = new Set(Array.isArray(exclude) || exclude instanceof Set ? exclude : exclude ? [exclude] : []);
  const hit = new Set();
  let remaining = src;

  for (const { alias, id } of ADDRESS_ENTRIES) {
    if (remaining.includes(alias)) {
      hit.add(id);
      // 消费掉已匹配片段，避免短别名在同一位置重复命中
      remaining = remaining.split(alias).join('\u0000');
    }
  }

  return CHARACTERS.filter((c) => hit.has(c.id) && !excluded.has(c.id)).map((c) => c.id);
}
