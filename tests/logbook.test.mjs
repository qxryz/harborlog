import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeLogs } from '../packages/core/logbook.mjs';

const entry = (at, text, extra = {}) => ({ boatId: 'boat-01', at, kind: 'arrival', text, ...extra });

test('identical entries are only kept once', () => {
  const merged = mergeLogs([entry('2026-06-01T08:00:00.000Z', '抵港')], [entry('2026-06-01T08:00:00.000Z', '抵港'), entry('2026-06-02T08:00:00.000Z', '出港')]);
  assert.equal(merged.added, 1);
  assert.equal(merged.skipped, 1);
  assert.equal(merged.entries.length, 2);
});
test('result is in time order', () => {
  const merged = mergeLogs([entry('2026-06-03T08:00:00.000Z', 'c')], [entry('2026-06-01T08:00:00.000Z', 'a'), entry('2026-06-02T08:00:00.000Z', 'b')]);
  assert.deepEqual(merged.entries.map(item => item.text), ['a', 'b', 'c']);
});
