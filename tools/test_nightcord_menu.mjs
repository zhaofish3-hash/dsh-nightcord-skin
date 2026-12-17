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

test('NC.menu 导出挂载函数与纯逻辑函数', () => {
  const menu = loadMenu();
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
    mikuModel: '',
    petScale: 1,
    petOpacity: 1,
  });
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
  ]);
  assert.deepEqual(plugin.map((i) => i.label), ['夜聊室', '桌宠', '清空时自动备份', '白Miku 自动记忆']);
  assert.deepEqual(plugin.map((i) => i.checked), [false, true, false, true]);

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
});
