/* 手写运行时。构建脚本 tools/build_plugin.py 会把它拼进 plugin/client.js，
 * 并在作用域里提供 PLUGIN_VERSION / TOKENS / PATCHES_CSS。 */

const PLUGIN_ID = 'dsh-skin-nightcord-at-25';
const TOKEN_SOURCE = 'nightcord-at-25';
const STYLE_MARK = 'nightcord-at-25/patches.css';
/* 皮肤中心激活时给 <html> 打 data-dsh-skin，未激活时 removeAttribute；
 * data-dsh-custom-theme 是同一套「自定义视觉」选择器里的另一个标记，一起盯。 */
const ACTIVE_VISUAL_ATTRS = ['data-dsh-skin', 'data-dsh-custom-theme'];
const SURFACE_ATTR = 'data-dsh-surface';
const STAMP_ATTR = 'data-nightcord-stamped';
const SIDEBAR_ROW = "[data-dsh-surface='sidebar'] [data-window-drag='true']";
const COLLAPSE_BUTTON = "[data-sidebar-toggle='true']";
const TOGGLE_ATTR = 'data-nightcord-theme-toggle';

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

  const place = () => {
    stampSidebar();                                          // 先盖章，锚点与母题规则都靠它
    const row = doc.querySelector(SIDEBAR_ROW);
    if (!row) return;                                       // 侧栏还没挂载，等下一次 DOM 变化
    if (row.querySelector(`[${TOGGLE_ATTR}]`)) return;       // 已经在位
    const button = doc.createElement('button');
    button.type = 'button';
    button.setAttribute(TOGGLE_ATTR, 'true');
    button.className = 'nightcord-theme-toggle';
    sync(button);
    button.addEventListener('click', onClick);
    const collapse = row.querySelector(COLLAPSE_BUTTON);
    if (collapse) row.insertBefore(button, collapse);
    else row.appendChild(button);
  };

  /* 观察整个 body，而不是固定的侧栏节点：侧栏可能晚于插件挂载，
   * 也可能整块被替换；挂在旧节点上的观察器会永远收不到通知。
   * 回调只做一次存在性查询，缺了才进 place()。 */
  const observer = new MutationObserver(() => {
    if (!doc.querySelector(`[${TOGGLE_ATTR}]`)) place();
  });
  if (doc.body) observer.observe(doc.body, { childList: true, subtree: true });

  /* 不维护按钮集合：每次按属性现查，节点被 React 换掉也不会留下悬空引用。 */
  const offTheme = ctx.on('theme/change', () => {
    for (const button of doc.querySelectorAll(`[${TOGGLE_ATTR}]`)) sync(button);
  });

  place();

  return () => {
    observer.disconnect();
    if (typeof offTheme === 'function') offTheme();
    for (const button of doc.querySelectorAll(`[${TOGGLE_ATTR}]`)) {
      button.removeEventListener('click', onClick);
      button.remove();
    }
    for (const element of doc.querySelectorAll(`[${STAMP_ATTR}]`)) {
      element.removeAttribute(STAMP_ATTR);
      element.removeAttribute(SURFACE_ATTR);
    }
  };
}

/* ---------- 装配 ---------- */
function mount(ctx) {
  const disposers = [mountTokens(ctx), mountStyle(), mountToggle(ctx)];
  return () => {
    for (let i = disposers.length - 1; i >= 0; i -= 1) {
      try { disposers[i](); } catch (error) { console.warn(`[${PLUGIN_ID}] 清理失败`, error); }
    }
  };
}

/* ---------- 入口 ---------- */
window.__ModuleLoader__.load({
  id: PLUGIN_ID,
  factory() {
    return {
      inject: ['theme'],
      apply(ctx) {
        let unmount = null;

        /* 冲突闸门：皮肤中心激活时让位；它撤掉后自动接管。
         * 用属性观察而不是启动时判一次，是因为谁先加载不确定。 */
        let warned = false;
        const settle = () => {
          if (foreignSkinActive()) {
            if (unmount) { unmount(); unmount = null; }
            if (!warned) {
              warned = true;
              console.warn(`[${PLUGIN_ID}] 皮肤中心已有皮肤激活，插件让位；两者二选一`);
            }
            return;
          }
          warned = false;
          if (!unmount) unmount = mount(ctx);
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
            if (unmount) { unmount(); unmount = null; }
          };
        }, `${PLUGIN_ID}: 装配与冲突闸门`);
      },
    };
  },
});
