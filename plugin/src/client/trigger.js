/* trigger.js —— 夜聊室客户端触发 watcher（T06）
 * 与 runtime.js / store-client.js / page.js 共享同一个 IIFE 作用域：无 import/export、无轮询定时器。
 * 原则：只订阅、不轮询、只跃迁进入、不跟用户抢面板；任何失败都降级为「没有这个功能」，不影响皮肤。
 */

const NC = {
  ROUTE: 'nightcord-at-25',
  panelMounted: false,
  /* 构建脚本（T11）在 IIFE 顶部注入 const NIGHTCORD_ASSETS = { 'avatar:kanade': 'data:…', …, channel: 'data:…' } */
  ASSETS: (typeof NIGHTCORD_ASSETS !== 'undefined')
    ? { avatar: (id) => NIGHTCORD_ASSETS['avatar:' + id] || '', channel: NIGHTCORD_ASSETS.channel || '' }
    : { avatar: () => '', channel: '' }
  // store-client.js（T08）会挂：NC.client = { attach, detach, send, stop, clear, _bind, state }
  // page.js（T07）会挂：NC.CHARACTERS、NC.STRINGS、NC.page = { create }
};

function ncWarn(message, error) {
  try {
    if (error) console.warn('[dsh-skin-nightcord-at-25] ' + message, error);
    else console.warn('[dsh-skin-nightcord-at-25] ' + message);
  } catch (e) {
    // ignore
  }
}

/** 注入夜聊页样式（NIGHTCORD_CSS 由构建脚本内联；预览/测试环境无此常量时跳过） */
function injectNightcordCss() {
  try {
    if (typeof document === 'undefined' || !document.head || typeof document.createElement !== 'function') return () => {};
    if (typeof NIGHTCORD_CSS !== 'string' || !NIGHTCORD_CSS) return () => {};
    const style = document.createElement('style');
    style.setAttribute('data-plugin-css', 'nightcord-at-25/page.css');
    style.textContent = NIGHTCORD_CSS;
    document.head.appendChild(style);
    return () => {
      try { style.remove(); } catch (error) { /* ignore */ }
    };
  } catch (error) {
    ncWarn('注入夜聊页样式失败', error);
    return () => {};
  }
}

/** 面板 id 归一化：null/undefined/空串 视为原生会话页 */
function ncNormalizePanel(id) {
  if (id === null || id === undefined || id === '' || id === 'conversation') return 'conversation';
  return String(id);
}

/**
 * 挂载夜聊室：先异步检查宿主开关，再可选注入 slots/layout/sessions 并启动 watcher。
 * @param {any} ctx
 * @param {Function} [require] 模块加载器提供的 require（用于取 baseline 的 react）
 * @returns {() => void} 幂等 dispose
 */
function mountNightcord(ctx, require) {
  let disposed = false;
  let activeDispose = null;

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    try {
      if (typeof activeDispose === 'function') activeDispose();
    } catch (error) {
      ncWarn('nightcord 清理失败', error);
    }
    activeDispose = null;
  };

  try {
    if (typeof fetch !== 'function' || typeof document === 'undefined' || !document.baseURI) {
      return dispose;
    }
    const configUrl = new URL('nightcord-at-25/config', document.baseURI).toString();
    Promise.resolve()
      .then(() => fetch(configUrl, { credentials: 'same-origin' }))
      .then((res) => (res && res.ok ? res.json() : null))
      .then((json) => {
        if (disposed) return;
        if (!json || json.enabled !== true) return;
        const cleanup = ncActivate(ctx, require, () => disposed);
        if (typeof cleanup === 'function') activeDispose = cleanup;
      })
      .catch((error) => {
        ncWarn('nightcord 开关检查失败（视为关闭）', error);
      });
  } catch (error) {
    ncWarn('nightcord 未启用', error);
  }
  return dispose;
}

/**
 * 开关打开后启动：可选注入服务 → 注册 main 面板 → 订阅 sessions / panelInfo → 状态机。
 * @returns {() => void} 清理函数（幂等）
 */
function ncActivate(ctx, require, isDisposed) {
  if (!ctx || typeof ctx.inject !== 'function') return () => {};
  let cleanupFromInject = () => {};

  try {
    const ret = ctx.inject(['slots', 'layout', 'sessions'], (scope) => {
      if (isDisposed()) return () => {};
      const cleanup = ncStart(scope, require, isDisposed);
      cleanupFromInject = cleanup;
      return cleanup;
    });
    return () => {
      try {
        if (typeof cleanupFromInject === 'function') cleanupFromInject();
      } catch (error) {
        ncWarn('nightcord 清理失败', error);
      }
      cleanupFromInject = () => {};
      try {
        if (typeof ret === 'function') ret();
      } catch (error) {
        ncWarn('nightcord 注入清理失败', error);
      }
    };
  } catch (error) {
    ncWarn('nightcord 服务注入失败', error);
    return () => {};
  }
}

function ncStart(scope, require, isDisposed) {
  const slots = scope && scope.slots;
  const layout = scope && scope.layout;
  const sessions = scope && scope.sessions;
  if (!slots || !layout || !sessions) return () => {};

  const React = (() => {
    if (typeof require !== 'function') return null;
    try {
      return require('react') || null;
    } catch (error) {
      ncWarn('require("react") 失败', error);
      return null;
    }
  })();
  if (!React || typeof React.createElement !== 'function' || typeof React.useRef !== 'function' || typeof React.useEffect !== 'function') {
    ncWarn('缺少 React 运行时，夜聊室不激活');
    return () => {};
  }
  if (typeof slots.inject !== 'function' || typeof slots.register !== 'function') {
    ncWarn('slots 服务不完整，夜聊室不激活');
    return () => {};
  }

  const panelInfo = layout.panelInfo;
  const sessionList = sessions.list;
  if (!panelInfo || typeof panelInfo.getSnapshot !== 'function' || !sessionList || typeof sessionList.getSnapshot !== 'function') {
    ncWarn('layout/sessions 服务不完整，夜聊室不激活');
    return () => {};
  }

  let cleaned = false;
  let registered = false;
  let offSessions = null;
  let offPanel = null;
  let disposeSlot = null;
  let entryBtn = null;
  let disposeCss = () => {};
  let attached = false;
  let attachedSessionId = null;
  let evaluating = false;
  let pending = false;
  let lastSessionId = null;
  let lastPreset = null;
  let lastPanel = ncNormalizePanel(panelInfo.getSnapshot().activePanelId);
  const exited = new Set();

  const getActivePanel = () => {
    try {
      const snap = panelInfo.getSnapshot();
      return ncNormalizePanel(snap ? snap.activePanelId : null);
    } catch (error) {
      return 'conversation';
    }
  };

  const currentRow = () => {
    let list = null;
    try {
      list = sessionList.getSnapshot();
    } catch (error) {
      list = null;
    }
    const byId = (list && list.byId) || {};
    let row = null;
    const values = Object.values(byId);
    for (let i = 0; i < values.length; i += 1) {
      const r = values[i];
      if (r && r.retainedBy && (r.retainedBy.mainView || 0) > 0) {
        row = r;
        break;
      }
    }
    const seen = new Set();
    while (row && (row.origin === 'subagent' || row.origin === 'side') && row.parentId && !seen.has(row.id)) {
      seen.add(row.id);
      row = byId[row.parentId] || null;
    }
    return row || null;
  };

  const currentSessionId = () => {
    const row = currentRow();
    return row && row.id ? String(row.id) : null;
  };

  const currentPreset = () => {
    const row = currentRow();
    return row && row.projectionValues ? row.projectionValues.agentPreset : null;
  };

  const isPanelRegistered = () => {
    if (registered) return true;
    try {
      if (typeof layout.hasMainPanel === 'function') return !!layout.hasMainPanel('nightcord');
    } catch (error) {
      return false;
    }
    return false;
  };

  const selectPanelSafe = (id) => {
    if (isDisposed() || cleaned) return false;
    try {
      if (typeof layout.selectPanel !== 'function') return false;
      if (id === 'nightcord' && !isPanelRegistered()) return false;
      layout.selectPanel(id);
      return true;
    } catch (error) {
      ncWarn('selectPanel 失败', error);
      return false;
    }
  };

  const leaveToConversation = () => {
    if (getActivePanel() !== 'nightcord') return;
    if (selectPanelSafe(null)) lastPanel = 'conversation';
  };

  const enterPanel = () => {
    if (!isPanelRegistered()) return;
    if (getActivePanel() === 'nightcord') return;
    if (selectPanelSafe('nightcord')) lastPanel = 'nightcord';
  };

  const syncClient = () => {
    const panel = getActivePanel();
    const client = NC.client;
    if (panel === 'nightcord') {
      const sid = currentSessionId();
      const preset = currentPreset();
      if (!attached || attachedSessionId !== sid) {
        attached = true;
        attachedSessionId = sid;
        try {
          if (client && typeof client.attach === 'function') client.attach({ sessionId: sid, preset: preset });
        } catch (error) {
          ncWarn('NC.client.attach 失败', error);
        }
      }
    } else if (attached) {
      attached = false;
      attachedSessionId = null;
      try {
        if (client && typeof client.detach === 'function') client.detach();
      } catch (error) {
        ncWarn('NC.client.detach 失败', error);
      }
    }
  };

  const evaluateOnce = () => {
    if (isDisposed() || cleaned) return;
    const row = currentRow();
    const sid = row && row.id ? String(row.id) : null;
    const preset = row && row.projectionValues ? row.projectionValues.agentPreset : null;
    const panel = getActivePanel();

    if (sid !== lastSessionId) {
      if (lastSessionId !== null) exited.delete(lastSessionId);
      lastSessionId = sid;
      lastPreset = preset;
      if (sid) {
        if (preset === 'chat' && !exited.has(sid)) enterPanel();
        else if (preset !== 'chat' && panel === 'nightcord') leaveToConversation();
      }
    } else if (preset !== lastPreset) {
      const prevPreset = lastPreset;
      lastPreset = preset;
      if (sid) {
        if (preset === 'chat' && prevPreset !== 'chat' && !exited.has(sid)) enterPanel();
        else if (preset !== 'chat' && panel === 'nightcord') leaveToConversation();
      }
    }

    // 面板变化：从 nightcord 变为其它面板 → 视为用户主动离开，不拽回
    const nowPanel = getActivePanel();
    if (nowPanel !== lastPanel) {
      const prev = lastPanel;
      lastPanel = nowPanel;
      if (prev === 'nightcord' && nowPanel !== 'nightcord' && lastSessionId) {
        exited.add(lastSessionId);
      }
    }
    syncClient();
    updateEntryButton();
  };

  const schedule = () => {
    if (isDisposed() || cleaned) return;
    if (evaluating) {
      pending = true;
      return;
    }
    evaluating = true;
    try {
      let guard = 0;
      do {
        pending = false;
        evaluateOnce();
        guard += 1;
      } while (pending && guard < 8);
    } catch (error) {
      ncWarn('nightcord 状态机异常', error);
    } finally {
      evaluating = false;
    }
  };

  /* ---------------- 用户头像 / 名字 ---------------- */

  const USER_KEY = 'nightcord-at-25:user';
  let accountProfile = null; // { name, avatar } 来自 DSH 登录账号（best effort）
  let lastPage = null;

  function readUserOverride() {
    try {
      const raw = window.localStorage.getItem(USER_KEY);
      if (!raw) return {};
      const obj = JSON.parse(raw);
      if (!obj || typeof obj !== 'object') return {};
      return {
        name: typeof obj.name === 'string' ? obj.name : '',
        avatar: typeof obj.avatar === 'string' ? obj.avatar : '',
      };
    } catch (error) {
      return {};
    }
  }

  function applyUserProfile(page) {
    if (!page || typeof page.setUserProfile !== 'function') return;
    lastPage = page;
    try {
      const ov = readUserOverride();
      const acct = accountProfile || {};
      const name = ov.name || acct.name || '';
      const avatar = ov.avatar || acct.avatar || '';
      page.setUserProfile({ name: name || undefined, avatar: avatar || '' });
    } catch (error) {
      // 用户资料失败不影响夜聊
    }
  }

  function parseAccountProfile(json) {
    try {
      if (!json || typeof json !== 'object' || json.ok !== true) return null;
      const p = json.profile;
      if (!p || typeof p !== 'object') return null;
      const name = typeof p.name === 'string' ? p.name.trim() : '';
      const avatar = typeof p.avatarUrl === 'string' ? p.avatarUrl.trim() : '';
      if (!name && !avatar) return null;
      return { name: name, avatar: avatar };
    } catch (error) {
      return null;
    }
  }

  /* DOM 兜底：侧栏账号按钮（button 文本 = 用户名，内含 24×24 非 data: 头像 img） */
  function readDomAccountProfile() {
    try {
      if (typeof document === 'undefined' || !document || typeof document.querySelectorAll !== 'function') return null;
      const imgs = document.querySelectorAll('img');
      if (!imgs) return null;
      for (let i = 0; i < imgs.length; i += 1) {
        const img = imgs[i];
        if (!img) continue;
        let src = typeof img.src === 'string' ? img.src : '';
        if (!src && typeof img.getAttribute === 'function') src = img.getAttribute('src') || '';
        if (!src || src.indexOf('data:') === 0) continue;
        let rect = null;
        try {
          if (typeof img.getBoundingClientRect === 'function') rect = img.getBoundingClientRect();
        } catch (error) {
          rect = null;
        }
        const w = rect ? Number(rect.width) : 0;
        const h = rect ? Number(rect.height) : 0;
        if (!(w >= 16 && w <= 32 && h >= 16 && h <= 32)) continue;
        let btn = null;
        try {
          if (typeof img.closest === 'function') btn = img.closest('button');
        } catch (error) {
          btn = null;
        }
        if (!btn) continue;
        const name = typeof btn.textContent === 'string' ? btn.textContent.trim() : '';
        if (!name) continue;
        return { name: name, avatar: src };
      }
    } catch (error) {
      // DOM 兜底失败忽略
    }
    return null;
  }

  function setAccountProfile(profile) {
    if (!profile) return;
    accountProfile = { name: profile.name || '', avatar: profile.avatar || '' };
    if (lastPage) applyUserProfile(lastPage);
  }

  function loadAccountProfile() {
    try {
      if (typeof fetch !== 'function' || typeof document === 'undefined' || !document || !document.baseURI) return;
      const url = new URL('nightcord-at-25/me', document.baseURI).toString();
      Promise.resolve()
        .then(() => fetch(url, { credentials: 'same-origin' }))
        .then((res) => (res && res.ok ? res.json() : null))
        .then((json) => {
          const fromMe = parseAccountProfile(json);
          if (fromMe) {
            setAccountProfile(fromMe);
            return;
          }
          const fromDom = readDomAccountProfile();
          if (fromDom) setAccountProfile(fromDom);
        })
        .catch(() => {
          const fromDom = readDomAccountProfile();
          if (fromDom) setAccountProfile(fromDom);
        });
    } catch (error) {
      // ignore
    }
  }

  loadAccountProfile();

  /* ---------------- 面板组件 ---------------- */

  function NightcordPanel() {
    const hostRef = React.useRef(null);
    React.useEffect(() => {
      const container = hostRef.current;
      let page = null;
      if (container && NC.page && typeof NC.page.create === 'function') {
        try {
          page = NC.page.create(container, {
            onSend: (text, online) => {
              if (NC.client && typeof NC.client.send === 'function') NC.client.send(text, online ? { online } : undefined);
            },
            onStop: () => {
              if (NC.client && typeof NC.client.stop === 'function') NC.client.stop();
            },
            onBack: () => {
              if (typeof NC.exitToConversation === 'function') NC.exitToConversation();
            },
            onClear: () => {
              if (NC.client && typeof NC.client.clear === 'function') NC.client.clear();
            },
          });
          NC.currentPage = page;
          if (NC.client && typeof NC.client._bind === 'function') {
            NC.client._bind({ page: page, onExit: NC.exitToConversation });
          }
          /* 用户头像/名字：本地覆盖（localStorage nightcord-at-25:user）> DSH 登录账号 > 默认「你」 */
          applyUserProfile(page);
        } catch (error) {
          ncWarn('创建夜聊页面失败', error);
          page = null;
        }
      }
      NC.panelMounted = true;
      return () => {
        NC.panelMounted = false;
        try {
          if (NC.client && typeof NC.client.detach === 'function') NC.client.detach();
        } catch (error) {
          ncWarn('NC.client.detach 失败', error);
        }
        try {
          if (page && typeof page.destroy === 'function') page.destroy();
        } catch (error) {
          ncWarn('销毁夜聊页面失败', error);
        }
        if (NC.currentPage === page) NC.currentPage = null;
      };
    }, []);
    return React.createElement('div', {
      ref: hostRef,
      className: 'nc-mount',
      style: { height: '100%', minHeight: 0 },
    });
  }

  /* ---------------- 注册面板 ---------------- */

  try {
    const ret = slots.inject('main', () => {
      try {
        const disposeEntry = slots.register({ name: 'main', key: 'nightcord' }, NightcordPanel);
        registered = true;
        NC.panelMounted = true;
        return () => {
          registered = false;
          NC.panelMounted = false;
          try {
            if (typeof disposeEntry === 'function') disposeEntry();
          } catch (error) {
            ncWarn('注销夜聊面板失败', error);
          }
        };
      } catch (error) {
        ncWarn('注册夜聊面板失败', error);
        return () => {};
      }
    });
    if (typeof ret === 'function') disposeSlot = ret;
  } catch (error) {
    ncWarn('注册夜聊面板失败', error);
    return () => {};
  }

  /* ---------------- 订阅 ---------------- */

  try {
    if (typeof sessionList.subscribe === 'function') {
      const off = sessionList.subscribe(() => schedule());
      if (typeof off === 'function') offSessions = off;
    }
  } catch (error) {
    ncWarn('订阅 sessions 失败', error);
  }
  try {
    if (typeof panelInfo.subscribe === 'function') {
      const off = panelInfo.subscribe(() => schedule());
      if (typeof off === 'function') offPanel = off;
    }
  } catch (error) {
    ncWarn('订阅 panelInfo 失败', error);
  }

  /* 供页面「返回普通对话」按钮与 T08 调用 */
  const exitToConversation = () => {
    const sid = currentSessionId();
    if (sid) exited.add(sid);
    leaveToConversation();
  };
  NC.exitToConversation = exitToConversation;

  /** 从原生会话页进入夜聊室（清除该会话的 exited 标记；仅 chat 预设会话生效） */
  const enterNightcordRoom = () => {
    const sid = currentSessionId();
    if (!sid) return false;
    if (currentPreset() !== 'chat') return false;
    exited.delete(sid);
    enterPanel();
    return true;
  };
  NC.enterNightcordRoom = enterNightcordRoom;

  /* 原生会话页「进入夜聊室」悬浮按钮（DOM 注入，兼容空白会话/已有会话两种头部形态）
   * 显示条件：有当前会话 + chat 预设 + 当前不在夜聊页；点击清除 exited 标记并进入夜聊页。 */
  const ensureEntryButton = () => {
    if (entryBtn) return entryBtn;
    try {
      if (typeof document === 'undefined' || !document.body || typeof document.createElement !== 'function') return null;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('data-nightcord-entry', 'true');
      btn.textContent = '进入夜聊室';
      btn.style.cssText = [
        'position:fixed', 'top:84px', 'right:24px', 'z-index:60',
        'display:inline-flex', 'align-items:center', 'gap:6px',
        'padding:6px 14px', 'border-radius:999px',
        'border:1px solid rgba(185,167,255,0.55)',
        'background:rgba(50,44,74,0.92)', 'color:#ffffff',
        'font:inherit', 'font-size:13px', 'line-height:1.5',
        'cursor:pointer', 'box-shadow:0 4px 14px rgba(0,0,0,0.25)',
        'white-space:nowrap',
      ].join(';');
      btn.addEventListener('click', () => { enterNightcordRoom(); });
      document.body.appendChild(btn);
      entryBtn = btn;
      return btn;
    } catch (error) {
      return null;
    }
  };

  const updateEntryButton = () => {
    try {
      let visible = false;
      try {
        visible = !!currentSessionId() && currentPreset() === 'chat' && getActivePanel() !== 'nightcord';
      } catch (error) {
        visible = false;
      }
      if (!visible) {
        if (entryBtn) entryBtn.style.display = 'none';
        return;
      }
      const btn = ensureEntryButton();
      if (!btn) return;
      btn.style.display = 'inline-flex';
      if (typeof document !== 'undefined' && document.body && btn.parentElement !== document.body) {
        document.body.appendChild(btn);
      }
    } catch (error) {
      // 入口按钮失败不影响夜聊主流程
    }
  };

  /* 夜聊页样式注入（NIGHTCORD_CSS，构建期内联） */
  disposeCss = injectNightcordCss();

  // 启动时立即评估一次（已在 chat 会话中则直接进入）
  schedule();

  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    try {
      if (typeof offSessions === 'function') offSessions();
    } catch (error) {
      // ignore
    }
    try {
      if (typeof offPanel === 'function') offPanel();
    } catch (error) {
      // ignore
    }
    offSessions = null;
    offPanel = null;
    if (attached) {
      attached = false;
      attachedSessionId = null;
      try {
        if (NC.client && typeof NC.client.detach === 'function') NC.client.detach();
      } catch (error) {
        // ignore
      }
    }
    try {
      if (entryBtn) {
        if (entryBtn.parentElement) entryBtn.remove();
        else if (typeof document !== 'undefined' && document.body && typeof document.body.removeChild === 'function') document.body.removeChild(entryBtn);
      }
    } catch (error) {
      // ignore
    }
    entryBtn = null;
    try {
      if (typeof disposeSlot === 'function') disposeSlot();
    } catch (error) {
      // ignore
    }
    disposeSlot = null;
    try { disposeCss(); } catch (error) { /* ignore */ }
    disposeCss = () => {};
    registered = false;
    NC.panelMounted = false;
    if (NC.exitToConversation === exitToConversation) NC.exitToConversation = undefined;
    if (NC.enterNightcordRoom === enterNightcordRoom) NC.enterNightcordRoom = undefined;
  };
  return cleanup;
}
