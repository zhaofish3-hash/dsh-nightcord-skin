/**
 * 桌宠 React 组件（M1）。
 *
 * 挂载点：shell.overlay。
 *
 * ⚠️ M2 实测：.overlayLayer > * 会把直接子元素的 pointer-events 强制设为 auto
 * （官方文档写的是「条目自行开启」，实测是强制）。
 * 所以这里必须自建一层 pointer-events: none 的包裹容器。
 *
 * M4-1：画布改为常驻 pointer-events: none —— 整个矩形不再拦截鼠标，
 * 命中判定由 layer.js 在 window 捕获阶段用 alpha 像素测试完成（透明区域完全穿透）。
 *
 * 另：M1 实测 overlayLayer 自身是 z-index: 20，创建了层叠上下文，挂在其中的条目
 * 压不过页面内容，所以 PetView 改为 Portal 到 document.body（position: fixed，按视口定位）。
 */
import { createPet, DURATIONS } from './pet-core.js';
import { createScheduler } from './scheduler.js';

/**
 * 桌宠画布尺寸：按「待机可见内容」紧贴（旧版 360×520 四周透明留白过大）。
 * 待机内容约 276×375px，左右各留 12px、顶部留 6px、底部对齐 14 动作并集底边。
 * 实测见 tools/pet-verify/bounds-measure.json。
 */
const WIDTH = 300;
const HEIGHT = 386;

/** 宿主资源路由前缀（与 index.js 的 ROUTE 对应） */
const ROUTE = 'white-miku-pet';

/** 距离视口右缘的留白（底部不留白：画布底边贴视口下缘） */
const MARGIN = 8;

/** 位置记忆存储 key（M4-2）：归一化比例 {v:1, rx, ry}；夜聊页单独一套（整合后） */
export const POS_KEY = 'white-miku-pet:pos';
export const POS_KEY_NIGHTCORD = 'white-miku-pet:pos:nightcord';

/** 把位置 clamp 到视口内（scale 为当前显示缩放，默认 1） */
export function clampPosition(pos, viewportW, viewportH, scale = 1) {
  const w = WIDTH * scale;
  const h = HEIGHT * scale;
  return {
    x: Math.max(0, Math.min(pos.x, Math.max(0, viewportW - w))),
    y: Math.max(0, Math.min(pos.y, Math.max(0, viewportH - h))),
  };
}

/**
 * 读取上次保存的位置（M4-2）。
 * 存的是归一化比例 rx/ry ∈ [0,1]：窗口尺寸变化/换分辨率后仍合理；
 * 还原后按当前视口再 clamp 一次；无记录或任何异常返回 null（调用方回退默认位置）。
 */
export function loadPosition(viewportW, viewportH, key = POS_KEY, scale = 1) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || data.v !== 1 || !Number.isFinite(data.rx) || !Number.isFinite(data.ry)) return null;
    const rx = Math.max(0, Math.min(1, data.rx));
    const ry = Math.max(0, Math.min(1, data.ry));
    return clampPosition({
      x: rx * Math.max(0, viewportW - WIDTH * scale),
      y: ry * Math.max(0, viewportH - HEIGHT * scale),
    }, viewportW, viewportH, scale);
  } catch {
    return null;
  }
}

/** 保存当前位置（归一化比例；仅拖拽结束时调用，localStorage 不可用时静默忽略） */
export function savePosition(x, y, key = POS_KEY, scale = 1) {
  try {
    const rx = Math.max(0, Math.min(1, x / Math.max(1, window.innerWidth - WIDTH * scale)));
    const ry = Math.max(0, Math.min(1, y / Math.max(1, window.innerHeight - HEIGHT * scale)));
    window.localStorage.setItem(key, JSON.stringify({ v: 1, rx, ry }));
  } catch { /* 隐私模式等忽略 */ }
}

/**
 * 创建一个桌宠视图控制器。
 * 把 React 生命周期与 Live2D 实例生命周期分开，便于在 effect 里干净地装卸。
 *
 * @param {HTMLCanvasElement} canvas
 * @returns {Promise<object>} 控制器
 */
export async function mountPet(canvas) {
  const pet = await createPet({
    canvas,
    // 宿主路由 /white-miku-pet 的根目录已经是 lib/assets/model，
    // 所以这里不能带 model/ 前缀（否则拼成 lib/assets/model/model/...，404）。
    // 上一版就多写了这一层，导致模型静默加载失败。
    modelUrl: `${ROUTE}/v2_21miku_night_t01.model3.json`,
    width: WIDTH,
    height: HEIGHT,
  });

  // 停掉框架自动更新，由我们自己的 rAF 循环驱动（保证叠加顺序正确）
  pet.setManual();

  // ── 动作调度（M3：idle 轮换 + 自动情绪 + 场景化 special + 交互触发）──
  const scheduler = createScheduler({ durations: DURATIONS });
  scheduler.start(performance.now());
  let playing = false;

  /** 每帧推进调度：到点就播（不阻塞 rAF，播放本身是异步启动） */
  const driveScheduler = (now) => {
    if (playing) return;
    const action = scheduler.tick(now);
    if (!action) return;
    playing = true;
    pet.playByName(action.name)
      .catch((error) => console.warn('[white-miku-pet] 播放动作失败', action.name, error))
      .finally(() => { playing = false; });
  };

  // ── 渲染循环 ──────────────────────────────────────────────
  let raf = 0;
  let last = performance.now();
  let running = true;
  /** 帧计数：诊断用，能区分「没渲染」与「渲染了但看不见」 */
  window.__whiteMikuPetFrames = 0;

  const loop = () => {
    if (!running) return;
    // ⚠️ 统一用 performance.now() 作为时钟，不要用 rAF 回调的 timestamp。
    // 实测 DSH 桌面壳里 rAF 时间戳与 performance.now() 不是同一时间基准
    // （rAF 时间戳远大于 performance.now()）：调度器用 rAF 时间、start()/touch()
    // 用 performance.now() 时，「无交互 180s」在首帧就成立 → 一挂载就 sleep。
    const now = performance.now();
    // 标签页在后台时 rAF 会停，这里钳制单帧步长避免跳变
    const dt = Math.min(100, now - last);
    last = now;
    pet.step(dt);
    window.__whiteMikuPetFrames += 1;
    driveScheduler(now);
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);

  return {
    pet,
    scheduler,

    /** 用户触发的情绪请求：不打断当前动作，排队到复位后播放 */
    requestEmotion(pool, name) {
      return scheduler.request(pool, name, performance.now());
    },

    /** 用户交互：重置无操作计时（拖拽 / 点击） */
    touch() {
      scheduler.touch(performance.now());
    },

    /** 调试：连续说话 ms 毫秒 */
    speak(ms = 4000) {
      return pet.speak(ms);
    },

    /** 指针命中测试（alpha 像素，M4-1） */
    hitTest(clientX, clientY) {
      return pet.hitTest(clientX, clientY);
    },

    /** 彻底释放：渲染循环 + 调度 + WebGL 资源 */
    dispose() {
      running = false;
      cancelAnimationFrame(raf);
      pet.dispose();
      delete window.__whiteMikuPetFrames;
    },
  };
}

/**
 * 桌宠视图：React 组件。
 *
 * 用 React.createElement 而非 JSX —— 构建链路是纯 JS（rolldown 直接打），
 * 不引入 JSX 编译；官方 decoration 模板也是这个写法。
 *
 * ⚠️ 用 createPortal 渲染到 document.body，而不是直接作为 shell.overlay 条目的子节点。
 *
 * 实测（2026-12-17）：overlayLayer 自身是 `z-index: 20`，它创建了层叠上下文。
 * 挂在其中的条目无论 z-index 设多高，都压不过 frame 里层级更高的页面内容 ——
 * 在插件列表页上，canvas 中心点被 `span.V7pFBG_toggleProgress` 盖住
 * （elementFromPoint 实测确认），模型 30.4% 不透明却不可见。
 *
 * Portal 到 body 后脱离该层叠上下文，用 fixed + 高 z-index 即可正常显示。
 * 桌面壳把页面内容放在 document.body 内，所以 body 是稳定挂载点。
 *
 * @param {object} props
 * @param {React.RefObject<HTMLCanvasElement>} props.canvasRef
 * @param {object} props.position 视口坐标 {x, y}
 * @param {React} React 由调用方传入（来自宿主模块表）
 * @param {object} ReactDOM 由调用方传入（来自宿主模块表）
 */
/**
 * 把 React 树 Portal 到 document.body，脱离 overlayLayer（z-index: 20）的层叠上下文。
 * 宿主没提供 react-dom 时退回原地渲染（会被页面内容遮挡，诊断面板可见）。
 *
 * @param {object} ReactDOM 宿主模块表提供的 react-dom
 * @param {object} tree React 元素
 */
export function portalToBody(ReactDOM, tree) {
  const createPortal = ReactDOM?.createPortal;
  return createPortal && typeof document !== 'undefined' && document.body
    ? createPortal(tree, document.body)
    : tree;
}

export function createPetView(React, ReactDOM) {
  const h = React.createElement;

  function PetView({ canvasRef, position, scale = 1, hidden = false }) {
    const tree = h('div', {
      'data-white-miku-pet': 'true',
      style: {
        // 容器本身不接收指针事件
        pointerEvents: 'none',
        // fixed：相对视口定位，不受 frame 布局影响
        position: 'fixed',
        left: 0,
        top: 0,
        width: '100vw',
        height: '100vh',
        overflow: 'hidden',
        // 脱离 overlayLayer 的层叠上下文后，这里才能真正压过页面内容
        zIndex: 9999,
      },
    },
    h('canvas', {
      ref: canvasRef,
      // 诊断用：让 register.js 的采样能准确识别桌宠画布
      'data-pet': 'true',
      // ⚠️ 不要在这里写 width/height 属性。
      // PIXI 的 autoDensity 会按 devicePixelRatio 设置 canvas.width/height
      // （如 360×520 逻辑尺寸 → 450×650 物理像素）并同步 CSS 尺寸。
      // 在 JSX 里再写一次 width/height 会覆盖 PIXI 的设置，破坏尺寸映射。
      style: {
        // M4-1：画布常驻 pointer-events: none —— 透明区域完全穿透给底层 DSH UI，
        // 只有 layer.js 的 alpha 命中测试判定指针压在角色身上时才接管事件
        pointerEvents: 'none',
        position: 'absolute',
        left: 0,
        top: 0,
        // 逻辑尺寸由 PIXI 的 autoDensity 决定 CSS，这里显式固定避免被拉伸
        width: `${WIDTH}px`,
        height: `${HEIGHT}px`,
        transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
        transformOrigin: 'top left',
        visibility: hidden ? 'hidden' : 'visible',
        touchAction: 'none',
      },
    }));

    // Portal 到 document.body，脱离 overlayLayer 的层叠上下文
    return portalToBody(ReactDOM, tree);
  }

  return PetView;
}

/** 初始位置：视口右下角，脚底贴视口下缘（仅右侧留 MARGIN） */
export function defaultPosition(frameWidth, frameHeight) {
  return {
    x: Math.max(0, frameWidth - WIDTH - MARGIN),
    y: Math.max(0, frameHeight - HEIGHT),
  };
}

export { WIDTH, HEIGHT, MARGIN };
