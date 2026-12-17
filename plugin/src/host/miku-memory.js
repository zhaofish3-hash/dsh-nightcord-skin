/**
 * Nightcord 夜聊室 · 白Miku 本地记忆（v1.2 P6）
 *
 * 记忆文件固定落在 <DSH_HOME>/nightcord-at-25/miku/memory.md：
 *  - P4 的 persona 注入（miku-agent.js readMikuMemory）复用这里的 readMemory / memoryPath，保证两处路径一致；
 *  - 每次对话成功后自动追加一行「- [YYYY-MM-DD HH:mm] 用户：… / 白Miku：…」（各截断 200 字）；
 *  - 文件总量上限 8000 字，超出时从最旧的行开始裁剪，保留最新内容；
 *  - 所有读写失败都只返回结果对象 / 空串，不抛异常（由调用方决定是否 warn）。
 */
import fs from 'node:fs';
import path from 'node:path';
import * as store from './store.js';

/** 记忆文件总量上限（字符） */
export const MIKU_MEMORY_MAX_CHARS = 8000;
/** 单条记忆里用户 / 白Miku 文本各自的截断上限（字符） */
export const MIKU_MEMORY_ENTRY_PART_MAX = 200;

/** 记忆文件绝对路径：<DSH_HOME>/nightcord-at-25/miku/memory.md */
export function memoryPath() {
  return path.join(store.dataDir(), 'miku', 'memory.md');
}

function normalizeMax(value) {
  const n = Number(value);
  if (Number.isFinite(n) && n > 0) return Math.floor(n);
  return MIKU_MEMORY_MAX_CHARS;
}

function errorMessage(err) {
  if (err === null || err === undefined) return 'unknown';
  if (typeof err === 'string') return err;
  if (typeof err.message === 'string' && err.message) return err.message;
  if (typeof err.code === 'string' && err.code) return err.code;
  return 'unknown';
}

function normalizeInline(value) {
  return String(value == null ? '' : value).replace(/[\r\n]+/g, ' ').trim();
}

function truncateText(value, max) {
  const text = normalizeInline(value);
  const limit = normalizeMax(max);
  if (text.length <= limit) return text;
  if (limit <= 1) return text.slice(0, limit);
  return `${text.slice(0, limit - 1)}…`;
}

/** 本地时间格式化为 YYYY-MM-DD HH:mm */
export function formatMemoryTime(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  const safe = Number.isNaN(d.getTime()) ? new Date() : d;
  const pad = (n) => String(n).padStart(2, '0');
  return `${safe.getFullYear()}-${pad(safe.getMonth() + 1)}-${pad(safe.getDate())} ${pad(safe.getHours())}:${pad(safe.getMinutes())}`;
}

/**
 * 把一条对话格式化成记忆行：
 * `- [YYYY-MM-DD HH:mm] 用户：<userText≤200> / 白Miku：<reply≤200>`
 * @param {{ userText?: unknown, reply?: unknown, at?: Date | string | number }} entry
 * @returns {string}
 */
export function formatMemoryEntry(entry) {
  const e = entry && typeof entry === 'object' ? entry : {};
  const at = e.at instanceof Date ? e.at : (e.at !== undefined && e.at !== null ? new Date(e.at) : new Date());
  const stamp = formatMemoryTime(at);
  const userText = truncateText(e.userText, MIKU_MEMORY_ENTRY_PART_MAX) || '（空）';
  const reply = truncateText(e.reply, MIKU_MEMORY_ENTRY_PART_MAX) || '（空）';
  return `- [${stamp}] 用户：${userText} / 白Miku：${reply}`;
}

/**
 * 裁剪记忆文本到上限以内：优先整行丢弃最旧的行，单行超长时保留末尾（最新）内容。
 * @param {string} text
 * @param {number} [maxChars]
 * @returns {string}
 */
export function trimMemory(text, maxChars = MIKU_MEMORY_MAX_CHARS) {
  const src = String(text == null ? '' : text)
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .trim();
  const max = normalizeMax(maxChars);
  if (src.length <= max) return src;
  const lines = src.split('\n');
  let start = 0;
  let kept = src;
  while (kept.length > max && start < lines.length - 1) {
    start += 1;
    kept = lines.slice(start).join('\n');
  }
  if (kept.length > max) kept = kept.slice(-max);
  return kept;
}

/**
 * 从记忆全文里取最新的整行，总长度不超过上限（给 prompt 注入用）。
 * 与 trimMemory 的写端裁剪不同：这里不制造半行，也不返回最旧的头部。
 * 最新一行自身就超过上限（只可能来自手改/损坏文件）时返回 ''，宁可不注入也不切行。
 * @param {string} text
 * @param {number} [maxChars]
 * @returns {string}
 */
export function tailMemoryLines(text, maxChars = MIKU_MEMORY_MAX_CHARS) {
  const src = String(text == null ? '' : text)
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .trim();
  const max = normalizeMax(maxChars);
  if (src.length <= max) return src;
  const lines = src.split('\n');
  let start = lines.length;
  let length = 0;
  while (start > 0) {
    const add = lines[start - 1].length + (start < lines.length ? 1 : 0);
    if (length + add > max) break;
    length += add;
    start -= 1;
  }
  if (start === lines.length) return '';
  return lines.slice(start).join('\n');
}

/**
 * 读取记忆文件全文（去掉首尾空白）；不存在 / 读失败 / 为空 → ''。
 * @param {string} [file]
 * @returns {string}
 */
export function readMemory(file) {
  try {
    const target = typeof file === 'string' && file ? file : memoryPath();
    const raw = fs.readFileSync(target, 'utf8');
    return String(raw || '').replace(/\r\n/g, '\n').trim();
  } catch {
    return '';
  }
}

/**
 * 覆盖写入记忆文件（自动建目录并裁剪到上限）；失败返回 { ok:false, error }，不抛异常。
 * @param {string} text
 * @param {{ file?: string, maxChars?: number }} [options]
 * @returns {{ ok: boolean, chars: number, error?: string }}
 */
export function writeMemory(text, options = {}) {
  const file = options && typeof options.file === 'string' && options.file ? options.file : memoryPath();
  const maxChars = normalizeMax(options && options.maxChars);
  const trimmed = trimMemory(text, maxChars);
  try {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, trimmed ? `${trimmed}\n` : '', 'utf8');
    return { ok: true, chars: trimmed.length };
  } catch (err) {
    return { ok: false, chars: 0, error: errorMessage(err) };
  }
}

/**
 * 追加一条记忆（自动建目录、自动裁剪到 8000 字）；失败返回 { ok:false, error }，不抛异常。
 * @param {string | { userText?: unknown, reply?: unknown, at?: Date | string | number }} entry
 * @param {{ file?: string, maxChars?: number }} [options]
 * @returns {{ ok: boolean, chars: number, error?: string }}
 */
export function appendMemory(entry, options = {}) {
  const file = options && typeof options.file === 'string' && options.file ? options.file : memoryPath();
  const maxChars = normalizeMax(options && options.maxChars);
  let line = '';
  if (typeof entry === 'string') {
    line = normalizeInline(entry);
  } else {
    line = formatMemoryEntry(entry || {});
  }
  if (!line) return { ok: false, chars: 0, error: 'empty_entry' };
  try {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const prev = readMemory(file);
    const combined = prev ? `${prev}\n${line}` : line;
    const next = trimMemory(combined, maxChars);
    fs.writeFileSync(file, `${next}\n`, 'utf8');
    return { ok: true, chars: next.length };
  } catch (err) {
    return { ok: false, chars: 0, error: errorMessage(err) };
  }
}
