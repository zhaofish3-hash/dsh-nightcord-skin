#!/usr/bin/env node
/* v1.2 P6 · 白Miku 本地记忆 miku-memory.js 单测（node:test，零依赖，零联网）。
 * 每个用例都把 DSH_HOME 指向独立临时目录并在结束时恢复，绝不读写真实 ~/.dsh。
 * 自动记忆开关 / runTurn 失败不写 / silent 不写 见 test_nightcord_miku_agent.mjs。 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

const {
  memoryPath,
  readMemory,
  appendMemory,
  writeMemory,
  trimMemory,
  tailMemoryLines,
  formatMemoryEntry,
  formatMemoryTime,
  MIKU_MEMORY_MAX_CHARS,
  MIKU_MEMORY_ENTRY_PART_MAX,
} = await import('../plugin/src/host/miku-memory.js');

function withTempHome(fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nc-miku-memory-'));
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

test('memoryPath：<DSH_HOME>/nightcord-at-25/miku/memory.md', () => {
  withTempHome((dir) => {
    assert.equal(memoryPath(), path.join(dir, 'nightcord-at-25', 'miku', 'memory.md'));
  });
});

test('readMemory：不存在 / 空文件 / 目录 → 空串；有内容返回去空白全文', () => {
  withTempHome((dir) => {
    const file = memoryPath();
    assert.equal(readMemory(), '');
    assert.equal(readMemory(file), '');

    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, '  \n\n ', 'utf8');
    assert.equal(readMemory(), '');

    fs.writeFileSync(file, '第一行\r\n第二行\r\n', 'utf8');
    assert.equal(readMemory(), '第一行\n第二行');

    assert.equal(readMemory(path.join(dir, 'not-a-file-dir')), '');
    fs.mkdirSync(path.join(dir, 'not-a-file-dir'));
    assert.equal(readMemory(path.join(dir, 'not-a-file-dir')), '');
  });
});

test('formatMemoryEntry：本地时间 YYYY-MM-DD HH:mm + 用户/白Miku 各截断 200 字', () => {
  const at = new Date(2026, 11, 18, 3, 7, 0);
  assert.equal(formatMemoryTime(at), '2026-12-18 03:07');
  const line = formatMemoryEntry({ userText: '在吗', reply: '晚上好～', at });
  assert.equal(line, '- [2026-12-18 03:07] 用户：在吗 / 白Miku：晚上好～');

  const long = '字'.repeat(MIKU_MEMORY_ENTRY_PART_MAX + 50);
  const truncated = formatMemoryEntry({ userText: long, reply: long, at });
  const userPart = truncated.split(' / ')[0];
  const replyPart = truncated.split(' / ')[1];
  assert.equal(userPart.length, '- [2026-12-18 03:07] 用户：'.length + MIKU_MEMORY_ENTRY_PART_MAX);
  assert.ok(userPart.endsWith('…'));
  assert.equal(replyPart.length, '白Miku：'.length + MIKU_MEMORY_ENTRY_PART_MAX);
  assert.ok(replyPart.endsWith('…'));

  // 换行折叠为空格
  assert.equal(
    formatMemoryEntry({ userText: '甲\n乙\r\n丙', reply: '嗯\n嗯', at }),
    '- [2026-12-18 03:07] 用户：甲 乙 丙 / 白Miku：嗯 嗯',
  );
});

test('appendMemory：自动建目录、追加多行、保留最新内容', () => {
  withTempHome(() => {
    const file = memoryPath();
    assert.equal(fs.existsSync(path.dirname(file)), false);

    const r1 = appendMemory({ userText: '你好', reply: '你好呀', at: new Date(2026, 0, 1, 10, 0) });
    assert.equal(r1.ok, true);
    assert.equal(fs.existsSync(file), true);
    assert.equal(
      fs.readFileSync(file, 'utf8'),
      '- [2026-01-01 10:00] 用户：你好 / 白Miku：你好呀\n',
    );

    const r2 = appendMemory({ userText: '晚安', reply: '晚安～', at: new Date(2026, 0, 1, 23, 30) });
    assert.equal(r2.ok, true);
    const lines = fs.readFileSync(file, 'utf8').trim().split('\n');
    assert.equal(lines.length, 2);
    assert.match(lines[0], /用户：你好 \/ 白Miku：你好呀$/);
    assert.match(lines[1], /用户：晚安 \/ 白Miku：晚安～$/);

    // 字符串条目也可追加
    assert.equal(appendMemory('- 手动记一条').ok, true);
    assert.equal(fs.readFileSync(file, 'utf8').trim().split('\n').length, 3);
  });
});

test('8000 字上限：超出时从最旧的行裁剪，只保留最新内容', () => {
  withTempHome(() => {
    const file = memoryPath();
    const lineLen = 100;
    const total = 120; // 12000 字 > 8000
    for (let i = 0; i < total; i += 1) {
      const payload = `#${String(i).padStart(3, '0')}-` + 'x'.repeat(lineLen - 8);
      const res = appendMemory(`- ${payload}`);
      assert.equal(res.ok, true);
      assert.ok(res.chars <= MIKU_MEMORY_MAX_CHARS);
    }
    const raw = fs.readFileSync(file, 'utf8').trim();
    assert.ok(raw.length <= MIKU_MEMORY_MAX_CHARS);
    const lines = raw.split('\n');
    // 保留的是最新若干条，最旧的 #000 已被裁掉
    assert.equal(lines[0].includes('#000-'), false);
    assert.equal(lines[lines.length - 1].includes('#119-'), true);
    assert.equal(raw.includes('#119-'), true);
    for (const line of lines) assert.ok(line.startsWith('- #'));
  });

  // trimMemory 单行超长：保留末尾（最新）内容
  const longLine = `旧${'a'.repeat(100)}新${'b'.repeat(100)}`;
  const trimmed = trimMemory(longLine, 50);
  assert.equal(trimmed.length, 50);
  assert.equal(trimmed, longLine.slice(-50));
  assert.equal(trimMemory('  \n甲\n乙\n\n', 100), '甲\n乙');
  assert.equal(trimMemory('a\nb\nc', 1), 'c');
});

test('tailMemoryLines：注入取最新整行，不切行；最新单行自身超限时不注入', () => {
  // 未超限：原样返回
  assert.equal(tailMemoryLines('甲\n乙', 100), '甲\n乙');
  // 超限：从末尾往前收整行，保持时间顺序
  const lines = Array.from({ length: 12 }, (_, i) => `- [day] ${String(i).padStart(2, '0')} ${'x'.repeat(10)}`);
  const src = lines.join('\n');
  const max = 60;
  const tail = tailMemoryLines(src, max);
  assert.ok(tail.length <= max);
  assert.equal(tail.endsWith(lines[11]), true);
  assert.equal(tail.startsWith(lines[0]), false);
  assert.deepEqual(tail.split('\n'), lines.slice(12 - tail.split('\n').length));
  // 窗口刚好切到行首/行中：都只保留完整行
  for (let budget = 1; budget < src.length; budget += 7) {
    const out = tailMemoryLines(src, budget);
    if (!out) continue;
    assert.ok(out.length <= budget);
    for (const line of out.split('\n')) assert.equal(lines.includes(line), true);
  }
  // 最新一行本身超过上限：返回空串，避免“半行”或旧头部冒充最新
  assert.equal(tailMemoryLines(`旧行\n${'新'.repeat(80)}`, 70), '');
  // CRLF 归一化
  assert.equal(tailMemoryLines('甲\r\n乙\r\n', 100), '甲\n乙');
});

test('writeMemory：覆盖写入并裁剪；空文本写空文件', () => {
  withTempHome(() => {
    const file = memoryPath();
    assert.equal(writeMemory('记住：K 喜欢咖啡。').ok, true);
    assert.equal(fs.readFileSync(file, 'utf8'), '记住：K 喜欢咖啡。\n');

    assert.equal(writeMemory('A'.repeat(MIKU_MEMORY_MAX_CHARS + 100)).ok, true);
    assert.equal(fs.readFileSync(file, 'utf8').trim().length, MIKU_MEMORY_MAX_CHARS);

    assert.equal(writeMemory('').ok, true);
    assert.equal(fs.readFileSync(file, 'utf8'), '');
    assert.equal(readMemory(), '');
  });
});

test('失败容错：父路径被同名文件占用时 appendMemory / writeMemory 返回 ok:false 且不抛异常', () => {
  withTempHome((dir) => {
    const blocker = path.join(dir, 'blocked');
    fs.writeFileSync(blocker, 'not a dir', 'utf8');
    const file = path.join(blocker, 'memory.md');

    const appended = appendMemory({ userText: 'a', reply: 'b' }, { file });
    assert.equal(appended.ok, false);
    assert.equal(typeof appended.error, 'string');
    assert.equal(appended.chars, 0);

    const written = writeMemory('hello', { file });
    assert.equal(written.ok, false);
    assert.equal(typeof written.error, 'string');

    assert.equal(readMemory(file), '');
    // 空条目
    const empty = appendMemory('');
    assert.equal(empty.ok, false);
  });
});
