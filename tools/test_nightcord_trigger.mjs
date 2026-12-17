#!/usr/bin/env node
/* T06 客户端触发 watcher 单测（node:test，零依赖，零联网）。
 * 用 vm 加载 plugin/src/client/trigger.js，mock fetch / ctx.inject / slots / layout / sessions。 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const TRIGGER = path.join(HERE, '..', 'plugin', 'src', 'client', 'trigger.js');
const SOURCE = fs.readFileSync(TRIGGER, 'utf8');

function flush() {
  return new Promise((resolve) => setImmediate(resolve));
}

function makeReact(container) {
  const effects = [];
  return {
    effects,
    useRef: () => ({ current: container }),
    useState: (initial) => [typeof initial === 'function' ? initial() : initial, () => {}],
    useEffect: (fn) => {
      effects.push(fn());
    },
    createElement: (tag, props, ...children) => ({ tag, props: props || {}, children }),
  };
}

function makeEnv(options = {}) {
  const { fetchImpl, injectEnabled = true, reactContainer = null, images = [] } = options;
  const panelListeners = new Set();
  const sessionListeners = new Set();
  const ui = { activePanelId: null };
  const sessionsState = { byId: {} };
  const selectCalls = [];
  const registered = new Map();
  const clientCalls = [];

  const layout = {
    panelInfo: {
      getSnapshot: () => ({ activePanelId: ui.activePanelId }),
      subscribe: (fn) => {
        panelListeners.add(fn);
        return () => panelListeners.delete(fn);
      },
    },
    selectPanel(id) {
      selectCalls.push(id);
      ui.activePanelId = id;
      for (const fn of [...panelListeners]) fn();
    },
  };
  const sessions = {
    list: {
      getSnapshot: () => sessionsState,
      subscribe: (fn) => {
        sessionListeners.add(fn);
        return () => sessionListeners.delete(fn);
      },
    },
  };
  const slots = {
    inject(key, cb) {
      const d = cb();
      return typeof d === 'function' ? d : () => {};
    },
    register(options, component) {
      const key = options.key !== undefined
        ? options.key
        : (options.id !== undefined ? `${options.name}:${options.id}` : options.name);
      if (registered.has(key)) throw new Error(`duplicate ${key}`);
      registered.set(key, { options, component });
      return () => registered.delete(key);
    },
  };
  const headChildren = [];
  const bodyChildren = [];
  const makeEl = (tag) => ({
    tag,
    attrs: {},
    textContent: '',
    type: '',
    style: {},
    parentElement: null,
    listeners: new Map(),
    setAttribute(k, v) { this.attrs[k] = String(v); },
    addEventListener(type, fn) {
      if (!this.listeners.has(type)) this.listeners.set(type, new Set());
      this.listeners.get(type).add(fn);
    },
    click() {
      for (const fn of this.listeners.get('click') || []) fn({ preventDefault() {} });
    },
    remove() {
      const list = this.parentElement === doc.body ? bodyChildren : headChildren;
      const i = list.indexOf(this);
      if (i >= 0) list.splice(i, 1);
      this.parentElement = null;
    },
  });
  const doc = {
    baseURI: 'dsh-app://app/',
    head: {
      appendChild: (el) => { headChildren.push(el); el.parentElement = doc.head; return el; },
    },
    body: {
      appendChild: (el) => {
        if (el.parentElement) el.remove();
        bodyChildren.push(el);
        el.parentElement = doc.body;
        return el;
      },
      removeChild: (el) => el.remove(),
    },
    createElement: (tag) => makeEl(tag),
    querySelectorAll: (selector) => (selector === 'img' ? images : []),
  };

  const warnings = [];
  const react = makeReact(reactContainer);
  const sandbox = {
    URL,
    console: {
      warn: (...args) => warnings.push(args.map((a) => (a && a.message) || String(a)).join(' ')),
      error: (...args) => warnings.push(args.map((a) => (a && a.message) || String(a)).join(' ')),
      log: () => {},
    },
    document: doc,
    NIGHTCORD_CSS: options.css || '',
    fetch: fetchImpl || (async () => ({ ok: true, json: async () => ({ enabled: true }) })),
  };
  vm.createContext(sandbox);
  vm.runInContext(SOURCE, sandbox, { filename: TRIGGER });
  vm.runInContext('globalThis.__ncTest = { mountNightcord: mountNightcord, NC: NC };', sandbox);
  const { mountNightcord, NC } = sandbox.__ncTest;

  const ctx = {
    inject(names, cb) {
      if (!injectEnabled) return () => {};
      const cleanup = cb({ slots, layout, sessions });
      return typeof cleanup === 'function' ? cleanup : () => {};
    },
  };

  const requireFn = (name) => (name === 'react' ? react : null);
  const mount = () => mountNightcord(ctx, requireFn);

  return {
    NC,
    ctx,
    mount,
    ui,
    sessionsState,
    selectCalls,
    registered,
    clientCalls,
    warnings,
    panelListeners,
    sessionListeners,
    headChildren,
    bodyChildren,
    react,
    requireFn,
    setSession(row) {
      sessionsState.byId = row ? { [row.id]: row } : {};
      for (const fn of [...sessionListeners]) fn();
    },
    setSessions(rows) {
      sessionsState.byId = Object.fromEntries(rows.map((r) => [r.id, r]));
      for (const fn of [...sessionListeners]) fn();
    },
    notifySessions() {
      for (const fn of [...sessionListeners]) fn();
    },
    switchPanelByUser(id) {
      layout.selectPanel(id);
    },
  };
}

function chatRow(id, extra = {}) {
  return {
    id,
    retainedBy: { mainView: 1 },
    projectionValues: { agentPreset: 'chat' },
    ...extra,
  };
}

function standardRow(id) {
  return { id, retainedBy: { mainView: 1 }, projectionValues: { agentPreset: 'standard' } };
}

async function start(env) {
  const dispose = env.__mount();
  await flush();
  await flush();
  return dispose;
}

/* ---------------- 开关三态 ---------------- */

test('enabled !== true → 零注册零订阅零 selectPanel', async () => {
  const env = makeEnv({ fetchImpl: async () => ({ ok: true, json: async () => ({ enabled: false }) }) });
  env.sessionsState.byId = { s1: chatRow('s1') };
  const dispose = env.mount();
  await flush();
  await flush();
  assert.equal(env.selectCalls.length, 0);
  assert.equal(env.registered.size, 0);
  assert.equal(env.panelListeners.size, 0);
  assert.equal(env.sessionListeners.size, 0);
  dispose();
});

test('config 404 → 零激活', async () => {
  const env = makeEnv({ fetchImpl: async () => ({ ok: false, status: 404, json: async () => ({}) }) });
  env.sessionsState.byId = { s1: chatRow('s1') };
  const dispose = env.mount();
  await flush();
  await flush();
  assert.equal(env.selectCalls.length, 0);
  assert.equal(env.registered.size, 0);
  dispose();
});

test('fetch reject → 零激活、不抛异常、有降级告警', async () => {
  const env = makeEnv({
    fetchImpl: async () => {
      throw new Error('network down');
    },
  });
  env.sessionsState.byId = { s1: chatRow('s1') };
  const dispose = env.mount();
  await flush();
  await flush();
  assert.equal(env.selectCalls.length, 0);
  assert.equal(env.registered.size, 0);
  assert.ok(env.warnings.some((w) => w.includes('nightcord')));
  dispose();
});

/* ---------------- 状态机 ---------------- */

test('进入 chat 会话 → selectPanel("nightcord") 恰好一次；同会话重复触发不重复', async () => {
  const env = makeEnv();
  env.sessionsState.byId = { s1: chatRow('s1') };
  const dispose = env.mount();
  await flush();
  await flush();
  assert.deepEqual(env.selectCalls, ['nightcord']);
  assert.equal(env.ui.activePanelId, 'nightcord');
  assert.equal(env.registered.has('nightcord'), true);

  env.notifySessions();
  env.notifySessions();
  assert.deepEqual(env.selectCalls, ['nightcord']);
  dispose();
});

test('切到 standard 会话：激活面板是 nightcord 时 selectPanel(null)；不是时零调用', async () => {
  // 情况 A：chat 已进入（面板=nightcord）→ 切 standard → 退出
  const envA = makeEnv();
  envA.sessionsState.byId = { s1: chatRow('s1') };
  const disposeA = envA.mount();
  await flush();
  await flush();
  assert.deepEqual(envA.selectCalls, ['nightcord']);
  envA.setSession(standardRow('s2'));
  assert.deepEqual(envA.selectCalls, ['nightcord', null]);
  assert.equal(envA.ui.activePanelId, null);
  disposeA();

  // 情况 B：当前面板不是 nightcord → 切 standard 不调用
  const envB = makeEnv();
  envB.sessionsState.byId = { s1: standardRow('s1') };
  const disposeB = envB.mount();
  await flush();
  await flush();
  assert.equal(envB.selectCalls.length, 0);
  envB.setSession(standardRow('s2'));
  assert.equal(envB.selectCalls.length, 0);
  disposeB();
});

test('exitToConversation 后不再拽回；切走再切回可再次自动进入', async () => {
  const env = makeEnv();
  env.sessionsState.byId = { s1: chatRow('s1') };
  const dispose = env.mount();
  await flush();
  await flush();
  assert.deepEqual(env.selectCalls, ['nightcord']);

  env.NC.exitToConversation();
  assert.equal(env.ui.activePanelId, null);
  assert.deepEqual(env.selectCalls, ['nightcord', null]);

  env.notifySessions();
  env.setSessions([chatRow('s1')]);
  assert.deepEqual(env.selectCalls, ['nightcord', null], '主动退出后不再拽回');

  // 切到另一个 chat 会话：离开旧会话清 exited → 新会话可进入
  env.setSession(chatRow('s2'));
  assert.deepEqual(env.selectCalls, ['nightcord', null, 'nightcord']);

  // 切走再切回 s1：离开 s2 时清 s2，但 s1 的 exited 已在切换时被清掉
  env.setSession(chatRow('s1'));
  // s1 面板本来就是 nightcord，不重复调用
  assert.equal(env.ui.activePanelId, 'nightcord');
  dispose();
});

test('chat 会话里用户切到其它全局面板 → 记入 exited，后续不拽回', async () => {
  const env = makeEnv();
  env.sessionsState.byId = { s1: chatRow('s1') };
  const dispose = env.mount();
  await flush();
  await flush();
  assert.deepEqual(env.selectCalls, ['nightcord']);

  env.switchPanelByUser('plugins');
  assert.equal(env.ui.activePanelId, 'plugins');
  const callsAfterUserSwitch = env.selectCalls.length;
  env.notifySessions();
  assert.equal(env.selectCalls.length, callsAfterUserSwitch, '用户切走后不得抢回面板');
  assert.equal(env.ui.activePanelId, 'plugins');
  dispose();
});

test('同会话 preset 变化：非 chat → chat 自动进入；chat → 非 chat 退出', async () => {
  const env = makeEnv();
  env.sessionsState.byId = { s1: standardRow('s1') };
  const dispose = env.mount();
  await flush();
  await flush();
  assert.equal(env.selectCalls.length, 0);

  env.setSession(chatRow('s1'));
  assert.deepEqual(env.selectCalls, ['nightcord']);

  env.setSession(standardRow('s1'));
  assert.deepEqual(env.selectCalls, ['nightcord', null]);
  dispose();
});

test('ctx.inject 不执行回调（服务缺失）→ 零注册零报错', async () => {
  const env = makeEnv({ injectEnabled: false });
  env.sessionsState.byId = { s1: chatRow('s1') };
  const dispose = env.mount();
  await flush();
  await flush();
  assert.equal(env.selectCalls.length, 0);
  assert.equal(env.registered.size, 0);
  dispose();
});

test('subagent 会话沿 parentId 上溯到父会话', async () => {
  const env = makeEnv();
  env.sessionsState.byId = {
    parent: { id: 'parent', retainedBy: { mainView: 0 }, projectionValues: { agentPreset: 'chat' } },
    child: { id: 'child', origin: 'subagent', parentId: 'parent', retainedBy: { mainView: 1 }, projectionValues: {} },
  };
  const dispose = env.mount();
  await flush();
  await flush();
  assert.deepEqual(env.selectCalls, ['nightcord']);
  dispose();
});

/* ---------------- 面板组件与数据层联动 ---------------- */

test('面板组件挂载：创建 NC.page、_bind、attach；卸载 destroy + detach', async () => {
  const container = { id: 'fake-container' };
  const env = makeEnv({ reactContainer: container });
  env.sessionsState.byId = { s1: chatRow('s1') };

  const pageCalls = [];
  env.NC.page = {
    create: (c, handlers) => {
      pageCalls.push(['create', c, handlers]);
      return {
        destroy: () => pageCalls.push(['destroy']),
      };
    },
  };
  const clientCalls = [];
  env.NC.client = {
    attach: (arg) => clientCalls.push(['attach', arg]),
    detach: () => clientCalls.push(['detach']),
    send: (t) => clientCalls.push(['send', t]),
    stop: () => clientCalls.push(['stop']),
    clear: () => clientCalls.push(['clear']),
    _bind: (arg) => clientCalls.push(['_bind', arg]),
  };

  const dispose = env.mount();
  await flush();
  await flush();

  assert.equal(env.registered.has('nightcord'), true);
  assert.equal(clientCalls[0][0], 'attach');
  assert.deepEqual({ ...clientCalls[0][1] }, { sessionId: 's1', preset: 'chat' });

  const entry = env.registered.get('nightcord');
  assert.equal(entry.options.name, 'main');
  assert.equal(entry.options.key, 'nightcord');
  const vnode = entry.component();
  assert.equal(vnode.tag, 'div');
  assert.equal(vnode.props.className, 'nc-mount');

  assert.equal(pageCalls[0][0], 'create');
  assert.equal(pageCalls[0][1], container);
  const handlers = pageCalls[0][2];
  handlers.onSend('你好');
  handlers.onStop();
  handlers.onClear();
  handlers.onBack();
  assert.ok(clientCalls.some((c) => c[0] === 'send' && c[1] === '你好'));
  assert.ok(clientCalls.some((c) => c[0] === 'stop'));
  assert.ok(clientCalls.some((c) => c[0] === 'clear'));
  assert.ok(clientCalls.some((c) => c[0] === '_bind'));

  // 页面返回普通对话：加 exited 并 selectPanel(null)
  assert.equal(env.ui.activePanelId, null);
  assert.deepEqual(env.selectCalls, ['nightcord', null]);

  // 组件卸载：detach + destroy
  const cleanups = env.react.effects;
  assert.equal(cleanups.length, 1);
  cleanups[0]();
  assert.ok(clientCalls.filter((c) => c[0] === 'detach').length >= 1);
  assert.ok(pageCalls.some((c) => c[0] === 'destroy'));
  dispose();
});

test('用户资料：走宿主 /me（相对 document.baseURI）应用到页面；DOM 兜底；都没有保持默认', async () => {
  const container = { id: 'fake-container' };
  const fetchCalls = [];
  const env = makeEnv({
    reactContainer: container,
    fetchImpl: async (url) => {
      const u = String(url);
      fetchCalls.push(u);
      if (u.endsWith('nightcord-at-25/config')) {
        return { ok: true, json: async () => ({ enabled: true, petEnabled: true }) };
      }
      if (u.endsWith('nightcord-at-25/me')) {
        return {
          ok: true,
          json: async () => ({ ok: true, profile: { name: 'IMAWANOKIWA', avatarUrl: 'https://avatar.example/a.png' } }),
        };
      }
      return { ok: false, status: 404, json: async () => ({}) };
    },
  });
  env.sessionsState.byId = { s1: chatRow('s1') };
  const profiles = [];
  env.NC.page = {
    create: () => ({
      setUserProfile: (p) => profiles.push({ ...p }),
      destroy: () => {},
    }),
  };
  const dispose = env.mount();
  for (let i = 0; i < 6; i += 1) await flush();
  const entry = env.registered.get('nightcord');
  entry.component();
  for (let i = 0; i < 6; i += 1) await flush();

  assert.ok(fetchCalls.includes('dsh-app://app/nightcord-at-25/me'), '/me 必须相对 document.baseURI');
  assert.ok(fetchCalls.includes('dsh-app://app/nightcord-at-25/config'));
  assert.equal(profiles.length >= 1, true);
  assert.deepEqual(profiles[profiles.length - 1], {
    name: 'IMAWANOKIWA',
    avatar: 'https://avatar.example/a.png',
  });
  dispose();

  // DOM 兜底：/me 为空 → 扫描 16–32px 非 data: 头像 img 的 closest('button') 文本 + src
  const domEnv = makeEnv({
    reactContainer: container,
    images: [
      {
        src: 'data:image/png;base64,AAAA',
        getBoundingClientRect: () => ({ width: 24, height: 24 }),
        closest: () => ({ textContent: '不应命中' }),
      },
      {
        src: 'https://avatar.example/dom.png',
        getBoundingClientRect: () => ({ width: 24, height: 24 }),
        closest: () => ({ textContent: ' DOM_USER ' }),
      },
    ],
    fetchImpl: async (url) => {
      if (String(url).endsWith('nightcord-at-25/config')) {
        return { ok: true, json: async () => ({ enabled: true, petEnabled: true }) };
      }
      if (String(url).endsWith('nightcord-at-25/me')) {
        return { ok: true, json: async () => ({ ok: true, profile: null }) };
      }
      return { ok: false, status: 404, json: async () => ({}) };
    },
  });
  domEnv.sessionsState.byId = { s1: chatRow('s1') };
  const domProfiles = [];
  domEnv.NC.page = {
    create: () => ({
      setUserProfile: (p) => domProfiles.push({ ...p }),
      destroy: () => {},
    }),
  };
  const disposeDom = domEnv.mount();
  for (let i = 0; i < 6; i += 1) await flush();
  domEnv.registered.get('nightcord').component();
  for (let i = 0; i < 6; i += 1) await flush();
  assert.equal(domProfiles.length >= 1, true);
  assert.deepEqual(domProfiles[domProfiles.length - 1], {
    name: 'DOM_USER',
    avatar: 'https://avatar.example/dom.png',
  });
  disposeDom();
});

/* ---------------- 清理与静态约束 ---------------- */

test('卸载清理：退订、注销面板、detach、幂等', async () => {
  const env = makeEnv();
  env.sessionsState.byId = { s1: chatRow('s1') };
  const detachCalls = [];
  env.NC.client = { attach: () => {}, detach: () => detachCalls.push('detach') };
  const dispose = env.mount();
  await flush();
  await flush();

  assert.equal(env.registered.size, 1, '仅主面板');
  assert.equal(env.panelListeners.size, 1);
  assert.equal(env.sessionListeners.size, 1);
  assert.equal(detachCalls.length, 0, '面板仍激活时不 detach');

  dispose();
  dispose();
  assert.equal(env.registered.size, 0);
  assert.equal(env.panelListeners.size, 0);
  assert.equal(env.sessionListeners.size, 0);
  assert.equal(detachCalls.length, 1, '卸载时 detach 一次，且幂等');
});

test('源码约束：无 setInterval/setTimeout、无 import/export、无轮询', () => {
  assert.equal(/\bsetInterval\b/.test(SOURCE), false);
  assert.equal(/\bsetTimeout\b/.test(SOURCE), false);
  assert.equal(/^\s*(import|export)\b/m.test(SOURCE), false);
  assert.equal(/fetch\(\s*['"`]\//.test(SOURCE), false);
  assert.equal(/https?:\/\//i.test(SOURCE), false);
});

test('夜聊页样式注入：NIGHTCORD_CSS 写入 <style data-plugin-css="nightcord-at-25/page.css">，卸载时移除', async () => {
  const env = makeEnv({ css: '.nc-root{display:flex}' });
  env.sessionsState.byId = { s1: chatRow('s1') };
  const dispose = env.mount();
  await flush();
  await flush();
  assert.equal(env.headChildren.length, 1);
  const style = env.headChildren[0];
  assert.equal(style.tag, 'style');
  assert.equal(style.attrs['data-plugin-css'], 'nightcord-at-25/page.css');
  assert.equal(style.textContent, '.nc-root{display:flex}');
  dispose();
  assert.equal(env.headChildren.length, 0);
});

test('原生会话页「进入夜聊室」悬浮按钮：主动退出后可见、点击可再进入、非 chat 隐藏', async () => {
  const env = makeEnv();
  env.sessionsState.byId = { s1: chatRow('s1') };
  const dispose = env.mount();
  await flush();
  await flush();
  assert.deepEqual(env.selectCalls, ['nightcord']);

  // 进入夜聊页后：按钮隐藏（或尚未创建）
  const hiddenBtn = env.bodyChildren.find((el) => el.attrs['data-nightcord-entry'] === 'true');
  assert.ok(!hiddenBtn || hiddenBtn.style.display === 'none');

  // 退出到原生会话页
  env.NC.exitToConversation();
  assert.equal(env.ui.activePanelId, null);
  assert.equal(env.selectCalls[env.selectCalls.length - 1], null);

  const btn = env.bodyChildren.find((el) => el.attrs['data-nightcord-entry'] === 'true');
  assert.ok(btn, '原生会话页应显示「进入夜聊室」按钮');
  assert.equal(btn.tag, 'button');
  assert.equal(btn.textContent, '进入夜聊室');
  assert.equal(btn.style.display, 'inline-flex');

  // 点击后重新进入夜聊页（清除 exited）
  btn.click();
  assert.equal(env.ui.activePanelId, 'nightcord');
  assert.equal(env.selectCalls[env.selectCalls.length - 1], 'nightcord');
  assert.equal(btn.style.display, 'none');

  // 非 chat 会话：按钮隐藏
  env.setSession(standardRow('s2'));
  assert.equal(btn.style.display, 'none');

  // 卸载后按钮从 body 移除
  dispose();
  assert.equal(env.bodyChildren.length, 0);
});
