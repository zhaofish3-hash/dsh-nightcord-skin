/**
 * Nightcord 夜聊室 · 运行时设置（v1.2 P2）
 *
 * 设置落在 <DSH_HOME>/nightcord-at-25/settings.json（与 store.js 的 dataDir 一致）。
 * 只接受白名单键并校验类型/范围；写入采用「同目录临时文件 + rename 重试」原子写（Windows 占用重试）。
 * 生效优先级：settings.json > cordis.patch.yml 的 config > 内置默认值。
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import * as store from './store.js';

/** Windows 下 rename 可能因文件被占用短暂失败，这些错误码允许重试（与 store.js 一致） */
const RENAME_RETRY_CODES = new Set(['EPERM', 'EACCES', 'EBUSY']);
const RENAME_RETRY_TIMES = 3;
const RENAME_RETRY_DELAY_MS = 50;

/** 白名单键与默认值 */
export const DEFAULTS = Object.freeze({
  nightcordChat: true,
  whiteMikuPet: true,
  backupOnClear: true,
  mikuAutoMemory: true,
  crisisCare: false,
  mikuModel: '',
  mikuKnowledgeBase: 'Nightcord 夜聊总结',
  petScale: 1,
  petOpacity: 1,
});

/** 每个键的类型与取值约束 */
const SCHEMA = Object.freeze({
  nightcordChat: { type: 'boolean' },
  whiteMikuPet: { type: 'boolean' },
  backupOnClear: { type: 'boolean' },
  mikuAutoMemory: { type: 'boolean' },
  crisisCare: { type: 'boolean' },
  mikuModel: { type: 'string' },
  mikuKnowledgeBase: { type: 'string' },
  petScale: { type: 'number', min: 0.6, max: 1.6 },
  petOpacity: { type: 'number', min: 0.2, max: 1 },
});

const SETTINGS_KEYS = Object.keys(SCHEMA);

/** 构造带 code='bad_settings' 的错误 */
function badSettingsError(message) {
  return Object.assign(new Error(message), { code: 'bad_settings' });
}

/** 校验单个键的值是否合法 */
function isValidValue(key, value) {
  const spec = SCHEMA[key];
  if (!spec) return false;
  if (spec.type === 'boolean') return typeof value === 'boolean';
  if (spec.type === 'string') return typeof value === 'string';
  if (spec.type === 'number') {
    return typeof value === 'number'
      && Number.isFinite(value)
      && value >= spec.min
      && value <= spec.max;
  }
  return false;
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
 * settings.json 的绝对路径：<DSH_HOME>/nightcord-at-25/settings.json。
 * @returns {string}
 */
export function settingsPath() {
  return path.join(store.dataDir(), 'settings.json');
}

/**
 * 读取用户覆盖设置。
 * 文件不存在 / 读取失败 / JSON 损坏 / 非对象 → {}；只保留白名单内且合法的键。
 * @returns {Record<string, boolean | string | number>}
 */
export function readSettings() {
  let raw;
  try {
    raw = fs.readFileSync(settingsPath(), 'utf8');
  } catch {
    return {};
  }
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return {};
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
  const out = {};
  for (const key of SETTINGS_KEYS) {
    if (Object.prototype.hasOwnProperty.call(parsed, key) && isValidValue(key, parsed[key])) {
      out[key] = parsed[key];
    }
  }
  return out;
}

/**
 * 部分更新设置：校验白名单键与类型/范围 → 与现有合法设置合并 → 原子写盘。
 * 非法键 / 类型 / 范围 / 补丁不是对象 → 抛 code='bad_settings' 的 Error。
 * @param {Record<string, unknown>} patch
 * @returns {Record<string, boolean | string | number>} 合并后的完整用户设置
 */
export function patchSettings(patch) {
  if (!patch || typeof patch !== 'object' || Array.isArray(patch)) {
    throw badSettingsError('设置补丁必须是 JSON 对象');
  }
  for (const key of Object.keys(patch)) {
    if (!Object.prototype.hasOwnProperty.call(SCHEMA, key)) {
      throw badSettingsError(`未知设置项：${key}`);
    }
    if (!isValidValue(key, patch[key])) {
      throw badSettingsError(`设置项 ${key} 的值不合法`);
    }
  }

  const merged = { ...readSettings(), ...patch };
  const file = settingsPath();
  fs.mkdirSync(path.dirname(file), { recursive: true });

  const tmp = `${file}.${process.pid}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  const body = `${JSON.stringify(merged, null, 2)}\n`;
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
  return merged;
}

/**
 * 合并生效配置。优先级：settings（显式传入；省略时现读 settings.json）> cordisCfg > 默认值。
 * 只返回白名单键；非法值（含 cordis 中的非法值）忽略并回退到更低优先级。
 * @param {any} cordisCfg
 * @param {Record<string, unknown>} [settings]
 * @returns {Record<string, boolean | string | number>}
 */
export function effectiveConfig(cordisCfg, settings) {
  const out = { ...DEFAULTS };
  const cordis = cordisCfg && typeof cordisCfg === 'object' && !Array.isArray(cordisCfg) ? cordisCfg : {};
  for (const key of SETTINGS_KEYS) {
    if (Object.prototype.hasOwnProperty.call(cordis, key) && isValidValue(key, cordis[key])) {
      out[key] = cordis[key];
    }
  }
  const overrides = settings === undefined ? readSettings() : settings;
  if (overrides && typeof overrides === 'object' && !Array.isArray(overrides)) {
    for (const key of SETTINGS_KEYS) {
      if (Object.prototype.hasOwnProperty.call(overrides, key) && isValidValue(key, overrides[key])) {
        out[key] = overrides[key];
      }
    }
  }
  return out;
}
