#!/usr/bin/env node
/* T07 夜聊页面组件 page.js 单测（node:test + 最小 DOM mock，零依赖，零联网）。 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PAGE = path.join(HERE, '..', 'plugin', 'src', 'client', 'page.js');
const SOURCE = fs.readFileSync(PAGE, 'utf8');

/* ---------------- 最小 DOM 桩 ---------------- */

class FakeElement {
  constructor(tag, doc) {
    this.tagName = String(tag).toUpperCase();
    this.ownerDocument = doc;
    this.parentElement = null;
    this.children = [];
    this.attributes = new Map();
    this.listeners = new Map();
    this.className = '';
    this.id = '';
    this.hidden = false;
    this.disabled = false;
    this.placeholder = '';
    this.value = '';
    this.type = '';
    this.src = '';
    this.style = { height: '' };
    this.scrollTop = 0;
    this.scrollHeight = 0;
    this.clientHeight = 0;
    this._text = '';
  }

  get textContent() {
    if (this.children.length > 0) return this.children.map((c) => c.textContent).join('');
    return this._text;
  }

  set textContent(value) {
    this.children = [];
    this._text = value === null || value === undefined ? '' : String(value);
  }

  setAttribute(name, value) {
    this.attributes.set(name, String(value));
  }

  getAttribute(name) {
    return this.attributes.has(name) ? this.attributes.get(name) : null;
  }

  hasAttribute(name) {
    return this.attributes.has(name);
  }

  removeAttribute(name) {
    this.attributes.delete(name);
  }

  appendChild(child) {
    if (child.parentElement) child.remove();
    child.parentElement = this;
    this.children.push(child);
    return child;
  }

  insertBefore(child, reference) {
    if (child.parentElement) child.remove();
    child.parentElement = this;
    const index = this.children.indexOf(reference);
    if (index < 0) this.children.push(child);
    else this.children.splice(index, 0, child);
    return child;
  }

  remove() {
    if (!this.parentElement) return;
    const parent = this.parentElement;
    this.parentElement = null;
    parent.children = parent.children.filter((c) => c !== this);
  }

  addEventListener(type, fn) {
    if (!this.listeners.has(type)) this.listeners.set(type, new Set());
    this.listeners.get(type).add(fn);
  }

  removeEventListener(type, fn) {
    this.listeners.get(type)?.delete(fn);
  }

  dispatch(type, event = {}) {
    const ev = {
      type,
      defaultPrevented: false,
      preventDefault() {
        ev.defaultPrevented = true;
      },
      ...event,
    };
    for (const fn of [...(this.listeners.get(type) || [])]) fn(ev);
    return ev;
  }

  click() {
    return this.dispatch('click');
  }

  focus() {
    this.ownerDocument.activeElement = this;
  }

  querySelectorAll(selector) {
    const found = [];
    const match = (el) => {
      if (selector.startsWith('.')) return el.className.split(/\s+/).includes(selector.slice(1));
      if (selector.startsWith('#')) return el.id === selector.slice(1);
      return el.tagName === selector.toUpperCase();
    };
    const visit = (node) => {
      for (const child of node.children) {
        if (match(child)) found.push(child);
        visit(child);
      }
    };
    visit(this);
    return found;
  }

  querySelector(selector) {
    return this.querySelectorAll(selector)[0] ?? null;
  }
}

class FakeDocument {
  constructor() {
    this.activeElement = null;
  }

  createElement(tag) {
    return new FakeElement(tag, this);
  }
}

function createEnv() {
  const document = new FakeDocument();
  const container = document.createElement('div');
  const timers = new Map();
  let nextTimer = 1;

  const storageMap = new Map();
  const localStorage = {
    getItem: (k) => (storageMap.has(k) ? storageMap.get(k) : null),
    setItem: (k, v) => {
      storageMap.set(String(k), String(v));
    },
    removeItem: (k) => {
      storageMap.delete(String(k));
    },
  };
  const sandbox = {
    NC: {},
    document,
    console,
    localStorage,
    setTimeout: (fn, ms) => {
      const id = nextTimer++;
      timers.set(id, { fn, ms });
      return id;
    },
    clearTimeout: (id) => {
      timers.delete(id);
    },
  };
  vm.createContext(sandbox);
  vm.runInContext(SOURCE, sandbox, { filename: PAGE });

  const calls = { send: [], stop: 0, back: 0, clear: 0 };
  const handlers = {
    onSend: (t) => calls.send.push(t),
    onStop: () => {
      calls.stop += 1;
    },
    onBack: () => {
      calls.back += 1;
    },
    onClear: () => {
      calls.clear += 1;
    },
  };
  const page = sandbox.NC.page.create(container, handlers);

  const $ = (selector) => container.querySelector(selector);
  const $$ = (selector) => container.querySelectorAll(selector);
  const input = () => $('#nc-input');
  const fireTimers = () => {
    const pending = [...timers.entries()];
    timers.clear();
    for (const [, t] of pending) t.fn();
  };

  return { NC: sandbox.NC, document, container, page, calls, $, $$, input, fireTimers, timers, storageMap };
}

function enterText(env, text) {
  env.input().value = text;
  env.input().dispatch('input');
}

function pressEnter(env, extra = {}) {
  return env.input().dispatch('keydown', { key: 'Enter', keyCode: 13, shiftKey: false, ...extra });
}

function sampleRecord() {
  return {
    v: 1,
    sessionId: 's1',
    turns: [
      {
        id: 't1',
        status: 'done',
        reason: null,
        care: false,
        user: { text: '今天好累', at: '2026-12-17T10:00:00.000Z' },
        startedAt: '2026-12-17T10:00:00.000Z',
        endedAt: '2026-12-17T10:01:00.000Z',
        rounds: [
          {
            n: 1,
            order: ['kanade', 'ena', 'mizuki', 'mafuyu'],
            lines: [
              { speaker: 'kanade', style: '温柔', pass: false, care: false, text: '辛苦了……', raw: null, ms: 1, error: null, usage: null },
              { speaker: 'ena', style: '吐槽', pass: true, care: false, text: '', raw: null, ms: 1, error: null, usage: null },
              { speaker: 'mizuki', style: '俏皮', pass: false, care: false, text: '', raw: null, ms: 1, error: 'TIMEOUT', usage: null },
              { speaker: 'mafuyu', style: '平静', pass: false, care: false, text: '嗯。', raw: null, ms: 1, error: null, usage: null },
            ],
          },
        ],
      },
    ],
  };
}

/* ---------------- 结构 ---------------- */

test('create 渲染完整骨架：4 名成员、输入框、按钮、桌宠空位', () => {
  const env = createEnv();
  assert.equal(env.$$('.nc-root').length, 1);
  assert.equal(env.$('.nc-root').getAttribute('data-nc-panel'), 'nightcord');
  assert.equal(env.$$('.nc-member').length, 4);
  assert.deepEqual(
    env.$$('.nc-member').map((m) => m.getAttribute('data-nc-member')),
    ['kanade', 'mafuyu', 'ena', 'mizuki'],
  );
  assert.equal(env.$('#nc-messages').getAttribute('aria-live'), 'polite');
  assert.equal(env.$('#nc-pet-slot').getAttribute('data-nc-slot'), 'pet');
  assert.equal(env.$('#nc-pet-slot').getAttribute('aria-hidden'), 'true');
  assert.equal(env.$('#nc-pet-slot').children.length, 0);
  assert.equal(env.$('#nc-stop').hidden, true);
  assert.equal(env.$('#nc-send').hidden, false);
  assert.equal(env.$('.nc-empty').textContent.length > 0, true);
});

/* ---------------- IME 与输入 ---------------- */

test('IME：compositionstart 后 Enter 不发送；compositionend 后 Enter 发送', () => {
  const env = createEnv();
  enterText(env, '你好');
  env.input().dispatch('compositionstart');
  pressEnter(env);
  assert.equal(env.calls.send.length, 0, '组词中不发送');
  env.input().dispatch('compositionend');
  pressEnter(env);
  assert.equal(env.calls.send.length, 1);
  assert.equal(env.calls.send[0], '你好');
});

test('keyCode 229 / isComposing 时不发送', () => {
  const env = createEnv();
  enterText(env, '你好');
  pressEnter(env, { keyCode: 229 });
  pressEnter(env, { isComposing: true });
  assert.equal(env.calls.send.length, 0);
});

test('Enter 发送 / Shift+Enter 不发送 / 空串不发送 / 发送后清空并进入 busy', () => {
  const env = createEnv();
  enterText(env, '   ');
  pressEnter(env);
  assert.equal(env.calls.send.length, 0);

  enterText(env, '今天好累');
  const ev = pressEnter(env, { shiftKey: true });
  assert.equal(env.calls.send.length, 0);
  assert.equal(ev.defaultPrevented, false, 'Shift+Enter 不阻止换行');

  pressEnter(env);
  assert.deepEqual(env.calls.send, ['今天好累']);
  assert.equal(env.input().value, '');
  assert.equal(env.input().disabled, true);
  assert.equal(env.input().placeholder, env.NC.STRINGS.placeholderBusy);
  assert.equal(env.$('#nc-stop').hidden, false);
  assert.equal(env.$('#nc-send').hidden, true);
});

test('submit 事件同样发送；停止按钮触发 onStop 并立即禁用', () => {
  const env = createEnv();
  enterText(env, '在吗');
  env.$('.nc-composer').dispatch('submit');
  assert.deepEqual(env.calls.send, ['在吗']);

  const stop = env.$('#nc-stop');
  stop.click();
  assert.equal(env.calls.stop, 1);
  assert.equal(stop.disabled, true);
});

/* ---------------- 渲染 ---------------- */

test('render(record)：过滤 pass/error 行，data-nc-role 正确，文本走 textContent', () => {
  const env = createEnv();
  env.page.render(sampleRecord());
  const msgs = env.$$('.nc-msg');
  assert.equal(msgs.length, 3, 'user + kanade + mafuyu（pass 与 error 行不渲染）');
  assert.deepEqual(msgs.map((m) => m.getAttribute('data-nc-role')), ['user', 'kanade', 'mafuyu']);
  assert.equal(msgs[0].querySelector('.nc-msg-text').textContent, '今天好累');
  assert.equal(msgs[1].querySelector('.nc-msg-text').textContent, '辛苦了……');
  assert.equal(msgs[2].querySelector('.nc-msg-text').textContent, '嗯。');
  assert.equal(env.$$('.nc-empty').length, 0);
  assert.equal(env.$$('.nc-msg-user').length, 1);
});

test('render(null) / 空 turns → 显示 .nc-empty', () => {
  const env = createEnv();
  env.page.render(sampleRecord());
  env.page.render(null);
  assert.equal(env.$$('.nc-msg').length, 0);
  assert.equal(env.$$('.nc-empty').length, 1);
  env.page.render({ v: 1, turns: [] });
  assert.equal(env.$$('.nc-empty').length, 1);
});

test('care 行后出现 .nc-care 且同一 turn 只出现一次；showCare 不重复', () => {
  const env = createEnv();
  const record = sampleRecord();
  record.turns[0].care = true;
  record.turns[0].rounds[0].lines.push({
    speaker: 'mizuki', style: '认真', pass: false, care: true, text: '如果你现在很难受，请先联系身边信任的人。', raw: null, ms: 1, error: null, usage: null,
  });
  env.page.render(record);
  assert.equal(env.$$('.nc-care').length, 1);
  assert.ok(env.$('.nc-care').textContent.includes('如果你现在真的很难受'));

  // 再次 showCare 同一 turn 不追加
  const added = env.page.showCare('t1');
  assert.equal(added, false);
  assert.equal(env.$$('.nc-care').length, 1);
  // 新 turn 可追加
  assert.equal(env.page.showCare('t2'), true);
  assert.equal(env.$$('.nc-care').length, 2);
});

test('appendLine：忽略 pass/error 行，成功行追加且移除空状态', () => {
  const env = createEnv();
  assert.equal(env.page.appendLine('t1', 1, { speaker: 'ena', pass: true, care: false, text: '', error: null }), false);
  assert.equal(env.page.appendLine('t1', 1, { speaker: 'ena', pass: false, care: false, text: '', error: 'TIMEOUT' }), false);
  assert.equal(env.$$('.nc-msg').length, 0);

  const ok = env.page.appendLine('t1', 1, { speaker: 'ena', pass: false, care: false, text: '哈？', error: null });
  assert.equal(ok, true);
  assert.equal(env.$$('.nc-empty').length, 0);
  const msgs = env.$$('.nc-msg');
  assert.equal(msgs.length, 1);
  assert.equal(msgs[0].getAttribute('data-nc-role'), 'ena');
  assert.equal(msgs[0].querySelector('.nc-msg-text').textContent, '哈？');
});

/* ---------------- typing / turn / banner / enabled ---------------- */

test('setTyping：显示含角色名的正在输入；null 隐藏', () => {
  const env = createEnv();
  env.page.setTyping('ena');
  const typing = env.$('.nc-typing');
  assert.ok(typing);
  assert.equal(typing.hidden, false);
  assert.ok(typing.querySelector('.nc-typing-text').textContent.includes('enana'));
  env.page.setTyping(null);
  assert.equal(typing.hidden, true);
});

test('setTurn：running → busy；done 解除；failed 显示横幅并恢复输入', () => {
  const env = createEnv();
  env.page.setTurn('running');
  assert.equal(env.$('#nc-stop').hidden, false);
  assert.equal(env.input().disabled, true);
  env.page.setTurn('done', null);
  assert.equal(env.$('#nc-stop').hidden, true);
  assert.equal(env.$('#nc-send').hidden, false);
  assert.equal(env.input().disabled, false);

  env.page.setTurn('failed', 'timeout');
  assert.equal(env.$('.nc-banner').hidden, false);
  assert.ok(env.$('.nc-banner').textContent.includes(env.NC.STRINGS.errTimeout));

  env.page.setBanner('自定义错误');
  assert.equal(env.$('.nc-banner').textContent, '自定义错误');
  env.page.setBanner(null);
  assert.equal(env.$('.nc-banner').hidden, true);
});

test('setEnabled(false)：输入与发送禁用', () => {
  const env = createEnv();
  env.page.setEnabled(false);
  assert.equal(env.input().disabled, true);
  assert.equal(env.$('#nc-send').disabled, true);
  env.page.setEnabled(true);
  assert.equal(env.input().disabled, false);
});

/* ---------------- 两步清空 ---------------- */

test('两步清空：首次不调 onClear，第二次才调；超时自动还原', () => {
  const env = createEnv();
  const clear = env.$('#nc-clear');
  clear.click();
  assert.equal(env.calls.clear, 0);
  assert.equal(clear.getAttribute('data-nc-armed'), 'true');
  assert.equal(clear.textContent, env.NC.STRINGS.clearConfirm);

  // 3 s 超时还原
  env.fireTimers();
  assert.equal(clear.getAttribute('data-nc-armed'), null);
  assert.equal(clear.textContent, env.NC.STRINGS.clear);

  // 再点两次
  clear.click();
  clear.click();
  assert.equal(env.calls.clear, 1);
  assert.equal(clear.getAttribute('data-nc-armed'), null);
});

test('busy 时点击清空不调 onClear，只提示', () => {
  const env = createEnv();
  env.page.setTurn('running');
  env.$('#nc-clear').click();
  env.$('#nc-clear').click();
  assert.equal(env.calls.clear, 0);
  assert.equal(env.$('.nc-banner').textContent, env.NC.STRINGS.busyClear);
});

/* ---------------- 返回 / 销毁 ---------------- */

test('返回按钮触发 onBack', () => {
  const env = createEnv();
  env.$('#nc-back').click();
  assert.equal(env.calls.back, 1);
});

test('destroy：移除监听、清空 DOM，之后事件不再触发', () => {
  const env = createEnv();
  const input = env.input();
  const composer = env.$('.nc-composer');
  env.page.render(sampleRecord());
  env.page.destroy();
  assert.equal(env.container.children.length, 0);
  // 已移除节点的监听不再生效
  input.value = '你好';
  input.dispatch('keydown', { key: 'Enter', keyCode: 13, shiftKey: false });
  composer.dispatch('submit');
  assert.equal(env.calls.send.length, 0);
  // 再调用 API 不抛异常
  assert.doesNotThrow(() => {
    env.page.render(sampleRecord());
    env.page.appendLine('t1', 1, { speaker: 'ena', pass: false, care: false, text: '嗯', error: null });
    env.page.setTyping('ena');
    env.page.setTurn('done', null);
    env.page.destroy();
  });
});

test('源码约束：无 import/export、无 fetch、无 setInterval、innerHTML 仅允许清空', () => {
  assert.equal(/^\s*(import|export)\b/m.test(SOURCE), false);
  assert.equal(/\bfetch\s*\(/.test(SOURCE), false);
  assert.equal(/\bsetInterval\b/.test(SOURCE), false);
  const innerHtmlUses = SOURCE.match(/innerHTML\s*[+\-]?=(?!=)\s*[^\s;]+/g) || [];
  for (const use of innerHtmlUses) {
    assert.ok(/innerHTML\s*=\s*(''|""|``)$/.test(use.trim()), `非空 innerHTML 赋值：${use}`);
  }
});

test('T10 文案：STRINGS 键齐全、无占位残留、无具体电话号码', () => {
  const env = createEnv();
  const table = env.NC.STRINGS;
  const required = [
    'channelTitle', 'channelSub', 'placeholder', 'placeholderBusy', 'send', 'stop', 'back',
    'clear', 'clearConfirm', 'busyClear', 'empty', 'typing', 'care',
    'errTimeout', 'errAuth', 'errQuota', 'errNetwork', 'errNoModel', 'errGeneric',
    'quiet', 'retryHint', 'noOnline', 'mikuName',
  ];
  for (const key of required) {
    assert.equal(typeof table[key], 'string', `缺少 STRINGS.${key}`);
    assert.ok(table[key].length > 0, `STRINGS.${key} 为空`);
  }
  // page.js 里 str('key') 引用的键都必须存在
  const refs = [...SOURCE.matchAll(/str\('([A-Za-z0-9_]+)'/g)].map((m) => m[1]);
  for (const key of new Set(refs)) {
    assert.ok(key in table, `page.js 引用了不存在的 STRINGS.${key}`);
  }
  for (const [key, value] of Object.entries(table)) {
    assert.ok(!/TODO|占位|placeholder text/i.test(value), `STRINGS.${key} 含占位残留：${value}`);
    assert.ok(!/\d{5,}/.test(value), `STRINGS.${key} 不应含具体电话号码：${value}`);
  }
  assert.ok(table.care.includes('你不是一个人'));
  assert.equal(table.typing.includes('{name}'), true);
});


/* ---------------- 网名显示 / 在线开关 / 用户资料（v1.2 阶段一） ---------------- */

test('消息头显示角色网名（K / 雪 / enana / Amia），侧栏保留中文名', () => {
  const env = createEnv();
  env.page.render({
    v: 1,
    sessionId: 's1',
    turns: [
      {
        id: 't1',
        status: 'done',
        user: { text: '大家好', at: '2026-12-17T10:00:00.000Z' },
        rounds: [
          {
            n: 1,
            order: ['kanade', 'mafuyu', 'ena', 'mizuki'],
            lines: [
              { speaker: 'kanade', style: 'x', pass: false, care: false, text: '嗯。', raw: null, ms: 1, error: null, usage: null },
              { speaker: 'mafuyu', style: 'x', pass: false, care: false, text: '你好。', raw: null, ms: 1, error: null, usage: null },
              { speaker: 'ena', style: 'x', pass: false, care: false, text: '哈？', raw: null, ms: 1, error: null, usage: null },
              { speaker: 'mizuki', style: 'x', pass: false, care: false, text: '在呢～', raw: null, ms: 1, error: null, usage: null },
            ],
          },
        ],
      },
    ],
  });
  const names = env.$$('.nc-msg-name').map((n) => n.textContent);
  assert.deepEqual(names, ['你', 'K', '雪', 'enana', 'Amia']);
  // 侧栏成员仍是中文名
  assert.deepEqual(
    env.$$('.nc-member-name').map((n) => n.textContent),
    ['宵崎奏', '朝比奈真冬', '东云绘名', '晓山瑞希'],
  );
});

test('侧栏点击成员切换在线：class/aria/localStorage 更新，onSend 带上 online 列表', () => {
  const env = createEnv();
  const items = env.$$('.nc-member');
  assert.equal(items.length, 4);
  // 默认全在线
  assert.deepEqual(Array.from(env.page.getOnline()), ['kanade', 'mafuyu', 'ena', 'mizuki']);
  assert.equal(items[2].getAttribute('aria-pressed'), 'true');

  // 点击绘名 → 下线
  items[2].dispatch('click', {});
  assert.deepEqual(Array.from(env.page.getOnline()), ['kanade', 'mafuyu', 'mizuki']);
  assert.ok(String(items[2].className).includes('nc-member-offline'));
  assert.equal(items[2].getAttribute('aria-pressed'), 'false');
  assert.deepEqual(JSON.parse(env.storageMap.get('nightcord-at-25:online')), ['kanade', 'mafuyu', 'mizuki']);

  // 发送时 onSend 第二个参数带在线列表
  const sent = [];
  const env2 = createEnv();
  env2.page.destroy();
  const container2 = env2.document.createElement('div');
  const page2 = env2.NC.page.create(container2, { onSend: (t, online) => sent.push({ t, online }) });
  const items2 = container2.querySelectorAll('.nc-member');
  items2[0].dispatch('click', {}); // 奏下线
  const input2 = container2.querySelector('#nc-input');
  input2.value = '在吗';
  input2.dispatch('keydown', { key: 'Enter', keyCode: 13, shiftKey: false });
  assert.equal(sent.length, 1);
  assert.equal(sent[0].t, '在吗');
  assert.deepEqual(Array.from(sent[0].online), ['mafuyu', 'ena', 'mizuki']);
  page2.destroy();

  // 全部下线 → 不发送，显示提示横幅（先清掉上一步写入的在线状态）
  const sent3 = [];
  env2.storageMap.delete('nightcord-at-25:online');
  const container3 = env2.document.createElement('div');
  const page3 = env2.NC.page.create(container3, { onSend: (t, online) => sent3.push({ t, online }) });
  for (const it of container3.querySelectorAll('.nc-member')) it.dispatch('click', {});
  const input3 = container3.querySelector('#nc-input');
  input3.value = '有人吗';
  input3.dispatch('keydown', { key: 'Enter', keyCode: 13, shiftKey: false });
  assert.equal(sent3.length, 0);
  const banner = container3.querySelector('.nc-banner');
  assert.equal(banner.hidden, false);
  assert.ok(banner.textContent.includes('至少让一个人在线上'));
  page3.destroy();
});

test('在线状态从 localStorage 恢复；非法值回退全在线', () => {
  const env = createEnv();
  env.page.setOnline(['ena', 'mizuki']);
  env.page.destroy();

  // 重新创建：读取持久化值
  const c2 = env.document.createElement('div');
  const p2 = env.NC.page.create(c2, {});
  assert.deepEqual(Array.from(p2.getOnline()), ['ena', 'mizuki']);
  assert.ok(String(c2.querySelectorAll('.nc-member')[0].className).includes('nc-member-offline'));
  p2.destroy();

  // 非法 JSON → 全员在线
  env.storageMap.set('nightcord-at-25:online', '{broken');
  const c3 = env.document.createElement('div');
  const p3 = env.NC.page.create(c3, {});
  assert.deepEqual(Array.from(p3.getOnline()), ['kanade', 'mafuyu', 'ena', 'mizuki']);
  p3.destroy();
});

test('setUserProfile：改用户名与头像（用户消息头名字跟随）', () => {
  const env = createEnv();
  env.page.render({
    v: 1,
    sessionId: 's1',
    turns: [{ id: 't1', status: 'done', user: { text: '你好', at: '2026-12-17T10:00:00.000Z' }, rounds: [] }],
  });
  env.page.setUserProfile({ name: '阿星', avatar: 'https://example.invalid/a.png' });
  assert.equal(env.$$('.nc-msg-name')[0].textContent, '阿星');
  const imgs = env.$$('.nc-avatar').filter((n) => n.tagName === 'IMG');
  assert.equal(imgs.length, 1);
  assert.equal(imgs[0].src, 'https://example.invalid/a.png');
  // 再改名字，已渲染的用户消息头同步更新
  env.page.setUserProfile({ name: '小星' });
  assert.equal(env.$$('.nc-msg-name')[0].textContent, '小星');
});

/* ---------------- 白Miku 公开插话（v1.2 P5） ---------------- */

test('render 渲染 turn.mikuLines（用户消息之后、四人 rounds 之前），名字用「白Miku」；appendLine 接受 speaker=miku', () => {
  const env = createEnv();
  assert.equal(env.NC.STRINGS.mikuName, '白Miku');
  const record = sampleRecord();
  record.turns[0].mikuLines = [{ speaker: 'miku', text: '我在呢～', at: '2026-12-17T10:00:30.000Z' }];
  env.page.render(record);
  const msgs = env.$$('.nc-msg');
  assert.deepEqual(msgs.map((m) => m.getAttribute('data-nc-role')), ['user', 'miku', 'kanade', 'mafuyu']);
  assert.deepEqual(env.$$('.nc-msg-name').map((n) => n.textContent), ['你', '白Miku', 'K', '雪']);
  assert.equal(msgs[1].querySelector('.nc-msg-text').textContent, '我在呢～');
  assert.ok(msgs[1].querySelector('.nc-msg-time'));

  // 实时 SSE line 事件（round 0，speaker miku，字段与宿主 emit 一致）
  env.page.render(null);
  const ok = env.page.appendLine('t1', 0, {
    speaker: 'miku', style: '', pass: false, care: false, text: '我又来了～', raw: null, ms: 12, error: null, usage: null,
  });
  assert.equal(ok, true);
  const live = env.$$('.nc-msg');
  assert.equal(live.length, 1);
  assert.equal(live[0].getAttribute('data-nc-role'), 'miku');
  assert.equal(live[0].querySelector('.nc-msg-name').textContent, '白Miku');
  assert.equal(live[0].querySelector('.nc-msg-text').textContent, '我又来了～');

  // 空文本 / 非法条目跳过
  env.page.render({ v: 1, turns: [{ id: 't2', status: 'done', user: { text: 'hi', at: '2026-12-17T10:00:00.000Z' }, mikuLines: [null, { speaker: 'miku', text: '' }], rounds: [] }] });
  assert.deepEqual(env.$$('.nc-msg').map((m) => m.getAttribute('data-nc-role')), ['user']);
});
