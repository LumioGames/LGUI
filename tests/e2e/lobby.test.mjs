// 大厅示例（examples/lobby）：用当前的框架跑 lgui check（0 报错、无意外警告）和 lgui test（全部通过）。
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {run} from '../unit/cli/helpers.mjs';
import {copyFramework} from '../../plugin/tools/lib/commands/init.mjs';

const example = fileURLToPath(new URL('../../examples/lobby', import.meta.url));

test('大厅示例：lgui check 没有错误，lgui test 全部通过', async () => {
  const root = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'lgui-lobby-')), 'lobby');
  fs.cpSync(example, root, {recursive: true, filter: src => !/[\\/]\.lgui[\\/](framework|build)([\\/]|$)/.test(src)});
  copyFramework(path.join(root, '.lgui', 'framework'));
  const check = JSON.parse((await run(['check', '--json'], root)).stdout);
  assert.equal(check.ok, true, JSON.stringify(check.errors));
  assert.equal(check.data.errors, 0, JSON.stringify(check.data.findings));
  // 仅允许专有名词/语言自称/通用格式串的 LGUI-UI-062 提示，不允许其他警告。
  const unexpectedWarnings = (check.data.findings ?? []).filter(f => f.code !== 'LGUI-UI-062');
  assert.deepEqual(unexpectedWarnings, []);
  const result = JSON.parse((await run(['test', '--json'], root)).stdout);
  assert.equal(result.ok, true, JSON.stringify(result.errors));
  assert.deepEqual(result.data.failed, []);
  assert.ok(result.data.passed >= 63, `通过 ${result.data.passed}`);
});
