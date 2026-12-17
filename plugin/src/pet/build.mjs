/**
 * 桌宠 bundle 打包脚本（并入 dsh-skin-nightcord-at-25 后）。
 *
 * 产出：plugin/src/pet/pet-bundle.js（vendored 静态产物，提交进仓库）
 * 结构：
 *   1. banner（保留桌宠原有声明）
 *   2. Live2D Cubism Core —— 原样内联（必须位于 IIFE 之外，`var Live2DCubismCore` 才是全局）
 *   3. 打包后的应用代码（IIFE，name: WhiteMikuPet，导出 mountWhiteMikuPet 等）
 *
 * 资源不走打包：模型/贴图/动作放在 plugin/lib/assets/model/，由 plugin/index.js 的宿主路由
 * `/white-miku-pet/*` 从磁盘读取。
 *
 * 用法（在 plugin/ 下）：
 *   npm install            # 首次或依赖丢失时（devDependencies: pixi.js / live2d-display / rolldown）
 *   node src/pet/build.mjs
 *   node src/pet/build.mjs --write-manifest   # 显式重新生成 model3.json（默认只读，不写源文件）
 * 说明：本仓库没有 node_modules 时，会回退到本机 `D:/wp2/node_modules/rolldown`（与桌宠项目一致）。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

let build;
try {
  ({ build } = await import('rolldown'));
} catch {
  // 回退：桌宠项目本机已有的 rolldown（Windows 下 ESM 导入必须是 file:// URL）
  ({ build } = await import(pathToFileURL('D:/wp2/node_modules/rolldown/dist/index.mjs').href));
}

const here = path.dirname(fileURLToPath(import.meta.url));
const pluginRoot = path.resolve(here, '..', '..');
const modelDir = path.join(pluginRoot, 'lib', 'assets', 'model');
const outFile = path.join(here, 'pet-bundle.js');

/** 动作时长表：从 lib/assets/model/durations.json 读，构建时注入，不手抄 */
const durations = JSON.parse(
  fs.readFileSync(path.join(modelDir, 'durations.json'), 'utf8'),
);

/** Cubism Core：原样内联，不做任何修改 */
const cubismCore = path.join(here, 'vendor', 'live2dcubismcore.min.js');
if (!fs.existsSync(cubismCore)) {
  throw new Error(`找不到 Cubism Core：${cubismCore}`);
}

const banner = `/*!
 * 白初音桌宠 · 并入 dsh-skin-nightcord-at-25 的客户端模块
 *
 * 内含 Live2D Cubism Core —— (C) Live2D Inc. All rights reserved.
 * 依据 Live2D Proprietary Software License Agreement 的 Redistributable Code 条款原样内联，
 * 未作任何修改。https://www.live2d.com/eula/live2d-proprietary-software-license-agreement_en.html
 *
 * 模型、贴图、动作的版权归 SEGA／Colorful Palette 所有，仅供本地自用。
 */
`;

// ── 1. 注入时长表（构建期 define，只改传给 rolldown 的代码，不写回源文件）──
const srcPath = path.join(here, 'pet-core.js');
const original = fs.readFileSync(srcPath, 'utf8');
if (!original.includes('__DURATIONS__')) {
  throw new Error('src/pet/pet-core.js 里找不到 __DURATIONS__ 占位符');
}
const durationsDefine = JSON.stringify(durations);

// ── 2. 模型清单是受版本控制的输入：默认不重写；确实要更新时显式加 --write-manifest ──
if (process.argv.includes('--write-manifest')) {
  const manifest = buildManifest();
  fs.writeFileSync(
    path.join(modelDir, 'v2_21miku_night_t01.model3.json'),
    JSON.stringify(manifest, null, 2) + '\n',
  );
}

// ── 3. 打包（入口 register.js，导出 mountWhiteMikuPet）──────────
const result = await build({
  input: path.join(here, 'register.js'),
  transform: { define: { __DURATIONS__: durationsDefine } },
  output: {
    file: outFile,
    format: 'iife',
    banner,
    name: 'WhiteMikuPet',
    globals: { live2dcubismcore: 'Live2DCubismCore' },
  },
  external: ['live2dcubismcore'],
  platform: 'browser',
});

// ── 4. Cubism Core 原样内联到头部（IIFE 之外）──────────────────
const core = fs.readFileSync(cubismCore, 'utf8');
const bundle = fs.readFileSync(outFile, 'utf8');
fs.writeFileSync(
  outFile,
  `${banner}\n// ── Live2D Cubism Core（原样内联）──\n${core}\n;\n// ── 应用代码 ──\n${bundle}`,
);

const size = fs.statSync(outFile).size;
console.log(`✔ pet-bundle.js  ${(size / 1024).toFixed(0)} KB（其中 Cubism Core ${(core.length / 1024).toFixed(0)} KB）`);
if (result.warnings?.length) {
  console.log(`  警告 ${result.warnings.length} 条`);
  for (const w of result.warnings.slice(0, 5)) console.log(`   - ${w.message ?? w}`);
}

/** 生成 model3 清单（与桌宠项目 build.mjs 一致：Physics 用 .physics3、Groups 留空） */
function buildManifest() {
  const POOLS = {
    idle: ['w-normal04-tilthead', 'w-normal15-tilthead', 'w-cute12-tilthead'],
    positive: ['w-normal15-greeting', 'w-normal15-nod', 'w-normal04-relief', 'w-happy14-glad'],
    shy: ['w-normal15-shy', 'w-normal04-blushed'],
    negative: ['w-normal08-sad', 'w-normal07-sigh'],
    special: ['w-adult15-sleep', 'w-cool01-thumb', 'w-normal15-shakehead'],
  };
  const LONG_FADE = new Set(['w-cool01-thumb', 'w-happy14-glad', 'w-adult15-sleep', 'w-normal07-sigh']);

  const motions = {};
  for (const [pool, names] of Object.entries(POOLS)) {
    motions[pool] = names.map((name) => {
      const fade = LONG_FADE.has(name) ? 1.0 : 0.5;
      return { File: `motions/${name}.motion3.json`, FadeInTime: fade, FadeOutTime: fade };
    });
  }

  return {
    Version: 3,
    FileReferences: {
      Moc: 'v2_21miku_night_t01.moc3',
      Textures: ['v2_21miku_night_t01.2048/texture_00.png'],
      Physics: 'v2_21miku_night_t01.physics3',
      Motions: motions,
    },
    Groups: [
      { Target: 'Parameter', Name: 'LipSync', Ids: [] },
      { Target: 'Parameter', Name: 'EyeBlink', Ids: [] },
    ],
  };
}
