/**
 * Nightcord 夜聊室 · 宿主存储模块（T01）
 *
 * 记录落在 <DSH_HOME>/nightcord-at-25/sessions/<sessionId>.json，仅本机、仅同步 fs API。
 * 负责：sessionId 校验（防路径穿越）、原子写（Windows rename 重试）、损坏备份、
 * 崩溃恢复（running → aborted/reload）、实例指纹对账归档（R4）、软上限截断（300 轮）。
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';

/** 每会话保留的最大 turn 数（软上限，超出丢弃最旧轮） */
const MAX_TURNS_KEPT = 300;

/** sessionId 白名单：字母、数字、下划线、连字符，长度 1–128 */
const SESSION_ID_RE = /^[A-Za-z0-9_-]{1,128}$/;

/** Windows 下 rename 可能因文件被占用短暂失败，这些错误码允许重试 */
const RENAME_RETRY_CODES = new Set(['EPERM', 'EACCES', 'EBUSY']);
const RENAME_RETRY_TIMES = 3;
const RENAME_RETRY_DELAY_MS = 50;

/** 对外暴露的限额常量 */
export const LIMITS = Object.freeze({ MAX_TURNS_KEPT });

/** 可选的宿主 home 解析器（由 index.js 注入 home-paths 服务；默认不设置） */
let homeResolver = null;

/**
 * 注入宿主 home 目录解析函数（可选）。传非函数则清除注入。
 * @param {(() => string | null | undefined) | null} fn
 */
export function setHomeResolver(fn) {
  homeResolver = typeof fn === 'function' ? fn : null;
}

/**
 * 返回插件数据目录：<DSH_HOME>/nightcord-at-25（不负责建目录）。
 * 优先级：注入的 homeResolver → env.DSH_HOME → os.homedir()/.dsh。
 * @param {NodeJS.ProcessEnv} [env]
 * @returns {string}
 */
export function dataDir(env = process.env) {
  let home = null;
  if (homeResolver) {
    try {
      const resolved = homeResolver();
      if (typeof resolved === 'string' && resolved.length > 0) home = resolved;
    } catch {
      // 宿主服务异常时回退默认路径
    }
  }
  if (!home) {
    const fromEnv = env && typeof env.DSH_HOME === 'string' ? env.DSH_HOME : '';
    home = fromEnv || path.join(os.homedir(), '.dsh');
  }
  return path.join(home, 'nightcord-at-25');
}

/**
 * 校验 sessionId 是否合法（字符串且匹配 /^[A-Za-z0-9_-]{1,128}$/）。
 * @param {unknown} id
 * @returns {boolean}
 */
export function validateSessionId(id) {
  return typeof id === 'string' && SESSION_ID_RE.test(id);
}

/** 构造带 code='bad_session' 的错误 */
function badSessionError() {
  return Object.assign(new Error('bad_session'), { code: 'bad_session' });
}

/** 构造带 code='bad_record' 的错误 */
function badRecordError() {
  return Object.assign(new Error('bad_record'), { code: 'bad_record' });
}

/** sessionId 非法直接抛 bad_session */
function assertSessionId(id) {
  if (!validateSessionId(id)) throw badSessionError();
}

/** 同步等待（供 rename 重试间隔使用） */
function sleepSync(ms) {
  const sab = new SharedArrayBuffer(4);
  Atomics.wait(new Int32Array(sab), 0, 0, ms);
}

/** renameSync 包装：遇到占用类错误码重试 3 次、间隔 50 ms，仍失败则抛出 */
function renameWithRetry(from, to) {
  let lastErr = null;
  for (let attempt = 0; attempt <= RENAME_RETRY_TIMES; attempt++) {
    try {
      fs.renameSync(from, to);
      return;
    } catch (err) {
      lastErr = err;
      if (!err || !RENAME_RETRY_CODES.has(err.code)) throw err;
      if (attempt < RENAME_RETRY_TIMES) sleepSync(RENAME_RETRY_DELAY_MS);
    }
  }
  throw lastErr;
}

/**
 * 记录文件的绝对路径：<DSH_HOME>/nightcord-at-25/sessions/<sessionId>.json。
 * sessionId 非法抛 code='bad_session'。
 * @param {string} sessionId
 * @returns {string}
 */
export function recordPath(sessionId) {
  assertSessionId(sessionId);
  return path.resolve(dataDir(), 'sessions', `${sessionId}.json`);
}

/** 会话目录路径 */
function sessionsDir() {
  return path.resolve(dataDir(), 'sessions');
}

/**
 * 读取记录。
 * - 文件不存在 → { record: null, fresh: true }
 * - JSON 解析失败或结构非法（缺 v / turns 非数组）→ 尽力改名 <sessionId>.<ts>.corrupt.json，
 *   返回 { record: null, fresh: true }
 * - 成功 → 做崩溃恢复：status==='running' 的 turn 改为 aborted/reason='reload'/endedAt=now
 *   （仅改内存对象，不自动写盘，由调用方决定）；options.activeTurnId 指定「当前仍在运行的 turn」，
 *   崩溃恢复时保留其 running 状态（生成中 GET /record 不能把活着的回合误判成 reload）
 * @param {string} sessionId
 * @param {{ activeTurnId?: string | null }} [options]
 * @returns {{ record: any | null, fresh: boolean }}
 */
export function loadRecord(sessionId, options = {}) {
  const file = recordPath(sessionId);
  let raw;
  try {
    raw = fs.readFileSync(file, 'utf8');
  } catch (err) {
    if (err && err.code === 'ENOENT') return { record: null, fresh: true };
    throw err;
  }

  let parsed = null;
  let corrupt = false;
  try {
    parsed = JSON.parse(raw);
  } catch {
    corrupt = true;
  }
  if (!corrupt) {
    const isObject = parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed);
    if (!isObject || parsed.v !== 1 || !Array.isArray(parsed.turns)) corrupt = true;
  }

  if (corrupt) {
    try {
      const backup = path.join(sessionsDir(), `${sessionId}.${Date.now()}.corrupt.json`);
      renameWithRetry(file, backup);
    } catch {
      // 备份失败忽略，仍按空记录处理
    }
    return { record: null, fresh: true };
  }

  // 崩溃恢复：进行中的 turn 视为被重载打断；但调用方声明仍在运行的 activeTurnId 保留 running
  const activeTurnId = options && typeof options === 'object' && options.activeTurnId
    ? String(options.activeTurnId)
    : null;
  const now = new Date().toISOString();
  for (const turn of parsed.turns) {
    if (turn && typeof turn === 'object' && turn.status === 'running') {
      if (activeTurnId && turn.id === activeTurnId) continue;
      turn.status = 'aborted';
      turn.reason = 'reload';
      turn.endedAt = now;
    }
  }
  return { record: parsed, fresh: false };
}

/**
 * 原子保存记录：更新 updatedAt，写同目录临时文件后 rename 覆盖（Windows 占用重试 3 次）。
 * 写前校验 record.v === 1 与 sessionId 合法；返回传入的 record。
 * @param {any} record
 * @returns {any}
 */
export function saveRecord(record) {
  if (!record || typeof record !== 'object') throw badRecordError();
  if (record.v !== 1) throw badRecordError();
  const file = recordPath(record.sessionId); // 同时校验 sessionId

  record.updatedAt = new Date().toISOString();
  const dir = path.dirname(file);
  fs.mkdirSync(dir, { recursive: true });

  const tmp = `${file}.${process.pid}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  const body = `${JSON.stringify(record, null, 2)}\n`;
  try {
    fs.writeFileSync(tmp, body, 'utf8');
    renameWithRetry(tmp, file);
  } catch (err) {
    try {
      fs.unlinkSync(tmp);
    } catch {
      // 清理失败忽略
    }
    throw err;
  }
  return record;
}

/**
 * 清空记录（默认开启自动备份）：先把原文件归档为 <sessionId>.<时间戳>.cleared.json，再删除原文件；
 * backup=false 时直接删除（与旧行为一致）。归档失败（如文件被占用）退回直接删除，保证清空本身成功。
 * 文件不存在返回 { deleted: false, backup: null }（幂等）。
 * @param {string} sessionId
 * @param {{ backup?: boolean }} [options]
 * @returns {{ deleted: boolean, backup: string | null }} backup 为归档文件名（不含目录）
 */
export function clearRecord(sessionId, options = {}) {
  const file = recordPath(sessionId);
  const backup = !(options && options.backup === false);
  if (!fs.existsSync(file)) return { deleted: false, backup: null };
  if (backup) {
    const dest = path.join(sessionsDir(), `${sessionId}.${Date.now()}.cleared.json`);
    try {
      renameWithRetry(file, dest);
      return { deleted: true, backup: path.basename(dest) };
    } catch {
      // 归档失败 → 退回直接删除
    }
  }
  let deleted = false;
  try {
    fs.unlinkSync(file);
    deleted = true;
  } catch (err) {
    if (!err || err.code !== 'ENOENT') throw err;
  }
  return { deleted, backup: null };
}

/**
 * 删除记录文件。存在并删除返回 true，否则 false（幂等）。
 * @param {string} sessionId
 * @returns {boolean}
 */
export function deleteRecord(sessionId) {
  const file = recordPath(sessionId);
  try {
    fs.unlinkSync(file);
    return true;
  } catch (err) {
    if (err && err.code === 'ENOENT') return false;
    throw err;
  }
}

/**
 * 归档记录：改名为 <sessionId>.<Date.now()>.bak.json。
 * 源文件不存在返回 false。
 * @param {string} sessionId
 * @returns {boolean}
 */
export function archiveRecord(sessionId) {
  const file = recordPath(sessionId);
  if (!fs.existsSync(file)) return false;
  const backup = path.join(sessionsDir(), `${sessionId}.${Date.now()}.bak.json`);
  try {
    renameWithRetry(file, backup);
  } catch (err) {
    if (err && err.code === 'ENOENT') return false;
    throw err;
  }
  return true;
}

/**
 * 生成空记录骨架。
 * @param {string} sessionId
 * @param {{ firstUserTextHash: string | null, sessionCreatedAt: string | null } | null} [fingerprint]
 * @returns {any}
 */
export function newRecord(sessionId, fingerprint) {
  assertSessionId(sessionId);
  const now = new Date().toISOString();
  return {
    v: 1,
    sessionId,
    fingerprint: fingerprint ?? null,
    createdAt: now,
    updatedAt: now,
    truncated: false,
    turns: [],
    petLines: [],
  };
}

/**
 * 由客户端原始信息计算实例指纹：
 * firstUserTextHash = 'sha256:' + sha256(firstUserText)（无文本为 null）；
 * sessionCreatedAt 取不到为 null；两者皆空返回 null。
 * @param {{ firstUserText?: string | null, sessionCreatedAt?: string | null }} [input]
 * @returns {{ firstUserTextHash: string | null, sessionCreatedAt: string | null } | null}
 */
export function fingerprintOf(input) {
  const { firstUserText, sessionCreatedAt } = input ?? {};
  const text = firstUserText == null ? '' : String(firstUserText);
  const firstUserTextHash = text
    ? `sha256:${crypto.createHash('sha256').update(text, 'utf8').digest('hex')}`
    : null;
  const createdAt = sessionCreatedAt ? String(sessionCreatedAt) : null;
  if (firstUserTextHash === null && createdAt === null) return null;
  return { firstUserTextHash, sessionCreatedAt: createdAt };
}

/** 两个指纹是否冲突：两边都有 firstUserTextHash 且不同，或两边都有 sessionCreatedAt 且不同 */
function fingerprintsConflict(a, b) {
  if (
    a.firstUserTextHash != null &&
    b.firstUserTextHash != null &&
    a.firstUserTextHash !== b.firstUserTextHash
  ) {
    return true;
  }
  if (
    a.sessionCreatedAt != null &&
    b.sessionCreatedAt != null &&
    a.sessionCreatedAt !== b.sessionCreatedAt
  ) {
    return true;
  }
  return false;
}

/**
 * 指纹对账（R4：空白会话复用导致 sessionId 相同）：
 * - record 为 null → 用 fingerprint 新建记录（sessionId 取第三参或 fingerprint.sessionId），archived: false
 * - 任一方指纹为空 → 把 fingerprint 补写进 record（仅当 record.fingerprint 为空），archived: false
 * - 两边指纹冲突 → 归档旧文件（archiveRecord）并按新指纹重建，archived: true
 * - 指纹一致 → 原样返回，archived: false
 * @param {any | null} record
 * @param {{ firstUserTextHash: string | null, sessionCreatedAt: string | null } | null} fingerprint
 * @param {string} [sessionId] record 为 null 时的会话 id（可选第三参，不改变冻结签名）
 * @returns {{ record: any, archived: boolean }}
 */
export function reconcileFingerprint(record, fingerprint, sessionId) {
  if (record == null) {
    const sid =
      sessionId ?? (fingerprint && typeof fingerprint === 'object' ? fingerprint.sessionId : undefined);
    return { record: newRecord(sid, fingerprint ?? null), archived: false };
  }

  if (record.fingerprint == null || fingerprint == null) {
    if (record.fingerprint == null && fingerprint != null) {
      record.fingerprint = fingerprint;
    }
    return { record, archived: false };
  }

  if (fingerprintsConflict(record.fingerprint, fingerprint)) {
    archiveRecord(record.sessionId);
    return { record: newRecord(record.sessionId, fingerprint), archived: true };
  }

  return { record, archived: false };
}

/**
 * 追加一个 turn（纯函数）：返回新记录对象，不修改入参 record 与其 turns 数组。
 * @param {any} record
 * @param {any} turn
 * @returns {any}
 */
export function appendTurn(record, turn) {
  if (!record || typeof record !== 'object' || !Array.isArray(record.turns)) {
    throw badRecordError();
  }
  return { ...record, turns: [...record.turns, turn] };
}

/**
 * 软上限截断（原地修改并返回同一 record，便于 `record = pruneTurns(record)` 与直接调用两种写法）：
 * turns.length > MAX_TURNS_KEPT(300) 时仅保留最后 300 条并置 truncated = true。
 * saveRecord 不自动调用；由 orchestrator 在追加 turn 后调用。
 * @param {any} record
 * @returns {any}
 */
export function pruneTurns(record) {
  if (!record || typeof record !== 'object' || !Array.isArray(record.turns)) return record;
  if (record.turns.length <= MAX_TURNS_KEPT) return record;
  record.turns = record.turns.slice(record.turns.length - MAX_TURNS_KEPT);
  record.truncated = true;
  return record;
}
