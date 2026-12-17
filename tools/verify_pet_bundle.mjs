#!/usr/bin/env node
/* 桌宠 vendored bundle 完整性校验（适配自桌宠项目 verify.mjs）。
 * 用法：node tools/verify_pet_bundle.mjs
 * 检查 plugin/src/pet/pet-bundle.js：关键标记、体积上限、无占位符残留。 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const BUNDLE = path.join(HERE, '..', 'plugin', 'src', 'pet', 'pet-bundle.js');
const SIZE_BUDGET = 2 * 1024 * 1024;

if (!fs.existsSync(BUNDLE)) {
  console.error(`✘ 找不到 ${BUNDLE}（先运行 node plugin/src/pet/build.mjs）`);
  process.exit(1);
}

const s = fs.readFileSync(BUNDLE, 'utf8');
const code = s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');

const checks = [
  ['导出 mountWhiteMikuPet（并入后的入口）', /mountWhiteMikuPet/.test(code)],
  ['不再自行调用 __ModuleLoader__.load', !/__ModuleLoader__\.load\(/.test(code)],
  ['require("react")', /require\(\s*['"]react['"]\s*\)/.test(code)],
  ['require("react-dom")（Portal）', /require\(\s*['"]react-dom['"]\s*\)/.test(code)],
  ['shell.overlay 挂载', /shell\.overlay/.test(code)],
  ['Cubism Core 内联', /Live2DCubismCore/.test(s)],
  ['时长表已注入', /w-normal15-tilthead":\s*2767/.test(code)],
  ['无 __DURATIONS__ 残留', !/__DURATIONS__/.test(s)],
  ['pointerEvents none 包裹层', /pointerEvents:\s*['"]none['"]/.test(code)],
  ['复位机制 startSettle', /startSettle/.test(code)],
  ['动作池 14 个', (code.match(/w-(normal|happy|cute|cool|adult)\d*-[a-z]+/g) ?? []).length >= 14],
  ['Portal 到 document.body', /createPortal/.test(code)],
  ['诊断开关 localStorage key', /white-miku-pet:diag/.test(code)],
  ['诊断 URL 参数 wmp-diag', /wmp-diag/.test(code)],
  ['调度器 createScheduler', /createScheduler/.test(code)],
  ['说话接口 speak', /speak\s*\(/.test(code)],
  ['alpha 命中测试 hitTest', /hitTest/.test(code)],
  ['全局位置记忆 key', /white-miku-pet:pos/.test(code)],
  ['夜聊页位置记忆 key', /white-miku-pet:pos:nightcord/.test(code)],
  ['夜聊页槽位 id nc-pet-slot', /nc-pet-slot/.test(code)],
  ['槽位缩放/隐藏阈值', /SLOT_SCALE_BREAK|SLOT_HIDE_BREAK/.test(code)],
  ['主题订阅 theme/change', /theme\/change/.test(code)],
  ['体积 ≤ 2 MB', Buffer.byteLength(s, 'utf8') <= SIZE_BUDGET],
];

let ok = true;
for (const [name, pass] of checks) {
  console.log(`${pass ? '✔' : '✘'} ${name}`);
  if (!pass) ok = false;
}

const imports = [...code.matchAll(/^\s*import\s+[^;]*from\s+['"]([^'"]+)['"]/gm)].map((m) => m[1]);
const reqs = [...new Set([...code.matchAll(/require\(\s*['"]([^'"]+)['"]\s*\)/g)].map((m) => m[1]))];
console.log(`\n外部 import：${imports.length ? imports.join(', ') : '无'}`);
console.log(`require 调用：${reqs.join(', ') || '无'}`);
console.log(`体积：${(Buffer.byteLength(s, 'utf8') / 1024).toFixed(0)} KB / ${SIZE_BUDGET / 1024} KB`);

console.log(ok ? '\n✔ 桌宠 bundle 校验通过' : '\n✘ 有检查项失败');
process.exit(ok ? 0 : 1);
