import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, copyFile, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { run } from '../packages/cli/cli.mjs';

async function dataDir(t) {
  const dir = await mkdtemp(path.join(tmpdir(), 'harborlog-cli-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  await copyFile(new URL('../data/sample.json', import.meta.url), path.join(dir, 'db.json'));
  return dir;
}
test('quote prints nights and total', async t => {
  const dir = await dataDir(t);
  const lines = [];
  assert.equal(await run(['quote', 'A01', '2026-08-01', '2026-08-04', '--data', dir], { out: line => lines.push(line) }), 0);
  assert.match(lines[0], /3 晚/);
});
test('boats-export then boats-import into a clean folder', async t => {
  const dir = await dataDir(t);
  const file = path.join(dir, 'boats.csv');
  await run(['boats-export', file, '--data', dir]);
  assert.match(await readFile(file, 'utf8'), /^name,registration/);
  const other = await mkdtemp(path.join(tmpdir(), 'harborlog-cli-'));
  t.after(() => rm(other, { recursive: true, force: true }));
  await writeFile(path.join(other, 'in.csv'), 'name,registration,lengthM,draftM,owner\n新船,PT-1-L,7,1,\n');
  const lines = [];
  await run(['boats-import', path.join(other, 'in.csv'), '--data', other], { out: line => lines.push(line) });
  assert.match(lines[0], /导入 1 条船/);
});
