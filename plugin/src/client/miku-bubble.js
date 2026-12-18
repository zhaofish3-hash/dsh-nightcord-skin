/* miku-bubble.js —— 白Miku 桌宠气泡（说话气泡 + 独立输入气泡 + 通道 SSE，v1.2 P3）
 * 与 runtime.js / trigger.js / store-client.js / page.js / miku-menu.js 共享同一个 IIFE 作用域：
 * 无 import/export、无顶层 document/window 访问、无 HTML 字符串拼接。
 * 消息走 SSE；另有一个 250ms 自调度的 setTimeout，用来跟随桌宠位置、检测会话切换并补触发重连。
 * 所有请求 URL 相对 document.baseURI 构造；气泡 DOM 全部用 createElement + textContent + 内联样式构建。
 * 任何失败只告警或在输入气泡内提示，不影响皮肤、夜聊室与桌宠本体。
 *
 * 对 P4/P5 暴露：
 *   NC.mikuBubble = { mount(ctx, opts?), destroy(), say(text, opts?), ask(text?), setThinking(bool), isOpen(), speechDuration(text) }
 *   同时挂到 window.__ncMikuBubble 便于调试。
 * 协议（与宿主 /nightcord-at-25/miku/* 对应）：
 *   SSE 事件 miku-say   { text, kind: 'public'|'private', at, pending?: boolean }
 *   SSE 事件 miku-state { thinking: boolean }
 *   POST /miku/say body { sessionId, text } → 202 成功 / 501 白Miku agent 待 P4 接入 / 400 参数非法
 */

const NC_BUBBLE_ROUTE = 'nightcord-at-25';
const NC_BUBBLE_Z_SPEECH = 10040;
const NC_BUBBLE_Z_ASK = 10045;
const NC_BUBBLE_SPEECH_BASE_MS = 2600;
const NC_BUBBLE_SPEECH_PER_CHAR_MS = 60;
const NC_BUBBLE_SPEECH_MAX_MS = 12000;
const NC_BUBBLE_POLL_MS = 250;
const NC_BUBBLE_DRAG_THRESHOLD = 6;
const NC_BUBBLE_SSE_RETRY_DELAYS = [500, 1000, 2000, 4000, 8000, 16000, 30000];
const NC_BUBBLE_MAX_TEXT = 2000;
const NC_BUBBLE_THINKING_TEXT = '…';
const NC_BUBBLE_HINT_PENDING = '白Miku 还没接入（P4）';
const NC_BUBBLE_HINT_NO_SESSION = '会话还没就绪，先进入夜聊室再试';
const NC_BUBBLE_HINT_FAILED = '发送失败，请稍后再试';
const NC_BUBBLE_HINT_UNAVAILABLE = '白Miku 暂时没接上，请稍后再试';
const NC_BUBBLE_HINT_RECONNECTING = '连接中断，正在重连…请稍后再发送';

let ncBubbleState = null;

function ncBubbleWarn(message, error) {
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

function ncBubbleSpeechDuration(text) {
  const len = String(text === null || text === undefined ? '' : text).length;
  return Math.min(NC_BUBBLE_SPEECH_MAX_MS, NC_BUBBLE_SPEECH_BASE_MS + NC_BUBBLE_SPEECH_PER_CHAR_MS * len);
}

function ncBubbleParseSseBlock(raw) {
  const lines = String(raw).split('\n');
  let eventName = 'message';
  const dataLines = [];
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (!line || line.charAt(0) === ':') continue;
    const colon = line.indexOf(':');
    const field = colon < 0 ? line : line.slice(0, colon);
    let value = colon < 0 ? '' : line.slice(colon + 1);
    if (value.charAt(0) === ' ') value = value.slice(1);
    if (field === 'event') eventName = value;
    else if (field === 'data') dataLines.push(value);
  }
  if (dataLines.length === 0) return null;
  let data = null;
  try {
    data = JSON.parse(dataLines.join('\n'));
  } catch (err) {
    ncBubbleWarn('白Miku SSE 事件解析失败', err);
    return null;
  }
  return { event: eventName, data: data };
}

/* ---------------- 挂载 ---------------- */

function mountMikuBubble(ctx, opts) {
  const o = opts && typeof opts === 'object' ? opts : {};
  const doc = (typeof document !== 'undefined' && document) ? document : null;
  if (
    !doc
    || typeof doc.createElement !== 'function'
    || typeof doc.addEventListener !== 'function'
    || !doc.body
  ) {
    return function () {};
  }
  const win = (typeof window !== 'undefined' && window && typeof window.addEventListener === 'function')
    ? window
    : null;
  const pointerTarget = win || doc;

  if (ncBubbleState) {
    try { ncBubbleState.dispose(); } catch (e) { /* ignore */ }
    ncBubbleState = null;
  }

  const st = {
    disposed: false,
    opts: o,
    bubbleEl: null,
    askEl: null,
    askInput: null,
    askSendBtn: null,
    askHintEl: null,
    askOpen: false,
    composing: false,
    sending: false,
    thinking: false,
    current: null,
    queue: [],
    speechTimer: null,
    pollTimer: null,
    sse: null,
    sseGen: 0,
    sseRetries: 0,
    sseRetryTimer: null,
    sseSid: null,
    lastRectKey: '',
    press: null,
  };

  /* ---- 工具 ---- */

  function removeNode(el) {
    try {
      if (!el) return;
      if (typeof el.remove === 'function') el.remove();
      else if (el.parentElement && typeof el.parentElement.removeChild === 'function') {
        el.parentElement.removeChild(el);
      }
    } catch (e) {
      // ignore
    }
  }

  function clamp(value, min, max) {
    const hi = Math.max(min, max);
    return Math.max(min, Math.min(value, hi));
  }

  function bubbleUrl(path, params) {
    try {
      if (typeof doc.baseURI !== 'string' || !doc.baseURI) return null;
      if (typeof URL !== 'function') return null;
      const url = new URL(NC_BUBBLE_ROUTE + '/' + path, doc.baseURI);
      if (params) {
        for (const key in params) {
          if (!Object.prototype.hasOwnProperty.call(params, key)) continue;
          const value = params[key];
          if (value === undefined || value === null || value === '') continue;
          url.searchParams.set(key, String(value));
        }
      }
      return url.toString();
    } catch (e) {
      return null;
    }
  }

  function currentSessionId() {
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

  function viewportSize() {
    let vw = 1024;
    let vh = 768;
    try {
      if (win) {
        if (Number(win.innerWidth) > 0) vw = Number(win.innerWidth);
        if (Number(win.innerHeight) > 0) vh = Number(win.innerHeight);
      }
    } catch (e) {
      // ignore
    }
    return { w: vw, h: vh };
  }

  function isPetHit(x, y, target) {
    try {
      if (win && win.__whiteMikuPet && typeof win.__whiteMikuPet.hitTest === 'function') {
        return !!win.__whiteMikuPet.hitTest(x, y);
      }
    } catch (e) {
      // 命中测试异常时退回 DOM 判断
    }
    try {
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

  /* ---- 桌宠矩形与气泡定位 ---- */

  function petRect() {
    try {
      if (typeof doc.querySelector !== 'function') return null;
      let el = null;
      try { el = doc.querySelector('[data-white-miku-pet="true"] canvas[data-pet]'); } catch (e) { el = null; }
      if (!el) { try { el = doc.querySelector('canvas[data-pet]'); } catch (e) { el = null; } }
      if (el && typeof el.getBoundingClientRect === 'function') {
        const r = el.getBoundingClientRect();
        if (r && r.width > 0 && r.height > 0) return r;
      }
      const container = doc.querySelector('[data-white-miku-pet="true"]');
      if (container && typeof container.getBoundingClientRect === 'function') {
        const cr = container.getBoundingClientRect();
        const vp = viewportSize();
        // 容器在 PetView 里是整视口包裹层，整视口尺寸时不能当桌宠矩形
        if (cr && cr.width > 0 && cr.height > 0 && (cr.width < vp.w * 0.9 || cr.height < vp.h * 0.9)) {
          return cr;
        }
      }
    } catch (e) {
      // ignore
    }
    return null;
  }

  function measure(el) {
    let w = 0;
    let h = 0;
    try {
      if (typeof el.getBoundingClientRect === 'function') {
        const r = el.getBoundingClientRect();
        if (r && r.width > 0) w = r.width;
        if (r && r.height > 0) h = r.height;
      }
      if (!w && el.offsetWidth) w = el.offsetWidth;
      if (!h && el.offsetHeight) h = el.offsetHeight;
    } catch (e) {
      // ignore
    }
    return { w: w, h: h };
  }

  function positionPetNodes() {
    if (st.disposed) return;
    const rect = petRect();
    const vp = viewportSize();
    if (!rect) {
      if (st.bubbleEl) st.bubbleEl.style.display = 'none';
      if (st.askEl) st.askEl.style.display = 'none';
      return;
    }
    const centerX = rect.left + rect.width / 2;
    let bottomLimit = rect.top - 8;

    if (st.askEl) {
      const ar = measure(st.askEl);
      const aLeft = clamp(centerX - ar.w / 2, 8, Math.max(8, vp.w - ar.w - 8));
      const aTop = clamp(bottomLimit - ar.h, 8, Math.max(8, vp.h - ar.h - 8));
      st.askEl.style.display = '';
      st.askEl.style.left = aLeft + 'px';
      st.askEl.style.top = aTop + 'px';
      bottomLimit = Math.min(bottomLimit, aTop - 8);
    }

    if (st.bubbleEl) {
      const br = measure(st.bubbleEl);
      const bLeft = clamp(centerX - br.w / 2, 8, Math.max(8, vp.w - br.w - 8));
      const bTop = clamp(bottomLimit - br.h, 8, Math.max(8, vp.h - br.h - 8));
      st.bubbleEl.style.display = '';
      st.bubbleEl.style.left = bLeft + 'px';
      st.bubbleEl.style.top = bTop + 'px';
    }
  }

  /* ---- 说话气泡 ---- */

  function clearSpeechTimer() {
    if (st.speechTimer !== null) {
      try { clearTimeout(st.speechTimer); } catch (e) { /* ignore */ }
      st.speechTimer = null;
    }
  }

  function ensureBubbleEl() {
    if (st.bubbleEl) return st.bubbleEl;
    let el = null;
    try {
      el = doc.createElement('div');
      el.className = 'nc-miku-bubble';
      el.setAttribute('data-nc-miku-bubble', 'true');
      el.style.cssText = [
        'position:fixed', 'left:0', 'top:0', 'z-index:' + NC_BUBBLE_Z_SPEECH,
        'max-width:260px', 'box-sizing:border-box',
        'padding:8px 12px', 'border-radius:12px',
        'border:1px solid rgba(201,184,255,0.34)',
        'background:rgba(38,32,56,0.96)', 'color:#f3f0ff',
        'box-shadow:0 8px 24px rgba(0,0,0,0.38)',
        'font:13px/1.5 "Microsoft YaHei","PingFang SC","Segoe UI",system-ui,sans-serif',
        'white-space:pre-wrap', 'word-break:break-word', 'overflow-wrap:anywhere',
        'pointer-events:none', 'user-select:none',
      ].join(';');
      doc.body.appendChild(el);
      st.bubbleEl = el;
    } catch (e) {
      ncBubbleWarn('创建说话气泡失败', e);
      return null;
    }
    return st.bubbleEl;
  }

  function removeBubble() {
    if (!st.bubbleEl) return;
    removeNode(st.bubbleEl);
    st.bubbleEl = null;
  }

  function renderSpeech() {
    if (st.disposed) return;
    const item = st.current;
    if (!item && !st.thinking) {
      removeBubble();
      return;
    }
    const el = ensureBubbleEl();
    if (!el) return;
    if (item) {
      el.textContent = item.text;
      el.className = item.system ? 'nc-miku-bubble nc-miku-bubble-sys' : 'nc-miku-bubble';
      el.setAttribute('data-nc-miku-bubble-kind', item.kind || 'private');
      if (item.system) el.setAttribute('data-nc-miku-bubble-sys', 'true');
      else el.removeAttribute('data-nc-miku-bubble-sys');
      el.style.color = item.system ? '#b9b2d6' : '#f3f0ff';
      el.style.fontStyle = item.system ? 'italic' : 'normal';
      el.style.background = item.system ? 'rgba(30,26,46,0.92)' : 'rgba(38,32,56,0.96)';
    } else {
      el.textContent = NC_BUBBLE_THINKING_TEXT;
      el.className = 'nc-miku-bubble nc-miku-bubble-thinking';
      el.removeAttribute('data-nc-miku-bubble-kind');
      el.removeAttribute('data-nc-miku-bubble-sys');
      el.style.color = '#b9b2d6';
      el.style.fontStyle = 'normal';
      el.style.background = 'rgba(38,32,56,0.96)';
    }
    el.style.display = '';
    positionPetNodes();
  }

  function showNextSpeech() {
    if (st.disposed) return;
    clearSpeechTimer();
    if (st.queue.length === 0) {
      st.current = null;
      renderSpeech();
      return;
    }
    const item = st.queue.shift();
    st.current = item;
    renderSpeech();
    if (typeof setTimeout === 'function') {
      st.speechTimer = setTimeout(function () {
        st.speechTimer = null;
        if (st.disposed) return;
        st.current = null;
        showNextSpeech();
      }, item.duration);
    }
  }

  function say(text, sayOpts) {
    if (st.disposed) return false;
    const clean = String(text === null || text === undefined ? '' : text).trim();
    if (!clean) return false;
    const s = sayOpts && typeof sayOpts === 'object' ? sayOpts : {};
    const duration = Number(s.duration);
    const item = {
      text: clean,
      system: !!(s.system || s.pending === true),
      kind: s.kind === 'public' ? 'public' : 'private',
      duration: Number.isFinite(duration) && duration > 0 ? duration : ncBubbleSpeechDuration(clean),
    };
    if (s.replace === true) {
      clearSpeechTimer();
      st.current = null;
      st.queue.length = 0;
      st.queue.push(item);
      showNextSpeech();
      return true;
    }
    st.queue.push(item);
    if (!st.current) showNextSpeech();
    return true;
  }

  function setThinking(value) {
    if (st.disposed) return;
    const next = !!value;
    if (st.thinking === next) return;
    st.thinking = next;
    renderSpeech();
  }

  /* ---- 独立输入气泡 ---- */

  function showHint(text) {
    if (!st.askHintEl) return;
    const clean = text === null || text === undefined ? '' : String(text);
    st.askHintEl.textContent = clean;
    st.askHintEl.style.display = clean ? '' : 'none';
  }

  function updateAskControls() {
    if (st.askSendBtn) {
      try { st.askSendBtn.disabled = !!st.sending; } catch (e) { /* ignore */ }
    }
  }

  function focusAsk() {
    try {
      if (st.askInput && typeof st.askInput.focus === 'function') st.askInput.focus();
    } catch (e) {
      // ignore
    }
  }

  function submitAsk() {
    if (st.disposed || !st.askInput) return;
    const text = String(st.askInput.value === null || st.askInput.value === undefined ? '' : st.askInput.value).trim();
    if (!text) return;
    sendAskText(text);
  }

  function sendAskText(text) {
    let clean = String(text === null || text === undefined ? '' : text).trim();
    if (!clean) return Promise.resolve({ ok: false, status: 0, error: 'empty' });
    if (clean.length > NC_BUBBLE_MAX_TEXT) clean = clean.slice(0, NC_BUBBLE_MAX_TEXT);
    if (st.disposed) return Promise.resolve({ ok: false, status: 0, error: 'disposed' });
    const url = bubbleUrl('miku/say');
    if (!url || typeof fetch !== 'function') {
      showHint(NC_BUBBLE_HINT_FAILED);
      return Promise.resolve({ ok: false, status: 0, error: 'unavailable' });
    }
    const sid = currentSessionId();
    if (!sid) {
      showHint(NC_BUBBLE_HINT_NO_SESSION);
      return Promise.resolve({ ok: false, status: 0, error: 'no_session' });
    }
    // 没有活着的 SSE 订阅时，服务端 202 入队的回复没有通道可送；先别发，等自动重连
    if (!st.sse || !st.sse.reader || st.sse.sid !== sid) {
      showHint(NC_BUBBLE_HINT_RECONNECTING);
      return Promise.resolve({ ok: false, status: 0, error: 'sse_unavailable' });
    }
    const body = { sessionId: sid, text: clean };
    const sendSid = sid;
    const draft = st.askInput ? st.askInput.value : null;
    showHint('');
    st.sending = true;
    updateAskControls();
    const init = {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify(body),
    };
    return Promise.resolve()
      .then(function () { return fetch(url, init); })
      .then(function (res) {
        return Promise.resolve()
          .then(function () { return res && typeof res.json === 'function' ? res.json() : null; })
          .catch(function () { return null; })
          .then(function (data) {
            st.sending = false;
            if (st.disposed) return { ok: false, status: res ? res.status : 0, data: data };
            updateAskControls();
            // 会话已经切走：旧会话的响应不得清掉新会话草稿、改新会话提示或思考态
            if (currentSessionId() !== sendSid) {
              return res && res.ok
                ? { ok: true, status: res.status, data: data, stale: true }
                : { ok: false, status: res ? res.status : 0, data: data, stale: true };
            }
            if (res && res.ok) {
              if (st.askInput && st.askInput.value === draft) st.askInput.value = '';
              if (st.sse && st.sse.reader && st.sse.sid === sendSid) {
                showHint('');
                // 202 只表示入队；思考态由服务端的 miku-state(thinking) 事件驱动，
                // 这样总结空记录等没有 miku-state 的早退路径不会留下永久「…」
              } else {
                // 响应回来时连接恰好断了：不要留下永远转圈的「…」
                showHint(NC_BUBBLE_HINT_RECONNECTING);
                setThinking(false);
              }
              return { ok: true, status: res.status, data: data };
            }
            const status = res ? res.status : 0;
            if (status === 501) showHint(NC_BUBBLE_HINT_PENDING);
            else if (status === 503) {
              const msg = data && typeof data.message === 'string' && data.message ? data.message : NC_BUBBLE_HINT_UNAVAILABLE;
              showHint(msg);
            } else if (status === 400) showHint(NC_BUBBLE_HINT_NO_SESSION);
            else showHint(NC_BUBBLE_HINT_FAILED);
            return { ok: false, status: status, data: data };
          });
      })
      .catch(function () {
        st.sending = false;
        if (st.disposed) return { ok: false, status: 0, error: 'network' };
        updateAskControls();
        if (currentSessionId() !== sendSid) return { ok: false, status: 0, error: 'network', stale: true };
        showHint(NC_BUBBLE_HINT_FAILED);
        return { ok: false, status: 0, error: 'network' };
      });
  }

  function onAskKeyDown(event) {
    if (!event) return;
    const isEnter = event.key === 'Enter' || event.keyCode === 13 || event.which === 13;
    if (!isEnter) return;
    if (st.composing || event.isComposing || event.keyCode === 229 || event.which === 229) return;
    if (event.shiftKey) return;
    if (typeof event.preventDefault === 'function') event.preventDefault();
    submitAsk();
  }

  function ensureAskEl() {
    if (st.askEl) return st.askEl;
    let wrap = null;
    try {
      wrap = doc.createElement('div');
      wrap.className = 'nc-miku-ask';
      wrap.setAttribute('data-nc-miku-ask', 'true');
      wrap.style.cssText = [
        'position:fixed', 'left:0', 'top:0', 'z-index:' + NC_BUBBLE_Z_ASK,
        'width:260px', 'max-width:calc(100vw - 16px)', 'box-sizing:border-box',
        'padding:8px', 'border-radius:12px',
        'border:1px solid rgba(201,184,255,0.34)',
        'background:rgba(38,32,56,0.97)',
        'box-shadow:0 10px 30px rgba(0,0,0,0.42)',
        'font:13px/1.45 "Microsoft YaHei","PingFang SC","Segoe UI",system-ui,sans-serif',
        'color:#f3f0ff', 'pointer-events:auto',
      ].join(';');

      const input = doc.createElement('textarea');
      input.className = 'nc-miku-ask-input';
      input.setAttribute('data-nc-miku-ask-input', 'true');
      input.setAttribute('rows', '2');
      input.setAttribute('maxlength', String(NC_BUBBLE_MAX_TEXT));
      input.setAttribute('placeholder', '和白Miku说点什么…');
      input.style.cssText = [
        'display:block', 'width:100%', 'box-sizing:border-box',
        'resize:none', 'min-height:48px', 'max-height:120px',
        'padding:6px 8px', 'border-radius:8px',
        'border:1px solid rgba(201,184,255,0.28)',
        'background:rgba(24,20,38,0.9)', 'color:#f3f0ff',
        'font:inherit', 'outline:none',
      ].join(';');

      const btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'nc-miku-ask-send';
      btn.setAttribute('data-nc-miku-ask-send', 'true');
      btn.textContent = '发送';
      btn.style.cssText = [
        'display:block', 'margin:6px 0 0 auto',
        'padding:4px 12px', 'border:0', 'border-radius:7px',
        'background:#8f7ad6', 'color:#ffffff',
        'font:inherit', 'font-size:12px', 'cursor:pointer',
      ].join(';');

      const hint = doc.createElement('div');
      hint.className = 'nc-miku-ask-hint';
      hint.setAttribute('data-nc-miku-ask-hint', 'true');
      hint.style.cssText = 'margin-top:6px;font-size:12px;line-height:1.4;color:#b9b2d6;font-style:italic;display:none;';

      if (typeof input.addEventListener === 'function') {
        input.addEventListener('keydown', onAskKeyDown);
        input.addEventListener('compositionstart', function () { st.composing = true; });
        input.addEventListener('compositionend', function () { st.composing = false; });
      }
      if (typeof btn.addEventListener === 'function') {
        btn.addEventListener('click', function () { submitAsk(); });
      }

      wrap.appendChild(input);
      wrap.appendChild(btn);
      wrap.appendChild(hint);
      doc.body.appendChild(wrap);

      st.askEl = wrap;
      st.askInput = input;
      st.askSendBtn = btn;
      st.askHintEl = hint;
    } catch (e) {
      ncBubbleWarn('创建输入气泡失败', e);
      if (wrap) removeNode(wrap);
      return null;
    }
    return st.askEl;
  }

  function openAsk() {
    if (st.disposed) return false;
    if (st.askOpen) {
      focusAsk();
      return true;
    }
    if (!ensureAskEl()) return false;
    st.askOpen = true;
    showHint('');
    // 打开输入气泡时就给出真实连接状态，不要等用户敲完再拒绝
    if (!currentSessionId()) showHint(NC_BUBBLE_HINT_NO_SESSION);
    else if (!st.sse || !st.sse.reader) showHint(NC_BUBBLE_HINT_RECONNECTING);
    updateAskControls();
    positionPetNodes();
    focusAsk();
    return true;
  }

  function closeAsk() {
    if (!st.askOpen && !st.askEl) return;
    st.askOpen = false;
    st.composing = false;
    st.sending = false;
    if (st.askEl) {
      removeNode(st.askEl);
      st.askEl = null;
      st.askInput = null;
      st.askSendBtn = null;
      st.askHintEl = null;
    }
    positionPetNodes();
  }

  /* ---- 桌宠单击（短按未移动）打开输入气泡 ---- */

  function onPointerDown(event) {
    if (st.disposed || !event) return;
    if (event.button !== undefined && event.button !== null && event.button !== 0) return;
    const target = event.target;
    if (st.askEl && target && typeof st.askEl.contains === 'function' && st.askEl.contains(target)) return;
    const x = Number(event.clientX);
    const y = Number(event.clientY);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    const pet = isPetHit(x, y, target);
    if (st.askOpen && !pet) closeAsk();
    st.press = { x: x, y: y, id: event.pointerId, pet: pet };
  }

  function onPointerUp(event) {
    if (st.disposed || !event) return;
    const press = st.press;
    if (!press) return;
    if (
      event.pointerId !== undefined
      && press.id !== undefined
      && event.pointerId !== press.id
    ) return;
    st.press = null;
    if (!press.pet) return;
    const x = Number(event.clientX);
    const y = Number(event.clientY);
    if (Number.isFinite(x) && Number.isFinite(y)) {
      const dx = x - press.x;
      const dy = y - press.y;
      if (Math.sqrt(dx * dx + dy * dy) >= NC_BUBBLE_DRAG_THRESHOLD) return;
    }
    openAsk();
  }

  function onPointerCancel() {
    st.press = null;
  }

  function onKeyDown(event) {
    if (st.disposed || !event) return;
    if (event.key === 'Escape' || event.key === 'Esc') {
      if (st.askOpen) {
        if (typeof event.preventDefault === 'function') event.preventDefault();
        closeAsk();
      }
    }
  }

  function onResize() {
    if (st.disposed) return;
    st.lastRectKey = '';
    positionPetNodes();
  }

  /* ---- 白Miku 通道 SSE ---- */

  function stopSse() {
    if (st.sseRetryTimer !== null) {
      try { clearTimeout(st.sseRetryTimer); } catch (e) { /* ignore */ }
      st.sseRetryTimer = null;
    }
    if (st.sse) {
      const conn = st.sse;
      st.sse = null;
      try { if (conn.controller) conn.controller.abort(); } catch (e) { /* ignore */ }
      try {
        if (conn.reader && typeof conn.reader.cancel === 'function') {
          // abort 后 cancel() 的 Promise 会以 AbortError 拒绝；只 try/catch 抓不到异步拒绝
          const pendingCancel = conn.reader.cancel();
          if (pendingCancel && typeof pendingCancel.catch === 'function') pendingCancel.catch(() => {});
        }
      } catch (e) { /* ignore */ }
    }
    st.sseRetries = 0;
  }

  /** SSE 断了：清掉思考态并在输入气泡里给出可见提示；重连由 scheduleSseReconnect 持续负责。 */
  function noteSseUnavailable() {
    if (st.disposed) return;
    if (st.thinking) setThinking(false);
    if (st.askOpen) showHint(NC_BUBBLE_HINT_RECONNECTING);
  }

  function handleSseEvent(evt, gen, sid) {
    if (st.disposed || gen !== st.sseGen || st.sseSid !== sid) return;
    if (!evt) return;
    const data = evt.data && typeof evt.data === 'object' ? evt.data : {};
    if (evt.event === 'hello') {
      st.sseRetries = 0;
      if (st.askOpen && st.askHintEl
        && (st.askHintEl.textContent === NC_BUBBLE_HINT_RECONNECTING
          || st.askHintEl.textContent === NC_BUBBLE_HINT_NO_SESSION)) showHint('');
      return;
    }
    if (evt.event === 'ping') return;
    if (evt.event === 'miku-say') {
      say(data.text, { kind: data.kind, pending: data.pending === true, system: data.system === true });
      return;
    }
    if (evt.event === 'miku-state') {
      setThinking(data.thinking === true);
    }
  }

  function scheduleSseReconnect(sid, gen) {
    if (st.disposed || gen !== st.sseGen || st.sseSid !== sid) return;
    if (st.sseRetryTimer !== null) return;
    // 持续退避：500 → 1000 → … → 30000ms 后每 30s 继续重试，直到收到 hello 才归零
    const last = NC_BUBBLE_SSE_RETRY_DELAYS.length - 1;
    const delay = NC_BUBBLE_SSE_RETRY_DELAYS[Math.min(st.sseRetries, last)];
    st.sseRetries += 1;
    if (typeof setTimeout !== 'function') return;
    st.sseRetryTimer = setTimeout(function () {
      st.sseRetryTimer = null;
      if (st.disposed || gen !== st.sseGen || st.sseSid !== sid) return;
      connectSse(sid);
    }, delay);
  }

  function connectSse(sid) {
    if (st.disposed || !sid || typeof fetch !== 'function') return;
    const url = bubbleUrl('miku/events', { sessionId: sid });
    if (!url) return;
    if (st.sse) {
      const prev = st.sse;
      st.sse = null;
      try { if (prev.controller) prev.controller.abort(); } catch (e) { /* ignore */ }
    }
    const gen = ++st.sseGen;
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const conn = { controller: controller, reader: null, gen: gen, sid: sid };
    st.sse = conn;
    const init = { credentials: 'same-origin', headers: { accept: 'text/event-stream' } };
    if (controller) init.signal = controller.signal;

    Promise.resolve()
      .then(function () { return fetch(url, init); })
      .then(function (res) {
        if (st.disposed || gen !== st.sseGen || st.sseSid !== sid) {
          if (controller) { try { controller.abort(); } catch (e) { /* ignore */ } }
          return null;
        }
        if (!res || !res.ok || !res.body || typeof res.body.getReader !== 'function') {
          throw new Error('sse unavailable');
        }
        const reader = res.body.getReader();
        conn.reader = reader;
        const decoder = typeof TextDecoder === 'function' ? new TextDecoder() : null;
        let buffer = '';

        function pump() {
          return reader.read().then(function (chunk) {
            if (st.disposed || gen !== st.sseGen || st.sseSid !== sid) {
              try {
                const pendingCancel = reader.cancel();
                if (pendingCancel && typeof pendingCancel.catch === 'function') pendingCancel.catch(() => {});
              } catch (e) { /* ignore */ }
              return null;
            }
            if (chunk && chunk.done) return 'done';
            if (chunk && chunk.value !== undefined) {
              buffer += decoder ? decoder.decode(chunk.value, { stream: true }) : String(chunk.value);
              let boundary = buffer.indexOf('\n\n');
              while (boundary >= 0) {
                const raw = buffer.slice(0, boundary);
                buffer = buffer.slice(boundary + 2);
                const evt = ncBubbleParseSseBlock(raw);
                if (evt) handleSseEvent(evt, gen, sid);
                boundary = buffer.indexOf('\n\n');
              }
            }
            return pump();
          });
        }
        return pump();
      })
      .then(function () {
        if (st.disposed || gen !== st.sseGen || st.sseSid !== sid) return;
        if (st.sse === conn) st.sse = null;
        noteSseUnavailable();
        scheduleSseReconnect(sid, gen);
      })
      .catch(function () {
        if (st.disposed || gen !== st.sseGen || st.sseSid !== sid) return;
        if (st.sse === conn) st.sse = null;
        noteSseUnavailable();
        scheduleSseReconnect(sid, gen);
      });
  }

  /* ---- 轮询：跟随桌宠位置 + 会话切换重连 SSE ---- */

  function pollTick() {
    st.pollTimer = null;
    if (st.disposed) return;
    const rect = petRect();
    const key = rect
      ? [Math.round(rect.left), Math.round(rect.top), Math.round(rect.width), Math.round(rect.height)].join(',')
      : 'none';
    if (key !== st.lastRectKey) {
      st.lastRectKey = key;
      positionPetNodes();
    } else if (
      rect
      && ((st.bubbleEl && st.bubbleEl.style.display === 'none')
        || (st.askEl && st.askEl.style.display === 'none'))
    ) {
      positionPetNodes();
    }

    const sid = currentSessionId();
    if (sid && sid !== st.sseSid) {
      if (st.thinking) setThinking(false);
      st.sseSid = sid;
      st.sseRetries = 0;
      if (st.sseRetryTimer !== null) {
        try { clearTimeout(st.sseRetryTimer); } catch (e) { /* ignore */ }
        st.sseRetryTimer = null;
      }
      connectSse(sid);
    } else if (!sid && st.sseSid) {
      st.sseSid = null;
      stopSse();
      if (st.thinking) setThinking(false);
      if (st.askOpen) showHint(NC_BUBBLE_HINT_NO_SESSION);
    }

    if (!st.disposed && typeof setTimeout === 'function') {
      st.pollTimer = setTimeout(pollTick, NC_BUBBLE_POLL_MS);
    }
  }

  /* ---- 清理 ---- */

  function dispose() {
    if (st.disposed) return;
    st.disposed = true;
    clearSpeechTimer();
    if (st.pollTimer !== null) {
      try { clearTimeout(st.pollTimer); } catch (e) { /* ignore */ }
      st.pollTimer = null;
    }
    stopSse();
    st.sseGen += 1;
    st.sseSid = null;
    removeBubble();
    st.askOpen = false;
    st.composing = false;
    st.sending = false;
    if (st.askEl) {
      removeNode(st.askEl);
      st.askEl = null;
      st.askInput = null;
      st.askSendBtn = null;
      st.askHintEl = null;
    }
    try { pointerTarget.removeEventListener('pointerdown', onPointerDown, true); } catch (e) { /* ignore */ }
    try { pointerTarget.removeEventListener('pointerup', onPointerUp, true); } catch (e) { /* ignore */ }
    try { pointerTarget.removeEventListener('pointercancel', onPointerCancel, true); } catch (e) { /* ignore */ }
    try { doc.removeEventListener('keydown', onKeyDown, true); } catch (e) { /* ignore */ }
    try { if (win) win.removeEventListener('resize', onResize); } catch (e) { /* ignore */ }
    if (ncBubbleState === st) ncBubbleState = null;
  }

  st.dispose = dispose;
  st.say = say;
  st.setThinking = setThinking;
  st.openAsk = openAsk;
  st.closeAsk = closeAsk;
  st.isOpen = function () { return st.askOpen; };
  st.sendText = sendAskText;

  try {
    pointerTarget.addEventListener('pointerdown', onPointerDown, true);
    pointerTarget.addEventListener('pointerup', onPointerUp, true);
    pointerTarget.addEventListener('pointercancel', onPointerCancel, true);
    doc.addEventListener('keydown', onKeyDown, true);
    if (win) win.addEventListener('resize', onResize);
  } catch (error) {
    ncBubbleWarn('白Miku 气泡事件监听失败', error);
    dispose();
    return function () {};
  }

  ncBubbleState = st;

  const sid0 = currentSessionId();
  if (sid0) {
    st.sseSid = sid0;
    connectSse(sid0);
  }
  if (typeof setTimeout === 'function') {
    st.pollTimer = setTimeout(pollTick, NC_BUBBLE_POLL_MS);
  }

  return dispose;
}

/* ---------------- 对外 API（NC.mikuBubble / window.__ncMikuBubble） ---------------- */

function ncBubbleSay(text, opts) {
  return ncBubbleState ? ncBubbleState.say(text, opts) : false;
}

function ncBubbleAsk(text) {
  if (!ncBubbleState) return false;
  const opened = ncBubbleState.openAsk();
  if (opened && typeof text === 'string' && ncBubbleState.askInput) {
    ncBubbleState.askInput.value = text;
  }
  return opened;
}

function ncBubbleSetThinking(value) {
  if (ncBubbleState) ncBubbleState.setThinking(value);
}

function ncBubbleIsOpen() {
  return !!(ncBubbleState && ncBubbleState.isOpen());
}

function ncBubbleDestroy() {
  if (!ncBubbleState) return;
  const st = ncBubbleState;
  ncBubbleState = null;
  try { st.dispose(); } catch (e) { /* ignore */ }
}

if (typeof NC !== 'undefined' && NC) {
  NC.mikuBubble = {
    mount: mountMikuBubble,
    destroy: ncBubbleDestroy,
    say: ncBubbleSay,
    ask: ncBubbleAsk,
    setThinking: ncBubbleSetThinking,
    isOpen: ncBubbleIsOpen,
    speechDuration: ncBubbleSpeechDuration,
  };
}

try {
  if (typeof window !== 'undefined' && window) {
    window.__ncMikuBubble = (typeof NC !== 'undefined' && NC && NC.mikuBubble) ? NC.mikuBubble : {
      mount: mountMikuBubble,
      destroy: ncBubbleDestroy,
      say: ncBubbleSay,
      ask: ncBubbleAsk,
      setThinking: ncBubbleSetThinking,
      isOpen: ncBubbleIsOpen,
      speechDuration: ncBubbleSpeechDuration,
    };
  }
} catch (e) {
  // ignore
}
