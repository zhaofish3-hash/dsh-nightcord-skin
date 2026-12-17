/**
 * Nightcord 夜聊室 · 白Miku 知识库总结（v1.2 P6）
 *
 * 流程：
 *  1. store.loadRecord(sessionId) 收集本次夜聊公开内容（user.text / turn.mikuLines / rounds 成功行）；
 *  2. 优先让白Miku（mikuAgent.sayAndWait，silent:true 不推普通气泡）写成 Markdown 总结；
 *     失败 / 为空 / 未接入 agent 时用本地模板兜底（标题 + 时间 + 参与成员 + 用户发言 + 成员台词摘录）；
 *  3. 写入 dsh-knowledge 宿主服务（ctx.get('knowledge') 或 ctx.inject(['knowledge']) 捕获）：
 *     - `await knowledge.whenReady?.()`
 *     - `knowledge.listBases()` 同步返回 BaseSummary[]（每项含 id / name）
 *     - 找不到 name === settings.mikuKnowledgeBase（默认「Nightcord 夜聊总结」）时
 *       `await knowledge.createBase({ name })` → KnowledgeBase { id, name, ... }
 *     - `await knowledge.addTextDocument({ baseId, title, content })` → KnowledgeDocument
 *     （签名依据：dsh-knowledge 0.5.3 lib/types/knowledge/index.d.ts 与 lib/knowledge/index.js）
 *  4. 任何一步失败都返回 { ok:false, error, message } 并 warn，不抛异常。
 */
const DEFAULT_BASE_NAME = 'Nightcord 夜聊总结';
const SERVICE_WAIT_MS = 1500;
/** 送给总结模型 / 本地模板的 transcript 上限（按「名字：文本」整行计） */
export const SUMMARY_TRANSCRIPT_MAX_CHARS = 12000;
/** 写入知识库的总结正文硬上限（模型结果与模板兜底都适用） */
export const SUMMARY_DOC_MAX_CHARS = 16000;

const SPEAKER_NAMES = Object.freeze({
  kanade: '宵崎奏',
  mafuyu: '朝比奈真冬',
  ena: '东云绘名',
  mizuki: '晓山瑞希',
  miku: '白Miku',
});

function defaultWarn(message, error) {
  try {
    if (error) console.warn(`[dsh-skin-nightcord-at-25] ${message}`, error);
    else console.warn(`[dsh-skin-nightcord-at-25] ${message}`);
  } catch {
    // ignore
  }
}

function safeGet(obj, name) {
  if (!obj) return undefined;
  try {
    if (typeof obj.get === 'function') {
      const value = obj.get(name);
      if (value !== undefined) return value;
    }
  } catch {
    // ignore
  }
  try {
    return obj[name];
  } catch {
    return undefined;
  }
}

function errorText(err) {
  if (err === null || err === undefined) return 'unknown';
  if (typeof err === 'string') return err;
  if (typeof err.message === 'string' && err.message) return err.message;
  if (typeof err.code === 'string' && err.code) return err.code;
  return 'unknown';
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

/** 本地时间 YYYY-MM-DD HH:mm */
export function formatSummaryTime(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  const safe = Number.isNaN(d.getTime()) ? new Date() : d;
  return `${safe.getFullYear()}-${pad2(safe.getMonth() + 1)}-${pad2(safe.getDate())} ${pad2(safe.getHours())}:${pad2(safe.getMinutes())}`;
}

/** 总结文档标题：夜聊总结 YYYY-MM-DD HH:mm */
export function formatSummaryTitle(date = new Date()) {
  return `夜聊总结 ${formatSummaryTime(date)}`;
}

/**
 * 收集本次夜聊的公开内容（按时间顺序：每轮 user.text → mikuLines → rounds 成功行）。
 * 排除 pass===true 与 error!=null 的失败行。
 * @param {any} record
 * @returns {Array<{ speaker: string, name: string, text: string }>}
 */
export function collectSummaryEntries(record) {
  const out = [];
  const turns = record && Array.isArray(record.turns) ? record.turns : [];
  for (const turn of turns) {
    if (!turn || typeof turn !== 'object') continue;
    const userRaw = typeof turn.user === 'string'
      ? turn.user
      : (turn.user && typeof turn.user.text === 'string' ? turn.user.text : '');
    const userText = userRaw.trim();
    if (userText) out.push({ speaker: 'user', name: '用户', text: userText });
    if (Array.isArray(turn.mikuLines)) {
      for (const line of turn.mikuLines) {
        if (!line || typeof line.text !== 'string') continue;
        const text = line.text.trim();
        if (!text) continue;
        const speaker = typeof line.speaker === 'string' && line.speaker ? line.speaker : 'miku';
        out.push({ speaker, name: SPEAKER_NAMES[speaker] || '白Miku', text });
      }
    }
    if (!Array.isArray(turn.rounds)) continue;
    for (const round of turn.rounds) {
      if (!round || !Array.isArray(round.lines)) continue;
      for (const line of round.lines) {
        if (!line || line.pass === true || line.error != null) continue;
        if (typeof line.text !== 'string') continue;
        const text = line.text.trim();
        if (!text) continue;
        const speaker = typeof line.speaker === 'string' && line.speaker ? line.speaker : '';
        out.push({ speaker, name: SPEAKER_NAMES[speaker] || speaker || '成员', text });
      }
    }
  }
  return out;
}

/** 把收集到的条目拼成给白Miku 的逐行 transcript */
export function formatSummaryTranscript(entries) {
  return (Array.isArray(entries) ? entries : [])
    .map((e) => `${e && e.name ? e.name : '成员'}：${e && e.text ? e.text : ''}`)
    .join('\n');
}

/**
 * 从最新条目向前取，选出合计不超过 maxChars 的「最近一段」，保持原时间顺序。
 * 只丢最旧的完整条目；若最新一条自身就超过预算，只截这一条并标省略号。
 * @param {Array<{ speaker: string, name: string, text: string }>} entries
 * @param {number} [maxChars]
 * @returns {{ entries: Array<any>, omitted: number, truncated: boolean }}
 */
export function selectSummaryEntries(entries, maxChars = SUMMARY_TRANSCRIPT_MAX_CHARS) {
  const list = Array.isArray(entries) ? entries.filter((e) => e && typeof e === 'object') : [];
  const budget = Number.isFinite(Number(maxChars)) && Number(maxChars) > 0
    ? Math.floor(Number(maxChars))
    : SUMMARY_TRANSCRIPT_MAX_CHARS;
  if (list.length === 0) return { entries: [], omitted: 0, truncated: false };
  const lineOf = (e) => `${e.name ? e.name : '成员'}：${e.text ? e.text : ''}`;
  const selected = [];
  let used = 0;
  let clippedNewest = false;
  let i = list.length - 1;
  for (; i >= 0; i -= 1) {
    const add = lineOf(list[i]).length + (selected.length ? 1 : 0);
    if (used + add > budget) break;
    selected.unshift(list[i]);
    used += add;
  }
  if (selected.length === 0) {
    const newest = list[list.length - 1];
    const prefix = `${newest.name ? newest.name : '成员'}：`;
    const room = budget - prefix.length;
    if (room > 0) {
      const raw = String(newest.text == null ? '' : newest.text);
      const text = raw.length <= room ? raw : `${raw.slice(0, Math.max(0, room - 1))}…`;
      if (raw.length > room) clippedNewest = true;
      selected.push({ ...newest, text });
    }
  }
  const omitted = list.length - selected.length;
  return { entries: selected, omitted, truncated: omitted > 0 || clippedNewest };
}

/** 给白Miku 的总结任务提示词 */
export function buildSummaryPrompt(transcript, options = {}) {
  const lines = ['请把下面这次夜聊整理成一篇简洁的总结文档（Markdown，包含标题、时间、参与成员、聊了什么/要点，不要编造）：'];
  const omitted = options && Number(options.omitted) > 0 ? Number(options.omitted) : 0;
  if (omitted > 0) {
    lines.push('');
    lines.push(`注意：记录过长，这里只提供最近 ${options.kept} 条（共 ${options.total} 条，较早的 ${omitted} 条已省略）。请只总结给出的部分，并在总结里写明“本总结仅覆盖最近部分对话”。`);
  } else if (options && options.truncated === true) {
    lines.push('');
    lines.push('注意：记录过长，最新一条本身已按长度截断（末尾用 … 表示）。请只总结给出的部分，并在总结里写明“本总结仅覆盖最近部分对话”。');
  }
  lines.push('', String(transcript || ''));
  return lines.join('\n');
}

function truncate(value, max) {
  const text = String(value == null ? '' : value).replace(/[\r\n]+/g, ' ').trim();
  if (text.length <= max) return text;
  if (max <= 1) return text.slice(0, max);
  return `${text.slice(0, max - 1)}…`;
}

/**
 * 本地兜底总结（不依赖模型）：标题 + 时间 + 参与成员 + 用户发言列表 + 每位成员台词摘录。
 * @param {{ title: string, dateText: string, entries: Array<{ speaker: string, name: string, text: string }> }} input
 * @returns {string}
 */
export function buildFallbackSummary({ title, dateText, entries, omittedCount = 0, totalCount, truncated = false } = {}) {
  const list = Array.isArray(entries) ? entries : [];
  const members = [];
  for (const e of list) {
    const name = e && e.name ? e.name : '';
    if (!name || name === '用户' || e.speaker === 'user') continue;
    if (members.indexOf(name) < 0) members.push(name);
  }
  const userLines = list.filter((e) => e && (e.speaker === 'user' || e.name === '用户'));
  const lines = [];
  lines.push(`# ${title || '夜聊总结'}`);
  lines.push('');
  lines.push(`- 时间：${dateText || ''}`);
  lines.push(`- 参与成员：${members.length > 0 ? members.join('、') : '暂无'}`);
  if (Number(omittedCount) > 0) {
    const total = Number.isFinite(Number(totalCount)) ? Number(totalCount) : list.length + Number(omittedCount);
    lines.push(`- 说明：记录过长，本总结只覆盖最近 ${list.length} 条（共 ${total} 条，较早的 ${Number(omittedCount)} 条未纳入）。`);
  } else if (truncated === true) {
    lines.push('- 说明：记录过长，最新一条已按长度截断（末尾用 … 表示），本总结仅覆盖最近部分。');
  }
  lines.push('');
  lines.push('## 用户说了什么');
  if (userLines.length === 0) {
    lines.push('- （这次没有用户发言）');
  } else {
    for (const e of userLines) lines.push(`- ${truncate(e.text, 200)}`);
  }
  lines.push('');
  lines.push('## 成员发言摘录');
  if (members.length === 0) {
    lines.push('- （暂无成员发言）');
  } else {
    for (const name of members) {
      const said = list.filter((e) => e && e.name === name);
      const excerpt = said.slice(0, 5).map((e) => truncate(e.text, 120));
      lines.push(`- ${name}：${excerpt.join(' / ')}`);
    }
  }
  return lines.join('\n');
}

function normalizeModelSummary(text, title) {
  const body = String(text == null ? '' : text).replace(/\r\n/g, '\n').trim();
  if (!body) return '';
  if (!/^#{1,3}\s+\S/m.test(body)) return `# ${title}\n\n${body}`;
  return body;
}

/** 把最终要落库的总结正文夹到硬上限内；被截时附一条可见说明。 */
export function boundSummaryText(text, maxChars = SUMMARY_DOC_MAX_CHARS) {
  const src = String(text == null ? '' : text);
  const max = Number.isFinite(Number(maxChars)) && Number(maxChars) > 0
    ? Math.floor(Number(maxChars))
    : SUMMARY_DOC_MAX_CHARS;
  if (src.length <= max) return src;
  const suffix = '\n…（内容过长，已截断）';
  if (max <= suffix.length) return src.slice(0, max);
  return `${src.slice(0, max - suffix.length)}${suffix}`;
}

/**
 * 创建总结控制器。
 * @param {{
 *   ctx?: any,
 *   mikuAgent?: any,
 *   store: any,
 *   settings?: any,
 *   getSettings?: () => any,
 *   warn?: (message: string, error?: any) => void,
 *   serviceWaitMs?: number,
 * }} opts
 */
export function createMikuSummary(opts = {}) {
  const ctx = opts.ctx;
  const mikuAgent = opts.mikuAgent || null;
  const store = opts.store;
  const settings = opts.settings && typeof opts.settings === 'object' ? opts.settings : {};
  const getSettings = typeof opts.getSettings === 'function' ? opts.getSettings : () => settings;
  const warn = typeof opts.warn === 'function' ? opts.warn : defaultWarn;
  const serviceWaitMs = Number.isFinite(Number(opts.serviceWaitMs)) && Number(opts.serviceWaitMs) >= 0
    ? Number(opts.serviceWaitMs)
    : SERVICE_WAIT_MS;

  let disposed = false;
  let knowledge = null;
  let resolveKnowledge = null;
  const knowledgeReady = new Promise((resolve) => {
    resolveKnowledge = resolve;
  });
  const serviceDisposers = [];
  let chain = Promise.resolve();

  function deliverKnowledge(svc) {
    if (disposed || knowledge || !svc || typeof svc !== 'object') return;
    knowledge = svc;
    if (resolveKnowledge) resolveKnowledge(svc);
  }

  // 立即尝试取；取不到再 ctx.inject(['knowledge']) 等待异步到达
  try {
    const immediate = safeGet(ctx, 'knowledge');
    if (immediate) deliverKnowledge(immediate);
  } catch {
    // ignore
  }
  if (!knowledge && ctx && typeof ctx.inject === 'function') {
    try {
      const ret = ctx.inject(['knowledge'], (scope) => {
        deliverKnowledge(safeGet(scope, 'knowledge'));
        return () => {};
      });
      if (typeof ret === 'function') serviceDisposers.push(ret);
    } catch (err) {
      warn('注入 knowledge 服务失败', err);
    }
  }

  async function resolveKnowledgeService() {
    if (disposed) return null;
    if (knowledge) return knowledge;
    try {
      const direct = safeGet(ctx, 'knowledge');
      if (direct) {
        deliverKnowledge(direct);
        return knowledge;
      }
    } catch {
      // ignore
    }
    if (serviceWaitMs <= 0) return null;
    return new Promise((resolve) => {
      let done = false;
      const finish = (svc) => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        resolve(svc || knowledge || null);
      };
      const timer = setTimeout(() => finish(knowledge || null), serviceWaitMs);
      knowledgeReady.then((svc) => finish(svc), () => finish(null));
    });
  }

  function resolveBaseName() {
    let live = settings;
    try {
      const value = getSettings();
      if (value && typeof value === 'object') live = value;
    } catch {
      live = settings;
    }
    const raw = live && typeof live.mikuKnowledgeBase === 'string' ? live.mikuKnowledgeBase.trim() : '';
    return raw || DEFAULT_BASE_NAME;
  }

  async function doSummarize(input) {
    const sessionId = input && typeof input === 'object' ? input.sessionId : undefined;
    if (!store || typeof store.validateSessionId !== 'function' || !store.validateSessionId(sessionId)) {
      return { ok: false, error: 'bad_session', message: 'sessionId 非法' };
    }
    let loaded = null;
    try {
      loaded = store.loadRecord(sessionId);
    } catch (err) {
      const message = errorText(err);
      warn(`读取夜聊记录失败：${message}`, err);
      return { ok: false, error: 'store_error', message };
    }
    const allEntries = collectSummaryEntries(loaded && loaded.record);
    if (allEntries.length === 0) {
      return { ok: false, error: 'empty', message: '本次夜聊还没有可总结的内容' };
    }
    const selection = selectSummaryEntries(allEntries, SUMMARY_TRANSCRIPT_MAX_CHARS);
    const entries = selection.entries;

    const now = new Date();
    const title = formatSummaryTitle(now);
    const dateText = formatSummaryTime(now);
    const transcript = formatSummaryTranscript(entries);

    let body = '';
    if (mikuAgent && typeof mikuAgent.sayAndWait === 'function') {
      try {
        const result = await mikuAgent.sayAndWait({
          sessionId,
          text: buildSummaryPrompt(transcript, {
            omitted: selection.omitted,
            kept: entries.length,
            total: allEntries.length,
            truncated: selection.truncated,
          }),
          kind: 'private',
          silent: true,
          context: { userText: '总结本次夜聊' },
        });
        if (result && typeof result.text === 'string' && result.text.trim()) {
          body = normalizeModelSummary(result.text, title);
        } else if (result && result.error) {
          warn(`白Miku 生成总结失败（${result.error}），改用本地兜底总结`);
        }
      } catch (err) {
        warn('白Miku 生成总结异常，改用本地兜底总结', err);
      }
    }
    if (!body) {
      body = buildFallbackSummary({
        title,
        dateText,
        entries,
        omittedCount: selection.omitted,
        totalCount: allEntries.length,
        truncated: selection.truncated,
      });
    }
    const unclampedLength = body.length;
    body = boundSummaryText(body, SUMMARY_DOC_MAX_CHARS);

    const svc = await resolveKnowledgeService();
    if (!svc) {
      return { ok: false, error: 'knowledge_unavailable', message: '知识库服务不可用' };
    }
    try {
      if (typeof svc.whenReady === 'function') await svc.whenReady();
    } catch (err) {
      const message = errorText(err);
      warn(`知识库服务未就绪：${message}`, err);
      return { ok: false, error: 'knowledge_unavailable', message };
    }

    try {
      const baseName = resolveBaseName();
      if (typeof svc.listBases !== 'function') throw new Error('知识库服务缺少 listBases');
      const bases = await Promise.resolve(svc.listBases());
      const list = Array.isArray(bases) ? bases : [];
      let baseId = '';
      for (const base of list) {
        if (base && base.name === baseName && typeof base.id === 'string' && base.id) {
          baseId = base.id;
          break;
        }
      }
      if (!baseId) {
        if (typeof svc.createBase !== 'function') throw new Error('知识库服务缺少 createBase');
        const created = await svc.createBase({ name: baseName });
        if (!created || typeof created.id !== 'string' || !created.id) {
          throw new Error('createBase 未返回知识库 id');
        }
        baseId = created.id;
      }
      if (typeof svc.addTextDocument !== 'function') throw new Error('知识库服务缺少 addTextDocument');
      await svc.addTextDocument({ baseId, title, content: body });
      return {
        ok: true,
        base: baseName,
        title,
        chars: body.length,
        omittedEntries: selection.omitted,
        truncated: selection.truncated || unclampedLength > body.length,
      };
    } catch (err) {
      const message = errorText(err);
      warn(`写入知识库失败：${message}`, err);
      return { ok: false, error: 'knowledge_error', message };
    }
  }

  /**
   * 总结一次夜聊并写入知识库；串行执行，永不抛异常。
   * @param {{ sessionId: string }} input
   * @returns {Promise<{ ok: true, base: string, title: string, chars: number } | { ok: false, error: string, message?: string }>}
   */
  function summarize(input) {
    const task = () => doSummarize(input);
    const run = chain.then(task, task);
    chain = run.catch(() => {});
    return run.catch((err) => ({ ok: false, error: 'knowledge_error', message: errorText(err) }));
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    for (const d of serviceDisposers.splice(0)) {
      try {
        d();
      } catch {
        // ignore
      }
    }
    if (resolveKnowledge) resolveKnowledge(null);
  }

  return { summarize, dispose };
}
