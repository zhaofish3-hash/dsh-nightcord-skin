/**
 * Nightcord 夜聊室 · 宿主入口（T05）
 *
 * 把宿主路由、模型调用与严格串行编排器装配起来：
 *  - config.nightcordChat === false → 直接返回：零注册、零副作用。
 *  - 任何装配异常只 console.warn 并返回，不影响宿主启动与皮肤。
 *  - 卸载时注销路由、停止编排器、关闭全部 SSE 连接。
 */
import * as store from './src/host/store.js';
import { createOrchestrator } from './src/host/orchestrator.js';
import { createHub, registerRoutes, createCallModel } from './src/host/routes.js';

const PLUGIN_ID = 'dsh-skin-nightcord-at-25';

export const inject = ['webServer', 'llm'];

/**
 * @param {any} ctx
 * @param {any} [config]
 * @returns {(() => void) | void}
 */
export function apply(ctx, config = {}) {
  let hub = null;
  let orchestrator = null;
  let disposeRoutes = null;
  let disposed = false;

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    try {
      if (disposeRoutes) disposeRoutes();
    } catch (err) {
      console.warn(`[${PLUGIN_ID}] 注销路由失败`, err);
    }
    try {
      if (orchestrator) orchestrator.dispose();
    } catch (err) {
      console.warn(`[${PLUGIN_ID}] 停止编排器失败`, err);
    }
    try {
      if (hub && typeof hub.closeAll === 'function') hub.closeAll();
    } catch {
      // ignore
    }
  };

  try {
    const enabled = !config || config.nightcordChat !== false;
    if (!enabled) return;

    if (!ctx || !ctx.webServer || typeof ctx.webServer.register !== 'function') {
      console.warn(`[${PLUGIN_ID}] nightcord 未启用：宿主缺少 webServer 服务`);
      return;
    }

    hub = createHub();
    const callModel = createCallModel(ctx, { config: config || {} });
    orchestrator = createOrchestrator({
      store,
      callModel,
      emit: hub.emit,
      rng: Math.random,
      config: config || {},
    });
    disposeRoutes = registerRoutes(ctx, {
      orchestrator,
      config: { enabled: true, ...(config || {}) },
      store,
      hub,
    });

    if (typeof ctx.effect === 'function') {
      try {
        ctx.effect(() => dispose);
      } catch (err) {
        console.warn(`[${PLUGIN_ID}] 注册清理回调失败`, err);
      }
    }
    return dispose;
  } catch (err) {
    console.warn(`[${PLUGIN_ID}] nightcord 未启用：`, err);
    dispose();
    return;
  }
}
