/**
 * 白初音桌宠渲染核心（M1 插件版）。
 *
 * 源自 M0 验证页的 src/pet-core.js，实测 11/11 通过。
 * M1 的改动：资源 URL 改为插件宿主路由；不再自己管 DOM（交给 React 组件）。
 *
 * 关键约束（来自 50 个动作审计 + M0 实测，不要随意改动）：
 *   1. 动作加载时 Loop 必须为 false —— 44/50 动作首尾不闭合，硬回绕会抽搐
 *   2. 参数叠加必须在动作更新「之后」—— motionManager 每帧先重置全部参数
 *   3. idle 池三个动作的 ParamBreath 是常量 0 —— 呼吸必须代码叠加
 *   4. 全部动作都不驱动嘴/眉/腮红 —— 这些只能代码驱动
 *   5. Loop=false 会让参数永久卡在末值 —— 必须有复位淡出
 */
import * as PIXI from 'pixi.js';
import { Live2DModel } from '@sekai-world/pixi-live2d-display-mulmotion/cubism4';
import { POOLS, LONG_FADE, INTERVALS } from './scheduler.js';

// 动作池与切换规则在 scheduler.js（纯逻辑，可在 Node 里单测）；这里透传保持导出兼容
export { POOLS, INTERVALS, canSwitchDirectly } from './scheduler.js';

/** 呼吸：idle 池的 ParamBreath 是常量 0 */
const BREATH = { hz: 0.27, amplitude: 0.6 };

/** 眨眼 */
const BLINK = { minMs: 2400, maxMs: 6200, closeMs: 90, holdMs: 60, openMs: 140 };

/** 说话时嘴部开合节奏 */
const TALK = { hz: 5.2, min: 0.15, max: 0.85 };

/** 动作驱动过、播完需要复位的参数 */
const MOTION_PARAMS = [
  'ParamAngleX', 'ParamAngleY', 'ParamAngleZ',
  'ParamBodyAngleX', 'ParamBodyAngleY', 'ParamBodyAngleZ',
  'ParamUpperBody', 'ParamUpperBodyZ',
  'ParamPositionX', 'ParamPositionY', 'ParamRotationZ',
  'ParamLegLZ', 'ParamLegRZ',
  'ParamShoulderL', 'ParamShoulderR',
];

/** 动作时长表（毫秒），由 build.mjs 从 durations.json 注入 */
export const DURATIONS = __DURATIONS__;

/**
 * 创建一个桌宠实例。
 *
 * @param {object} options
 * @param {HTMLCanvasElement} options.canvas 承载画布
 * @param {string} options.modelUrl model3 清单地址（相对宿主路由）
 * @param {number} [options.width=360]
 * @param {number} [options.height=520]
 * @returns {Promise<Pet>}
 */
export async function createPet(options) {
  const { canvas, modelUrl, width = 360, height = 520 } = options;

  const app = new PIXI.Application({
    view: canvas,
    width,
    height,
    backgroundAlpha: 0,
    antialias: true,
    autoDensity: true,
    resolution: Math.min(window.devicePixelRatio || 1, 2),
    // 与 M0 验证页保持一致（M0 用 true 且能正常显示）。
    // M1 曾改成 false，这是两者为数不多的配置差异之一，先排除这个变量。
    preserveDrawingBuffer: true,
    autoStart: false,
  });

  const model = await Live2DModel.from(modelUrl, { autoInteract: false });
  app.stage.addChild(model);

  // ── 布局：画布按「待机可见内容」紧贴，动作越界部分由边距兜住 ──────────
  // localBounds 3000×4500 里大部分是透明留白。实测（tools/pet-verify/bounds-measure.json）：
  //   待机可见内容  x 256..2735, y 750..4121（约 276×375px @ 当前缩放）
  //   14 动作并集   x 148..2915, y 687..4166（左 / 右 / 上最多超出待机 12 / 20 / 7px）
  // 上一版按「动作并集」定画布，导致待机时左右各 26px、顶部 20px 空白。
  // 现在按待机内容收紧：左右各 PAD_X、顶部 PAD_TOP、底部对齐动作并集底边（不裁脚），
  // 少数大动作（cute12 / sad 左侧、glad 右侧）会贴边裁掉几像素发梢。
  const bounds = model.getLocalBounds();
  const NEUTRAL = { left: 0.08533, right: 0.91166, top: 0.16667 };
  const UNION = { bottom: 0.92588 };
  const neutralLeft = bounds.x + NEUTRAL.left * bounds.width;
  const neutralTop = bounds.y + NEUTRAL.top * bounds.height;
  const neutralW = (NEUTRAL.right - NEUTRAL.left) * bounds.width;
  const unionBottom = bounds.y + UNION.bottom * bounds.height;
  const PAD_X = 12;
  const PAD_TOP = 6;

  // 水平：待机内容居中、两侧留 PAD_X；垂直：待机顶部留 PAD_TOP，动作并集底边贴画布底
  const scale = Math.min(
    (width - PAD_X * 2) / neutralW,
    (height - PAD_TOP) / (unionBottom - neutralTop),
  );
  model.scale.set(scale);
  model.anchor.set(0, 0);
  model.x = (width - neutralW * scale) / 2 - neutralLeft * scale;
  model.y = PAD_TOP - neutralTop * scale;

  const core = model.internalModel.coreModel;

  /** 命中测试阈值与复用缓冲（M4-1：读 1×1 像素 alpha 判断指针是否压在角色身上） */
  const HIT_ALPHA = 24;
  const hitPixel = new Uint8Array(4);

  /** 叠加层状态：这些值在动作更新之后写入，避免被动作曲线覆盖 */
  const overlay = { breath: 0, mouthOpen: 0, cheek: 0, eyeOpen: 1 };

  /** 腮红目标值：shy 池动作自动拉高，动作结束淡回 0 */
  let cheekTarget = 0;
  const SHY_CHEEK = 0.85;

  /** 复位状态（Loop=false 的必要补偿） */
  const settling = { active: false, ms: 0, total: 500 };

  let talking = false;
  /**
   * 是否有动作正在驱动眼睛（播放中或复位中）。
   * 动作曲线会写 ParamEyeLOpen/ROpen：sleep 的末帧是 0（闭眼），
   * 动作结束后若不接管，眼睛会一直闭着 —— 非 sleep 期间必须由眨眼逻辑接管并睁开。
   */
  let motionDriving = false;
  /** speak() 的自动闭嘴定时器 */
  let speakTimer = null;
  let blinkTimer = nextBlinkDelay();
  let blinkPhase = null;
  let elapsed = 0;
  let disposed = false;
  /** setTimeout 句柄，dispose 时要清掉 */
  const timers = new Set();

  function nextBlinkDelay() {
    return BLINK.minMs + Math.random() * (BLINK.maxMs - BLINK.minMs);
  }

  function startSettle(ms = INTERVALS.settle) {
    settling.active = true;
    settling.ms = 0;
    settling.total = ms;
  }

  /** 把动作参数线性拉回中位 */
  function applySettle(dtMs) {
    if (!settling.active) return;
    settling.ms += dtMs;
    const k = Math.min(1, settling.ms / settling.total);
    const ease = 1 - (1 - k) * (1 - k);
    for (const id of MOTION_PARAMS) {
      const current = core.getParameterValueById(id);
      if (Math.abs(current) < 1e-4) continue;
      core.setParameterValueById(id, current * (1 - ease));
    }
    if (k >= 1) {
      settling.active = false;
      motionDriving = false; // 复位完成，眼睛交还眨眼逻辑
    }
  }

  /** 动作播完后安排一次复位 */
  function scheduleSettle(name) {
    const dur = DURATIONS[name] ?? 2800;
    const fade = LONG_FADE.has(name) ? 1000 : 500;
    const t = setTimeout(() => {
      timers.delete(t);
      if (disposed) return;
      startSettle(fade);
      cheekTarget = 0; // 动作结束，腮红淡出
    }, dur);
    timers.add(t);
  }

  /**
   * 每帧调用。顺序至关重要：先让动作更新，再叠加我们的参数。
   * 反了会被动作曲线覆盖（M0 Q6 实测）。
   */
  function tick(dtMs) {
    if (disposed) return;
    elapsed += dtMs;

    // 1) 动作 + 物理：由框架更新
    model.update(dtMs, elapsed);

    // 1b) 动作播完后把参数淡回中位
    applySettle(dtMs);

    // 2) 呼吸
    overlay.breath = Math.sin((elapsed / 1000) * Math.PI * 2 * BREATH.hz) * 0.5 + 0.5;
    core.setParameterValueById('ParamBreath', overlay.breath * BREATH.amplitude);

    // 3) 眨眼：只在动作没有把眼睛压得更低时才叠加，避免打架
    if (blinkPhase === null) {
      blinkTimer -= dtMs;
      if (blinkTimer <= 0) blinkPhase = { t: 0 };
      overlay.eyeOpen = 1;
    } else {
      blinkPhase.t += dtMs;
      const { closeMs, holdMs, openMs } = BLINK;
      if (blinkPhase.t < closeMs) overlay.eyeOpen = 1 - blinkPhase.t / closeMs;
      else if (blinkPhase.t < closeMs + holdMs) overlay.eyeOpen = 0;
      else if (blinkPhase.t < closeMs + holdMs + openMs) {
        overlay.eyeOpen = (blinkPhase.t - closeMs - holdMs) / openMs;
      } else {
        overlay.eyeOpen = 1;
        blinkPhase = null;
        blinkTimer = nextBlinkDelay();
      }
    }
    const target = Math.min(overlay.eyeOpen, 1);
    if (!motionDriving) {
      // 没有动作在驱动眼睛（待机 / 复位结束）：由眨眼逻辑直接控制，保持睁开
      core.setParameterValueById('ParamEyeLOpen', target);
      core.setParameterValueById('ParamEyeROpen', target);
    } else if (settling.active) {
      // 复位期间：从动作末帧值平滑过渡到睁开（sleep 末帧闭眼，不能直接跳回 1）
      const k = Math.min(1, settling.ms / settling.total);
      const ease = 1 - (1 - k) * (1 - k);
      const curL = core.getParameterValueById('ParamEyeLOpen');
      const curR = core.getParameterValueById('ParamEyeROpen');
      core.setParameterValueById('ParamEyeLOpen', curL + (target - curL) * ease);
      core.setParameterValueById('ParamEyeROpen', curR + (target - curR) * ease);
    } else {
      // 动作进行中：只在动作没有把眼睛压得更低时才叠加眨眼，避免打架
      if (target < core.getParameterValueById('ParamEyeLOpen')) {
        core.setParameterValueById('ParamEyeLOpen', target);
      }
      if (target < core.getParameterValueById('ParamEyeROpen')) {
        core.setParameterValueById('ParamEyeROpen', target);
      }
    }

    // 4) 嘴：全部动作都不驱动嘴
    if (talking) {
      const wave = Math.sin((elapsed / 1000) * Math.PI * 2 * TALK.hz);
      const jitter = Math.sin((elapsed / 1000) * Math.PI * 2 * TALK.hz * 2.3) * 0.25;
      overlay.mouthOpen = Math.max(0, Math.min(1,
        TALK.min + (TALK.max - TALK.min) * (wave * 0.5 + 0.5) + jitter * 0.3));
    } else {
      overlay.mouthOpen += (0 - overlay.mouthOpen) * Math.min(1, dtMs / 120);
    }
    core.setParameterValueById('ParamMouthOpenY', overlay.mouthOpen);

    // 5) 腮红：shy / blushed 动作不会真的脸红，由代码淡入淡出
    overlay.cheek += (cheekTarget - overlay.cheek) * Math.min(1, dtMs / 220);
    core.setParameterValueById('ParamCheek', overlay.cheek);

    app.renderer.render(app.stage);
  }

  return {
    app,
    model,
    core,
    overlay,

    /** 手动推进一帧 */
    step(dtMs = 16.67) {
      tick(dtMs);
    },

    /**
     * 指针命中测试：读画布 1×1 像素 alpha，判断视口坐标是否真的压在角色身上。
     * 画布在 DOM 上是 pointer-events: none（透明区域完全穿透），命中判定全靠这里。
     * 依赖 preserveDrawingBuffer: true（已开启）与默认帧缓冲（每帧 render 后未绑定 FBO）。
     * @param {number} clientX
     * @param {number} clientY
     * @returns {boolean}
     */
    hitTest(clientX, clientY) {
      if (disposed) return false;
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return false;
      if (
        clientX < rect.left || clientX >= rect.right
        || clientY < rect.top || clientY >= rect.bottom
      ) return false;
      const x = Math.floor((clientX - rect.left) * canvas.width / rect.width);
      const y = Math.floor((clientY - rect.top) * canvas.height / rect.height);
      const px = Math.max(0, Math.min(canvas.width - 1, x));
      const py = Math.max(0, Math.min(canvas.height - 1, y));
      const glY = canvas.height - 1 - py; // WebGL 原点在左下
      try {
        const gl = app.renderer?.gl;
        if (!gl) return false;
        gl.readPixels(px, glY, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, hitPixel);
        return hitPixel[3] >= HIT_ALPHA;
      } catch {
        return false;
      }
    },

    /** 播放某个池里的动作 */
    async play(pool, index = 0) {
      const names = POOLS[pool];
      if (!names || !names[index] || disposed) return false;
      settling.active = false;
      const ok = await model.motion(pool, index);
      if (ok) {
        motionDriving = true;
        cheekTarget = pool === 'shy' ? SHY_CHEEK : 0;
        scheduleSettle(names[index]);
      }
      return ok;
    },

    /** 按名字播放 */
    async playByName(name) {
      for (const [pool, names] of Object.entries(POOLS)) {
        const index = names.indexOf(name);
        if (index < 0) continue;
        if (disposed) return false;
        settling.active = false;
        const ok = await model.motion(pool, index);
        if (ok) {
          motionDriving = true;
          cheekTarget = pool === 'shy' ? SHY_CHEEK : 0;
          scheduleSettle(name);
        }
        return ok;
      }
      return false;
    },

    talk() { talking = true; },
    hush() {
      talking = false;
      if (speakTimer) {
        clearTimeout(speakTimer);
        timers.delete(speakTimer);
        speakTimer = null;
      }
    },

    /** 连续说 ms 毫秒后自动闭嘴（调试 / 交互用） */
    speak(ms = 4000) {
      talking = true;
      if (speakTimer) {
        clearTimeout(speakTimer);
        timers.delete(speakTimer);
      }
      speakTimer = setTimeout(() => {
        timers.delete(speakTimer);
        speakTimer = null;
        if (!disposed) talking = false;
      }, ms);
      timers.add(speakTimer);
      return ms;
    },

    setCheek(value) {
      cheekTarget = Math.max(0, Math.min(1, value));
    },

    getParam(id) { return core.getParameterValueById(id); },
    setParam(id, value) { core.setParameterValueById(id, value); },

    /** 立即归零所有动作参数 */
    reset() {
      for (const id of MOTION_PARAMS) core.setParameterValueById(id, 0);
      settling.active = false;
      motionDriving = false;
      cheekTarget = 0;
    },

    /** 停掉框架自动更新，完全手动驱动 */
    setManual() { model.autoUpdate = false; },

    /** 彻底释放：WebGL context、渲染循环、待触发定时器 */
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const t of timers) clearTimeout(t);
      timers.clear();
      try {
        const gl = app.renderer?.gl;
        app.destroy(true, { children: true });
        // 显式丢弃 WebGL context：反复开关插件时避免撞到浏览器的 context 数量上限
        gl?.getExtension('WEBGL_lose_context')?.loseContext();
      } catch (error) {
        console.warn('[white-miku-pet] 释放渲染资源失败', error);
      }
    },
  };
}
