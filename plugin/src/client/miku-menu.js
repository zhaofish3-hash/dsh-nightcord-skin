/* miku-menu.js —— 白Miku 桌宠右键菜单 + 运行时设置（v1.2 P2）
 * 与 runtime.js / trigger.js / store-client.js / page.js 共享同一个 IIFE 作用域：
 * 无 import/export、无顶层 document 访问、无轮询定时器。
 * 菜单 DOM 全部用 createElement + textContent + 内联样式构建（不注入 style 标签、不拼接 HTML 字符串）。
 * 任何失败只在菜单状态行提示或告警，不影响皮肤、夜聊室与桌宠本体。
 */

const NC_MENU_ROUTE = 'nightcord-at-25';
const NC_MENU_ONLINE_KEY = 'nightcord-at-25:online';
const NC_MENU_DIAG_KEY = 'white-miku-pet:diag';
const NC_MENU_PET_POS_KEYS = ['white-miku-pet:pos', 'white-miku-pet:pos:nightcord'];
const NC_MENU_SCALE_STEPS = [1, 1.2, 0.8];
const NC_MENU_OPACITY_STEPS = [1, 0.8, 0.6];
const NC_MENU_DEFAULTS = {
  nightcordChat: true,
  whiteMikuPet: true,
  backupOnClear: true,
  mikuAutoMemory: true,
  crisisCare: false,
  mikuModel: '',
  mikuKnowledgeBase: 'Nightcord 夜聊总结',
  petScale: 1,
  petOpacity: 1,
};
const NC_MENU_FALLBACK_CHARS = [
  { id: 'kanade', name: '宵崎奏' },
  { id: 'mafuyu', name: '朝比奈真冬' },
  { id: 'ena', name: '东云绘名' },
  { id: 'mizuki', name: '晓山瑞希' },
];

function ncMenuWarn(message, error) {
  try {
    if (typeof console !== 'undefined' && console.warn) {
      if (error) console.warn('[dsh-skin-nightcord-at-25] ' + message, error);
      else console.warn('[dsh-skin-nightcord-at-25] ' + message);
    }
  } catch (e) {
    // ignore
  }
}

/* ---------------- 纯逻辑（可单测） ---------------- */

function ncMenuCycle(steps, current) {
  const value = Number(current);
  let idx = -1;
  for (let i = 0; i < steps.length; i += 1) {
    if (Math.abs(steps[i] - value) < 1e-6) {
      idx = i;
      break;
    }
  }
  if (idx < 0) return steps[1 % steps.length];
  return steps[(idx + 1) % steps.length];
}

function ncMenuCycleScale(current) {
  return ncMenuCycle(NC_MENU_SCALE_STEPS, current);
}

function ncMenuCycleOpacity(current) {
  return ncMenuCycle(NC_MENU_OPACITY_STEPS, current);
}

function ncMenuNormalizeOnline(list, allIds) {
  const out = [];
  for (let i = 0; i < allIds.length; i += 1) {
    if (Array.isArray(list) && list.indexOf(allIds[i]) >= 0) out.push(allIds[i]);
  }
  return out;
}

function ncMenuToggleOnline(online, id, allIds) {
  const next = Array.isArray(online) ? online.slice() : [];
  const idx = next.indexOf(id);
  if (idx >= 0) next.splice(idx, 1);
  else next.push(id);
  return ncMenuNormalizeOnline(next, allIds);
}

function ncMenuCharacters() {
  try {
    if (typeof NC !== 'undefined' && NC && Array.isArray(NC.CHARACTERS) && NC.CHARACTERS.length > 0) {
      return NC.CHARACTERS.map(function (c) {
        return { id: String(c.id), name: String(c.name || c.id) };
      });
    }
  } catch (e) {
    // ignore
  }
  return NC_MENU_FALLBACK_CHARS.slice();
}

function ncMenuFormatScale(value) {
  const n = Number(value);
  return (Number.isFinite(n) ? n : 1).toFixed(1) + '×';
}

function ncMenuFormatOpacity(value) {
  const n = Number(value);
  const safe = Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : 1;
  return Math.round(safe * 100) + '%';
}

/** 模型标签：优先显示实际运行的模型；保存的新值尚未重建会话时标「待重置」。 */
function ncMenuModelLabel(effective, mikuStatus) {
  const eff = effective || {};
  const st = mikuStatus && typeof mikuStatus === 'object' ? mikuStatus : null;
  const cur = st && st.model && typeof st.model === 'object' ? st.model : null;
  const hasCurrent = !!(cur && typeof cur.provider === 'string' && cur.provider
    && typeof cur.model === 'string' && cur.model);
  if (!hasCurrent) return eff.mikuModel ? String(eff.mikuModel) : '跟随默认';
  const current = cur.provider + ':' + cur.model;
  const want = st && st.pendingModel && typeof st.pendingModel === 'object' ? st.pendingModel : null;
  const hasPending = !!(st.modelPending === true && want
    && typeof want.provider === 'string' && want.provider
    && typeof want.model === 'string' && want.model);
  if (hasPending) return current + ' → ' + want.provider + ':' + want.model + '（待重置）';
  return current;
}

/**
 * 构建菜单四组描述（纯函数，便于单测）。
 * state: { settings, online, diagOn, characters, mikuStatus }
 */
function ncMenuSections(state) {
  const s = state || {};
  const eff = Object.assign({}, NC_MENU_DEFAULTS, s.settings || {});
  const chars = Array.isArray(s.characters) && s.characters.length ? s.characters : ncMenuCharacters();
  const allIds = chars.map(function (c) { return c.id; });
  const online = ncMenuNormalizeOnline(s.online || allIds, allIds);
  const modelLabel = ncMenuModelLabel(eff, s.mikuStatus);
  return [
    {
      id: 'plugin',
      title: '插件开关',
      items: [
        { id: 'toggle:nightcordChat', label: '夜聊室', checked: !!eff.nightcordChat },
        { id: 'toggle:whiteMikuPet', label: '桌宠', checked: !!eff.whiteMikuPet },
        { id: 'toggle:backupOnClear', label: '清空时自动备份', checked: !!eff.backupOnClear },
        { id: 'toggle:mikuAutoMemory', label: '白Miku 自动记忆', checked: !!eff.mikuAutoMemory },
        { id: 'toggle:crisisCare', label: '危机关怀（[CARE]）', checked: !!eff.crisisCare },
      ],
    },
    {
      id: 'online',
      title: '成员在线',
      items: chars.map(function (c) {
        return { id: 'online:' + c.id, label: c.name, checked: online.indexOf(c.id) >= 0 };
      }),
    },
    {
      id: 'miku',
      title: '白Miku 快捷动作',
      items: [
        { id: 'miku:clearSession', label: '清空白Miku 会话', checked: null, hint: true },
        { id: 'miku:summarize', label: '总结本次聊天写入知识库', checked: null, hint: true },
        { id: 'miku:model', label: '模型：' + modelLabel, checked: null, hint: true },
      ],
    },
    {
      id: 'pet',
      title: '桌宠',
      items: [
        { id: 'pet:resetPos', label: '重置位置', checked: null },
        { id: 'pet:scale', label: '缩放：' + ncMenuFormatScale(eff.petScale), checked: null },
        { id: 'pet:opacity', label: '透明度：' + ncMenuFormatOpacity(eff.petOpacity), checked: null },
        { id: 'pet:diag', label: '诊断面板', checked: !!s.diagOn },
      ],
    },
  ];
}

/* ---------------- 本地存储 / 网络 ---------------- */

function ncMenuStorage() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) return window.localStorage;
  } catch (e) {
    // ignore
  }
  try {
    if (typeof localStorage !== 'undefined' && localStorage) return localStorage;
  } catch (e) {
    // ignore
  }
  return null;
}

function ncMenuReadOnline(allIds) {
  const st = ncMenuStorage();
  if (!st) return allIds.slice();
  try {
    const raw = st.getItem(NC_MENU_ONLINE_KEY);
    if (!raw) return allIds.slice();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return allIds.slice();
    return ncMenuNormalizeOnline(parsed, allIds);
  } catch (e) {
    return allIds.slice();
  }
}

function ncMenuWriteOnline(ids, allIds) {
  const st = ncMenuStorage();
  if (!st) return;
  try {
    st.setItem(NC_MENU_ONLINE_KEY, JSON.stringify(ncMenuNormalizeOnline(ids, allIds)));
  } catch (e) {
    // ignore
  }
}

function ncMenuReadDiag() {
  const st = ncMenuStorage();
  if (!st) return false;
  try {
    return st.getItem(NC_MENU_DIAG_KEY) === '1';
  } catch (e) {
    return false;
  }
}

function ncMenuRouteUrl(subPath) {
  try {
    if (typeof document === 'undefined' || !document || typeof document.baseURI !== 'string' || !document.baseURI) {
      return null;
    }
    if (typeof URL !== 'function') return null;
    return new URL(NC_MENU_ROUTE + '/' + String(subPath || ''), document.baseURI).toString();
  } catch (e) {
    return null;
  }
}

function ncMenuSettingsUrl() {
  return ncMenuRouteUrl('settings');
}

function ncMenuPrompt(message, defaultValue) {
  try {
    if (typeof window !== 'undefined' && window && typeof window.prompt === 'function') {
      return window.prompt(message, defaultValue);
    }
  } catch (e) {
    return null;
  }
  try {
    if (typeof prompt === 'function') return prompt(message, defaultValue);
  } catch (e) {
    return null;
  }
  return null;
}

/* ---------------- 桌宠外观即时应用 ---------------- */

function ncMenuPetContainer() {
  try {
    if (typeof document === 'undefined' || typeof document.querySelector !== 'function') return null;
    return document.querySelector('[data-white-miku-pet="true"]');
  } catch (e) {
    return null;
  }
}

/* ---------------- 挂载 ---------------- */

function mountMikuMenu(ctx, require) {
  let disposed = false;
  let menuEl = null;
  let outsideAttached = false;
  let statusText = '';
  let statusTimer = null;
  let settingsState = Object.assign({}, NC_MENU_DEFAULTS);
  let settingsLoaded = false;
  let mikuStatus = null;
  let mikuStatusSeq = 0;
  let onlineState = null;
  let diagOn = ncMenuReadDiag();
  let look = { scale: NC_MENU_DEFAULTS.petScale, opacity: NC_MENU_DEFAULTS.petOpacity };
  let lookObserver = null;
  let lookTimer = null;

  /* ---- 缩放 / 透明度 ---- */

  function cancelLookRetry() {
    if (lookObserver) {
      try { lookObserver.disconnect(); } catch (e) { /* ignore */ }
      lookObserver = null;
    }
    if (lookTimer) {
      try { clearTimeout(lookTimer); } catch (e) { /* ignore */ }
      lookTimer = null;
    }
  }

  function applyLook(scale, opacity) {
    const s = Number(scale);
    const o = Number(opacity);
    const safeScale = Number.isFinite(s) && s > 0 ? s : 1;
    const safeOpacity = Number.isFinite(o) && o > 0 ? Math.max(0.2, Math.min(1, o)) : 1;
    look = { scale: safeScale, opacity: safeOpacity };
    const container = ncMenuPetContainer();
    if (!container) {
      scheduleLookRetry();
      return false;
    }
    try {
      if (container.style) container.style.opacity = String(safeOpacity);
    } catch (e) {
      // ignore
    }
    try {
      let canvas = null;
      if (typeof container.querySelector === 'function') canvas = container.querySelector('canvas[data-pet]');
      if (!canvas && typeof document.querySelector === 'function') canvas = document.querySelector('canvas[data-pet]');
      if (canvas && canvas.style) {
        let appliedScale = false;
        try {
          // 独立 scale 属性与 React 内联 transform 叠加：不影响拖拽（translate 不被缩放）且命中测试走 getBoundingClientRect
          canvas.style.scale = safeScale === 1 ? '' : String(safeScale);
          if (safeScale === 1 || canvas.style.scale === String(safeScale)) appliedScale = true;
        } catch (e) {
          appliedScale = false;
        }
        if (!appliedScale && container.style) {
          // 旧内核降级：容器整体缩放（可能影响拖拽坐标，见汇报）
          container.style.transform = safeScale === 1 ? '' : 'scale(' + safeScale + ')';
          container.style.transformOrigin = 'right bottom';
        }
      }
    } catch (e) {
      // ignore
    }
    cancelLookRetry();
    return true;
  }

  function scheduleLookRetry() {
    if (disposed || lookObserver || lookTimer) return;
    const started = Date.now();
    const tryApply = function () {
      if (disposed) {
        cancelLookRetry();
        return;
      }
      if (!ncMenuPetContainer()) return false;
      const s = look.scale;
      const o = look.opacity;
      cancelLookRetry();
      applyLook(s, o);
      return true;
    };
    try {
      if (typeof MutationObserver === 'function' && typeof document !== 'undefined' && document.body) {
        lookObserver = new MutationObserver(tryApply);
        lookObserver.observe(document.body, { childList: true, subtree: true });
      }
    } catch (e) {
      lookObserver = null;
    }
    try {
      if (typeof setTimeout === 'function') {
        const poll = function () {
          if (disposed) {
            cancelLookRetry();
            return;
          }
          if (tryApply()) return;
          if (Date.now() - started > 2000) {
            cancelLookRetry();
            return;
          }
          lookTimer = setTimeout(poll, 120);
        };
        lookTimer = setTimeout(poll, 120);
      }
    } catch (e) {
      // ignore
    }
  }

  /* ---- 设置读写 ---- */

  function loadSettings() {
    if (typeof fetch !== 'function') return Promise.resolve(false);
    const url = ncMenuSettingsUrl();
    if (!url) return Promise.resolve(false);
    return Promise.resolve()
      .then(function () { return fetch(url, { credentials: 'same-origin' }); })
      .then(function (res) { return res && res.ok ? res.json() : null; })
      .then(function (json) {
        if (disposed || !json || !json.effective || typeof json.effective !== 'object') return false;
        settingsState = Object.assign({}, NC_MENU_DEFAULTS, json.effective);
        settingsLoaded = true;
        applyLook(settingsState.petScale, settingsState.petOpacity);
        return true;
      })
      .catch(function () { return false; });
  }

  function loadMikuStatus() {
    const mySeq = ++mikuStatusSeq;
    if (typeof fetch !== 'function') return Promise.resolve(null);
    const url = ncMenuRouteUrl('miku/status');
    if (!url) return Promise.resolve(null);
    return Promise.resolve()
      .then(function () { return fetch(url, { credentials: 'same-origin' }); })
      .then(function (res) { return res && res.ok ? res.json() : null; })
      .then(function (json) {
        // 只有最新一次请求的结果能写入；慢的旧响应晚到不能把「待重置」盖回旧状态
        if (disposed || mySeq !== mikuStatusSeq) return null;
        if (!json || typeof json !== 'object') {
          mikuStatus = null;
          return null;
        }
        mikuStatus = json;
        return json;
      })
      .catch(function () {
        if (!disposed && mySeq === mikuStatusSeq) mikuStatus = null;
        return null;
      });
  }

  function saveSettings(patch) {
    if (typeof fetch !== 'function') return Promise.reject(new Error('当前环境不支持 fetch'));
    const url = ncMenuSettingsUrl();
    if (!url) return Promise.reject(new Error('无法解析设置接口地址'));
    return Promise.resolve()
      .then(function () {
        return fetch(url, {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(patch),
        });
      })
      .then(function (res) {
        return Promise.resolve(res && typeof res.json === 'function' ? res.json() : null).then(function (json) {
          if (!res || !res.ok || !json || !json.effective || typeof json.effective !== 'object') {
            const message = (json && (json.message || json.error)) || ('HTTP ' + (res ? res.status : '?'));
            throw new Error(message);
          }
          return json;
        });
      });
  }

  function postMikuAction(subPath, body) {
    if (typeof fetch !== 'function') return Promise.reject(new Error('当前环境不支持 fetch'));
    const url = ncMenuRouteUrl(subPath);
    if (!url) return Promise.reject(new Error('无法解析接口地址'));
    return Promise.resolve()
      .then(function () {
        return fetch(url, {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(body || {}),
        });
      })
      .then(function (res) {
        return Promise.resolve(res && typeof res.json === 'function' ? res.json() : null).then(function (json) {
          return { res: res, json: json || {} };
        });
      });
  }

  function ncMenuSessionId() {
    try {
      if (typeof NC !== 'undefined' && NC && NC.client && NC.client.state) {
        const sid = NC.client.state.sessionId;
        if (typeof sid === 'string' && sid) return sid;
      }
    } catch (e) {
      // ignore
    }
    return null;
  }

  /* ---- 菜单 DOM ---- */

  function closeMenu() {
    if (menuEl) {
      try {
        if (typeof menuEl.remove === 'function') menuEl.remove();
        else if (menuEl.parentElement && typeof menuEl.parentElement.removeChild === 'function') {
          menuEl.parentElement.removeChild(menuEl);
        }
      } catch (e) {
        // ignore
      }
    }
    menuEl = null;
    detachOutside();
  }

  function onDocMouseDown(event) {
    if (!menuEl) return;
    const target = event && event.target;
    try {
      if (target && typeof menuEl.contains === 'function' && menuEl.contains(target)) return;
    } catch (e) {
      // ignore
    }
    closeMenu();
  }

  function onDocKeyDown(event) {
    if (!menuEl) return;
    if (event && (event.key === 'Escape' || event.key === 'Esc')) {
      try { if (typeof event.preventDefault === 'function') event.preventDefault(); } catch (e) { /* ignore */ }
      closeMenu();
    }
  }

  function attachOutside() {
    if (outsideAttached) return;
    try {
      if (typeof document === 'undefined' || typeof document.addEventListener !== 'function') return;
      document.addEventListener('mousedown', onDocMouseDown, true);
      document.addEventListener('keydown', onDocKeyDown, true);
      outsideAttached = true;
    } catch (e) {
      outsideAttached = false;
    }
  }

  function detachOutside() {
    if (!outsideAttached) return;
    outsideAttached = false;
    try {
      if (typeof document !== 'undefined' && typeof document.removeEventListener === 'function') {
        document.removeEventListener('mousedown', onDocMouseDown, true);
        document.removeEventListener('keydown', onDocKeyDown, true);
      }
    } catch (e) {
      // ignore
    }
  }

  function setStatus(text, autoClear) {
    statusText = text === undefined || text === null ? '' : String(text);
    if (menuEl) renderMenu();
    if (statusTimer) {
      try { clearTimeout(statusTimer); } catch (e) { /* ignore */ }
      statusTimer = null;
    }
    if (autoClear && typeof setTimeout === 'function') {
      const expected = statusText;
      statusTimer = setTimeout(function () {
        statusTimer = null;
        if (disposed) return;
        if (statusText !== expected) return;
        statusText = '';
        if (menuEl) renderMenu();
      }, 2400);
    }
  }

  function petLookAndSettings(scale, opacity) {
    return saveSettings({ petScale: scale, petOpacity: opacity })
      .then(function (json) {
        if (disposed) return;
        settingsState = Object.assign({}, NC_MENU_DEFAULTS, json.effective);
        applyLook(settingsState.petScale, settingsState.petOpacity);
        statusText = '';
        if (menuEl) renderMenu();
      })
      .catch(function (error) {
        if (disposed) return;
        applyLook(settingsState.petScale, settingsState.petOpacity);
        setStatus('保存失败：' + (error && error.message ? error.message : '未知错误'), true);
      });
  }

  function resetPetPosition() {
    const st = ncMenuStorage();
    if (st) {
      for (let i = 0; i < NC_MENU_PET_POS_KEYS.length; i += 1) {
        try { st.removeItem(NC_MENU_PET_POS_KEYS[i]); } catch (e) { /* ignore */ }
      }
    }
    let dispatched = false;
    try {
      if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
        let evt = null;
        if (typeof Event === 'function') evt = new Event('resize');
        else if (typeof window.Event === 'function') evt = new window.Event('resize');
        if (evt) {
          window.dispatchEvent(evt);
          dispatched = true;
        }
      }
    } catch (e) {
      // ignore
    }
    setStatus(dispatched ? '位置已重置' : '已清除位置记忆（桌宠重载后生效）', true);
  }

  function toggleDiag() {
    const next = !diagOn;
    const st = ncMenuStorage();
    let fn = null;
    try {
      if (typeof window !== 'undefined' && typeof window.__whiteMikuPetDiag === 'function') {
        fn = window.__whiteMikuPetDiag;
      }
    } catch (e) {
      fn = null;
    }
    if (!fn && !st) {
      setStatus('诊断面板不可用', true);
      return;
    }
    if (st) {
      try {
        if (next) st.setItem(NC_MENU_DIAG_KEY, '1');
        else st.removeItem(NC_MENU_DIAG_KEY);
      } catch (e) {
        // ignore
      }
    }
    let actual = next;
    if (fn) {
      try {
        const ret = fn(next);
        if (typeof ret === 'boolean') actual = ret;
      } catch (e) {
        // ignore
      }
    }
    diagOn = actual;
    setStatus(actual ? '诊断面板已开启' : '诊断面板已关闭', true);
  }

  function onItemClick(itemId) {
    const id = String(itemId || '');
    if (id.indexOf('toggle:') === 0) {
      const key = id.slice('toggle:'.length);
      if (!Object.prototype.hasOwnProperty.call(NC_MENU_DEFAULTS, key)) return;
      const next = !settingsState[key];
      const patch = {};
      patch[key] = next;
      statusText = '保存中…';
      renderMenu();
      saveSettings(patch)
        .then(function (json) {
          if (disposed) return;
          settingsState = Object.assign({}, NC_MENU_DEFAULTS, json.effective);
          statusText = '';
          if (key === 'nightcordChat' || key === 'whiteMikuPet') {
            try {
              if (typeof window !== 'undefined' && window.location && typeof window.location.reload === 'function') {
                window.location.reload();
                return;
              }
            } catch (e) {
              // ignore
            }
          }
          if (menuEl) renderMenu();
        })
        .catch(function (error) {
          if (disposed) return;
          setStatus('保存失败：' + (error && error.message ? error.message : '未知错误'), true);
        });
      return;
    }

    if (id.indexOf('online:') === 0) {
      const charId = id.slice('online:'.length);
      const chars = ncMenuCharacters();
      const allIds = chars.map(function (c) { return c.id; });
      const current = onlineState || ncMenuReadOnline(allIds);
      const next = ncMenuToggleOnline(current, charId, allIds);
      let applied = false;
      try {
        if (typeof NC !== 'undefined' && NC && NC.currentPage && typeof NC.currentPage.setOnline === 'function') {
          const result = NC.currentPage.setOnline(next);
          onlineState = Array.isArray(result) ? ncMenuNormalizeOnline(result, allIds) : next;
          applied = true;
        }
      } catch (e) {
        applied = false;
      }
      if (!applied) {
        onlineState = next;
        ncMenuWriteOnline(next, allIds);
      }
      if (menuEl) renderMenu();
      return;
    }

    if (id === 'miku:clearSession') {
      setStatus('正在清空白Miku 会话…', false);
      postMikuAction('miku/reset', {})
        .then(function (out) {
          if (disposed) return;
          const res = out.res;
          const json = out.json || {};
          if (res && res.ok && json.ok !== false) {
            setStatus('已清空白Miku会话', true);
            loadMikuStatus().then(function () { if (!disposed && menuEl) renderMenu(); });
            return;
          }
          const reason = json.message || json.error || ('HTTP ' + (res ? res.status : '?'));
          setStatus('清空失败：' + reason, true);
        })
        .catch(function (error) {
          if (disposed) return;
          setStatus('清空失败：' + (error && error.message ? error.message : '未知错误'), true);
        });
      return;
    }

    if (id === 'miku:summarize') {
      const sid = ncMenuSessionId();
      if (!sid) {
        setStatus('请先进入夜聊室再总结', true);
        return;
      }
      setStatus('正在总结本次聊天…', false);
      postMikuAction('miku/summarize', { sessionId: sid })
        .then(function (out) {
          if (disposed) return;
          const res = out.res;
          const json = out.json || {};
          if (res && res.ok && json.ok) {
            setStatus('已写入知识库「' + (json.base || '') + '」', true);
            return;
          }
          const reason = json.error || json.message || ('HTTP ' + (res ? res.status : '?'));
          setStatus('总结失败：' + reason, true);
        })
        .catch(function (error) {
          if (disposed) return;
          setStatus('总结失败：' + (error && error.message ? error.message : '未知错误'), true);
        });
      return;
    }

    if (id === 'miku:model') {
      const current = settingsState.mikuModel ? String(settingsState.mikuModel) : '';
      const value = ncMenuPrompt('白Miku 模型（provider:model，留空=跟随默认）', current);
      if (value === null || value === undefined) return;
      const trimmed = String(value).trim();
      statusText = '保存中…';
      if (menuEl) renderMenu();
      saveSettings({ mikuModel: trimmed })
        .then(function (json) {
          if (disposed) return;
          settingsState = Object.assign({}, NC_MENU_DEFAULTS, json.effective);
          setStatus('模型已保存；清空白Miku 会话或重载插件后生效', true);
          loadMikuStatus().then(function () { if (!disposed && menuEl) renderMenu(); });
        })
        .catch(function (error) {
          if (disposed) return;
          setStatus('保存失败：' + (error && error.message ? error.message : '未知错误'), true);
        });
      return;
    }

    if (id.indexOf('miku:') === 0) {
      setStatus('未知的白Miku 操作', true);
      return;
    }

    if (id === 'pet:resetPos') {
      resetPetPosition();
      return;
    }
    if (id === 'pet:scale') {
      const next = ncMenuCycleScale(settingsState.petScale);
      petLookAndSettings(next, settingsState.petOpacity);
      return;
    }
    if (id === 'pet:opacity') {
      const next = ncMenuCycleOpacity(settingsState.petOpacity);
      petLookAndSettings(settingsState.petScale, next);
      return;
    }
    if (id === 'pet:diag') {
      toggleDiag();
    }
  }

  function renderMenu() {
    if (!menuEl) return;
    try {
      while (menuEl.firstChild && typeof menuEl.removeChild === 'function') {
        menuEl.removeChild(menuEl.firstChild);
      }
    } catch (e) {
      // ignore
    }
    const sections = ncMenuSections({
      settings: settingsState,
      online: onlineState,
      diagOn: diagOn,
      characters: ncMenuCharacters(),
      mikuStatus: mikuStatus,
    });
    for (let s = 0; s < sections.length; s += 1) {
      const section = sections[s];
      const header = document.createElement('div');
      header.textContent = section.title;
      header.style.cssText = 'padding:6px 10px 3px;font-size:11px;line-height:1.4;color:#b9b2d6;letter-spacing:0.04em;';
      menuEl.appendChild(header);
      for (let i = 0; i < section.items.length; i += 1) {
        const item = section.items[i];
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('data-nc-menu-item', item.id);
        btn.setAttribute('role', 'menuitem');
        let mark = '';
        if (item.checked === true) mark = '✓ ';
        else if (item.checked === false) mark = '○ ';
        btn.textContent = mark + item.label;
        btn.style.cssText = [
          'display:block', 'width:100%', 'box-sizing:border-box',
          'padding:6px 10px', 'border:0', 'border-radius:6px',
          'background:transparent', 'color:#f3f0ff',
          'font:inherit', 'font-size:13px', 'line-height:1.45',
          'text-align:left', 'cursor:pointer', 'white-space:nowrap',
        ].join(';');
        const highlight = function () { try { btn.style.background = 'rgba(201,184,255,0.18)'; } catch (e) { /* ignore */ } };
        const unhighlight = function () { try { btn.style.background = 'transparent'; } catch (e) { /* ignore */ } };
        if (typeof btn.addEventListener === 'function') {
          btn.addEventListener('click', function () { onItemClick(item.id); });
          btn.addEventListener('mouseenter', highlight);
          btn.addEventListener('mouseleave', unhighlight);
        }
        menuEl.appendChild(btn);
      }
    }
    if (statusText) {
      const status = document.createElement('div');
      status.setAttribute('data-nc-menu-status', 'true');
      status.textContent = statusText;
      status.style.cssText = 'margin:6px 4px 2px;padding:6px 8px;border-top:1px solid rgba(201,184,255,0.18);font-size:12px;line-height:1.4;color:#c9b8ff;white-space:normal;';
      menuEl.appendChild(status);
    }
  }

  function positionMenu(menu, x, y) {
    let vw = 1024;
    let vh = 768;
    try {
      if (typeof window !== 'undefined') {
        if (Number(window.innerWidth) > 0) vw = Number(window.innerWidth);
        if (Number(window.innerHeight) > 0) vh = Number(window.innerHeight);
      }
    } catch (e) {
      // ignore
    }
    let w = 248;
    let h = 420;
    try {
      if (typeof menu.getBoundingClientRect === 'function') {
        const rect = menu.getBoundingClientRect();
        if (rect && rect.width > 0) w = rect.width;
        if (rect && rect.height > 0) h = rect.height;
      } else {
        if (menu.offsetWidth) w = menu.offsetWidth;
        if (menu.offsetHeight) h = menu.offsetHeight;
      }
    } catch (e) {
      // ignore
    }
    const px = Number(x);
    const py = Number(y);
    const left = Math.max(8, Math.min(Number.isFinite(px) ? px : 0, Math.max(8, vw - w - 8)));
    const top = Math.max(8, Math.min(Number.isFinite(py) ? py : 0, Math.max(8, vh - h - 8)));
    try {
      menu.style.left = left + 'px';
      menu.style.top = top + 'px';
    } catch (e) {
      // ignore
    }
  }

  function buildMenu(x, y) {
    const menu = document.createElement('div');
    menu.setAttribute('data-nc-miku-menu', 'true');
    menu.setAttribute('role', 'menu');
    menu.style.cssText = [
      'position:fixed', 'left:0', 'top:0', 'z-index:10050',
      'min-width:224px', 'max-width:300px',
      'padding:6px', 'border-radius:10px',
      'border:1px solid rgba(201,184,255,0.32)',
      'background:rgba(38,32,56,0.97)',
      'box-shadow:0 10px 30px rgba(0,0,0,0.42)',
      'font:13px/1.45 "Microsoft YaHei","PingFang SC","Segoe UI",system-ui,sans-serif',
      'color:#f3f0ff', 'user-select:none',
    ].join(';');
    document.body.appendChild(menu);
    menuEl = menu;
    renderMenu();
    positionMenu(menu, x, y);
  }

  function openMenu(x, y) {
    if (disposed) return;
    const chars = ncMenuCharacters();
    const allIds = chars.map(function (c) { return c.id; });
    onlineState = ncMenuReadOnline(allIds);
    diagOn = ncMenuReadDiag();
    statusText = '';
    if (statusTimer) {
      try { clearTimeout(statusTimer); } catch (e) { /* ignore */ }
      statusTimer = null;
    }
    closeMenu();
    buildMenu(x, y);
    attachOutside();
    loadSettings().then(function (ok) {
      if (disposed || !ok || !menuEl) return;
      renderMenu();
      positionMenu(menuEl, x, y);
    });
    loadMikuStatus().then(function () {
      if (disposed || !menuEl) return;
      renderMenu();
      positionMenu(menuEl, x, y);
    });
  }

  function isPetHit(event) {
    const x = event && typeof event.clientX === 'number' ? event.clientX : null;
    const y = event && typeof event.clientY === 'number' ? event.clientY : null;
    try {
      if (typeof window !== 'undefined' && x !== null && y !== null) {
        const pet = window.__whiteMikuPet;
        if (pet && typeof pet.hitTest === 'function') {
          // 有 alpha 命中测试时以它为准：透明区域穿透，不弹菜单
          return !!pet.hitTest(x, y);
        }
      }
    } catch (e) {
      // 命中测试异常时退回 DOM 判断
    }
    try {
      const target = event && event.target;
      if (!target || typeof target.getAttribute !== 'function') return false;
      if (target.getAttribute('data-pet') === 'true') return true;
      if (typeof target.closest === 'function') {
        const container = target.closest('[data-white-miku-pet]');
        if (container && typeof container.getAttribute === 'function') {
          return container.getAttribute('data-white-miku-pet') === 'true';
        }
      }
    } catch (e) {
      // ignore
    }
    return false;
  }

  function onContextMenu(event) {
    if (disposed) return;
    if (!isPetHit(event)) return;
    try {
      if (typeof event.preventDefault === 'function') event.preventDefault();
    } catch (e) {
      // ignore
    }
    openMenu(event.clientX, event.clientY);
  }

  const dispose = function () {
    if (disposed) return;
    disposed = true;
    if (statusTimer) {
      try { clearTimeout(statusTimer); } catch (e) { /* ignore */ }
      statusTimer = null;
    }
    try { closeMenu(); } catch (e) { /* ignore */ }
    try { cancelLookRetry(); } catch (e) { /* ignore */ }
    try {
      if (typeof document !== 'undefined' && typeof document.removeEventListener === 'function') {
        document.removeEventListener('contextmenu', onContextMenu, true);
      }
    } catch (e) {
      // ignore
    }
  };

  try {
    if (
      typeof document === 'undefined'
      || !document
      || typeof document.createElement !== 'function'
      || typeof document.addEventListener !== 'function'
      || !document.body
    ) {
      return dispose;
    }
    document.addEventListener('contextmenu', onContextMenu, true);
    // 挂载时读取设置并应用桌宠缩放/透明度；桌宠 DOM 可能晚于插件出现，拿不到会短暂重试（约 2s）
    if (typeof fetch === 'function' && typeof document.baseURI === 'string' && document.baseURI) {
      loadSettings().then(function (ok) {
        if (!ok && !disposed) applyLook(NC_MENU_DEFAULTS.petScale, NC_MENU_DEFAULTS.petOpacity);
      });
    } else {
      applyLook(NC_MENU_DEFAULTS.petScale, NC_MENU_DEFAULTS.petOpacity);
    }
  } catch (error) {
    ncMenuWarn('右键菜单初始化失败', error);
    dispose();
  }
  return dispose;
}

if (typeof NC !== 'undefined' && NC) {
  NC.menu = {
    mount: mountMikuMenu,
    cycleScale: ncMenuCycleScale,
    cycleOpacity: ncMenuCycleOpacity,
    toggleOnline: ncMenuToggleOnline,
    normalizeOnline: ncMenuNormalizeOnline,
    sections: ncMenuSections,
    defaults: NC_MENU_DEFAULTS,
  };
}
