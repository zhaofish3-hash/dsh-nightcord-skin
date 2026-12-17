/**
 * 明暗主题（M4-3）：只做「双配色」——错误卡片与诊断面板跟随 DSH 明暗切换，
 * 不给画布加投影/滤镜，不改模型本色。
 *
 * 主题来源两级：
 *   1. 首选：DSH 的 ctx.theme 服务（register.js 通过 inject: ['slots', 'theme'] 获取）
 *      订阅 theme/change 快照；明暗只看 snapshot.active.colorScheme（不看 preference / theme id）
 *   2. 降级：读 --dsw-alias-bg-base 的亮度；再不行看 prefers-color-scheme
 */

export const PALETTES = {
  dark: {
    errorBg: 'rgba(120, 28, 28, 0.92)',
    errorFg: '#ffd7d5',
    errorBorder: '1px solid rgba(255, 255, 255, 0.12)',
    diagBg: 'rgba(20, 22, 26, 0.94)',
    diagFg: '#e6e6e6',
    diagBorder: '#3a3f48',
    btnBg: '#2a2f38',
    btnFg: '#e6e6e6',
  },
  light: {
    errorBg: 'rgba(255, 244, 244, 0.97)',
    errorFg: '#8a1c1c',
    errorBorder: '1px solid #e3b6b6',
    diagBg: 'rgba(250, 250, 252, 0.97)',
    diagFg: '#1f2328',
    diagBorder: '#c9cdd4',
    btnBg: '#eef0f3',
    btnFg: '#1f2328',
  },
};

let current = 'dark';
const listeners = new Set();

/** 解析 #rgb / #rrggbb / rgb() / rgba() 的相对亮度（0..1）；无法解析返回 null */
function parseLuminance(value) {
  if (!value) return null;
  const v = String(value).trim();
  let m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(v);
  if (m) {
    let hex = m[1];
    if (hex.length === 3) hex = hex.split('').map((c) => c + c).join('');
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  }
  m = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i.exec(v);
  if (m) return (0.299 * +m[1] + 0.587 * +m[2] + 0.114 * +m[3]) / 255;
  return null;
}

/** 降级检测：--dsw-alias-bg-base 亮度 → prefers-color-scheme → 默认 dark */
export function detectTheme() {
  try {
    const raw = getComputedStyle(document.documentElement).getPropertyValue('--dsw-alias-bg-base');
    const lum = parseLuminance(raw);
    if (lum !== null) return lum < 0.5 ? 'dark' : 'light';
  } catch { /* 忽略 */ }
  try {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
  } catch { /* 忽略 */ }
  return 'dark';
}

export function getTheme() {
  return current;
}

/** 设置当前主题并通知订阅者（scheme 只接受 'dark' / 'light'） */
export function setTheme(scheme) {
  const next = scheme === 'light' ? 'light' : scheme === 'dark' ? 'dark' : null;
  if (!next || next === current) return;
  current = next;
  for (const fn of [...listeners]) {
    try { fn(current); } catch { /* 单个监听异常不影响其他 */ }
  }
}

export function onThemeChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/**
 * 降级初始化（ctx.theme 不可用时）：检测一次，并监听 prefers-color-scheme 变化。
 * @returns {() => void} 取消监听
 */
export function initFallbackTheme() {
  setTheme(detectTheme());
  try {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => setTheme(detectTheme());
    if (mq.addEventListener) mq.addEventListener('change', onChange);
    return () => {
      if (mq.removeEventListener) mq.removeEventListener('change', onChange);
    };
  } catch {
    return () => {};
  }
}
