/**
 * 白初音桌宠 · 客户端入口（M4）。
 *
 * 打包后本文件成为 client.js：先是原样内联的 Cubism Core，
 * 再是本模块（IIFE，导出挂在 window.WhiteMikuPet）。
 * 外层由 src/register.js 包装成 window.__ModuleLoader__.load(...)。
 *
 * M4 变化：
 *   - 画布常驻 pointer-events: none；window 捕获阶段 pointerdown + alpha 像素命中测试，
 *     透明区域完全穿透给底层 DSH UI（M4-1）
 *   - 悬停显示 grab / 拖拽显示 grabbing（用 html 上的类强制覆盖底层 cursor）
 *   - 位置记忆：localStorage['white-miku-pet:pos'] 存归一化比例（M4-2）
 *   - 错误卡片跟随明暗主题双配色（M4-3；不加画布投影）
 */
import {
  mountPet, createPetView, portalToBody, defaultPosition, loadPosition, savePosition, clampPosition,
  POS_KEY, POS_KEY_NIGHTCORD,
  WIDTH, HEIGHT, MARGIN,
} from './PetView.js';
import { POOLS, INTERVALS, canSwitchDirectly } from './pet-core.js';
import { getTheme, onThemeChange, PALETTES } from './theme.js';

/** 指针位移小于该值（px）视为点击，否则视为拖拽 */
const DRAG_THRESHOLD = 6;
/** 两次点击间隔小于该值（ms）视为双击 */
const DOUBLE_CLICK_MS = 300;
/** 拖拽位移超过该值（px）结束时触发 shakehead */
const SHAKE_DISTANCE = 140;

/** 夜聊页槽位元素 id（page.js 输出的稳定挂载点） */
const SLOT_ID = 'nc-pet-slot';
/** 夜聊页里槽位缩放的视口宽度阈值：≥720 原尺寸；480–719 缩到 0.7；<480 隐藏 */
const SLOT_SCALE_BREAK = 720;
const SLOT_HIDE_BREAK = 480;
const SLOT_SCALE_SMALL = 0.7;

/** 悬停 / 拖拽光标类（挂在 documentElement 上，!important 覆盖底层元素的 cursor） */
const HOVER_CLASS = 'wmp-hover';
const DRAG_CLASS = 'wmp-dragging';
const CURSOR_STYLE = [
  `html.${HOVER_CLASS}, html.${HOVER_CLASS} * { cursor: grab !important; }`,
  `html.${DRAG_CLASS}, html.${DRAG_CLASS} * { cursor: grabbing !important; }`,
].join('\n');

/**
 * 创建一个挂载在 shell.overlay 的桌宠容器组件。
 *
 * @param {React} React 宿主模块表提供的 React
 * @param {object} [ReactDOM] 宿主模块表提供的 react-dom（用于 createPortal）
 * @returns {React.ComponentType}
 */
export function createPetLayer(React, ReactDOM, hooks = null) {
  const h = React.createElement;
  const PetView = createPetView(React, ReactDOM);

  return function PetLayer() {
    const canvasRef = React.useRef(null);
    const containerRef = React.useRef(null);
    const [position, setPosition] = React.useState(null);
    const [error, setError] = React.useState(null);
    const [theme, setThemeState] = React.useState(getTheme);
    const [scale, setScale] = React.useState(1);
    const [hidden, setHidden] = React.useState(false);
    const dragRef = React.useRef(null);
    /** mountPet 返回的控制器（调度 / 说话 / 命中测试 / 交互计时） */
    const controllerRef = React.useRef(null);
    /** 单击 / 双击判定状态 */
    const clickRef = React.useRef({ lastAt: 0, timer: 0 });
    /** 当前位置镜像（同步更新，供拖拽结束写位置记忆 / resize 用） */
    const posRef = React.useRef(null);
    /** 当前模式：'free' 全局自由浮层；'slot' 夜聊页槽位模式（整合后） */
    const modeRef = React.useRef('free');
    const scaleRef = React.useRef(1);
    const hiddenRef = React.useRef(false);

    const applyPosition = (next) => {
      posRef.current = next;
      setPosition(next);
    };

    const computeSlotScale = (viewportW) => {
      if (viewportW >= SLOT_SCALE_BREAK) return 1;
      if (viewportW >= SLOT_HIDE_BREAK) return SLOT_SCALE_SMALL;
      return null; // 太窄：隐藏桌宠（保留 WebGL 实例，不销毁重建）
    };

    /** 夜聊页槽位当前在视口里的目标位置（槽位右下角对齐，scale 为显示缩放） */
    const slotPosition = (nextScale) => {
      const el = typeof document !== 'undefined' ? document.getElementById(SLOT_ID) : null;
      if (!el || typeof el.getBoundingClientRect !== 'function') return null;
      const rect = el.getBoundingClientRect();
      if (!rect || rect.width <= 0 || rect.height <= 0) return null;
      return clampPosition({
        x: rect.right - WIDTH * nextScale,
        y: rect.bottom - HEIGHT * nextScale,
      }, window.innerWidth, window.innerHeight, nextScale);
    };

    const setScaleState = (value) => {
      scaleRef.current = value;
      setScale(value);
    };
    const setHiddenState = (value) => {
      hiddenRef.current = value;
      setHidden(value);
    };

    /** 按模式解析位置并应用；夜聊页槽位可能比面板晚一帧挂载，最多等 20 帧 */
    const applyForMode = (mode, attempt = 0) => {
      if (typeof window === 'undefined') return;
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (w === 0 || h === 0) return;
      if (mode === 'slot') {
        const nextScale = computeSlotScale(w);
        if (nextScale === null) {
          setScaleState(1);
          setHiddenState(true);
          const saved = loadPosition(w, h, POS_KEY_NIGHTCORD);
          applyPosition(saved ?? defaultPosition(w, h));
          return;
        }
        setHiddenState(false);
        setScaleState(nextScale);
        const saved = loadPosition(w, h, POS_KEY_NIGHTCORD, nextScale);
        if (saved) {
          applyPosition(saved);
          return;
        }
        const slotPos = slotPosition(nextScale);
        if (slotPos) {
          applyPosition(slotPos);
          return;
        }
        if (attempt < 20 && typeof requestAnimationFrame === 'function') {
          requestAnimationFrame(() => {
            if (modeRef.current === 'slot') applyForMode('slot', attempt + 1);
          });
          return;
        }
        applyPosition(defaultPosition(w, h));
        return;
      }
      setScaleState(1);
      setHiddenState(false);
      applyPosition(loadPosition(w, h) ?? defaultPosition(w, h));
    };

    // ── 主题订阅（错误卡片双配色）────────────────────────────
    React.useEffect(() => onThemeChange(setThemeState), []);

    // ── 首次挂载 + 面板订阅：定初始位置（全局记忆 / 夜聊页槽位）──
    // 容器是 position: fixed（Portal 到 body），所以按视口算位置。
    // 仍要确认 overlayLayer 存在 —— 它不存在说明 shell.overlay 插槽没挂上。
    React.useEffect(() => {
      const layer = document.querySelector('[data-shell-overlay]');
      if (!layer) {
        setError('找不到 [data-shell-overlay]（shell.overlay 插槽未挂载）');
        return undefined;
      }
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (w === 0 || h === 0) {
        setError(`视口尺寸为 0（${w}×${h}），无法定位`);
        return undefined;
      }
      const initialMode = hooks && typeof hooks.getActivePanelId === 'function' && hooks.getActivePanelId() === 'nightcord'
        ? 'slot'
        : 'free';
      modeRef.current = initialMode;
      applyForMode(initialMode);

      let offPanel = null;
      if (hooks && typeof hooks.subscribePanel === 'function') {
        offPanel = hooks.subscribePanel(() => {
          const nextMode = typeof hooks.getActivePanelId === 'function' && hooks.getActivePanelId() === 'nightcord'
            ? 'slot'
            : 'free';
          if (nextMode === modeRef.current) return;
          modeRef.current = nextMode;
          applyForMode(nextMode);
        });
      }
      return () => {
        if (typeof offPanel === 'function') {
          try { offPanel(); } catch { /* ignore */ }
        }
      };
    }, []);

    // ── 兜底：位置迟迟不就绪必须可见，不能静默停在 pending ──────
    React.useEffect(() => {
      const t = window.setTimeout(() => {
        setPosition((prev) => {
          if (prev !== null) return prev;
          setError('等待位置就绪超时（3s）——组件已渲染但未取得 frame 尺寸');
          return prev;
        });
      }, 3000);
      return () => window.clearTimeout(t);
    }, []);

    // ── 挂载 Live2D 实例 ────────────────────────────────────
    // 只在位置就绪后挂载一次。依赖必须是 [ready]（布尔，拖拽时不变），
    // 不能是 [position] —— 拖拽每次都会改 position，那会让 effect 重跑并触发
    // cleanup，把正在用的 Live2D 实例释放掉。
    const ready = position !== null;
    const mountedRef = React.useRef(false);

    React.useEffect(() => {
      if (!ready || mountedRef.current) return undefined;
      const canvas = canvasRef.current;
      if (!canvas) return undefined;
      mountedRef.current = true;

      let controller = null;
      let cancelled = false;

      mountPet(canvas)
        .then((c) => {
          if (cancelled) {
            c.dispose();
            return;
          }
          controller = c;
          controllerRef.current = c;
          // 挂到 window 便于调试与驱动（如 __whiteMikuPet.speak(4000)）
          window.__whiteMikuPet = c.pet;
        })
        .catch((err) => {
          if (!cancelled) {
            console.error('[white-miku-pet] 挂载失败', err);
            setError(String(err?.message ?? err));
          }
        });

      return () => {
        cancelled = true;
        mountedRef.current = false;
        controllerRef.current = null;
        const click = clickRef.current;
        if (click.timer) {
          window.clearTimeout(click.timer);
          click.timer = 0;
        }
        delete window.__whiteMikuPet;
        if (controller) controller.dispose();
      };
    }, [ready]);

    // ── 窗口尺寸变化：全局模式留在视口内；夜聊页模式重算槽位/缩放 ──
    React.useEffect(() => {
      const onResize = () => {
        const mode = modeRef.current;
        if (mode === 'slot') {
          applyForMode('slot');
          return;
        }
        const w = window.innerWidth;
        const h = window.innerHeight;
        const prev = posRef.current;
        applyPosition(prev ? clampPosition(prev, w, h) : defaultPosition(w, h));
      };
      window.addEventListener('resize', onResize);
      return () => window.removeEventListener('resize', onResize);
    }, []);

    // ── 光标样式：悬停 grab / 拖拽 grabbing ──────────────────
    React.useEffect(() => {
      const style = document.createElement('style');
      style.setAttribute('data-wmp-cursor', 'true');
      style.textContent = CURSOR_STYLE;
      document.head.appendChild(style);
      return () => {
        style.remove();
        document.documentElement.classList.remove(HOVER_CLASS, DRAG_CLASS);
      };
    }, []);

    // ── 悬停命中测试（每帧节流，M4-1）───────────────────────
    // 画布 pointer-events: none 后没有 hover 事件，只能靠 window pointermove + alpha 测试
    // 判断指针是否压在角色身上，再给 html 挂类强制 cursor。
    React.useEffect(() => {
      let rafId = 0;
      let last = null;
      let hover = false;
      const setHover = (on) => {
        if (on === hover) return;
        hover = on;
        document.documentElement.classList.toggle(HOVER_CLASS, on);
      };
      const update = () => {
        rafId = 0;
        if (!last) return;
        if (dragRef.current) { setHover(false); return; }
        const c = controllerRef.current;
        const hit = !!(c && c.hitTest && c.hitTest(last.x, last.y));
        setHover(hit);
      };
      const onMove = (event) => {
        last = { x: event.clientX, y: event.clientY };
        if (!rafId) rafId = requestAnimationFrame(update);
      };
      const onLeave = () => {
        last = null;
        setHover(false);
      };
      window.addEventListener('pointermove', onMove, { passive: true });
      document.documentElement.addEventListener('mouseleave', onLeave);
      window.addEventListener('blur', onLeave);
      return () => {
        window.removeEventListener('pointermove', onMove);
        document.documentElement.removeEventListener('mouseleave', onLeave);
        window.removeEventListener('blur', onLeave);
        if (rafId) cancelAnimationFrame(rafId);
        setHover(false);
      };
    }, []);

    // ── 点击 / 双击 / 拖拽（全局捕获 + 像素命中，M4-1）───────
    // 指针位移 < DRAG_THRESHOLD 视为点击，否则视为拖拽。
    // 单击 → positive / shy 随机；双击 → special(thumb)；大幅拖拽结束 → special(shakehead)
    // 未命中角色（透明区域）时完全不干预，事件照常到达底层 DSH UI。
    React.useEffect(() => {
      const hitPet = (event) => {
        if (hiddenRef.current) return false;
        const c = controllerRef.current;
        return !!(c && c.hitTest && c.hitTest(event.clientX, event.clientY));
      };

      const finish = (event, cancelled) => {
        const drag = dragRef.current;
        if (!drag || event.pointerId !== drag.pointerId) return;
        dragRef.current = null;
        window.removeEventListener('pointermove', onMove, true);
        window.removeEventListener('pointerup', onUp, true);
        window.removeEventListener('pointercancel', onCancel, true);
        try { canvasRef.current?.releasePointerCapture(event.pointerId); } catch { /* 已释放 */ }
        document.documentElement.classList.remove(DRAG_CLASS);
        if (cancelled) return;

        const controller = controllerRef.current;
        const now = performance.now();

        if (drag.moved) {
          // 位置记忆：拖拽结束写一次归一化坐标（全局 / 夜聊页各自一套，整合后）
          if (posRef.current) {
            const key = modeRef.current === 'slot' ? POS_KEY_NIGHTCORD : POS_KEY;
            savePosition(posRef.current.x, posRef.current.y, key, scaleRef.current);
          }
          // 大幅拖拽 → shakehead（被拎起来晃的抗议，带冷却）
          if (drag.distance >= SHAKE_DISTANCE) {
            controller?.requestEmotion('special', 'w-normal15-shakehead');
          }
          return;
        }

        // 点击：与上一次点击间隔 < DOUBLE_CLICK_MS 视为双击
        const click = clickRef.current;
        if (click.lastAt && now - click.lastAt < DOUBLE_CLICK_MS) {
          click.lastAt = 0;
          if (click.timer) {
            window.clearTimeout(click.timer);
            click.timer = 0;
          }
          controller?.requestEmotion('special', 'w-cool01-thumb');
          return;
        }
        click.lastAt = now;
        if (click.timer) window.clearTimeout(click.timer);
        click.timer = window.setTimeout(() => {
          click.timer = 0;
          click.lastAt = 0;
          const pool = Math.random() < 0.6 ? 'positive' : 'shy';
          controllerRef.current?.requestEmotion(pool);
        }, DOUBLE_CLICK_MS);
      };

      const onMove = (event) => {
        const drag = dragRef.current;
        if (!drag || event.pointerId !== drag.pointerId) return;
        const dx = event.clientX - drag.startX;
        const dy = event.clientY - drag.startY;
        const dist = Math.hypot(dx, dy);
        if (!drag.moved) {
          if (dist < DRAG_THRESHOLD) return; // 还没超过阈值，先当作点击候选
          drag.moved = true;
        }
        drag.distance = dist;
        controllerRef.current?.touch();
        // 容器是 fixed，直接用视口坐标
        applyPosition(clampPosition({
          x: event.clientX - drag.offsetX,
          y: event.clientY - drag.offsetY,
        }, window.innerWidth, window.innerHeight, scaleRef.current));
      };
      const onUp = (event) => finish(event, false);
      const onCancel = (event) => finish(event, true);

      const onDown = (event) => {
        if (event.button !== 0) return; // 仅主键（右键/中键直接穿透）
        if (dragRef.current) return;
        if (!hitPet(event)) return; // 透明处：完全不干预，交给底层 DSH UI
        const canvas = canvasRef.current;
        if (!canvas) return;
        event.preventDefault();
        event.stopPropagation();
        const rect = canvas.getBoundingClientRect();
        dragRef.current = {
          pointerId: event.pointerId,
          startX: event.clientX,
          startY: event.clientY,
          offsetX: event.clientX - rect.left,
          offsetY: event.clientY - rect.top,
          moved: false,
          distance: 0,
        };
        controllerRef.current?.touch();
        document.documentElement.classList.remove(HOVER_CLASS);
        document.documentElement.classList.add(DRAG_CLASS);
        // 指针捕获：保证拖出窗口/快速移动时仍能收到 pointerup（canvas 是 pointer-events:none，
        // 捕获目标不受命中测试影响；不支持时退化为 window 监听）
        try { canvas.setPointerCapture(event.pointerId); } catch { /* 忽略 */ }
        window.addEventListener('pointermove', onMove, true);
        window.addEventListener('pointerup', onUp, true);
        window.addEventListener('pointercancel', onCancel, true);
      };

      window.addEventListener('pointerdown', onDown, true);
      return () => {
        window.removeEventListener('pointerdown', onDown, true);
        window.removeEventListener('pointermove', onMove, true);
        window.removeEventListener('pointerup', onUp, true);
        window.removeEventListener('pointercancel', onCancel, true);
        document.documentElement.classList.remove(HOVER_CLASS, DRAG_CLASS);
      };
    }, []);

    if (error) {
      // 挂载失败必须可见 —— 上一版只写进 data-error 属性，页面上什么都看不到，
      // 表现为「插件已启用但模型不出现」，无从排查。
      // 这里渲染一个可读的错误卡片（不接收指针事件，不遮挡 UI）。
      // ⚠️ 必须和桌宠一样 Portal 到 document.body：留在 overlay 条目里会被
      // overlayLayer 的层叠上下文困住，正好被它要报告的遮挡问题盖掉。
      // 配色跟随明暗主题（M4-3）。
      const pal = PALETTES[theme] ?? PALETTES.dark;
      return portalToBody(ReactDOM, h('div', {
        ref: containerRef,
        'data-white-miku-pet': 'error',
        'data-error': error,
        style: {
          pointerEvents: 'none',
          position: 'fixed',
          right: '16px',
          bottom: '16px',
          maxWidth: '420px',
          padding: '10px 12px',
          borderRadius: '6px',
          background: pal.errorBg,
          color: pal.errorFg,
          border: pal.errorBorder,
          font: '12px/1.5 ui-monospace, Consolas, "Microsoft YaHei", monospace',
          wordBreak: 'break-all',
          zIndex: 9999,
        },
      },
      h('div', { style: { fontWeight: 700, marginBottom: '4px' } }, '白初音桌宠 · 加载失败'),
      h('div', null, error)));
    }

    if (!position) {
      // 位置未就绪：先放一个零尺寸容器（同样 Portal，生命周期与桌宠保持一致）
      return portalToBody(ReactDOM, h('div', {
        ref: containerRef,
        'data-white-miku-pet': 'pending',
        style: { pointerEvents: 'none', position: 'fixed', width: 0, height: 0, zIndex: 9999 },
      }));
    }

    return h('div', {
      ref: containerRef,
      style: { pointerEvents: 'none', position: 'absolute', width: 0, height: 0 },
    }, h(PetView, { canvasRef, position, scale, hidden }));
  };
}

export { POOLS, INTERVALS, canSwitchDirectly, WIDTH, HEIGHT, MARGIN };
