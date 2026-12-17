/* 手写运行时。构建脚本 tools/build_plugin.py 会把它拼进 plugin/client.js，
 * 并在作用域里提供 PLUGIN_VERSION / TOKENS / PATCHES_CSS。 */

const PLUGIN_ID = 'dsh-skin-nightcord-at-25';
const TOKEN_SOURCE = PLUGIN_ID;
const STYLE_MARK = 'nightcord-at-25/patches.css';
/* 皮肤中心激活时给 <html> 打 data-dsh-skin，未激活时 removeAttribute；
 * data-dsh-custom-theme 是同一套「自定义视觉」选择器里的另一个标记，一起盯。 */
const ACTIVE_VISUAL_ATTRS = ['data-dsh-skin', 'data-dsh-custom-theme'];
const SURFACE_ATTR = 'data-dsh-surface';
const STAMP_ATTR = 'data-nightcord-stamped';
const SIDEBAR_ROW = "[data-dsh-surface='sidebar'] [data-window-drag='true']";
const COLLAPSE_BUTTON = "[data-sidebar-toggle='true']";
const TOGGLE_ATTR = 'data-nightcord-theme-toggle';
/* 皮肤中心 hooks 也会创建同名按钮；这个私有标记只认插件自己创建的节点。 */
const OWN_TOGGLE_ATTR = 'data-nightcord-plugin-toggle';
const OWN_TOGGLE_SELECTOR = `[${OWN_TOGGLE_ATTR}]`;

/** 任何皮肤/自定义视觉正在画，就整体让位，避免双画布。 */
function foreignSkinActive() {
  const root = document.documentElement;
  return ACTIVE_VISUAL_ATTRS.some((name) => root.hasAttribute(name));
}

/** 皮肤中心给 shell 盖的章，插件自己补一个最小集（patches.css 的母题规则只认它）。 */
function stampSidebar() {
  const sidebar = document.querySelector("[data-slot='sidebar']");
  if (!sidebar) return null;
  if (!sidebar.hasAttribute(SURFACE_ATTR)) {
    sidebar.setAttribute(SURFACE_ATTR, 'sidebar');
    sidebar.setAttribute(STAMP_ATTR, 'true');   // 只摘自己盖的章
  }
  return sidebar;
}

/* ---------- 1. 139 个 token ---------- */
function mountTokens(ctx) {
  if (typeof ctx.theme?.overrideTokens !== 'function') {
    console.warn(`[${PLUGIN_ID}] 宿主没有 theme.overrideTokens，跳过 token 覆盖`);
    return () => {};
  }
  return ctx.theme.overrideTokens(TOKEN_SOURCE, TOKENS);
}

/* ---------- 2. patches.css + compat 四条（资产已内联） ---------- */
function mountStyle() {
  const style = document.createElement('style');
  style.setAttribute('data-plugin-css', STYLE_MARK);
  style.textContent = PATCHES_CSS;
  document.head.appendChild(style);
  return () => style.remove();
}

/* ---------- 3. 三色点：一键切明暗 ---------- */
function mountToggle(ctx) {
  const doc = document;
  const scheme = () => ctx.theme.getTheme().active.colorScheme;

  const sync = (button) => {
    const dark = scheme() === 'dark';
    button.setAttribute('aria-label', dark ? '切换到浅色主题' : '切换到深色主题');
    button.title = dark ? '切换到浅色主题 (Switch to light)' : '切换到深色主题 (Switch to dark)';
    button.dataset.theme = scheme();
  };

  const onClick = (event) => {
    event.preventDefault();
    const next = scheme() === 'dark' ? 'light' : 'dark';
    try {
      ctx.theme.setTheme(next);
    } catch (error) {
      console.warn(`[${PLUGIN_ID}] 切换主题失败`, error);
    }
  };

  let observer = null;
  let offTheme = null;
  let cleaned = false;

  /* 只清理插件自己的按钮：皮肤中心 hooks 的同名按钮必须原样留下。 */
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    if (observer) observer.disconnect();
    if (typeof offTheme === 'function') offTheme();
    for (const button of doc.querySelectorAll(OWN_TOGGLE_SELECTOR)) {
      button.removeEventListener('click', onClick);
      button.remove();
    }
    for (const element of doc.querySelectorAll(`[${STAMP_ATTR}]`)) {
      element.removeAttribute(STAMP_ATTR);
      element.removeAttribute(SURFACE_ATTR);
    }
  };

  const place = () => {
    stampSidebar();                                          // 先盖章，锚点与母题规则都靠它
    const row = doc.querySelector(SIDEBAR_ROW);
    if (!row) return;                                       // 侧栏还没挂载，等下一次 DOM 变化
    /* 皮肤中心按钮可能先于我们出现；不重复创建，也不删除它。
     * 它撤掉后 body 观察器会再次调用 place()。 */
    if (doc.querySelector(`[${TOGGLE_ATTR}]`)) return;
    const button = doc.createElement('button');
    button.type = 'button';
    button.setAttribute(TOGGLE_ATTR, 'true');
    button.setAttribute(OWN_TOGGLE_ATTR, 'true');
    button.className = 'nightcord-theme-toggle';
    sync(button);
    button.addEventListener('click', onClick);
    const collapse = row.querySelector(COLLAPSE_BUTTON);
    if (collapse) row.insertBefore(button, collapse);
    else row.appendChild(button);
  };

  try {
    /* 观察整个 body（body 尚未出现时退到 documentElement）：侧栏可能晚挂载，
     * 也可能整块被替换；同时监听语义属性，避免锚点后补但无子节点变化。 */
    observer = new MutationObserver(() => {
      if (!doc.querySelector(OWN_TOGGLE_SELECTOR)) place();
    });
    observer.observe(doc.body || doc.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-slot', SURFACE_ATTR, 'data-window-drag'],
    });

    /* 不维护按钮集合：节点被 React 换掉后不会留下悬空引用；
     * 主题事件也只同步插件自己的按钮，不碰皮肤中心同名节点。 */
    offTheme = ctx.on('theme/change', () => {
      for (const button of doc.querySelectorAll(OWN_TOGGLE_SELECTOR)) sync(button);
    });

    place();
  } catch (error) {
    cleanup();
    throw error;
  }

  return cleanup;
}

/* ---------- 装配：任何一步失败都回滚已成功的资源 ---------- */
function mount(ctx, require) {
  const disposers = [];
  try {
    disposers.push(mountTokens(ctx));
    disposers.push(mountStyle());
    disposers.push(mountToggle(ctx));
  } catch (error) {
    for (let i = disposers.length - 1; i >= 0; i -= 1) {
      try { disposers[i](); } catch (cleanupError) { console.warn(`[${PLUGIN_ID}] 回滚失败`, cleanupError); }
    }
    throw error;
  }

  /* 夜聊室（1.1.0）：皮肤挂好之后再尝试挂载；任何失败只告警，不影响皮肤。 */
  try {
    const disposeNc = typeof mountNightcord === 'function' ? mountNightcord(ctx, require) : null;
    if (typeof disposeNc === 'function') disposers.push(disposeNc);
  } catch (error) {
    console.warn(`[${PLUGIN_ID}] nightcord 未启用`, error);
  }

  /* 白初音桌宠（并入 1.1.0）：bundle 在 client.js 顶层（主 IIFE 之外）挂到全局 WhiteMikuPet；
   * 由它自己检查 /config 的 petEnabled 后再挂载，失败只告警，不影响皮肤与夜聊。 */
  try {
    const petApi = (typeof WhiteMikuPet !== 'undefined' && WhiteMikuPet)
      ? WhiteMikuPet
      : (typeof window !== 'undefined' ? window.WhiteMikuPet : null);
    if (petApi && typeof petApi.mountWhiteMikuPet === 'function') {
      const disposePet = petApi.mountWhiteMikuPet(ctx, require);
      if (typeof disposePet === 'function') disposers.push(disposePet);
    }
  } catch (error) {
    console.warn(`[${PLUGIN_ID}] 桌宠未启用`, error);
  }

  /* 白初音右键菜单与运行时设置（v1.2 P2）：挂载在桌宠/夜聊之后；失败只告警，不影响皮肤。 */
  try {
    const disposeMenu = typeof mountMikuMenu === 'function' ? mountMikuMenu(ctx, require) : null;
    if (typeof disposeMenu === 'function') disposers.push(disposeMenu);
  } catch (error) {
    console.warn(`[${PLUGIN_ID}] 右键菜单未启用`, error);
  }

  /* 白初音气泡与通道（v1.2 P3）：说话气泡 + 独立输入气泡 + /miku/events SSE；失败只告警。 */
  try {
    const disposeBubble = typeof mountMikuBubble === 'function' ? mountMikuBubble(ctx, require) : null;
    if (typeof disposeBubble === 'function') disposers.push(disposeBubble);
  } catch (error) {
    console.warn(`[${PLUGIN_ID}] 白Miku 气泡未启用`, error);
  }

  let disposed = false;
  return () => {
    if (disposed) return;
    disposed = true;
    for (let i = disposers.length - 1; i >= 0; i -= 1) {
      try { disposers[i](); } catch (error) { console.warn(`[${PLUGIN_ID}] 清理失败`, error); }
    }
  };
}

/* ---------- 入口 ---------- */
window.__ModuleLoader__.load({
  id: PLUGIN_ID,
  factory(require) {
    return {
      inject: ['theme'],
      apply(ctx) {
        let unmount = null;

        /* 冲突闸门：皮肤中心激活时让位；它撤掉后自动接管。
         * 用属性观察而不是启动时判一次，是因为谁先加载不确定。 */
        let warned = false;
        const settle = () => {
          if (foreignSkinActive()) {
            if (unmount) {
              const dispose = unmount;
              unmount = null;
              dispose();
            }
            if (!warned) {
              warned = true;
              console.warn(`[${PLUGIN_ID}] 其它皮肤/自定义视觉已激活，插件让位；请只启用一个主题插件`);
            }
            return;
          }
          warned = false;
          if (!unmount) {
            try {
              unmount = mount(ctx, require);
            } catch (error) {
              /* mount 已自行回滚；保留 unmount=null，下一次相关 DOM 变化可重试。 */
              console.warn(`[${PLUGIN_ID}] 挂载失败，已回滚`, error);
            }
          }
        };

        ctx.effect(() => {
          const observer = new MutationObserver(settle);
          observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ACTIVE_VISUAL_ATTRS,
          });
          settle();
          return () => {
            observer.disconnect();
            if (unmount) {
              const dispose = unmount;
              unmount = null;
              dispose();
            }
          };
        }, `${PLUGIN_ID}: 装配与冲突闸门`);
      },
    };
  },
});
