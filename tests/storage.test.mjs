import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { load, save } from '../packages/core/storage.mjs';

test('a missing file loads as an empty harbour', async t => {
  const dir = await mkdtemp(path.join(tmpdir(), 'harborlog-storage-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const db = await load(dir);
  assert.deepEqual(db.berths, []);
  assert.deepEqual(db.bookings, []);
});
test('save then load keeps everything, including fields the code does not know', async t => {
  const dir = await mkdtemp(path.join(tmpdir(), 'harborlog-storage-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const db = await load(dir);
  db.berths.push({ id: 'X1', name: 'X1', rate: 10, lengthM: 8, maxDraftM: 1, _note: 'keep me' });
  await save(dir, db);
  assert.equal((await load(dir)).berths[0]._note, 'keep me');
});
