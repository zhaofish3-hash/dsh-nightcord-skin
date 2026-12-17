/**
 * DSH 客户端模块注册入口。
 *
 * 打包时本文件是 IIFE 的入口：把 createPetLayer 注册进 shell.overlay。
 *
 * 关键点（来自 M2 实测与官方模板）：
 *   - 必须用 window.__ModuleLoader__.load({ id, factory(require) {...} })
 *   - React 由宿主模块表提供：factory 内 require('react')，不自带
 *   - 注册到 shell.overlay 用 ctx.slots.inject(owner, () => ctx.slots.register(...))
 *
 * ── 诊断面板（默认关闭）────────────────────────────────────────
 *
 * 打开方式（任选其一）：
 *   1. 控制台执行 localStorage.setItem('white-miku-pet:diag', '1')，然后关掉再打开插件（或刷新窗口）
 *   2. URL 带参数：?wmp-diag=1
 *   3. 运行时（DevTools 控制台）：__whiteMikuPetDiag(true)
 *
 * 关闭方式：
 *   localStorage.removeItem('white-miku-pet:diag') / 去掉 URL 参数 / __whiteMikuPetDiag(false)
 *
 * 关闭状态下不创建任何 DOM、不注册定时器与全局监听、不读像素，零开销。
 */
import { createPetLayer } from './layer.js';
import { createPet, POOLS, INTERVALS, canSwitchDirectly } from './pet-core.js';
import { getTheme, setTheme, onThemeChange, PALETTES, initFallbackTheme } from './theme.js';

const DIAG_KEY = 'white-miku-pet:diag';
const DIAG_PARAM = 'wmp-diag';

/**
 * 读取持久化的诊断开关：URL 参数优先，其次 localStorage。
 * 任何异常（隐私模式、location 不可用等）都视为关闭，绝不影响桌宠本体。
 */
function readDiagFlag() {
  try {
    if (new URLSearchParams(window.location.search).get(DIAG_PARAM) === '1') return true;
  } catch { /* 忽略 */ }
  try {
    if (window.localStorage.getItem(DIAG_KEY) === '1') return true;
  } catch { /* localStorage 不可用时视为关闭 */ }
  return false;
}

const diag = {
  enabled: false,
  /** 启动链路记录：纯内存字符串，始终收集（几行文本，开销可忽略） */
  boot: [],
  /** 运行期采样：仅开启时写入 */
  live: [],
  el: null,
  text: null,
  btn: null,
  timers: new Set(),
  onError: null,
  offTheme: null,
};

/** 记录启动链路（始终生效；面板开启时刷新显示） */
function note(line) {
  diag.boot.push(line);
  if (diag.enabled) paintDiag();
}

/** 记录运行期信息（仅诊断开启时写入并刷新面板） */
function diagLog(line) {
  if (!diag.enabled) return;
  diag.live.push(line);
  paintDiag();
}

/** 创建 / 更新诊断面板 DOM（仅在开启时存在） */
function paintDiag() {
  if (!diag.enabled) return;
  let el = diag.el;
  if (!el) {
    el = document.createElement('div');
    el.setAttribute('data-white-miku-pet', 'diag');
    el.style.cssText = [
      'position:fixed', 'left:16px', 'bottom:16px', 'max-width:680px',
      'padding:8px 10px', 'border-radius:6px', 'z-index:99999',
      'border:1px solid',
      'font:11px/1.6 ui-monospace,Consolas,"Microsoft YaHei",monospace',
      'white-space:pre-wrap', 'word-break:break-all', 'pointer-events:none',
    ].join(';');
    const text = document.createElement('div');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = '说话测试 4s';
    btn.style.cssText = [
      'margin-top:6px', 'padding:3px 10px', 'border-radius:4px',
      'font:11px/1.5 ui-monospace,Consolas,"Microsoft YaHei",monospace',
      'cursor:pointer', 'pointer-events:auto',
    ].join(';');
    btn.addEventListener('click', () => {
      // 验证嘴部肉眼可见性：连续说话 4 秒（诊断开启时才提供此入口）
      window.__whiteMikuPet?.speak(4000);
    });
    el.append(text, btn);
    diag.el = el;
    diag.text = text;
    diag.btn = btn;
  }
  // 配色跟随明暗主题（M4-3）
  const pal = PALETTES[getTheme()] ?? PALETTES.dark;
  el.style.background = pal.diagBg;
  el.style.color = pal.diagFg;
  el.style.borderColor = pal.diagBorder;
  if (diag.btn) {
    diag.btn.style.border = `1px solid ${pal.diagBorder}`;
    diag.btn.style.background = pal.btnBg;
    diag.btn.style.color = pal.btnFg;
  }
  const append = () => {
    if (!diag.enabled || !diag.el) return;
    if (document.body) {
      if (!diag.el.isConnected) document.body.appendChild(diag.el);
      return;
    }
    const t = window.setTimeout(() => {
      diag.timers.delete(t);
      append();
    }, 50);
    diag.timers.add(t);
  };
  append();
  if (diag.text) {
    diag.text.textContent = `white-miku-pet 诊断（默认关闭；__whiteMikuPetDiag(false) 可关）\n${[...diag.boot, ...diag.live].join('\n')}`;
  }
}

function showBootError(message) {
  note(`✘ ${message}`);
  console.error('[white-miku-pet]', message);
}

/** 采样当前 DOM 与全局状态（仅诊断开启时调用） */
function sample() {
  const layer = document.querySelector('[data-shell-overlay]');
  const frame = layer?.parentElement;
  const node = document.querySelector('[data-white-miku-pet="true"], [data-white-miku-pet="error"], [data-white-miku-pet="pending"]');
  const canvas = document.querySelector('canvas[data-pet]');
  const pet = window.__whiteMikuPet;
  const cr = canvas?.getBoundingClientRect();
  const fr = frame?.getBoundingClientRect();

  // 读画布像素：判断「模型有没有真的画上去」
  // 这是区分「没渲染」与「渲染了但看不见」的决定性证据。
  let pixels = 'n/a';
  if (canvas) {
    try {
      const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
      if (!gl) {
        pixels = '✘ 无 WebGL context';
      } else {
        const W = canvas.width;
        const H = canvas.height;
        const buf = new Uint8Array(W * H * 4);
        gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, buf);
        let opaque = 0;
        for (let i = 3; i < buf.length; i += 4) if (buf[i] > 8) opaque += 1;
        const pct = (opaque / (W * H) * 100).toFixed(1);
        pixels = opaque === 0 ? '✘ 全透明（模型没画上去）' : `${pct}% 不透明`;
      }
    } catch (error) {
      pixels = `✘ 读取失败 ${error?.message ?? error}`;
    }
  }

  // 遮挡与可见性：区分「被盖住」与「自身不可见」——浏览器直接给的事实
  let occlusion = 'n/a';
  if (canvas && cr) {
    const cs = getComputedStyle(canvas);
    const cx = Math.round(cr.x + cr.width / 2);
    const cy = Math.round(cr.y + cr.height / 2);
    const top = document.elementFromPoint(cx, cy);
    const describe = (el) => {
      if (!el) return 'null';
      if (el === canvas) return '✔ 就是 canvas 本身（未被遮挡）';
      const tag = el.tagName.toLowerCase();
      const cls = typeof el.className === 'string' && el.className ? `.${el.className.split(' ')[0]}` : '';
      const attr = el.getAttribute('data-white-miku-pet');
      return `${tag}${cls}${attr ? `[data-white-miku-pet="${attr}"]` : ''}`;
    };
    const hitNote = cs.pointerEvents === 'none' && top !== canvas
      ? `命中测试模式（canvas pointer-events:none，下层=${describe(top)}）`
      : describe(top);
    occlusion = [
      `display=${cs.display}`,
      `visibility=${cs.visibility}`,
      `opacity=${cs.opacity}`,
      `zIndex=${cs.zIndex}`,
      `pointerEvents=${cs.pointerEvents}`,
      `点(${cx},${cy})=${hitNote}`,
    ].join(' ');
  }

  return {
    overlay: layer ? `有（frame ${Math.round(fr?.width ?? 0)}×${Math.round(fr?.height ?? 0)}）` : '✘ 无',
    node: node ? node.getAttribute('data-white-miku-pet') : '✘ 无',
    canvas: canvas
      ? `${canvas.width}×${canvas.height} @(${Math.round(cr.x)},${Math.round(cr.y)}) ${Math.round(cr.width)}×${Math.round(cr.height)}${cr.width === 0 || cr.height === 0 ? ' ⚠️尺寸0' : ''}`
      : '✘ 无',
    model: pet
      ? `已挂载 ${pet.core?._parameterIds?.length ?? '?'}参数 | 帧数=${window.__whiteMikuPetFrames ?? 0} | model(${Math.round(pet.model.x)},${Math.round(pet.model.y)}) scale=${pet.model.scale.x.toFixed(3)} | 像素=${pixels} | ${occlusion}`
      : '✘ 未挂载',
  };
}

/** 1.5s / 6s 各采样一次，覆盖「挂载完成」与「稳定运行」两个时刻 */
function scheduleDiagSamples() {
  if (!diag.enabled) return;
  for (const delay of [1500, 6000]) {
    const t = window.setTimeout(() => {
      diag.timers.delete(t);
      if (!diag.enabled) return;
      const s = sample();
      diagLog(
        `⑤ +${delay / 1000}s：overlay=${s.overlay} | 节点=${s.node} | canvas=${s.canvas} | ${s.model}`,
      );
    }, delay);
    diag.timers.add(t);
  }
}

function enableDiag() {
  if (diag.enabled) return;
  diag.enabled = true;
  if (!diag.onError) {
    diag.onError = (event) => diagLog(`✘ 全局错误：${event.message}`);
    window.addEventListener('error', diag.onError);
  }
  if (!diag.offTheme) {
    // 主题切换时重绘面板配色（M4-3）
    diag.offTheme = onThemeChange(() => { if (diag.enabled) paintDiag(); });
  }
  paintDiag();
  scheduleDiagSamples();
}

function disableDiag() {
  diag.enabled = false;
  for (const t of diag.timers) window.clearTimeout(t);
  diag.timers.clear();
  if (diag.onError) {
    window.removeEventListener('error', diag.onError);
    diag.onError = null;
  }
  if (diag.offTheme) {
    diag.offTheme();
    diag.offTheme = null;
  }
  diag.el?.remove();
  diag.el = null;
  diag.text = null;
  diag.btn = null;
  diag.live = [];
}

/** 运行时开关（DevTools 控制台）：__whiteMikuPetDiag(true) 开，__whiteMikuPetDiag(false) 关 */
window.__whiteMikuPetDiag = (on = true) => {
  if (on) enableDiag();
  else disableDiag();
  return diag.enabled;
};

function safeService(ctx, name) {
  try {
    if (ctx && typeof ctx.get === 'function') {
      const value = ctx.get(name);
      if (value !== undefined && value !== null) return value;
    }
  } catch { /* ignore */ }
  try {
    return ctx ? ctx[name] : undefined;
  } catch {
    return undefined;
  }
}

/** 从宿主 layout 服务构造面板订阅钩子（拿不到则返回 null → 桌宠只做全局常驻） */
function makePanelHooks(ctx) {
  const layout = safeService(ctx, 'layout');
  const info = layout && layout.panelInfo;
  if (!info || typeof info.getSnapshot !== 'function' || typeof info.subscribe !== 'function') return null;
  return {
    getActivePanelId() {
      try {
        const snap = info.getSnapshot();
        return snap ? (snap.activePanelId ?? null) : null;
      } catch {
        return null;
      }
    },
    subscribePanel(cb) {
      try {
        const off = info.subscribe(() => {
          try { cb(); } catch { /* ignore */ }
        });
        return typeof off === 'function' ? off : () => {};
      } catch {
        return () => {};
      }
    },
  };
}

/** 挂载桌宠浮层（slots 服务可选注入；theme 由插件 inject: ['theme'] 提供） */
function mountPetLayer(ctx, require) {
  let React;
  let ReactDOM = null;
  try {
    React = require('react');
    note(`② require('react') 成功（createElement=${typeof React?.createElement}）`);
  } catch (error) {
    showBootError(`② require('react') 失败：${error?.message ?? error}`);
    throw error;
  }
  try {
    ReactDOM = require('react-dom');
    note(`② require('react-dom') 成功（createPortal=${typeof ReactDOM?.createPortal}）`);
  } catch (error) {
    note(`② require('react-dom') 失败：${error?.message ?? error}（桌宠将被页面遮挡）`);
  }

  // 诊断开关：URL 参数或 localStorage 置 1 时开启；默认关闭，零开销
  if (readDiagFlag()) enableDiag();

  // ── 主题（跟随宿主）：优先 ctx.theme 快照 + theme/change；缺失时降级 ──
  const applyThemeSnapshot = (snapshot) => {
    const scheme = snapshot?.active?.colorScheme;
    if (scheme === 'light' || scheme === 'dark') setTheme(scheme);
  };
  let offThemeEvent = null;
  let offThemeFallback = null;
  try {
    const snap = ctx?.theme?.getTheme?.();
    if (snap && (snap.active?.colorScheme === 'light' || snap.active?.colorScheme === 'dark')) {
      applyThemeSnapshot(snap);
      if (typeof ctx.on === 'function') offThemeEvent = ctx.on('theme/change', applyThemeSnapshot);
    } else {
      offThemeFallback = initFallbackTheme();
    }
  } catch {
    offThemeFallback = initFallbackTheme();
  }

  let disposeSlots = null;
  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    if (offThemeEvent) { try { offThemeEvent(); } catch { /* ignore */ } offThemeEvent = null; }
    if (offThemeFallback) { try { offThemeFallback(); } catch { /* ignore */ } offThemeFallback = null; }
    disableDiag();
    if (disposeSlots) { try { disposeSlots(); } catch { /* ignore */ } disposeSlots = null; }
  };

  try {
    const hooks = makePanelHooks(ctx);
    const PetLayer = createPetLayer(React, ReactDOM, hooks);
    note('③ createPetLayer 成功');

    const registerWith = (slots) => {
      if (!slots || typeof slots.inject !== 'function' || typeof slots.register !== 'function') {
        note('④ slots 服务不可用，桌宠不挂载');
        return () => {};
      }
      const doRegister = () => slots.inject('shell.overlay', () => slots.register({
        name: 'shell.overlay',
        id: 'white-miku-pet',
      }, PetLayer));
      const d = typeof ctx.effect === 'function'
        ? ctx.effect(() => doRegister(), 'white-miku-pet: 桌宠浮层')
        : doRegister();
      note('④ slots.inject/register 已调用');
      return typeof d === 'function' ? d : () => {};
    };

    if (ctx && typeof ctx.inject === 'function') {
      // 可选注入 slots：拿不到就不挂载（皮肤/夜聊不受影响）
      const ret = ctx.inject(['slots'], (scope) => {
        const slots = (scope && scope.slots) || safeService(ctx, 'slots');
        const d = registerWith(slots);
        disposeSlots = d;
        return d;
      });
      if (typeof ret === 'function' && !disposeSlots) disposeSlots = ret;
    } else {
      disposeSlots = registerWith(safeService(ctx, 'slots'));
    }
    return cleanup;
  } catch (error) {
    showBootError(`③/④ 注册失败：${error?.message ?? error}`);
    cleanup();
    throw error;
  }
}

/**
 * 合并进 dsh-skin-nightcord-at-25 后的入口（由 runtime.js 的 apply 调用）。
 * 先检查宿主 /nightcord-at-25/config 的 petEnabled；为 false / 不可用时不挂载、不报错。
 * @param {any} ctx
 * @param {Function} require
 * @returns {() => void} 幂等 dispose
 */
export function mountWhiteMikuPet(ctx, require) {
  let disposed = false;
  let innerDispose = null;

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    try {
      if (typeof innerDispose === 'function') innerDispose();
    } catch (error) {
      console.warn('[white-miku-pet] 清理失败', error);
    }
    innerDispose = null;
  };

  try {
    if (typeof document === 'undefined' || typeof document.baseURI !== 'string' || typeof fetch !== 'function') {
      return dispose;
    }
    if (typeof require !== 'function') return dispose;
    const url = new URL('nightcord-at-25/config', document.baseURI).toString();
    Promise.resolve()
      .then(() => fetch(url, { credentials: 'same-origin' }))
      .then((res) => (res && res.ok ? res.json() : null))
      .then((json) => {
        if (disposed) return;
        if (!json || json.petEnabled !== true) return; // 宿主未开启桌宠：静默不挂载
        innerDispose = mountPetLayer(ctx, require);
      })
      .catch((error) => {
        console.warn('[white-miku-pet] 开关检查失败（桌宠不挂载）', error);
      });
  } catch (error) {
    console.warn('[white-miku-pet] 桌宠未启用', error);
  }
  return dispose;
}

note('① pet bundle 已执行');

/** 调试导出（打包 IIFE 的 name 只导出入口模块的导出） */
export { createPet, POOLS, INTERVALS, canSwitchDirectly };
