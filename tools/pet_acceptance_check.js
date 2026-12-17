/**
 * M5 验收自检脚本（独立脚本，不改插件、不需要重新打包）。
 *
 * 用法（在 DSH 开发者工具 Console 里粘贴运行，脚本只读不写页面）：
 *   1. 插件启用、桌宠正常显示时运行一次 → 记录运行态快照（canvas / WebGL context / 帧计数）
 *   2. 到 Plugins 里关掉「白初音桌宠」
 *   3. 再运行一次 → 检查 DOM / canvas / 全局变量 / 光标类 / 诊断面板是否清零，
 *      并验证 WebGL context 已被显式释放（isContextLost() === true）
 *   4. 重复「开 → 关」5–10 次（每次开都跑第 1 步、每次关都跑第 3 步），
 *      最后保持关闭状态再跑一次做收尾检查
 *
 * 快照存在 window.__wmpAcceptanceProbe，第二次运行后自动删除。
 * 说明：window.__whiteMikuPetDiag 是模块级调试入口（有意保留，非渲染残留）。
 */
(async () => {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const checks = [];
  const check = (name, pass, detail) => checks.push({ name, pass: !!pass, detail: String(detail ?? '') });
  const count = (sel) => document.querySelectorAll(sel).length;
  const canvas = document.querySelector('canvas[data-pet]');

  if (canvas) {
    // ── 运行态快照 ────────────────────────────────────────────
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    const frames0 = window.__whiteMikuPetFrames ?? -1;
    await sleep(600);
    const frames1 = window.__whiteMikuPetFrames ?? -1;
    const container = document.querySelector('[data-white-miku-pet="true"]');
    check('画布存在', true, `canvas ${canvas.width}×${canvas.height}`);
    check('桌宠容器存在', !!container, container ? 'data-white-miku-pet="true"' : '缺失');
    check('pet 已挂载', !!window.__whiteMikuPet, window.__whiteMikuPet ? 'window.__whiteMikuPet' : '缺失');
    check('渲染循环在跑（600ms 帧增量 > 0）', frames1 - frames0 > 0, `帧 ${frames0} → ${frames1}`);
    check('WebGL context 可用且未丢失', !!gl && !gl.isContextLost(), gl ? `lost=${gl.isContextLost()}` : '无 context');
    check('光标样式只注入 1 份', count('style[data-wmp-cursor]') === 1, `style[data-wmp-cursor]=${count('style[data-wmp-cursor]')}`);
    check('画布 pointer-events:none（命中测试模式）', getComputedStyle(canvas).pointerEvents === 'none', getComputedStyle(canvas).pointerEvents);
    window.__wmpAcceptanceProbe = { canvas, gl, at: Date.now() };
    console.log('%c[白初音桌宠·M5自检] 已记录运行态快照 → 现在到 Plugins 里关掉插件，再运行一次本脚本', 'color:#4ea1ff;font-weight:bold');
  } else {
    // ── 停用后残留检查 ────────────────────────────────────────
    const probe = window.__wmpAcceptanceProbe;
    check('桌宠相关 DOM 节点为 0', count('[data-white-miku-pet]') === 0, `[data-white-miku-pet]=${count('[data-white-miku-pet]')}`);
    check('桌宠 canvas 为 0', count('canvas[data-pet]') === 0, `canvas[data-pet]=${count('canvas[data-pet]')}`);
    check('诊断面板已移除', count('[data-white-miku-pet="diag"]') === 0, `diag=${count('[data-white-miku-pet="diag"]')}`);
    check('光标样式已移除', count('style[data-wmp-cursor]') === 0, `style[data-wmp-cursor]=${count('style[data-wmp-cursor]')}`);
    const cls = document.documentElement.classList;
    check(
      '光标类已清除',
      !cls.contains('wmp-hover') && !cls.contains('wmp-dragging'),
      `wmp-hover=${cls.contains('wmp-hover')} wmp-dragging=${cls.contains('wmp-dragging')}`,
    );
    check('全局 __whiteMikuPet 已删除', !('__whiteMikuPet' in window), `in window=${'__whiteMikuPet' in window}`);
    check('全局 __whiteMikuPetFrames 已删除', !('__whiteMikuPetFrames' in window), `in window=${'__whiteMikuPetFrames' in window}`);
    if (probe) {
      const lost = !!probe.gl && probe.gl.isContextLost();
      check('WebGL context 已释放（isContextLost=true）', lost, probe.gl ? `lost=${lost}` : '无 gl 快照');
      check('旧 canvas 已脱离文档', !!probe.canvas && !probe.canvas.isConnected, probe.canvas ? `isConnected=${probe.canvas.isConnected}` : '无 canvas 快照');
      delete window.__wmpAcceptanceProbe;
    } else {
      checks.push({
        name: 'WebGL context 释放检查',
        pass: true,
        detail: '无运行态快照，跳过（建议启用时先运行一次脚本再关插件）',
        skipped: true,
      });
    }
    console.log('[白初音桌宠·M5自检] 说明：window.__whiteMikuPetDiag 是模块级调试入口（有意保留，非渲染残留）:', typeof window.__whiteMikuPetDiag);
  }

  const failed = checks.filter((c) => !c.pass);
  const effective = checks.filter((c) => !c.skipped);
  for (const c of checks) {
    console.log(`${c.skipped ? '·' : c.pass ? '✔' : '✘'} ${c.name} — ${c.detail}`);
  }
  console.log(`\n${failed.length === 0 ? '✔ 自检全部通过' : `✘ ${failed.length} 项未通过`}（${effective.length - failed.length}/${effective.length}）`);
  return { ok: failed.length === 0, checks };
})();
