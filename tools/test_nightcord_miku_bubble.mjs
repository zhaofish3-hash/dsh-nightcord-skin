#!/usr/bin/env node
/* v1.2 P3 · 客户端桌宠气泡 miku-bubble.js 单测（node:test，零依赖，零联网）。
 * 用 node:vm 加载 plugin/src/client/miku-bubble.js，提供假 DOM / 假定时器 / mock fetch / 假 SSE 流。
 * 覆盖：源码约束、说话气泡（创建/定时消失/队列/思考态/系统样式/定位）、
 *       输入气泡（单击桌宠打开、拖拽/右键不触发、Esc/外部点击关闭、Enter/IME 发送、501/网络错误提示、202 清空+思考态）、
 *       SSE（miku-say / miku-state / 断线持续退避重试到 30s 上限并自动恢复 / 会话切换重连）、dispose 清理。 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(HERE, '..', 'plugin', 'src', 'client', 'miku-bubble.js');
const SOURCE = fs.readFileSync(SRC, 'utf8');

const BASE = 'https://host/dataops/proxy/3080/';

/* ---------------- 假定时器（与 test_nightcord_store_client 同款） ---------------- */

async function flushMicro() {
  for (let i = 0; i < 8; i += 1) await Promise.resolve();
  await new Promise((resolve) => setImmediate(resolve));
  for (let i = 0; i < 8; i += 1) await Promise.resolve();
}

function makeTimers() {
  let now = 0;
  let seq = 1;
  const tasks = new Map();
  return {
    setTimeout(fn, ms) {
      const id = seq++;
      tasks.set(id, { fn, at: now + (Number(ms) || 0), interval: 0 });
      return id;
    },
    clearTimeout(id) {
      tasks.delete(id);
    },
    setInterval(fn, ms) {
      const id = seq++;
      const iv = Math.max(1, Number(ms) || 1);
      tasks.set(id, { fn, at: now + iv, interval: iv });
      return id;
    },
    clearInterval(id) {
      tasks.delete(id);
    },
    pendingCount() {
      return tasks.size;
    },
    async advance(ms) {
      const target = now + ms;
      let guard = 0;
      while (guard < 2000) {
        guard += 1;
        let dueId = null;
        let due = null;
        for (const [id, t] of tasks) {
          if (t.at <= target && (!due || t.at < due.at)) {
            due = t;
            dueId = id;
          }
        }
        if (!due) break;
        now = due.at;
        if (due.interval) due.at = now + due.interval;
        else tasks.delete(dueId);
        due.fn();
        await flushMicro();
      }
      now = target;
      await flushMicro();
    },
  };
}

/* ---------------- 假 DOM ---------------- */

function matchesSimple(el, sel) {
  let rest = sel.trim();
  if (!rest) return false;
  // tag
  const tagMatch = rest.match(/^[A-Za-z][A-Za-z0-9-]*/);
  if (tagMatch) {
    if (el.tagName !== tagMatch[0].toUpperCase()) return false;
    rest = rest.slice(tagMatch[0].length);
  }
  while (rest.length > 0) {
    if (rest[0] === '.') {
      const m = rest.match(/^\.([A-Za-z0-9_-]+)/);
      if (!m) return false;
      const classes = String(el.className || '').split(/\s+/);
      if (classes.indexOf(m[1]) < 0) return false;
      rest = rest.slice(m[0].length);
    } else if (rest[0] === '[') {
      const m = rest.match(/^\[([A-Za-z0-9_-]+)(?:=(?:"([^"]*)"|'([^']*)'|([^\]]*)))?\]/);
      if (!m) return false;
      const name = m[1];
      const expected = m[2] !== undefined ? m[2] : (m[3] !== undefined ? m[3] : m[4]);
      if (!el.hasAttribute(name)) return false;
      if (expected !== undefined && el.getAttribute(name) !== expected) return false;
      rest = rest.slice(m[0].length);
    } else {
      return false;
    }
  }
  return true;
}

function matchesSelector(el, sel) {
  const parts = String(sel).trim().split(/\s+/);
  if (parts.length === 0) return false;
  if (!matchesSimple(el, parts[parts.length - 1])) return false;
  let node = el.parentElement;
  for (let i = parts.length - 2; i >= 0; i -= 1) {
    let found = false;
    while (node) {
      if (matchesSimple(node, parts[i])) {
        found = true;
        node = node.parentElement;
        break;
      }
      node = node.parentElement;
    }
    if (!found) return false;
  }
  return true;
}

function makeElement(tag, doc) {
  const listeners = new Map();
  const attrs = new Map();
  const el = {
    tagName: String(tag).toUpperCase(),
    doc,
    parentElement: null,
    children: [],
    style: { cssText: '', display: '', left: '', top: '', color: '', fontStyle: '', background: '' },
    value: '',
    disabled: false,
    textContent: '',
    className: '',
    type: '',
    offsetWidth: 0,
    offsetHeight: 0,
    setAttribute(name, value) {
      attrs.set(name, String(value));
      if (name === 'class') el.className = String(value);
    },
    getAttribute(name) {
      if (name === 'class') return el.className || null;
      return attrs.has(name) ? attrs.get(name) : null;
    },
    removeAttribute(name) {
      attrs.delete(name);
    },
    hasAttribute(name) {
      if (name === 'class') return !!el.className;
      return attrs.has(name);
    },
    appendChild(child) {
      if (child.parentElement) child.parentElement.removeChild(child);
      child.parentElement = el;
      el.children.push(child);
      return child;
    },
    removeChild(child) {
      const idx = el.children.indexOf(child);
      if (idx >= 0) el.children.splice(idx, 1);
      child.parentElement = null;
      return child;
    },
    remove() {
      if (el.parentElement) el.parentElement.removeChild(el);
    },
    contains(node) {
      if (node === el) return true;
      for (const child of el.children) {
        if (child === node) return true;
        if (typeof child.contains === 'function' && child.contains(node)) return true;
      }
      return false;
    },
    closest(sel) {
      let node = el;
      while (node) {
        if (matchesSelector(node, sel)) return node;
        node = node.parentElement;
      }
      return null;
    },
    addEventListener(type, fn, capture) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push({ fn, capture: !!capture });
    },
    removeEventListener(type, fn) {
      const list = listeners.get(type);
      if (!list) return;
      for (let i = list.length - 1; i >= 0; i -= 1) {
        if (list[i].fn === fn) list.splice(i, 1);
      }
    },
    _fire(type, evt) {
      const list = (listeners.get(type) || []).slice();
      for (const l of list) l.fn(evt);
    },
    focus() {
      doc.activeElement = el;
    },
    getBoundingClientRect() {
      const left = parseFloat(el.style.left) || 0;
      const top = parseFloat(el.style.top) || 0;
      const width = el.offsetWidth || 0;
      const height = el.offsetHeight || 0;
      return { left, top, width, height, right: left + width, bottom: top + height };
    },
  };
  return el;
}

function makeDoc() {
  const doc = {
    baseURI: BASE,
    body: null,
    head: null,
    activeElement: null,
    _listeners: new Map(),
    createElement(tag) {
      return makeElement(tag, doc);
    },
    addEventListener(type, fn, capture) {
      if (!doc._listeners.has(type)) doc._listeners.set(type, []);
      doc._listeners.get(type).push({ fn, capture: !!capture });
    },
    removeEventListener(type, fn) {
      const list = doc._listeners.get(type);
      if (!list) return;
      for (let i = list.length - 1; i >= 0; i -= 1) {
        if (list[i].fn === fn) list.splice(i, 1);
      }
    },
    _fire(type, evt) {
      const list = (doc._listeners.get(type) || []).slice();
      for (const l of list) l.fn(evt);
    },
    querySelectorAll(sel) {
      const out = [];
      const visit = (node) => {
        for (const child of node.children) {
          if (matchesSelector(child, sel)) out.push(child);
          visit(child);
        }
      };
      visit(doc.body);
      return out;
    },
    querySelector(sel) {
      const all = doc.querySelectorAll(sel);
      return all.length > 0 ? all[0] : null;
    },
  };
  doc.body = makeElement('body', doc);
  doc.head = makeElement('head', doc);

  // 桌宠 DOM：整视口包裹容器 + 位于右下角的 canvas[data-pet]
  doc._petRect = { left: 900, top: 400, width: 300, height: 386, right: 1200, bottom: 786 };
  const container = makeElement('div', doc);
  container.setAttribute('data-white-miku-pet', 'true');
  container.getBoundingClientRect = () => ({ left: 0, top: 0, width: 1280, height: 800, right: 1280, bottom: 800 });
  const canvas = makeElement('canvas', doc);
  canvas.setAttribute('data-pet', 'true');
  canvas.getBoundingClientRect = () => doc._petRect;
  container.appendChild(canvas);
  doc.body.appendChild(container);
  doc._petContainer = container;
  doc._petCanvas = canvas;
  return doc;
}

function makeWin(doc) {
  const listeners = new Map();
  const win = {
    innerWidth: 1280,
    innerHeight: 800,
    __whiteMikuPet: {
      hitTest: (x, y) => x >= 900 && x <= 1200 && y >= 400 && y <= 786,
    },
    addEventListener(type, fn, capture) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push({ fn, capture: !!capture });
    },
    removeEventListener(type, fn) {
      const list = listeners.get(type);
      if (!list) return;
      for (let i = list.length - 1; i >= 0; i -= 1) {
        if (list[i].fn === fn) list.splice(i, 1);
      }
    },
    _fire(type, evt) {
      const list = (listeners.get(type) || []).slice();
      for (const l of list) l.fn(evt);
    },
  };
  return win;
}

function makeEvent(overrides) {
  const evt = {
    type: '',
    target: null,
    button: 0,
    clientX: 0,
    clientY: 0,
    pointerId: 1,
    key: '',
    shiftKey: false,
    isComposing: false,
    defaultPrevented: false,
    preventDefault() {
      evt.defaultPrevented = true;
    },
    stopPropagation() {
      evt.propagationStopped = true;
    },
  };
  return Object.assign(evt, overrides || {});
}

/* ---------------- 假 SSE 流 / fetch ---------------- */

function makeSseStream(cancelError) {
  const queue = [];
  let waiter = null;
  let closed = false;
  const encoder = new TextEncoder();
  const pushRaw = (obj) => {
    if (waiter) {
      const w = waiter;
      waiter = null;
      w(obj);
    } else {
      queue.push(obj);
    }
  };
  return {
    push(text) {
      if (closed) return;
      pushRaw({ value: encoder.encode(text), done: false });
    },
    close() {
      if (closed) return;
      closed = true;
      pushRaw({ value: undefined, done: true });
    },
    body: {
      getReader() {
        return {
          read() {
            if (queue.length > 0) return Promise.resolve(queue.shift());
            if (closed) return Promise.resolve({ value: undefined, done: true });
            return new Promise((resolve) => {
              waiter = resolve;
            });
          },
          cancel() {
            closed = true;
            if (cancelError) return Promise.reject(cancelError);
            return Promise.resolve();
          },
        };
      },
    },
  };
}

function jsonRes(status, data) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => data,
  };
}

function sseFrame(event, data) {
  return `id: ${data && data.seq !== undefined ? data.seq : 0}\nevent: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
}

function makeEnv({ handler = null, sessionId = 's1', cancelError = null } = {}) {
  const timers = makeTimers();
  const doc = makeDoc();
  const win = makeWin(doc);
  const requests = [];
  const streams = [];
  const clientCalls = [];
  const hooks = { handler };

  const fetchMock = (input, init = {}) => {
    const method = String(init.method || 'GET').toUpperCase();
    const url = String(input);
    const req = {
      url,
      method,
      body: init.body ? JSON.parse(init.body) : null,
      headers: init.headers || {},
      signal: init.signal || null,
    };
    requests.push(req);

    if (url.includes('/nightcord-at-25/miku/events')) {
      if (hooks.handler) {
        const custom = hooks.handler(req, null);
        if (custom !== undefined) return Promise.resolve(custom);
      }
      const stream = makeSseStream(cancelError);
      streams.push(stream);
      if (req.signal) {
        req.signal.addEventListener('abort', () => stream.close());
      }
      return Promise.resolve({ ok: true, status: 200, body: stream.body });
    }
    if (hooks.handler) {
      const custom = hooks.handler(req);
      if (custom !== undefined) return Promise.resolve(custom);
    }
    return Promise.resolve(jsonRes(200, {}));
  };

  const sandbox = {
    NC: {
      client: {
        state: { sessionId },
        send: (...args) => clientCalls.push(args),
      },
    },
    document: doc,
    window: win,
    fetch: fetchMock,
    URL,
    TextDecoder,
    AbortController,
    console: { warn: () => {}, log: () => {}, error: () => {} },
    setTimeout: timers.setTimeout,
    clearTimeout: timers.clearTimeout,
    setInterval: timers.setInterval,
    clearInterval: timers.clearInterval,
  };
  vm.createContext(sandbox);
  vm.runInContext(SOURCE, sandbox, { filename: SRC });
  assert.ok(sandbox.NC.mikuBubble, 'miku-bubble.js 必须挂载 NC.mikuBubble');

  return {
    sandbox,
    NC: sandbox.NC,
    bubble: sandbox.NC.mikuBubble,
    doc,
    win,
    requests,
    streams,
    timers,
    hooks,
    clientCalls,
    setSessionId: (sid) => { sandbox.NC.client.state.sessionId = sid; },
    sayRequests: () => requests.filter((r) => r.url.includes('/miku/say')),
    eventRequests: () => requests.filter((r) => r.url.includes('/miku/events')),
    fireWin: (type, evt) => win._fire(type, evt),
    fireDoc: (type, evt) => doc._fire(type, evt),
    bubbleEl: () => doc.querySelector('[data-nc-miku-bubble]'),
    askEl: () => doc.querySelector('[data-nc-miku-ask]'),
    inputEl: () => doc.querySelector('[data-nc-miku-ask-input]'),
    sendEl: () => doc.querySelector('[data-nc-miku-ask-send]'),
    hintEl: () => doc.querySelector('[data-nc-miku-ask-hint]'),
  };
}

async function mountEnv(options) {
  const env = makeEnv(options);
  const dispose = env.bubble.mount({}, {});
  await flushMicro();
  return { ...env, dispose };
}

function clickPet(env, x = 1000, y = 500) {
  env.fireWin('pointerdown', makeEvent({ type: 'pointerdown', target: env.doc.body, clientX: x, clientY: y, button: 0, pointerId: 1 }));
  env.fireWin('pointerup', makeEvent({ type: 'pointerup', target: env.doc.body, clientX: x, clientY: y, button: 0, pointerId: 1 }));
}

/* ---------------- 源码约束 ---------------- */

test('源码约束：无 import/export、无根绝对 fetch、无 EventSource、无 innerHTML、无远程 URL、无 setInterval、顶层无 DOM 访问', () => {
  assert.equal(/^\s*(import|export)\b/m.test(SOURCE), false);
  assert.equal(/fetch\(\s*['"`]\//.test(SOURCE), false);
  assert.equal(/\bEventSource\b/.test(SOURCE), false);
  assert.equal(/\binnerHTML\b/.test(SOURCE), false);
  assert.equal(/https?:\/\//i.test(SOURCE), false);
  assert.equal(/\bsetInterval\b/.test(SOURCE), false);
  assert.equal(/^(?:document|window)\./m.test(SOURCE), false, '顶层不得访问 document/window');
});

test('导出 API 与 window.__ncMikuBubble', () => {
  const env = makeEnv();
  assert.equal(typeof env.bubble.mount, 'function');
  assert.equal(typeof env.bubble.destroy, 'function');
  assert.equal(typeof env.bubble.say, 'function');
  assert.equal(typeof env.bubble.ask, 'function');
  assert.equal(typeof env.bubble.setThinking, 'function');
  assert.equal(typeof env.bubble.isOpen, 'function');
  assert.equal(env.bubble.speechDuration('你好'), 2600 + 60 * 2);
  assert.equal(env.bubble.speechDuration('a'.repeat(1000)), 12000, '时长上限 12s');
  assert.equal(env.win.__ncMikuBubble, env.bubble);
});

/* ---------------- 说话气泡 ---------------- */

test('say() 创建气泡并定位在桌宠上方，定时后消失；系统提示样式不同', async () => {
  const env = await mountEnv();
  assert.equal(env.bubbleEl(), null, '未说话时不创建气泡');

  assert.equal(env.bubble.say('你好呀'), true);
  const el = env.bubbleEl();
  assert.ok(el, 'say() 应创建 [data-nc-miku-bubble]');
  assert.equal(el.textContent, '你好呀');
  assert.equal(el.className, 'nc-miku-bubble');
  assert.match(el.style.cssText, /z-index:10040/);
  assert.match(el.style.cssText, /pointer-events:none/);
  // 桌宠 rect: left 900 width 300 → 中心 1050；顶部 400 → 底边在桌宠顶部上方 8px
  assert.equal(el.style.left, '1050px');
  assert.equal(el.style.top, '392px');
  assert.equal(el.style.display, '');
  assert.equal(env.clientCalls.length, 0, '气泡不得走夜聊 NC.client.send');

  const dur = 2600 + 60 * 3;
  await env.timers.advance(dur - 1);
  assert.ok(env.bubbleEl(), '未到时长前仍显示');
  await env.timers.advance(1);
  assert.equal(env.bubbleEl(), null, '到时长后气泡消失');

  // 系统提示（pending）用 nc-miku-bubble-sys 灰色斜体
  env.bubble.say('（白Miku 还没接入）', { pending: true });
  const sys = env.bubbleEl();
  assert.ok(sys);
  assert.match(sys.className, /\bnc-miku-bubble-sys\b/);
  assert.equal(sys.getAttribute('data-nc-miku-bubble-sys'), 'true');
  assert.equal(sys.style.fontStyle, 'italic');
  await env.timers.advance(12000);
  assert.equal(env.bubbleEl(), null);
  env.dispose();
});

test('队列：多条 say() 逐条显示，前一条时长结束后才换下一条', async () => {
  const env = await mountEnv();
  env.bubble.say('第一条', { duration: 1000 });
  env.bubble.say('第二条', { duration: 1000 });
  env.bubble.say('第三条', { duration: 1000 });
  assert.equal(env.bubbleEl().textContent, '第一条');
  await env.timers.advance(1000);
  assert.equal(env.bubbleEl().textContent, '第二条');
  await env.timers.advance(1000);
  assert.equal(env.bubbleEl().textContent, '第三条');
  await env.timers.advance(999);
  assert.equal(env.bubbleEl().textContent, '第三条');
  await env.timers.advance(1);
  assert.equal(env.bubbleEl(), null);

  // replace: true 立即替换当前与队列
  env.bubble.say('旧1', { duration: 1000 });
  env.bubble.say('旧2', { duration: 1000 });
  env.bubble.say('新', { duration: 1000, replace: true });
  assert.equal(env.bubbleEl().textContent, '新');
  await env.timers.advance(1000);
  assert.equal(env.bubbleEl(), null, '旧队列应被清空');
  env.dispose();
});

test('setThinking：true 显示「…」思考态，false 隐藏', async () => {
  const env = await mountEnv();
  env.bubble.setThinking(true);
  const el = env.bubbleEl();
  assert.ok(el);
  assert.equal(el.textContent, '…');
  assert.match(el.className, /\bnc-miku-bubble-thinking\b/);
  env.bubble.setThinking(true);
  assert.equal(env.bubbleEl().textContent, '…');
  env.bubble.setThinking(false);
  assert.equal(env.bubbleEl(), null);
  env.dispose();
});

test('桌宠 DOM 不在时隐藏气泡，出现后重新定位；窗口 resize 立即重排', async () => {
  const env = await mountEnv();
  env.bubble.say('跟着我', { duration: 5000 });
  assert.equal(env.bubbleEl().style.display, '');

  // 移走桌宠 DOM → 250ms 轮询内隐藏
  env.doc.body.removeChild(env.doc._petContainer);
  await env.timers.advance(250);
  assert.equal(env.bubbleEl().style.display, 'none');

  // 放回并移动位置 → 重新显示并更新坐标
  env.doc._petRect = { left: 100, top: 300, width: 300, height: 386, right: 400, bottom: 686 };
  env.doc.body.appendChild(env.doc._petContainer);
  await env.timers.advance(250);
  assert.equal(env.bubbleEl().style.display, '');
  assert.equal(env.bubbleEl().style.left, '250px');
  assert.equal(env.bubbleEl().style.top, '292px');

  // resize 立即重排（不等 250ms 轮询）
  env.doc._petRect = { left: 600, top: 200, width: 300, height: 386, right: 900, bottom: 586 };
  env.win._fire('resize', makeEvent({ type: 'resize' }));
  assert.equal(env.bubbleEl().style.left, '750px');
  assert.equal(env.bubbleEl().style.top, '192px');
  env.dispose();
});

/* ---------------- 输入气泡 ---------------- */

test('单击桌宠命中区域打开输入气泡；Esc / 点击外部关闭；拖拽与右键不打开', async () => {
  const env = await mountEnv();
  assert.equal(env.bubble.isOpen(), false);

  // 透明区域（未命中）不打开
  clickPet(env, 100, 100);
  assert.equal(env.askEl(), null);
  assert.equal(env.bubble.isOpen(), false);

  // 命中区域短按 → 打开
  clickPet(env, 1000, 500);
  assert.ok(env.askEl(), '单击桌宠应打开 [data-nc-miku-ask]');
  assert.equal(env.bubble.isOpen(), true);
  assert.ok(env.inputEl());
  assert.ok(env.sendEl());
  assert.equal(env.sendEl().textContent, '发送');
  assert.equal(env.doc.activeElement, env.inputEl(), '打开后聚焦输入框');
  // 输入气泡定位在桌宠上方
  assert.equal(env.askEl().style.left, '1050px');
  assert.equal(env.askEl().style.top, '392px');

  // Esc 关闭
  env.fireDoc('keydown', makeEvent({ type: 'keydown', key: 'Escape' }));
  assert.equal(env.askEl(), null);
  assert.equal(env.bubble.isOpen(), false);

  // 外部点击关闭
  clickPet(env, 1000, 500);
  assert.equal(env.bubble.isOpen(), true);
  env.fireWin('pointerdown', makeEvent({ type: 'pointerdown', target: env.doc.body, clientX: 50, clientY: 50, button: 0, pointerId: 2 }));
  env.fireWin('pointerup', makeEvent({ type: 'pointerup', target: env.doc.body, clientX: 50, clientY: 50, button: 0, pointerId: 2 }));
  assert.equal(env.bubble.isOpen(), false);
  assert.equal(env.askEl(), null);

  // 拖拽（位移 ≥ 6px）不打开
  env.fireWin('pointerdown', makeEvent({ type: 'pointerdown', target: env.doc.body, clientX: 1000, clientY: 500, button: 0, pointerId: 3 }));
  env.fireWin('pointerup', makeEvent({ type: 'pointerup', target: env.doc.body, clientX: 1000, clientY: 520, button: 0, pointerId: 3 }));
  assert.equal(env.askEl(), null, '拖拽结束不应打开输入气泡');

  // 右键不打开
  env.fireWin('pointerdown', makeEvent({ type: 'pointerdown', target: env.doc.body, clientX: 1000, clientY: 500, button: 2, pointerId: 4 }));
  env.fireWin('pointerup', makeEvent({ type: 'pointerup', target: env.doc.body, clientX: 1000, clientY: 500, button: 2, pointerId: 4 }));
  assert.equal(env.askEl(), null, '右键应交给右键菜单，不打开输入气泡');

  // 点击输入气泡内部不关闭
  clickPet(env, 1000, 500);
  env.fireWin('pointerdown', makeEvent({ type: 'pointerdown', target: env.inputEl(), clientX: 1000, clientY: 380, button: 0, pointerId: 5 }));
  env.fireWin('pointerup', makeEvent({ type: 'pointerup', target: env.inputEl(), clientX: 1000, clientY: 380, button: 0, pointerId: 5 }));
  assert.equal(env.bubble.isOpen(), true);
  env.dispose();
});

test('ask() 打开并预填文本；isOpen() 反映状态', async () => {
  const env = await mountEnv();
  assert.equal(env.bubble.ask('预填内容'), true);
  assert.equal(env.bubble.isOpen(), true);
  assert.equal(env.inputEl().value, '预填内容');
  env.dispose();
  assert.equal(env.bubble.isOpen(), false);
});

test('Enter 发送 POST /miku/say（body 带 sessionId + text）；Shift+Enter / IME 组词不发送；空文本不发送', async () => {
  const env = await mountEnv({
    handler: (req) => {
      if (req.url.includes('/miku/say')) return jsonRes(501, { error: 'not_implemented', message: '白Miku agent 待 P4 接入' });
      return undefined;
    },
  });
  env.bubble.ask();
  const input = env.inputEl();

  // 空文本
  input.value = '   ';
  input._fire('keydown', makeEvent({ type: 'keydown', key: 'Enter' }));
  await flushMicro();
  assert.equal(env.sayRequests().length, 0);

  // Shift+Enter 换行不发送
  input.value = '第一行';
  input._fire('keydown', makeEvent({ type: 'keydown', key: 'Enter', shiftKey: true }));
  await flushMicro();
  assert.equal(env.sayRequests().length, 0);

  // IME 组词中 Enter 不发送（compositionstart 状态 / isComposing / keyCode 229 三种都拦）
  input._fire('compositionstart', makeEvent({ type: 'compositionstart' }));
  input._fire('keydown', makeEvent({ type: 'keydown', key: 'Enter' }));
  await flushMicro();
  assert.equal(env.sayRequests().length, 0);
  input._fire('compositionend', makeEvent({ type: 'compositionend' }));
  input._fire('keydown', makeEvent({ type: 'keydown', key: 'Enter', isComposing: true }));
  await flushMicro();
  assert.equal(env.sayRequests().length, 0);
  input._fire('keydown', makeEvent({ type: 'keydown', key: 'Enter', keyCode: 229 }));
  await flushMicro();
  assert.equal(env.sayRequests().length, 0);

  // 正常 Enter 发送
  input.value = '  你好呀  ';
  input._fire('keydown', makeEvent({ type: 'keydown', key: 'Enter' }));
  await flushMicro();
  const reqs = env.sayRequests();
  assert.equal(reqs.length, 1);
  assert.equal(reqs[0].method, 'POST');
  assert.equal(reqs[0].url, BASE + 'nightcord-at-25/miku/say');
  assert.equal(reqs[0].headers['content-type'], 'application/json');
  assert.deepEqual(reqs[0].body, { sessionId: 's1', text: '你好呀' });
  assert.equal(env.clientCalls.length, 0, '独立输入气泡不得调用夜聊 NC.client.send');
  // 501 → 系统提示（不伪造角色台词），输入保留
  const hint = env.hintEl();
  assert.ok(hint);
  assert.equal(hint.textContent, '白Miku 还没接入（P4）');
  assert.notEqual(hint.style.display, 'none');
  assert.equal(input.value, '  你好呀  ');
  assert.equal(env.bubbleEl(), null, '501 不应伪造白Miku 回复气泡');
  env.dispose();
});

test('点击发送按钮发送；202 后清空输入、保持打开但不自行点亮思考态（由 miku-state 驱动）；网络失败显示系统提示', async () => {
  let mode = 'ok';
  const env = await mountEnv({
    handler: (req) => {
      if (req.url.includes('/miku/say')) {
        if (mode === 'ok') return jsonRes(202, { ok: true, queued: true, pending: true });
        if (mode === 'network') return Promise.reject(new Error('offline'));
        if (mode === '400') return jsonRes(400, { error: 'bad_session', message: 'sessionId 非法' });
        if (mode === '503') return jsonRes(503, { error: 'miku_unavailable', message: '白Miku 尚未就绪' });
      }
      return undefined;
    },
  });
  env.bubble.ask();
  const input = env.inputEl();
  input.value = '在吗';
  env.sendEl()._fire('click', makeEvent({ type: 'click' }));
  await flushMicro();

  assert.equal(env.sayRequests().length, 1);
  assert.deepEqual(env.sayRequests()[0].body, { sessionId: 's1', text: '在吗' });
  assert.equal(input.value, '', '202 后清空输入');
  assert.equal(env.bubble.isOpen(), true, '202 后保持输入气泡打开');
  assert.equal(env.hintEl().textContent, '');
  assert.equal(env.hintEl().style.display, 'none');
  assert.equal(env.bubbleEl(), null, '202 只是入队，不应自行进入思考态');
  env.streams[0].push(sseFrame('miku-state', { thinking: true, seq: 1 }));
  await flushMicro();
  assert.equal(env.bubbleEl().textContent, '…', '收到 miku-state 后才显示思考态');
  env.streams[0].push(sseFrame('miku-state', { thinking: false, seq: 2 }));
  await flushMicro();
  assert.equal(env.bubbleEl(), null);

  // 网络失败
  mode = 'network';
  input.value = '再来一次';
  input._fire('keydown', makeEvent({ type: 'keydown', key: 'Enter' }));
  await flushMicro();
  assert.equal(env.hintEl().textContent, '发送失败，请稍后再试');
  assert.notEqual(env.hintEl().style.display, 'none');
  assert.equal(input.value, '再来一次', '失败时保留输入');

  // 400（无会话）提示
  mode = '400';
  input._fire('keydown', makeEvent({ type: 'keydown', key: 'Enter' }));
  await flushMicro();
  assert.equal(env.hintEl().textContent, '会话还没就绪，先进入夜聊室再试');

  // 503（agent 未就绪）提示宿主返回的 message
  mode = '503';
  input._fire('keydown', makeEvent({ type: 'keydown', key: 'Enter' }));
  await flushMicro();
  assert.equal(env.hintEl().textContent, '白Miku 尚未就绪');
  assert.notEqual(env.hintEl().style.display, 'none');
  env.dispose();
});

test('F-03：202 后只收到 system miku-say（如总结空记录早退）→ 不会永久卡在「…」', async () => {
  const env = await mountEnv({
    handler: (req) => {
      if (req.url.includes('/miku/say')) return jsonRes(202, { ok: true, queued: true, action: 'summarize' });
      return undefined;
    },
  });
  env.bubble.ask();
  env.inputEl().value = '总结一下这次聊天';
  env.sendEl()._fire('click', makeEvent({ type: 'click' }));
  await flushMicro();
  assert.equal(env.sayRequests().length, 1);
  assert.equal(env.bubbleEl(), null, '202 本身不应点亮思考态');
  env.streams[0].push(sseFrame('miku-say', { text: '总结没写成：empty', kind: 'private', system: true, seq: 1 }));
  await flushMicro();
  assert.equal(env.bubbleEl().textContent, '总结没写成：empty');
  await env.timers.advance(20000);
  assert.equal(env.bubbleEl(), null, '系统提示消失后不应回落到永久「…」');
  env.dispose();
});

test('F-03：旧会话的 202 晚到 → 不清新会话草稿、不为新会话点亮思考态', async () => {
  let resolveOld = null;
  const env = await mountEnv({
    handler: (req) => {
      if (req.url.includes('/miku/say')) {
        return new Promise((resolve) => {
          resolveOld = resolve;
        });
      }
      return undefined;
    },
  });
  env.bubble.ask();
  env.inputEl().value = '给A的';
  env.sendEl()._fire('click', makeEvent({ type: 'click' }));
  await flushMicro();
  assert.equal(env.sayRequests().length, 1);
  assert.equal(env.inputEl().value, '给A的', '等待响应时不清输入');

  env.setSessionId('s2');
  await env.timers.advance(250);
  await flushMicro();
  env.inputEl().value = '给B的';
  resolveOld(jsonRes(202, { ok: true, queued: true }));
  await flushMicro();
  assert.equal(env.inputEl().value, '给B的', '旧 202 不能清掉新会话草稿');
  assert.equal(env.bubbleEl(), null, '旧 202 不能为新会话点亮「…」');
  env.dispose();
});

test('无会话（离开夜聊室）时不发请求：保留输入并提示先进入夜聊室', async () => {
  const env = await mountEnv({
    sessionId: null,
    handler: (req) => {
      if (req.url.includes('/miku/say')) return jsonRes(400, { error: 'bad_session', message: 'sessionId 非法' });
      return undefined;
    },
  });
  assert.equal(env.eventRequests().length, 0, '无 sessionId 不连 SSE');
  env.bubble.ask();
  env.inputEl().value = '在吗';
  env.inputEl()._fire('keydown', makeEvent({ type: 'keydown', key: 'Enter' }));
  await flushMicro();
  assert.equal(env.sayRequests().length, 0, '无会话不得再借旧 sessionId 发私聊');
  assert.equal(env.inputEl().value, '在吗');
  assert.equal(env.hintEl().textContent, '会话还没就绪，先进入夜聊室再试');
  env.dispose();
});

test('F-03：离开夜聊室留下的 NO_SESSION 提示，重新进入收到 hello 后清除', async () => {
  const env = await mountEnv();
  env.bubble.ask();
  env.setSessionId(null);
  await env.timers.advance(250);
  await flushMicro();
  assert.equal(env.hintEl().textContent, '会话还没就绪，先进入夜聊室再试');
  env.setSessionId('s1');
  await env.timers.advance(250);
  await flushMicro();
  const last = env.streams[env.streams.length - 1];
  last.push(sseFrame('hello', { seq: 0, running: false }));
  await flushMicro();
  assert.equal(env.hintEl().textContent, '', 'hello 后不应再挂着旧提示');
  env.dispose();
});

/* ---------------- SSE 通道 ---------------- */

test('SSE：连接 /miku/events?sessionId=…，miku-say 显示气泡，miku-state 切换思考态，pending 用系统样式', async () => {
  const env = await mountEnv();
  assert.equal(env.eventRequests().length, 1);
  const evReq = env.eventRequests()[0];
  assert.equal(evReq.url, BASE + 'nightcord-at-25/miku/events?sessionId=s1');
  assert.equal(evReq.method, 'GET');
  assert.equal(evReq.headers.accept, 'text/event-stream');
  assert.equal(env.streams.length, 1);
  const stream = env.streams[0];

  stream.push(sseFrame('hello', { seq: 0, running: false }));
  await flushMicro();
  stream.push(sseFrame('ping', { seq: 0 }));
  await flushMicro();
  assert.equal(env.bubbleEl(), null);

  stream.push(sseFrame('miku-state', { thinking: true, seq: 1 }));
  await flushMicro();
  assert.equal(env.bubbleEl().textContent, '…');

  stream.push(sseFrame('miku-say', { text: '晚上好呀', kind: 'private', at: '2026-12-18T00:00:00.000Z', seq: 2 }));
  await flushMicro();
  assert.equal(env.bubbleEl().textContent, '晚上好呀');
  assert.equal(env.bubbleEl().getAttribute('data-nc-miku-bubble-kind'), 'private');
  assert.equal(env.bubbleEl().className, 'nc-miku-bubble');

  stream.push(sseFrame('miku-state', { thinking: false, seq: 3 }));
  await flushMicro();
  assert.equal(env.bubbleEl().textContent, '晚上好呀', '思考态关闭不影响正在显示的台词');
  await env.timers.advance(2600 + 60 * 4);
  assert.equal(env.bubbleEl(), null);

  stream.push(sseFrame('miku-say', { text: '（占位）', kind: 'public', pending: true, at: '2026-12-18T00:00:01.000Z', seq: 4 }));
  await flushMicro();
  assert.match(env.bubbleEl().className, /\bnc-miku-bubble-sys\b/);
  assert.equal(env.bubbleEl().getAttribute('data-nc-miku-bubble-kind'), 'public');
  await env.timers.advance(12000);
  assert.equal(env.bubbleEl(), null);

  // P4 系统提示（system:true）也走灰色斜体系统样式
  stream.push(sseFrame('miku-say', { text: '白Miku 暂时没接上（timeout）', kind: 'private', system: true, at: '2026-12-18T00:00:02.000Z', seq: 5 }));
  await flushMicro();
  assert.equal(env.bubbleEl().textContent, '白Miku 暂时没接上（timeout）');
  assert.match(env.bubbleEl().className, /\bnc-miku-bubble-sys\b/);
  assert.equal(env.bubbleEl().getAttribute('data-nc-miku-bubble-kind'), 'private');
  env.dispose();
});

test('SSE 断线重连：退避持续到 30s 上限，不再永久停止；恢复 hello 后计数复位', async () => {
  const env = await mountEnv({
    handler: (req) => {
      if (req.url.includes('/miku/events')) return jsonRes(503, { error: 'unavailable' });
      return undefined;
    },
  });
  assert.equal(env.eventRequests().length, 1, '初始连接');
  await env.timers.advance(499);
  assert.equal(env.eventRequests().length, 1);
  await env.timers.advance(1);
  assert.equal(env.eventRequests().length, 2, '500ms 后第一次重试');
  await env.timers.advance(999);
  assert.equal(env.eventRequests().length, 2);
  await env.timers.advance(1);
  assert.equal(env.eventRequests().length, 3, '1000ms 后第二次重试');

  // 旧的“重试 2 次归零并停止”会在此永远停在 3 次；现在持续退避：2000/4000/8000/16000/30000...
  await env.timers.advance(2000);
  assert.equal(env.eventRequests().length, 4, '2000ms 后第三次重试');
  await env.timers.advance(4000);
  assert.equal(env.eventRequests().length, 5, '4000ms 后第四次重试');
  await env.timers.advance(8000);
  assert.equal(env.eventRequests().length, 6, '8000ms 后第五次重试');
  await env.timers.advance(16000);
  assert.equal(env.eventRequests().length, 7, '16000ms 后第六次重试');
  await env.timers.advance(30000);
  assert.equal(env.eventRequests().length, 8, '30000ms 后第七次重试');
  await env.timers.advance(30000);
  assert.equal(env.eventRequests().length, 9, '到上限后仍每 30s 重试');

  // 服务恢复：下一次重试拿到流，hello 把重试计数复位；再次断线按 500ms 起步
  env.hooks.handler = null;
  await env.timers.advance(30000);
  assert.equal(env.streams.length, 1, '恢复后建立 SSE 流');
  env.streams[0].push(sseFrame('hello', { seq: 0, running: false }));
  await flushMicro();
  env.streams[0].close();
  await flushMicro();
  await env.timers.advance(500);
  assert.equal(env.streams.length, 2, 'hello 复位后重新从 500ms 开始退避');
  env.dispose();
});

test('SSE 断线：思考态不会永久卡住（清除「…」并给出重连提示）；恢复 hello 后提示清除', async () => {
  const env = await mountEnv();
  env.bubble.ask();
  const s0 = env.streams[0];
  s0.push(sseFrame('hello', { seq: 0, running: false }));
  await flushMicro();
  s0.push(sseFrame('miku-state', { thinking: true, seq: 1 }));
  await flushMicro();
  assert.equal(env.bubbleEl().textContent, '…');

  s0.close();
  await flushMicro();
  assert.equal(env.bubbleEl(), null, '连接断开应清除思考态气泡');
  assert.equal(env.hintEl().textContent, '连接中断，正在重连…请稍后再发送');
  assert.ok(env.hintEl().style.display !== 'none');

  await env.timers.advance(500);
  assert.equal(env.streams.length, 2);
  env.streams[1].push(sseFrame('hello', { seq: 0, running: false }));
  await flushMicro();
  assert.equal(env.hintEl().textContent, '', '收到 hello 后清掉重连提示');
  env.dispose();
});

test('SSE 未连接时禁止发送（避免 202 后回复必丢）；重连 hello 后恢复可发', async () => {
  let sseOk = false;
  const env = await mountEnv({
    handler: (req) => {
      if (req.url.includes('/miku/events') && !sseOk) return jsonRes(503, { error: 'unavailable' });
      if (req.url.includes('/miku/say')) return jsonRes(202, { ok: true, queued: true });
      return undefined;
    },
  });
  env.bubble.ask();
  env.inputEl().value = '在吗';
  env.inputEl()._fire('keydown', makeEvent({ type: 'keydown', key: 'Enter' }));
  await flushMicro();
  assert.equal(env.sayRequests().length, 0, '连接未就绪不得 POST');
  assert.equal(env.hintEl().textContent, '连接中断，正在重连…请稍后再发送');
  assert.equal(env.inputEl().value, '在吗', '未发送成功应保留输入');

  sseOk = true;
  await env.timers.advance(500);
  await flushMicro();
  assert.equal(env.streams.length, 1);
  env.streams[0].push(sseFrame('hello', { seq: 0, running: false }));
  await flushMicro();
  env.inputEl()._fire('keydown', makeEvent({ type: 'keydown', key: 'Enter' }));
  await flushMicro();
  assert.equal(env.sayRequests().length, 1);
  assert.deepEqual(env.sayRequests()[0].body, { sessionId: 's1', text: '在吗' });
  assert.equal(env.bubbleEl(), null, '202 本身不点亮思考态');
  env.streams[0].push(sseFrame('miku-state', { thinking: true, seq: 1 }));
  await flushMicro();
  assert.equal(env.bubbleEl().textContent, '…');
  env.dispose();
});

test('SSE 流断开后按退避重连；收到 hello 后重试计数复位', async () => {
  const env = await mountEnv();
  const s0 = env.streams[0];
  s0.push(sseFrame('hello', { seq: 0, running: false }));
  await flushMicro();
  s0.close();
  await flushMicro();
  await env.timers.advance(500);
  assert.equal(env.streams.length, 2);
  env.streams[1].push(sseFrame('hello', { seq: 0, running: false }));
  await flushMicro();
  env.streams[1].close();
  await flushMicro();
  await env.timers.advance(500);
  assert.equal(env.streams.length, 3, 'hello 收到后重试计数应复位');
  env.dispose();
});

test('会话切换：NC.client.state.sessionId 变化后 250ms 轮询重连新会话 SSE', async () => {
  const env = await mountEnv();
  assert.equal(env.eventRequests()[0].url, BASE + 'nightcord-at-25/miku/events?sessionId=s1');
  env.setSessionId('s2');
  await env.timers.advance(250);
  const reqs = env.eventRequests();
  assert.equal(reqs.length, 2);
  assert.equal(reqs[1].url, BASE + 'nightcord-at-25/miku/events?sessionId=s2');
  // 旧流被 abort 关闭
  await flushMicro();
  env.streams[1].push(sseFrame('miku-say', { text: '新会话', kind: 'private', at: 'x', seq: 1 }));
  await flushMicro();
  assert.equal(env.bubbleEl().textContent, '新会话');
  env.dispose();
});

/* ---------------- dispose 清理 ---------------- */

test('dispose：清理定时器、气泡/输入气泡 DOM、SSE 连接与事件监听，后续 say/事件不再生效', async () => {
  const env = await mountEnv();
  env.bubble.say('还在说', { duration: 5000 });
  env.bubble.ask();
  assert.ok(env.bubbleEl());
  assert.ok(env.askEl());
  const stream = env.streams[0];
  stream.push(sseFrame('hello', { seq: 0, running: false }));
  await flushMicro();

  env.dispose();
  assert.equal(env.bubbleEl(), null, '说话气泡应被移除');
  assert.equal(env.askEl(), null, '输入气泡应被移除');
  assert.equal(env.bubble.isOpen(), false);
  assert.equal(env.timers.pendingCount(), 0, 'dispose 后无残留定时器');
  assert.equal(env.bubble.say('之后'), false, 'dispose 后 say 返回 false');
  assert.equal(env.bubbleEl(), null);

  // 卸载后推事件不再触发气泡
  stream.push(sseFrame('miku-say', { text: '不应显示', kind: 'private', at: 'x', seq: 1 }));
  await flushMicro();
  assert.equal(env.bubbleEl(), null);
  // 卸载后点击桌宠不再打开输入气泡
  clickPet(env, 1000, 500);
  assert.equal(env.askEl(), null);
});

test('destroy() 与重复 mount 清理旧状态', async () => {
  const env = await mountEnv();
  env.bubble.say('旧挂载');
  assert.ok(env.bubbleEl());
  env.bubble.destroy();
  assert.equal(env.bubbleEl(), null);
  assert.equal(env.timers.pendingCount(), 0);

  env.bubble.mount({}, {});
  await flushMicro();
  env.bubble.say('新挂载');
  assert.equal(env.bubbleEl().textContent, '新挂载');
  // 再次 mount 会先清理旧的
  env.bubble.mount({}, {});
  await flushMicro();
  assert.equal(env.bubbleEl(), null, '重复 mount 应清理旧气泡');
  env.bubble.destroy();
});

test('F-03 离开夜聊室：stopSse 的 reader.cancel() Promise 拒绝不产生 unhandledRejection', async () => {
  const unhandled = [];
  const onUnhandled = (reason) => unhandled.push(reason);
  process.on('unhandledRejection', onUnhandled);
  try {
    const env = await mountEnv({ cancelError: new Error('BodyStreamBuffer was aborted') });
    assert.equal(env.streams.length, 1);
    env.setSessionId(null);
    await env.timers.advance(250); // pollTick -> stopSse -> controller.abort() + reader.cancel() 拒绝
    await flushMicro();
    await new Promise((resolve) => setTimeout(resolve, 10));
    assert.deepEqual(unhandled, []);
    assert.equal(env.bubbleEl(), null);
    env.dispose();
  } finally {
    process.off('unhandledRejection', onUnhandled);
  }
});
