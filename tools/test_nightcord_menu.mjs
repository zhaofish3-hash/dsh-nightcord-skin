#!/usr/bin/env node
/* v1.2 P2 · 客户端右键菜单 miku-menu.js 单测（node:test，零依赖，零联网）。
 * 用 node:vm 加载 plugin/src/client/miku-menu.js：沙箱不提供 document/window，验证顶层无 DOM 访问；
 * 纯逻辑函数（缩放/透明度循环、在线成员切换、菜单四组构建）直接断言。 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(HERE, '..', 'plugin', 'src', 'client', 'miku-menu.js');
const SOURCE = fs.readFileSync(SRC, 'utf8');

const CHARACTERS = [
  { id: 'kanade', name: '宵崎奏' },
  { id: 'mafuyu', name: '朝比奈真冬' },
  { id: 'ena', name: '东云绘名' },
  { id: 'mizuki', name: '晓山瑞希' },
];
const ALL_IDS = CHARACTERS.map((c) => c.id);

function loadMenu() {
  const sandbox = {
    NC: { CHARACTERS },
    console,
  };
  vm.createContext(sandbox);
  // 沙箱没有 document / window / fetch：若源码顶层访问 DOM 会直接抛错
  vm.runInContext(SOURCE, sandbox, { filename: SRC });
  assert.ok(sandbox.NC.menu, 'miku-menu.js 必须挂载 NC.menu');
  return sandbox.NC.menu;
}

/** 把 vm 沙箱里创建的对象/数组归一化成宿主 realm 的普通值（避免跨 realm 原型断言差异） */
function plain(value) {
  return JSON.parse(JSON.stringify(value));
}

test('源码约束：无 import/export、无根绝对 fetch、无 EventSource、无 innerHTML、无远程 URL、无 setInterval', () => {
  assert.equal(/^\s*(import|export)\b/m.test(SOURCE), false);
  assert.equal(/fetch\(\s*['"`]\//.test(SOURCE), false);
  assert.equal(/\bEventSource\b/.test(SOURCE), false);
  assert.equal(/\binnerHTML\b/.test(SOURCE), false);
  assert.equal(/https?:\/\//i.test(SOURCE), false);
  assert.equal(/\bsetInterval\b/.test(SOURCE), false);
  assert.equal(/^(?:document|window)\./m.test(SOURCE), false, '顶层不得访问 document/window');
});

test('NC.menu 导出挂载函数与纯逻辑函数；客户端默认值与宿主 settings.DEFAULTS 完全一致', async () => {
  const menu = loadMenu();
  const { DEFAULTS } = await import('../plugin/src/host/settings.js');
  assert.equal(typeof menu.mount, 'function');
  assert.equal(typeof menu.cycleScale, 'function');
  assert.equal(typeof menu.cycleOpacity, 'function');
  assert.equal(typeof menu.toggleOnline, 'function');
  assert.equal(typeof menu.normalizeOnline, 'function');
  assert.equal(typeof menu.sections, 'function');
  assert.deepEqual(plain({ ...menu.defaults }), {
    nightcordChat: true,
    whiteMikuPet: true,
    backupOnClear: true,
    mikuAutoMemory: true,
    crisisCare: false,
    mikuModel: '',
    mikuKnowledgeBase: 'Nightcord 夜聊总结',
    petScale: 1,
    petOpacity: 1,
  });
  assert.deepEqual(plain({ ...menu.defaults }), { ...DEFAULTS });
});

test('缩放循环：1 → 1.2 → 0.8 → 1；未知值回到 1.2', () => {
  const menu = loadMenu();
  assert.equal(menu.cycleScale(1), 1.2);
  assert.equal(menu.cycleScale(1.2), 0.8);
  assert.equal(menu.cycleScale(0.8), 1);
  assert.equal(menu.cycleScale(1), 1.2);
  assert.equal(menu.cycleScale(0.5), 1.2);
  assert.equal(menu.cycleScale('1.2'), 0.8);
});

test('透明度循环：1 → 0.8 → 0.6 → 1；未知值回到 0.8', () => {
  const menu = loadMenu();
  assert.equal(menu.cycleOpacity(1), 0.8);
  assert.equal(menu.cycleOpacity(0.8), 0.6);
  assert.equal(menu.cycleOpacity(0.6), 1);
  assert.equal(menu.cycleOpacity(0.1), 0.8);
  assert.equal(menu.cycleOpacity('0.6'), 1);
});

test('在线成员切换：默认全在线、可下线/上线、保持角色顺序、忽略未知 id', () => {
  const menu = loadMenu();
  assert.deepEqual(plain(menu.normalizeOnline(ALL_IDS, ALL_IDS)), ALL_IDS);
  assert.deepEqual(plain(menu.normalizeOnline(['mizuki', 'bogus', 'kanade'], ALL_IDS)), ['kanade', 'mizuki']);
  assert.deepEqual(plain(menu.normalizeOnline(null, ALL_IDS)), []);

  assert.deepEqual(plain(menu.toggleOnline(ALL_IDS, 'kanade', ALL_IDS)), ['mafuyu', 'ena', 'mizuki']);
  assert.deepEqual(
    plain(menu.toggleOnline(['mafuyu', 'ena', 'mizuki'], 'kanade', ALL_IDS)),
    ['kanade', 'mafuyu', 'ena', 'mizuki'],
  );
  assert.deepEqual(plain(menu.toggleOnline([], 'ena', ALL_IDS)), ['ena']);
  assert.deepEqual(plain(menu.toggleOnline(ALL_IDS, 'nobody', ALL_IDS)), ALL_IDS);
  assert.deepEqual(plain(menu.toggleOnline(undefined, 'mizuki', ALL_IDS)), ['mizuki']);
});

test('菜单四组构建：插件开关 / 成员在线 / 白Miku 快捷动作 / 桌宠，勾选态与标签正确', () => {
  const menu = loadMenu();
  const sections = plain(menu.sections({
    settings: {
      nightcordChat: false,
      whiteMikuPet: true,
      backupOnClear: false,
      mikuAutoMemory: true,
      crisisCare: true,
      mikuModel: '',
      petScale: 1.2,
      petOpacity: 0.8,
    },
    online: ['kanade', 'ena'],
    diagOn: true,
    characters: CHARACTERS,
  }));

  assert.deepEqual(sections.map((s) => s.id), ['plugin', 'online', 'miku', 'pet']);
  assert.deepEqual(sections.map((s) => s.title), ['插件开关', '成员在线', '白Miku 快捷动作', '桌宠']);

  const plugin = sections[0].items;
  assert.deepEqual(plugin.map((i) => i.id), [
    'toggle:nightcordChat',
    'toggle:whiteMikuPet',
    'toggle:backupOnClear',
    'toggle:mikuAutoMemory',
    'toggle:crisisCare',
  ]);
  assert.deepEqual(plugin.map((i) => i.label), ['夜聊室', '桌宠', '清空时自动备份', '白Miku 自动记忆', '危机关怀（[CARE]）']);
  assert.deepEqual(plugin.map((i) => i.checked), [false, true, false, true, true]);

  const online = sections[1].items;
  assert.deepEqual(online.map((i) => i.id), ['online:kanade', 'online:mafuyu', 'online:ena', 'online:mizuki']);
  assert.deepEqual(online.map((i) => i.label), ['宵崎奏', '朝比奈真冬', '东云绘名', '晓山瑞希']);
  assert.deepEqual(online.map((i) => i.checked), [true, false, true, false]);

  const miku = sections[2].items;
  assert.deepEqual(miku.map((i) => i.id), ['miku:clearSession', 'miku:summarize', 'miku:model']);
  assert.equal(miku[0].label, '清空白Miku 会话');
  assert.equal(miku[1].label, '总结本次聊天写入知识库');
  assert.equal(miku[2].label, '模型：跟随默认');
  assert.deepEqual(miku.map((i) => i.checked), [null, null, null]);
  assert.deepEqual(miku.map((i) => !!i.hint), [true, true, true]);

  const pet = sections[3].items;
  assert.deepEqual(pet.map((i) => i.id), ['pet:resetPos', 'pet:scale', 'pet:opacity', 'pet:diag']);
  assert.equal(pet[0].label, '重置位置');
  assert.equal(pet[1].label, '缩放：1.2×');
  assert.equal(pet[2].label, '透明度：80%');
  assert.equal(pet[3].checked, true);

  // 指定模型时显示模型名；未给 online 时默认全在线
  const custom = plain(menu.sections({ settings: { mikuModel: 'deepseek-chat' } }));
  assert.equal(custom[2].items[2].label, '模型：deepseek-chat');
  assert.deepEqual(custom[1].items.map((i) => i.checked), [true, true, true, true]);

  // 有 /miku/status 时优先显示实际运行模型；已保存未重建时标「待重置」
  const running = plain(menu.sections({
    settings: { mikuModel: 'p:m2' },
    mikuStatus: { model: { provider: 'p', model: 'm1' }, pendingModel: { provider: 'p', model: 'm2' }, modelPending: true },
  }));
  assert.equal(running[2].items[2].label, '模型：p:m1 → p:m2（待重置）');
  const settled = plain(menu.sections({
    settings: { mikuModel: 'p:m2' },
    mikuStatus: { model: { provider: 'p', model: 'm2' }, pendingModel: { provider: 'p', model: 'm2' }, modelPending: false },
  }));
  assert.equal(settled[2].items[2].label, '模型：p:m2');
});

/* ---------------- 挂载与白Miku 快捷动作（v1.2 P6） ---------------- */

function makeFakeMenuEnv({ fetchHandler, sessionId = 'sess-1', promptValue = null } = {}) {
  const requests = [];
  const promptCalls = [];
  const docListeners = new Map();

  function makeEl(tag) {
    const listeners = new Map();
    const attrs = new Map();
    const el = {
      tagName: String(tag).toUpperCase(),
      parentElement: null,
      children: [],
      style: {},
      textContent: '',
      offsetWidth: 0,
      offsetHeight: 0,
      setAttribute(name, value) { attrs.set(name, String(value)); },
      getAttribute(name) { return attrs.has(name) ? attrs.get(name) : null; },
      removeAttribute(name) { attrs.delete(name); },
      hasAttribute(name) { return attrs.has(name); },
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
        for (const c of el.children) {
          if (c === node) return true;
          if (typeof c.contains === 'function' && c.contains(node)) return true;
        }
        return false;
      },
      addEventListener(type, fn) {
        if (!listeners.has(type)) listeners.set(type, []);
        listeners.get(type).push(fn);
      },
      removeEventListener(type, fn) {
        const list = listeners.get(type);
        if (!list) return;
        const idx = list.indexOf(fn);
        if (idx >= 0) list.splice(idx, 1);
      },
      click() {
        for (const fn of (listeners.get('click') || []).slice()) fn({});
      },
      getBoundingClientRect() { return { width: 240, height: 420 }; },
    };
    Object.defineProperty(el, 'firstChild', {
      get() { return el.children.length > 0 ? el.children[0] : null; },
    });
    return el;
  }

  const body = makeEl('body');
  const petContainer = makeEl('div');
  petContainer.setAttribute('data-white-miku-pet', 'true');
  body.appendChild(petContainer);

  function matchesAttr(el, sel) {
    const m = /^\[([A-Za-z0-9_-]+)="([^"]*)"\]$/.exec(sel);
    if (!m) return false;
    return el.getAttribute(m[1]) === m[2];
  }

  const doc = {
    baseURI: 'https://host/app/',
    body,
    createElement(tag) { return makeEl(tag); },
    addEventListener(type, fn, capture) {
      if (!docListeners.has(type)) docListeners.set(type, []);
      docListeners.get(type).push({ fn, capture: !!capture });
    },
    removeEventListener(type, fn) {
      const list = docListeners.get(type);
      if (!list) return;
      const idx = list.findIndex((x) => x.fn === fn);
      if (idx >= 0) list.splice(idx, 1);
    },
    _fire(type, evt) {
      for (const l of (docListeners.get(type) || []).slice()) l.fn(evt);
    },
    querySelectorAll(sel) {
      const out = [];
      const visit = (node) => {
        for (const c of node.children) {
          if (matchesAttr(c, sel)) out.push(c);
          visit(c);
        }
      };
      visit(body);
      return out;
    },
    querySelector(sel) {
      const all = doc.querySelectorAll(sel);
      return all.length > 0 ? all[0] : null;
    },
  };

  const win = {
    innerWidth: 1280,
    innerHeight: 800,
    __whiteMikuPet: { hitTest: () => true },
    prompt(msg, def) {
      promptCalls.push([msg, def]);
      return promptValue;
    },
    location: { reload() {} },
  };

  const defaults = {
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

  const fetchMock = (input, init = {}) => {
    const method = String(init.method || 'GET').toUpperCase();
    const url = String(input);
    const req = {
      url,
      method,
      body: init.body ? JSON.parse(init.body) : null,
      headers: init.headers || {},
    };
    requests.push(req);
    let custom;
    if (fetchHandler) custom = fetchHandler(req);
    if (custom !== undefined) return Promise.resolve(custom);
    if (url.endsWith('/nightcord-at-25/settings') && method === 'GET') {
      return Promise.resolve({ ok: true, status: 200, json: async () => ({ settings: {}, effective: { ...defaults } }) });
    }
    return Promise.resolve({ ok: true, status: 200, json: async () => ({ ok: true }) });
  };

  const sandbox = {
    NC: {
      CHARACTERS,
      client: { state: { sessionId } },
    },
    document: doc,
    window: win,
    fetch: fetchMock,
    URL,
    console: { warn: () => {}, log: () => {}, error: () => {} },
    setTimeout,
    clearTimeout,
  };
  vm.createContext(sandbox);
  vm.runInContext(SOURCE, sandbox, { filename: SRC });
  return {
    menu: sandbox.NC.menu,
    sandbox,
    doc,
    win,
    requests,
    promptCalls,
    defaults,
    setSessionId: (sid) => { sandbox.NC.client.state.sessionId = sid; },
    openMenu: () => doc._fire('contextmenu', { clientX: 120, clientY: 120, preventDefault() {}, target: petContainer }),
    findButton: (id) => {
      let found = null;
      const visit = (node) => {
        if (found) return;
        if (node.getAttribute && node.getAttribute('data-nc-menu-item') === id) {
          found = node;
          return;
        }
        for (const c of node.children) visit(c);
      };
      visit(doc.body);
      return found;
    },
    statusText: () => {
      const el = doc.querySelector('[data-nc-menu-status="true"]');
      return el ? el.textContent : '';
    },
  };
}

async function flushMenu() {
  for (let i = 0; i < 6; i += 1) await Promise.resolve();
  await new Promise((resolve) => setImmediate(resolve));
  for (let i = 0; i < 6; i += 1) await Promise.resolve();
}

test('挂载后右键菜单：清空白Miku会话 → POST /miku/reset 并显示状态行（成功 / 失败）', async () => {
  {
    const env = makeFakeMenuEnv();
    const dispose = env.menu.mount({}, (id) => id);
    await flushMenu();
    env.openMenu();
    await flushMenu();
    const btn = env.findButton('miku:clearSession');
    assert.ok(btn, '应渲染「清空白Miku 会话」菜单项');
    assert.equal(btn.textContent, '清空白Miku 会话');
    btn.click();
    await flushMenu();
    const posts = env.requests.filter((r) => r.url.endsWith('/nightcord-at-25/miku/reset'));
    assert.equal(posts.length, 1);
    assert.equal(posts[0].method, 'POST');
    assert.deepEqual(posts[0].body, {});
    assert.equal(env.statusText(), '已清空白Miku会话');
    dispose();
  }
  {
    const env = makeFakeMenuEnv({
      fetchHandler: (req) => {
        if (req.url.endsWith('/miku/reset')) {
          return { ok: false, status: 503, json: async () => ({ error: 'miku_unavailable', message: '白Miku 未接入' }) };
        }
        return undefined;
      },
    });
    const dispose = env.menu.mount({}, (id) => id);
    await flushMenu();
    env.openMenu();
    await flushMenu();
    env.findButton('miku:clearSession').click();
    await flushMenu();
    assert.equal(env.statusText(), '清空失败：白Miku 未接入');
    dispose();
  }
});

test('右键菜单：总结本次聊天 → POST /miku/summarize（带 sessionId）并显示成功/失败状态；无会话提示先进入夜聊室', async () => {
  {
    let summaryResponse = { ok: true, base: 'Nightcord 夜聊总结', title: '夜聊总结 2026-12-18 02:00' };
    const env = makeFakeMenuEnv({
      fetchHandler: (req) => {
        if (req.url.endsWith('/miku/summarize')) {
          return { ok: summaryResponse.ok !== false, status: summaryResponse.ok === false ? 503 : 200, json: async () => summaryResponse };
        }
        return undefined;
      },
    });
    const dispose = env.menu.mount({}, (id) => id);
    await flushMenu();
    env.openMenu();
    await flushMenu();
    const btn = env.findButton('miku:summarize');
    assert.equal(btn.textContent, '总结本次聊天写入知识库');
    btn.click();
    await flushMenu();
    const posts = env.requests.filter((r) => r.url.endsWith('/nightcord-at-25/miku/summarize'));
    assert.equal(posts.length, 1);
    assert.equal(posts[0].method, 'POST');
    assert.deepEqual(posts[0].body, { sessionId: 'sess-1' });
    assert.equal(env.statusText(), '已写入知识库「Nightcord 夜聊总结」');

    // 失败：状态行显示 总结失败：<error>
    summaryResponse = { ok: false, error: 'empty', message: '本次夜聊还没有可总结的内容' };
    env.findButton('miku:summarize').click();
    await flushMenu();
    assert.equal(env.statusText(), '总结失败：empty');
    dispose();
  }
  {
    const env = makeFakeMenuEnv({ sessionId: null });
    const dispose = env.menu.mount({}, (id) => id);
    await flushMenu();
    env.openMenu();
    await flushMenu();
    env.findButton('miku:summarize').click();
    await flushMenu();
    assert.equal(env.requests.some((r) => r.url.endsWith('/miku/summarize')), false);
    assert.equal(env.statusText(), '请先进入夜聊室再总结');
    dispose();
  }
});

test('右键菜单：模型 → window.prompt 输入 provider:model → POST /settings { mikuModel }；取消不发请求', async () => {
  {
    const env = makeFakeMenuEnv({
      promptValue: ' deepseek-account:deepseek-flash ',
      fetchHandler: (req) => {
        if (req.url.endsWith('/nightcord-at-25/settings') && req.method === 'POST') {
          return {
            ok: true,
            status: 200,
            json: async () => ({
              settings: req.body,
              effective: { ...env.defaults, mikuModel: req.body.mikuModel },
            }),
          };
        }
        return undefined;
      },
    });
    const dispose = env.menu.mount({}, (id) => id);
    await flushMenu();
    env.openMenu();
    await flushMenu();
    const btn = env.findButton('miku:model');
    assert.equal(btn.textContent, '模型：跟随默认');
    btn.click();
    await flushMenu();
    assert.equal(env.promptCalls.length, 1);
    assert.equal(env.promptCalls[0][0], '白Miku 模型（provider:model，留空=跟随默认）');
    assert.equal(env.promptCalls[0][1], '');
    const posts = env.requests.filter((r) => r.url.endsWith('/nightcord-at-25/settings') && r.method === 'POST');
    assert.equal(posts.length, 1);
    assert.deepEqual(posts[0].body, { mikuModel: 'deepseek-account:deepseek-flash' });
    assert.equal(env.statusText(), '模型已保存；清空白Miku 会话或重载插件后生效');
    dispose();
  }
  {
    const env = makeFakeMenuEnv({ promptValue: null });
    const dispose = env.menu.mount({}, (id) => id);
    await flushMenu();
    env.openMenu();
    await flushMenu();
    env.findButton('miku:model').click();
    await flushMenu();
    assert.equal(env.promptCalls.length, 1);
    assert.equal(env.requests.some((r) => r.url.endsWith('/nightcord-at-25/settings') && r.method === 'POST'), false);
    dispose();
  }
});

test('右键菜单打开时读取 /miku/status：实际模型与待生效模型都显示，保存/重置后刷新状态', async () => {
  let savedModel = '';
  let liveModel = { provider: 'deepseek-account', model: 'deepseek-flash' };
  const env = makeFakeMenuEnv({
    promptValue: 'deepseek-account:deepseek-pro',
    fetchHandler: (req) => {
      if (req.url.endsWith('/nightcord-at-25/miku/status')) {
        const desired = savedModel
          ? { provider: 'deepseek-account', model: savedModel.split(':')[1] || savedModel }
          : liveModel;
        return {
          ok: true,
          status: 200,
          json: async () => ({
            ready: true,
            model: liveModel,
            pendingModel: desired,
            modelPending: desired.provider !== liveModel.provider || desired.model !== liveModel.model,
          }),
        };
      }
      if (req.url.endsWith('/nightcord-at-25/settings') && req.method === 'POST') {
        savedModel = req.body.mikuModel;
        return {
          ok: true,
          status: 200,
          json: async () => ({ settings: req.body, effective: { ...env.defaults, mikuModel: savedModel } }),
        };
      }
      if (req.url.endsWith('/nightcord-at-25/miku/reset') && req.method === 'POST') {
        liveModel = { provider: 'deepseek-account', model: savedModel.split(':')[1] || savedModel };
        return { ok: true, status: 200, json: async () => ({ ok: true }) };
      }
      return undefined;
    },
  });
  const dispose = env.menu.mount({}, (id) => id);
  await flushMenu();
  env.openMenu();
  await flushMenu();
  assert.equal(env.findButton('miku:model').textContent, '模型：deepseek-account:deepseek-flash');
  const statusGets = env.requests.filter((r) => r.url.endsWith('/miku/status') && r.method === 'GET');
  assert.equal(statusGets.length, 1, '打开菜单应读取一次 /miku/status');

  env.findButton('miku:model').click();
  await flushMenu();
  assert.equal(
    env.findButton('miku:model').textContent,
    '模型：deepseek-account:deepseek-flash → deepseek-account:deepseek-pro（待重置）',
  );
  assert.equal(env.statusText(), '模型已保存；清空白Miku 会话或重载插件后生效');

  env.findButton('miku:clearSession').click();
  await flushMenu();
  assert.equal(env.findButton('miku:model').textContent, '模型：deepseek-account:deepseek-pro');
  assert.equal(env.statusText(), '已清空白Miku会话');
  dispose();
});

test('F-10 模型状态按请求代次生效：慢的旧 /miku/status 不能把「待重置」盖回旧状态', async () => {
  const pending = [];
  const env = makeFakeMenuEnv({
    promptValue: 'deepseek-account:deepseek-pro',
    fetchHandler: (req) => {
      if (req.url.endsWith('/nightcord-at-25/miku/status')) {
        return new Promise((resolve) => {
          pending.push(resolve);
        });
      }
      if (req.url.endsWith('/nightcord-at-25/settings') && req.method === 'POST') {
        return {
          ok: true,
          status: 200,
          json: async () => ({ settings: req.body, effective: { ...env.defaults, mikuModel: req.body.mikuModel } }),
        };
      }
      return undefined;
    },
  });
  const dispose = env.menu.mount({}, (id) => id);
  await flushMenu();
  env.openMenu();
  await flushMenu();
  assert.equal(pending.length, 1, '打开菜单发起第一次状态请求');
  env.findButton('miku:model').click();
  await flushMenu();
  assert.equal(pending.length, 2, '保存模型后发起第二次状态请求');

  // 第二次（最新）先返回：显示待重置
  pending[1]({
    ok: true,
    status: 200,
    json: async () => ({
      ready: true,
      model: { provider: 'a', model: 'old' },
      pendingModel: { provider: 'a', model: 'new' },
      modelPending: true,
    }),
  });
  await flushMenu();
  assert.equal(env.findButton('miku:model').textContent, '模型：a:old → a:new（待重置）');

  // 打开菜单时的旧请求晚到：不得覆盖新状态
  pending[0]({
    ok: true,
    status: 200,
    json: async () => ({
      ready: true,
      model: { provider: 'a', model: 'older' },
      pendingModel: { provider: 'a', model: 'older' },
      modelPending: false,
    }),
  });
  await flushMenu();
  assert.equal(env.findButton('miku:model').textContent, '模型：a:old → a:new（待重置）');
  dispose();
});
