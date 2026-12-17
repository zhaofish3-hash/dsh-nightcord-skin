#!/usr/bin/env node
/* v1.2 P2 · 宿主运行时设置 settings.js 单元测试（node:test，零依赖，零联网）。
 * 每个用例都把 DSH_HOME 指向独立的 os.tmpdir() 临时目录并在结束时恢复，绝不读写真实 ~/.dsh。 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const settings = await import('../plugin/src/host/settings.js');
const { readSettings, patchSettings, effectiveConfig, settingsPath, DEFAULTS } = settings;

/**
 * 在独立的临时 DSH_HOME 下运行同步用例，结束后恢复环境变量并清理目录。
 * （汇总入口里多个测试文件共享进程，不能依赖 before 钩子修改全局 env。）
 */
function withTempHome(fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nightcord-settings-test-'));
  const prev = process.env.DSH_HOME;
  process.env.DSH_HOME = dir;
  try {
    return fn(dir);
  } finally {
    if (prev === undefined) delete process.env.DSH_HOME;
    else process.env.DSH_HOME = prev;
    try {
      fs.rmSync(dir, { recursive: true, force: true });
    } catch {
      // ignore
    }
  }
}

function resetSettings() {
  try {
    fs.rmSync(settingsPath(), { force: true });
  } catch {
    // ignore
  }
}

function assertBadSettings(fn, label) {
  assert.throws(fn, (err) => {
    assert.equal(err && err.code, 'bad_settings', label || '必须抛 bad_settings');
    return true;
  }, label);
}

test('readSettings：文件不存在 / 损坏 JSON / 非对象 → {}', () => {
  withTempHome(() => {
    resetSettings();
    assert.deepEqual(readSettings(), {});

    fs.mkdirSync(path.dirname(settingsPath()), { recursive: true });
    fs.writeFileSync(settingsPath(), '{not json', 'utf8');
    assert.deepEqual(readSettings(), {});

    fs.writeFileSync(settingsPath(), '[]', 'utf8');
    assert.deepEqual(readSettings(), {});

    fs.writeFileSync(settingsPath(), 'null', 'utf8');
    assert.deepEqual(readSettings(), {});

    fs.writeFileSync(settingsPath(), '"str"', 'utf8');
    assert.deepEqual(readSettings(), {});
  });
});

test('readSettings：只保留白名单内且合法的键，忽略未知键与非法值', () => {
  withTempHome(() => {
    fs.mkdirSync(path.dirname(settingsPath()), { recursive: true });
    fs.writeFileSync(
      settingsPath(),
      JSON.stringify({
        nightcordChat: false,
        petScale: 1.2,
        mikuModel: 'deepseek-chat',
        bogus: true,
        petOpacity: 99,
        backupOnClear: 'yes',
      }),
      'utf8',
    );
    assert.deepEqual(readSettings(), {
      nightcordChat: false,
      mikuModel: 'deepseek-chat',
      petScale: 1.2,
    });
  });
});

test('patchSettings：部分更新合并并原子写盘（无残留 .tmp，文件以换行结尾）', () => {
  withTempHome(() => {
    const first = patchSettings({ petScale: 1.2 });
    assert.deepEqual(first, { petScale: 1.2 });

    const second = patchSettings({ nightcordChat: false, mikuModel: 'deepseek-chat' });
    assert.deepEqual(second, { petScale: 1.2, nightcordChat: false, mikuModel: 'deepseek-chat' });

    const file = settingsPath();
    const raw = fs.readFileSync(file, 'utf8');
    assert.ok(raw.endsWith('\n'));
    assert.deepEqual(JSON.parse(raw), second);
    assert.equal(
      fs.readdirSync(path.dirname(file)).some((name) => name.endsWith('.tmp')),
      false,
      '原子写后不应残留临时文件',
    );
    assert.deepEqual(readSettings(), second);
  });
});

test('patchSettings：非对象补丁 / 未知键 / 类型或范围非法 → bad_settings 且不落盘', () => {
  withTempHome(() => {
    assertBadSettings(() => patchSettings(null), 'null');
    assertBadSettings(() => patchSettings(undefined), 'undefined');
    assertBadSettings(() => patchSettings([]), '数组');
    assertBadSettings(() => patchSettings('x'), '字符串');
    assertBadSettings(() => patchSettings(123), '数字');
    assertBadSettings(() => patchSettings({ bogus: true }), '未知键');

    const badCases = [
      { nightcordChat: 'yes' },
      { whiteMikuPet: 1 },
      { backupOnClear: null },
      { mikuAutoMemory: 0 },
      { mikuModel: 123 },
      { mikuModel: null },
      { petScale: '1.2' },
      { petScale: 0.5 },
      { petScale: 1.61 },
      { petScale: NaN },
      { petScale: Infinity },
      { petOpacity: 0.1 },
      { petOpacity: 1.1 },
      { petOpacity: -1 },
    ];
    for (const patch of badCases) {
      assertBadSettings(() => patchSettings(patch), JSON.stringify(patch));
    }
    assert.equal(fs.existsSync(settingsPath()), false, '非法补丁不得写盘');

    // 边界值合法
    assert.deepEqual(patchSettings({ petScale: 0.6, petOpacity: 0.2 }), { petScale: 0.6, petOpacity: 0.2 });
    assert.deepEqual(patchSettings({ petScale: 1.6, petOpacity: 1 }), { petScale: 1.6, petOpacity: 1 });
    assert.deepEqual(patchSettings({ mikuModel: '' }), { petScale: 1.6, petOpacity: 1, mikuModel: '' });
  });
});

test('effectiveConfig：优先级 settings > cordis > 默认值，且只返回白名单键', () => {
  withTempHome(() => {
    assert.deepEqual(effectiveConfig({}, {}), { ...DEFAULTS });
    assert.deepEqual(effectiveConfig(undefined, undefined), { ...DEFAULTS });

    // cordis 覆盖默认值
    assert.deepEqual(
      effectiveConfig({ nightcordChat: false, petScale: 1.2, backupOnClear: false, extra: 'x' }, {}),
      { ...DEFAULTS, nightcordChat: false, petScale: 1.2, backupOnClear: false },
    );

    // settings 覆盖 cordis
    assert.deepEqual(
      effectiveConfig(
        { nightcordChat: false, petScale: 1.2, backupOnClear: false },
        { nightcordChat: true, petScale: 0.8, mikuModel: 'm-1' },
      ),
      { ...DEFAULTS, nightcordChat: true, petScale: 0.8, backupOnClear: false, mikuModel: 'm-1' },
    );

    // 非法值忽略并回退到更低优先级
    assert.deepEqual(
      effectiveConfig({ nightcordChat: 'no', petScale: 9 }, { petScale: 'big', bogus: 1 }),
      { ...DEFAULTS },
    );

    // 省略 settings 时现读 settings.json
    patchSettings({ petOpacity: 0.6, mikuAutoMemory: false });
    assert.deepEqual(
      effectiveConfig({ petOpacity: 0.9, mikuAutoMemory: true }),
      { ...DEFAULTS, petOpacity: 0.6, mikuAutoMemory: false },
    );
  });
});

test('mikuKnowledgeBase（v1.2 P6）：默认「Nightcord 夜聊总结」，可写字符串，非字符串 → bad_settings', () => {
  withTempHome(() => {
    assert.equal(DEFAULTS.mikuKnowledgeBase, 'Nightcord 夜聊总结');
    assert.equal(effectiveConfig({}, {}).mikuKnowledgeBase, 'Nightcord 夜聊总结');
    assert.equal(effectiveConfig(undefined, undefined).mikuKnowledgeBase, 'Nightcord 夜聊总结');

    const merged = patchSettings({ mikuKnowledgeBase: '自定义总结库' });
    assert.equal(merged.mikuKnowledgeBase, '自定义总结库');
    assert.equal(readSettings().mikuKnowledgeBase, '自定义总结库');
    assert.equal(effectiveConfig({}).mikuKnowledgeBase, '自定义总结库');

    assert.equal(
      effectiveConfig({ mikuKnowledgeBase: 'cordis 库' }, { mikuKnowledgeBase: 'settings 库' }).mikuKnowledgeBase,
      'settings 库',
    );
    assert.equal(effectiveConfig({ mikuKnowledgeBase: 'cordis 库' }, {}).mikuKnowledgeBase, 'cordis 库');

    // 空串类型合法（总结时回退默认库名）
    assert.deepEqual(patchSettings({ mikuKnowledgeBase: '' }), { mikuKnowledgeBase: '' });

    assertBadSettings(() => patchSettings({ mikuKnowledgeBase: 123 }), '数字');
    assertBadSettings(() => patchSettings({ mikuKnowledgeBase: null }), 'null');
    assertBadSettings(() => patchSettings({ mikuKnowledgeBase: ['a'] }), '数组');
  });
});
