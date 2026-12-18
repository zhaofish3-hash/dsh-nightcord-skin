/* store-client.js —— 夜聊室客户端数据层（T08）
 * 页面（page.js）不直接联网，触发（trigger.js）只负责何时进入/退出；本模块夹在中间：
 *   拉取/渲染记录、POST 发送、消费 SSE 增量、SSE 不可用时回退 250 ms 轮询、停止/清空/错误横幅。
 * 约定：与 runtime.js / trigger.js / page.js 共享同一 IIFE 作用域；无 import/export、无依赖；统一用 fetch 流解析事件。
 * 所有请求 URL 都相对 document.baseURI 构造（兼容 dsh-app:// 与反向代理目录前缀），不写根绝对路径。
 * 不做任何直接 DOM 操作，只调用 NC.page API 与 NC.STRINGS。
 */

(function () {
  'use strict';

  var POLL_INTERVAL_MS = 250;
  var HELLO_TIMEOUT_MS = 5000;
  var SSE_RETRY_DELAYS = [500, 1000];

  /* ---------------- 模块内状态 ---------------- */

  var page = null;
  var onExit = null;
  var generation = 0;
  var attached = false;
  var sessionId = null;
  var mode = 'idle'; // 'idle' | 'sse' | 'poll'
  var busy = false;
  var lastSeq = 0;
  var recordWasEmpty = true;
  var recordSig = '';
  var sseAbort = null;
  var sseRetries = 0;
  var helloTimeoutId = null;
  var retryTimeoutId = null;
  var pollTimerId = null;
  var requestControllers = [];

  function warn(message, error) {
    try {
      if (error) console.warn('[dsh-skin-nightcord-at-25] ' + message, error);
      else console.warn('[dsh-skin-nightcord-at-25] ' + message);
    } catch (e) {
      // ignore
    }
  }

  function str(key, fallback) {
    var table = NC && NC.STRINGS ? NC.STRINGS : null;
    if (table && table[key] !== undefined && table[key] !== null) return String(table[key]);
    return fallback || '';
  }

  /* ---------------- URL 与请求 ---------------- */

  function ncClientUrl(path, params) {
    var base = (typeof document !== 'undefined' && document.baseURI) ? document.baseURI : undefined;
    var url = new URL('nightcord-at-25/' + path, base);
    if (params) {
      for (var key in params) {
        if (!Object.prototype.hasOwnProperty.call(params, key)) continue;
        var value = params[key];
        if (value === undefined || value === null || value === '') continue;
        url.searchParams.set(key, String(value));
      }
    }
    return url.toString();
  }

  function abortRequests() {
    for (var i = 0; i < requestControllers.length; i += 1) {
      try {
        requestControllers[i].abort();
      } catch (e) {
        // ignore
      }
    }
    requestControllers.length = 0;
  }

  function ncFetch(path, options, myGen) {
    var opts = options || {};
    var controller = typeof AbortController === 'function' ? new AbortController() : null;
    if (controller) requestControllers.push(controller);
    var url = ncClientUrl(path, opts.params);
    var init = {
      method: opts.method || 'GET',
      credentials: 'same-origin',
      headers: { accept: 'application/json' }
    };
    if (controller) init.signal = controller.signal;
    if (opts.body !== undefined) {
      init.headers['content-type'] = 'application/json';
      init.body = JSON.stringify(opts.body);
    }
    return Promise.resolve()
      .then(function () { return fetch(url, init); })
      .then(function (res) {
        return Promise.resolve()
          .then(function () { return res.json(); })
          .catch(function () { return null; })
          .then(function (data) {
            if (controller) {
              var idx = requestControllers.indexOf(controller);
              if (idx >= 0) requestControllers.splice(idx, 1);
            }
            if (myGen !== undefined && myGen !== generation) return { stale: true };
            if (!res || !res.ok) {
              return {
                ok: false,
                status: res ? res.status : 0,
                error: (data && data.error) || ('HTTP_' + (res ? res.status : 0)),
                data: data
              };
            }
            return { ok: true, status: res.status, data: data };
          });
      })
      .catch(function (err) {
        if (controller) {
          var idx = requestControllers.indexOf(controller);
          if (idx >= 0) requestControllers.splice(idx, 1);
        }
        if (myGen !== undefined && myGen !== generation) return { stale: true };
        if (controller && controller.signal.aborted) return { aborted: true };
        if (err && err.name === 'AbortError') return { aborted: true };
        return { ok: false, status: 0, error: 'NETWORK' };
      });
  }

  /* ---------------- 记录签名与渲染 ---------------- */

  function turnsOf(record) {
    return record && Array.isArray(record.turns) ? record.turns : [];
  }

  function lastTurnOf(record) {
    var turns = turnsOf(record);
    return turns.length > 0 ? turns[turns.length - 1] : null;
  }

  function signatureOf(record) {
    if (!record) return 'null';
    var turns = turnsOf(record);
    var last = turns.length > 0 ? turns[turns.length - 1] : null;
    var lineCount = 0;
    var roundCount = 0;
    if (last && Array.isArray(last.rounds)) {
      roundCount = last.rounds.length;
      for (var i = 0; i < last.rounds.length; i += 1) {
        var r = last.rounds[i];
        lineCount += r && Array.isArray(r.lines) ? r.lines.length : 0;
      }
    }
    return [
      record.updatedAt || '',
      turns.length,
      last ? (last.id || '') : '',
      last ? (last.status || '') : '',
      roundCount,
      lineCount
    ].join('|');
  }

  function renderRecord(record) {
    recordSig = signatureOf(record);
    if (page && typeof page.render === 'function') page.render(record);
  }

  function quietBanner(reason) {
    var quiet = str('quiet', '房间安静了');
    var why = reasonText(reason);
    var text = why ? quiet + ' · ' + why : quiet;
    if (why && !/[。.!！?？…]$/.test(why)) text += '。';
    var hint = str('retryHint');
    if (hint) text += hint;
    return text;
  }

  function reasonText(reason) {
    var code = String(reason === null || reason === undefined ? '' : reason).toLowerCase();
    if (code === 'timeout') return str('errTimeout', '');
    if (code === 'auth') return str('errAuth', '');
    if (code === 'quota') return str('errQuota', '');
    if (code === 'network') return str('errNetwork', '');
    if (code === 'no_model') return str('errNoModel', '');
    return str('errGeneric', '');
  }

  function applyTurnToPage(status, reason) {
    if (!page) return;
    if (typeof page.setTyping === 'function') page.setTyping(null);
    if (typeof page.setTurn === 'function') page.setTurn(status, reason);
    if ((status === 'failed' || (status === 'aborted' && reason !== 'user')) && typeof page.setBanner === 'function') {
      page.setBanner(quietBanner(reason));
    }
  }

  /** 用记录里最后一条 turn 同步 busy 与终态（兜底：turn 事件可能早于 SSE 连接/丢失） */
  function syncTurnFromRecord(record) {
    var last = lastTurnOf(record);
    if (!last) return;
    if (last.status === 'running') {
      if (!busy) {
        busy = true;
        if (page && typeof page.setTurn === 'function') page.setTurn('running');
      }
      return;
    }
    if (busy) {
      busy = false;
      applyTurnToPage(last.status, last.reason);
    }
  }

  function refreshRecord(myGen) {
    return ncFetch('record', { params: { sessionId: sessionId } }, myGen).then(function (res) {
      if (!res || res.stale || res.aborted || myGen !== generation || !attached) return;
      if (!res.ok) return;
      var record = res.data && res.data.record ? res.data.record : null;
      renderRecord(record);
      syncTurnFromRecord(record);
    });
  }

  /* ---------------- SSE 解析 ---------------- */

  function parseSseBlock(raw) {
    var lines = String(raw).split('\n');
    var eventName = 'message';
    var dataLines = [];
    for (var i = 0; i < lines.length; i += 1) {
      var line = lines[i];
      if (!line || line.charAt(0) === ':') continue;
      var colon = line.indexOf(':');
      var field = colon < 0 ? line : line.slice(0, colon);
      var value = colon < 0 ? '' : line.slice(colon + 1);
      if (value.charAt(0) === ' ') value = value.slice(1);
      if (field === 'event') eventName = value;
      else if (field === 'data') dataLines.push(value);
    }
    if (dataLines.length === 0) return null;
    var data = null;
    try {
      data = JSON.parse(dataLines.join('\n'));
    } catch (err) {
      warn('SSE 事件解析失败', err);
      return null;
    }
    return { event: eventName, data: data };
  }

  function handleEvent(evt, myGen) {
    if (myGen !== generation || !attached) return;
    var p = evt && evt.data && typeof evt.data === 'object' ? evt.data : {};
    var seq = typeof p.seq === 'number' ? p.seq : null;
    var prevMax = lastSeq;

    if (evt.event === 'hello') {
      if (seq !== null) lastSeq = Math.max(lastSeq, seq);
      var wasMode = mode;
      mode = 'sse';
      if (p.running === true && !busy) {
        busy = true;
        if (page && typeof page.setTurn === 'function') page.setTurn('running');
      }
      // 本地以为在生成但服务端已不在生成（turn 事件早于 SSE 建连或已丢失）→ 拉记录对齐终态
      if (p.running !== true && busy) {
        refreshRecord(myGen);
        return;
      }
      if (wasMode !== 'sse' && seq !== null && seq < prevMax) refreshRecord(myGen);
      return;
    }
    if (evt.event === 'ping') {
      if (seq !== null) lastSeq = Math.max(lastSeq, seq);
      return;
    }
    if (seq !== null) lastSeq = Math.max(lastSeq, seq);
    if (evt.event === 'typing') {
      if (page && typeof page.setTyping === 'function') page.setTyping(p.speaker || null);
      return;
    }
    if (evt.event === 'line') {
      if (page) {
        if (typeof page.setTyping === 'function') page.setTyping(null);
        if (typeof page.appendLine === 'function') page.appendLine(p.turnId, p.round, p.line);
      }
      return;
    }
    if (evt.event === 'care') {
      if (page && typeof page.showCare === 'function') page.showCare(p.turnId);
      return;
    }
    if (evt.event === 'turn') {
      busy = false;
      applyTurnToPage(p.status, p.reason);
      refreshRecord(myGen);
    }
  }

  /* ---------------- 轮询回退 ---------------- */

  function stopPolling() {
    if (pollTimerId !== null) {
      clearInterval(pollTimerId);
      pollTimerId = null;
    }
  }

  function syncFromPolledRecord(record) {
    var last = lastTurnOf(record);
    if (!last) return;
    if (last.status === 'running') {
      if (!busy) {
        busy = true;
        if (page && typeof page.setTurn === 'function') page.setTurn('running');
      }
      return;
    }
    if (busy) {
      busy = false;
      applyTurnToPage(last.status, last.reason);
    }
  }

  function startPolling(myGen) {
    if (myGen !== generation || !attached) return;
    stopPolling();
    mode = 'poll';
    var tick = function () {
      if (myGen !== generation || !attached || mode !== 'poll') return;
      ncFetch('record', { params: { sessionId: sessionId } }, myGen).then(function (res) {
        if (!res || res.stale || res.aborted || myGen !== generation || !attached) return;
        if (!res.ok) return;
        var record = res.data && res.data.record ? res.data.record : null;
        var sig = signatureOf(record);
        if (sig !== recordSig) renderRecord(record);
        syncFromPolledRecord(record);
      });
    };
    pollTimerId = setInterval(tick, POLL_INTERVAL_MS);
    tick();
  }

  /* ---------------- SSE 连接 / 重连 ---------------- */

  function clearSseTimers() {
    if (helloTimeoutId !== null) {
      clearTimeout(helloTimeoutId);
      helloTimeoutId = null;
    }
    if (retryTimeoutId !== null) {
      clearTimeout(retryTimeoutId);
      retryTimeoutId = null;
    }
  }

  function scheduleReconnect(myGen) {
    if (myGen !== generation || !attached) return;
    clearSseTimers();
    if (mode === 'sse') mode = 'idle'; // 断线后先离开 sse 态，便于重连 hello 时检测 seq 回退
    if (sseRetries < SSE_RETRY_DELAYS.length) {
      var delay = SSE_RETRY_DELAYS[sseRetries];
      sseRetries += 1;
      retryTimeoutId = setTimeout(function () {
        retryTimeoutId = null;
        connectSse(myGen);
      }, delay);
      return;
    }
    sseRetries = 0;
    startPolling(myGen);
  }

  function connectSse(myGen) {
    if (myGen !== generation || !attached) return;
    var controller = typeof AbortController === 'function' ? new AbortController() : null;
    sseAbort = controller;
    var gotHello = false;
    var closedByUs = false;

    clearSseTimers();
    helloTimeoutId = setTimeout(function () {
      helloTimeoutId = null;
      if (gotHello || myGen !== generation || !attached) return;
      closedByUs = true;
      if (controller) {
        try { controller.abort(); } catch (e) { /* ignore */ }
      }
    }, HELLO_TIMEOUT_MS);

    var url = ncClientUrl('events', { sessionId: sessionId });
    var init = {
      credentials: 'same-origin',
      headers: { accept: 'text/event-stream' }
    };
    if (controller) init.signal = controller.signal;

    Promise.resolve()
      .then(function () { return fetch(url, init); })
      .then(function (res) {
        if (myGen !== generation || !attached) {
          if (controller) { try { controller.abort(); } catch (e) { /* ignore */ } }
          return null;
        }
        if (!res || !res.ok || !res.body || typeof res.body.getReader !== 'function') {
          throw new Error('sse unavailable');
        }
        var reader = res.body.getReader();
        var decoder = new TextDecoder();
        var buffer = '';

        function pump() {
          return reader.read().then(function (chunk) {
            if (myGen !== generation || !attached) {
              try {
                var pendingCancel = reader.cancel();
                if (pendingCancel && typeof pendingCancel.catch === 'function') pendingCancel.catch(function () {});
              } catch (e) { /* ignore */ }
              return null;
            }
            if (chunk && chunk.done) return 'done';
            if (chunk && chunk.value !== undefined) {
              buffer += decoder.decode(chunk.value, { stream: true });
              var boundary = buffer.indexOf('\n\n');
              while (boundary >= 0) {
                var raw = buffer.slice(0, boundary);
                buffer = buffer.slice(boundary + 2);
                var evt = parseSseBlock(raw);
                if (evt) {
                  if (evt.event === 'hello') {
                    gotHello = true;
                    if (helloTimeoutId !== null) {
                      clearTimeout(helloTimeoutId);
                      helloTimeoutId = null;
                    }
                    sseRetries = 0;
                  }
                  handleEvent(evt, myGen);
                }
                boundary = buffer.indexOf('\n\n');
              }
            }
            return pump();
          });
        }
        return pump();
      })
      .then(function (outcome) {
        if (myGen !== generation || !attached) return;
        if (helloTimeoutId !== null) {
          clearTimeout(helloTimeoutId);
          helloTimeoutId = null;
        }
        if (closedByUs) {
          scheduleReconnect(myGen);
          return;
        }
        // 流意外结束（或连接失败）
        if (outcome !== 'done') scheduleReconnect(myGen);
        else scheduleReconnect(myGen);
      })
      .catch(function (err) {
        if (myGen !== generation || !attached) return;
        if (helloTimeoutId !== null) {
          clearTimeout(helloTimeoutId);
          helloTimeoutId = null;
        }
        if (closedByUs || (controller && controller.signal.aborted)) {
          scheduleReconnect(myGen);
          return;
        }
        warn('SSE 连接失败', err);
        scheduleReconnect(myGen);
      });
  }

  /* ---------------- 生命周期 ---------------- */

  function resetState() {
    attached = false;
    mode = 'idle';
    busy = false;
    lastSeq = 0;
    recordSig = '';
    sseRetries = 0;
  }

  function detach() {
    generation += 1;
    attached = false;
    mode = 'idle';
    busy = false;
    // 离开夜聊室就丢掉夜聊 sessionId：桌宠气泡/右键总结不能继续拿旧会话的历史与通道
    sessionId = null;
    clearSseTimers();
    stopPolling();
    if (sseAbort) {
      try { sseAbort.abort(); } catch (e) { /* ignore */ }
      sseAbort = null;
    }
    abortRequests();
  }

  function attach(options) {
    var opts = options || {};
    var sid = opts.sessionId ? String(opts.sessionId) : null;

    generation += 1;
    var myGen = generation;
    detachInternalOnly();
    resetState();
    sessionId = sid;
    recordWasEmpty = true;

    if (!sid) {
      attached = false;
      return;
    }
    attached = true;

    ncFetch('record', { params: { sessionId: sid } }, myGen).then(function (res) {
      if (!res || res.stale || res.aborted || myGen !== generation || !attached) return;
      if (res.ok) {
        var record = res.data && res.data.record ? res.data.record : null;
        recordWasEmpty = turnsOf(record).length === 0;
        renderRecord(record);
        var last = lastTurnOf(record);
        if (last && last.status === 'running') {
          busy = true;
          if (page && typeof page.setTurn === 'function') page.setTurn('running');
        }
      } else if (res.status === 400) {
        if (page && typeof page.setBanner === 'function') page.setBanner(str('errGeneric', ''));
      }
      connectSse(myGen);
    });
  }

  /* attach 内部清理：不递增 generation（刚递增过），只清理旧连接/定时器/请求 */
  function detachInternalOnly() {
    clearSseTimers();
    stopPolling();
    if (sseAbort) {
      try { sseAbort.abort(); } catch (e) { /* ignore */ }
      sseAbort = null;
    }
    abortRequests();
  }

  /* ---------------- 动作 ---------------- */

  function send(text, opts) {
    var clean = String(text === null || text === undefined ? '' : text).trim();
    if (!clean || busy || !attached || !sessionId) return Promise.resolve();
    var myGen = generation;
    busy = true;
    var body = { sessionId: sessionId, text: clean };
    // 在线成员（侧栏开关）：仅当调用方传入数组时带上；不传 = 服务端按全员在线处理
    if (opts && Array.isArray(opts.online)) body.online = opts.online.slice();
    if (recordWasEmpty) {
      body.fingerprint = { firstUserText: clean, sessionCreatedAt: null };
      recordWasEmpty = false;
    }
    return ncFetch('turn', { method: 'POST', body: body }, myGen).then(function (res) {
      if (!res || res.stale || res.aborted || myGen !== generation || !attached) return;
      if (res.ok) {
        if (page && typeof page.setTurn === 'function') page.setTurn('running');
        return refreshRecord(myGen);
      }
      if (res.status === 409) {
        busy = true;
        if (page && typeof page.setTurn === 'function') page.setTurn('running');
        return refreshRecord(myGen);
      }
      busy = false;
      if (page) {
        if (typeof page.setTurn === 'function') page.setTurn('done');
        if (typeof page.setBanner === 'function') {
          if (res.status === 503) page.setBanner(str('errNoModel', ''));
          else if (res.status === 400) page.setBanner(str('errGeneric', ''));
          else page.setBanner(str('errNetwork', ''));
        }
      }
    });
  }

  function stop() {
    if (!attached || !sessionId) return Promise.resolve();
    var myGen = generation;
    return ncFetch('stop', { method: 'POST', body: { sessionId: sessionId } }, myGen).then(function (res) {
      if (!res || res.stale || res.aborted || myGen !== generation || !attached) return;
      if (!res.ok) {
        if (page && typeof page.setBanner === 'function') page.setBanner(str('errNetwork', ''));
      }
    });
  }

  function clear() {
    if (busy) {
      if (page && typeof page.setBanner === 'function') {
        page.setBanner(str('busyClear', str('errGeneric', '')));
      }
      return Promise.resolve();
    }
    if (!attached || !sessionId) return Promise.resolve();
    var myGen = generation;
    return ncFetch('record', { method: 'DELETE', params: { sessionId: sessionId } }, myGen).then(function (res) {
      if (!res || res.stale || res.aborted || myGen !== generation || !attached) return;
      if (res.ok) {
        recordWasEmpty = true;
        lastSeq = 0;
        renderRecord(null);
        return;
      }
      if (page && typeof page.setBanner === 'function') {
        if (res.status === 409) page.setBanner(str('busyClear', str('errGeneric', '')));
        else page.setBanner(str('errNetwork', ''));
      }
    });
  }

  function bind(refs) {
    var r = refs || {};
    if (r.page) page = r.page;
    if (r.onExit) onExit = r.onExit;
  }

  /* ---------------- 导出到 NC.client ---------------- */

  var client = {
    attach: attach,
    detach: detach,
    send: send,
    stop: stop,
    clear: clear,
    _bind: bind
  };
  Object.defineProperty(client, 'state', {
    enumerable: true,
    get: function () {
      return {
        sessionId: sessionId,
        attached: attached,
        mode: mode,
        busy: busy,
        lastSeq: lastSeq
      };
    }
  });

  NC.client = client;
})();
