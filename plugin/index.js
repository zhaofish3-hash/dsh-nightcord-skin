/**
 * Nightcord 夜聊室 + 白初音桌宠 · 宿主入口（T05 / 桌宠整合）
 *
 * 把宿主路由、模型调用、严格串行编排器与桌宠模型资源路由装配起来：
 *  - config.nightcordChat === false 关闭夜聊室；config.whiteMikuPet === false 关闭桌宠（两者默认开）。
 *  - config.backupOnClear === false 关闭「清空记录时自动备份」（默认开，备份为 <sid>.<ts>.cleared.json）。
 *  - 两者都关 → 直接返回：零注册、零副作用。
 *  - 任何装配异常只 console.warn 并返回，不影响宿主启动与皮肤。
 *  - 卸载时注销路由、停止编排器、关闭全部 SSE 连接。
 */
import * as store from './src/host/store.js';
import { readSettings, effectiveConfig } from './src/host/settings.js';
import { createOrchestrator } from './src/host/orchestrator.js';
import { createHub, registerRoutes, createCallModel } from './src/host/routes.js';
import { createMikuHub } from './src/host/miku.js';
import { createMikuAgent } from './src/host/miku-agent.js';
import { createMikuSummary } from './src/host/miku-summary.js';

const PLUGIN_ID = 'dsh-skin-nightcord-at-25';

export const inject = ['webServer', 'llm'];

/**
 * @param {any} ctx
 * @param {any} [config]
 * @returns {(() => void) | void}
 */
export function apply(ctx, config = {}) {
  let hub = null;
  let mikuHub = null;
  let mikuAgent = null;
  let mikuSummary = null;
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
    try {
      if (mikuAgent && typeof mikuAgent.dispose === 'function') {
        const p = mikuAgent.dispose();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      }
    } catch (err) {
      console.warn(`[${PLUGIN_ID}] 释放白Miku 会话失败`, err);
    }
    try {
      if (mikuSummary && typeof mikuSummary.dispose === 'function') mikuSummary.dispose();
    } catch {
      // ignore
    }
    try {
      if (mikuHub && typeof mikuHub.closeAll === 'function') mikuHub.closeAll();
    } catch {
      // ignore
    }
  };

  try {
    const cfg = config || {};
    let stored = {};
    try {
      stored = readSettings();
    } catch (err) {
      console.warn(`[${PLUGIN_ID}] 读取运行时设置失败（使用默认值）`, err);
      stored = {};
    }
    const effective = effectiveConfig(cfg, stored);
    const nightcordEnabled = effective.nightcordChat !== false;
    const petEnabled = effective.whiteMikuPet !== false;
    const backupOnClear = effective.backupOnClear !== false;
    if (!nightcordEnabled && !petEnabled) return;

    if (!ctx || !ctx.webServer || typeof ctx.webServer.register !== 'function') {
      console.warn(`[${PLUGIN_ID}] nightcord 未启用：宿主缺少 webServer 服务`);
      return;
    }

    hub = createHub();
    mikuHub = createMikuHub();
    const readLiveSettings = () => {
      try {
        return effectiveConfig(cfg, readSettings());
      } catch {
        return effective;
      }
    };
    // 模型路由只取显式白名单字段：夜聊门禁（/turn 的 resolveModel）与真实调用必须看同一份配置
    const modelConfig = {};
    for (const key of ['provider', 'model', 'reasoningEffort']) {
      if (typeof cfg[key] === 'string' && cfg[key]) modelConfig[key] = cfg[key];
    }
    if (nightcordEnabled) {
      try {
        mikuAgent = createMikuAgent({
          ctx,
          hub: mikuHub,
          settings: effective,
          getSettings: readLiveSettings,
          cordisConfig: cfg,
          warn: (message, error) => console.warn(`[${PLUGIN_ID}] ${message}`, error || ''),
        });
      } catch (err) {
        console.warn(`[${PLUGIN_ID}] 白Miku agent 初始化失败（气泡降级为不可用）`, err);
        mikuAgent = null;
      }
      try {
        mikuSummary = createMikuSummary({
          ctx,
          mikuAgent,
          store,
          settings: effective,
          getSettings: readLiveSettings,
          warn: (message, error) => console.warn(`[${PLUGIN_ID}] ${message}`, error || ''),
        });
      } catch (err) {
        console.warn(`[${PLUGIN_ID}] 白Miku 总结初始化失败（总结降级为不可用）`, err);
        mikuSummary = null;
      }
      const callModel = createCallModel(ctx, { config: modelConfig });
      orchestrator = createOrchestrator({
        store,
        callModel,
        emit: hub.emit,
        rng: Math.random,
        config: { ...cfg, ...effective },
        mikuAgent,
        getSettings: readLiveSettings,
      });
    }
    disposeRoutes = registerRoutes(ctx, {
      orchestrator,
      config: {
        enabled: nightcordEnabled,
        petEnabled,
        backupOnClear,
        settings: effective,
        cordisConfig: cfg,
        ...modelConfig,
      },
      store,
      hub,
      mikuHub,
      mikuAgent,
      mikuSummary,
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
