#!/usr/bin/env node
/* 手写测试：用最小 DOM/宿主 mock 验证 plugin/client.js 的运行时契约。
 * 零第三方依赖，Node 18+ 内置 node:test / node:vm。 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const CLIENT = path.join(HERE, '..', 'plugin', 'client.js');

function camel(name) {
  return name.replace(/-([a-z])/g, (_, char) => char.toUpperCase());
}

function splitSelector(selector) {
  const parts = [];
  let current = '';
  let depth = 0;
  for (const char of selector.trim()) {
    if (char === '[') depth += 1;
    if (char === ']') depth -= 1;
    if (/\s/.test(char) && depth === 0) {
      if (current) parts.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  if (current) parts.push(current);
  return parts;
}

function matchesSimple(element, selector) {
  const match = selector.match(/^\[([^\]=]+)(?:=(['"]?)(.*?)\2)?\]$/);
  if (!match) return false;
  const [, name, , value] = match;
  if (!element.hasAttribute(name)) return false;
  return value === undefined || element.getAttribute(name) === value;
}

function matches(element, selector) {
  const parts = splitSelector(selector);
  let current = element;
  if (!matchesSimple(current, parts.pop())) return false;
  while (parts.length > 0) {
    const wanted = parts.pop();
    current = current.parentElement;
    while (current && !matchesSimple(current, wanted)) current = current.parentElement;
    if (!current) return false;
  }
  return true;
}

class FakeElement {
  constructor(tagName, ownerDocument) {
    this.tagName = tagName.toUpperCase();
    this.ownerDocument = ownerDocument;
    this.attributes = new Map();
    this.children = [];
    this.parentElement = null;
    this.listeners = new Map();
    this.dataset = {};
    this.style = {
      values: new Map(),
      setProperty(name, value) { this.values.set(name, String(value)); },
      removeProperty(name) { this.values.delete(name); },
      getPropertyValue(name) { return this.values.get(name) ?? ''; },
    };
    this.textContent = '';
    this.className = '';
    this.title = '';
    this.type = '';
  }

  setAttribute(name, value) {
    this.attributes.set(name, String(value));
    if (name.startsWith('data-')) this.dataset[camel(name.slice(5))] = String(value);
  }

  getAttribute(name) {
    return this.attributes.has(name) ? this.attributes.get(name) : null;
  }

  hasAttribute(name) {
    return this.attributes.has(name);
  }

  removeAttribute(name) {
    this.attributes.delete(name);
    if (name.startsWith('data-')) delete this.dataset[camel(name.slice(5))];
  }

  appendChild(child) {
    if (child.parentElement) child.remove();
    child.parentElement = this;
    this.children.push(child);
    this.ownerDocument.notify(this, 'childList');
    return child;
  }

  insertBefore(child, reference) {
    if (child.parentElement) child.remove();
    child.parentElement = this;
    const index = this.children.indexOf(reference);
    if (index < 0) this.children.push(child);
    else this.children.splice(index, 0, child);
    this.ownerDocument.notify(this, 'childList');
    return child;
  }

  remove() {
    if (!this.parentElement) return;
    const parent = this.parentElement;
    this.parentElement = null;
    parent.children = parent.children.filter((child) => child !== this);
    parent.ownerDocument.notify(parent, 'childList');
  }

  contains(node) {
    if (node === this) return true;
    return this.children.some((child) => child.contains(node));
  }

  addEventListener(type, listener) {
    if (!this.listeners.has(type)) this.listeners.set(type, new Set());
    this.listeners.get(type).add(listener);
  }

  removeEventListener(type, listener) {
    this.listeners.get(type)?.delete(listener);
  }

  click() {
    const event = { prevented: false, preventDefault() { this.prevented = true; } };
    for (const listener of this.listeners.get('click') ?? []) listener(event);
  }

  querySelector(selector) {
    return this.querySelectorAll(selector)[0] ?? null;
  }

  querySelectorAll(selector) {
    return this.ownerDocument.querySelectorAll(selector, this);
  }
}

class FakeDocument {
  constructor() {
    this.observers = new Set();
    this.documentElement = new FakeElement('html', this);
    this.head = new FakeElement('head', this);
    this.body = new FakeElement('body', this);
    this.documentElement.appendChild(this.head);
    this.documentElement.appendChild(this.body);
  }

  createElement(tagName) {
    return new FakeElement(tagName, this);
  }

  querySelector(selector) {
    return this.querySelectorAll(selector)[0] ?? null;
  }

  querySelectorAll(selector, root = this.documentElement) {
    const found = [];
    if (root === this.documentElement && matches(root, selector)) found.push(root);
    const visit = (node) => {
      for (const child of node.children) {
        if (matches(child, selector)) found.push(child);
        visit(child);
      }
    };
    visit(root);
    return found;
  }

  notify(target, type = 'childList') {
    for (const observer of [...this.observers]) {
      if (!this.observers.has(observer) || !observer.root) continue;
      const allowed = type === 'attributes' ? observer.options?.attributes : observer.options?.childList;
      if (allowed && (observer.root === target || observer.root.contains(target))) {
        observer.callback([], observer);
      }
    }
  }
}

class FakeMutationObserver {
  constructor(callback) {
    this.callback = callback;
    this.root = null;
    this.ownerDocument = null;
  }

  observe(target, options) {
    this.root = target;
    this.options = options;
    this.ownerDocument = target.ownerDocument;
    this.ownerDocument.observers.add(this);
  }

  disconnect() {
    this.ownerDocument?.observers.delete(this);
    this.root = null;
  }
}

function createTheme() {
  let scheme = 'dark';
  const layers = new Map();
  const listeners = new Set();
  const emit = () => {
    const snapshot = { active: { colorScheme: scheme, tokens: {} } };
    for (const listener of [...listeners]) listener(snapshot);
  };
  return {
    layers,
    listeners,
    getScheme: () => scheme,
    getTheme: () => ({ active: { colorScheme: scheme, tokens: {} } }),
    setTheme(next) {
      scheme = next;
      emit();
    },
    on(_event, listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    overrideTokens(source, tokens) {
      layers.set(source, tokens);
      return () => layers.delete(source);
    },
  };
}

function createContext(theme, { failOn = false } = {}) {
  const disposers = [];
  const ctx = {
    theme,
    on(event, listener) {
      if (failOn) throw new Error('mock ctx.on failure');
      return theme.on(event, listener);
    },
    effect(factory) {
      const dispose = factory();
      disposers.push(dispose);
      return dispose;
    },
  };
  return {
    ctx,
    dispose() {
      for (let i = disposers.length - 1; i >= 0; i -= 1) disposers[i]?.();
    },
  };
}

function loadRuntime() {
  const document = new FakeDocument();
  const warnings = [];
  let definition = null;
  const window = {
    __ModuleLoader__: {
      load(value) { definition = value; },
    },
  };
  const source = fs.readFileSync(CLIENT, 'utf8');
  vm.runInNewContext(source, {
    window,
    document,
    MutationObserver: FakeMutationObserver,
    console: {
      warn: (...args) => warnings.push(args.map((arg) => arg?.stack ?? String(arg)).join(' ')),
      error: (...args) => warnings.push(args.map((arg) => arg?.stack ?? String(arg)).join(' ')),
      log: () => {},
    },
  }, { filename: CLIENT });
  assert.ok(definition, 'client.js 必须注册模块');
  return { document, warnings, module: definition.factory() };
}

function addSidebar(document) {
  const sidebar = document.createElement('section');
  sidebar.setAttribute('data-slot', 'sidebar');
  const row = document.createElement('div');
  row.setAttribute('data-window-drag', 'true');
  const collapse = document.createElement('button');
  collapse.setAttribute('data-sidebar-toggle', 'true');
  row.appendChild(collapse);
  sidebar.appendChild(row);
  document.body.appendChild(sidebar);
  return { sidebar, row, collapse };
}

function ownButtons(document) {
  return document.querySelectorAll('[data-nightcord-plugin-toggle]');
}

function styles(document) {
  return document.querySelectorAll('[data-plugin-css]');
}

test('late sidebar mount, stamp, toggle, theme sync and idempotent cleanup', () => {
  const env = loadRuntime();
  const theme = createTheme();
  const context = createContext(theme);
  env.module.apply(context.ctx);

  assert.equal(theme.layers.size, 1, env.warnings.join('\n'));
  assert.ok(theme.layers.has('dsh-skin-nightcord-at-25'));
  assert.equal(styles(env.document).length, 1);
  assert.equal(ownButtons(env.document).length, 0);

  addSidebar(env.document);
  assert.equal(env.document.querySelector('[data-nightcord-stamped]')?.getAttribute('data-dsh-surface'), 'sidebar');
  assert.equal(ownButtons(env.document).length, 1);

  const button = ownButtons(env.document)[0];
  button.click();
  assert.equal(theme.getScheme(), 'light');
  assert.equal(button.getAttribute('aria-label'), '切换到深色主题');
  button.click();
  assert.equal(theme.getScheme(), 'dark');
  assert.equal(button.getAttribute('aria-label'), '切换到浅色主题');

  context.dispose();
  context.dispose();
  assert.equal(theme.layers.size, 0);
  assert.equal(styles(env.document).length, 0);
  assert.equal(ownButtons(env.document).length, 0);
  assert.equal(env.document.querySelectorAll('[data-nightcord-stamped]').length, 0);
});

test('sidebar replacement reattaches exactly one owned button', () => {
  const env = loadRuntime();
  const theme = createTheme();
  const context = createContext(theme);
  env.module.apply(context.ctx);

  const first = addSidebar(env.document);
  assert.equal(ownButtons(env.document).length, 1);
  first.sidebar.remove();
  assert.equal(ownButtons(env.document).length, 0);

  addSidebar(env.document);
  assert.equal(ownButtons(env.document).length, 1);
  context.dispose();
});

test('skin conflict yields, preserves foreign button, and takes over without duplication', () => {
  const env = loadRuntime();
  const theme = createTheme();
  const context = createContext(theme);
  env.module.apply(context.ctx);
  const { row } = addSidebar(env.document);
  assert.equal(ownButtons(env.document).length, 1);

  env.document.documentElement.setAttribute('data-dsh-skin', 'nightcord-at-25');
  env.document.notify(env.document.documentElement, 'attributes');
  assert.equal(theme.layers.size, 0);
  assert.equal(styles(env.document).length, 0);
  assert.equal(ownButtons(env.document).length, 0);
  assert.equal(env.document.querySelectorAll('[data-nightcord-stamped]').length, 0);

  const foreign = env.document.createElement('button');
  foreign.setAttribute('data-nightcord-theme-toggle', 'true');
  row.appendChild(foreign);

  env.document.documentElement.removeAttribute('data-dsh-skin');
  env.document.notify(env.document.documentElement, 'attributes');
  assert.equal(styles(env.document).length, 1);
  assert.equal(ownButtons(env.document).length, 0, 'foreign toggle 在场时不重复创建');
  assert.equal(env.document.querySelectorAll('[data-nightcord-theme-toggle]').length, 1);

  foreign.remove();
  assert.equal(ownButtons(env.document).length, 1, 'foreign toggle 撤掉后自动补回自己的按钮');
  context.dispose();
});

test('custom-theme marker also triggers yield', () => {
  const env = loadRuntime();
  const theme = createTheme();
  const context = createContext(theme);
  env.module.apply(context.ctx);
  addSidebar(env.document);

  env.document.documentElement.setAttribute('data-dsh-custom-theme', 'other');
  env.document.notify(env.document.documentElement, 'attributes');
  assert.equal(styles(env.document).length, 0);
  assert.equal(theme.layers.size, 0);
  context.dispose();
});

test('cleanup removes only plugin-owned toggle and leaves foreign toggle untouched', () => {
  const env = loadRuntime();
  const theme = createTheme();
  const context = createContext(theme);
  env.module.apply(context.ctx);
  const { row } = addSidebar(env.document);

  const foreign = env.document.createElement('button');
  foreign.setAttribute('data-nightcord-theme-toggle', 'true');
  row.appendChild(foreign);
  assert.equal(ownButtons(env.document).length, 1);

  context.dispose();
  assert.equal(ownButtons(env.document).length, 0);
  assert.equal(env.document.querySelectorAll('[data-nightcord-theme-toggle]').length, 1);
  assert.equal(env.document.querySelector('[data-nightcord-theme-toggle]'), foreign);
});

test('mount failure rolls back token layer, style and body observer', () => {
  const env = loadRuntime();
  const theme = createTheme();
  const context = createContext(theme, { failOn: true });
  env.module.apply(context.ctx);

  assert.equal(theme.layers.size, 0);
  assert.equal(styles(env.document).length, 0);
  assert.equal([...env.document.observers].some((observer) => observer.root === env.document.body), false);
  assert.ok(env.warnings.some((line) => line.includes('挂载失败，已回滚')));
  context.dispose();
});
