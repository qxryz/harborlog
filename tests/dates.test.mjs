import test from 'node:test';
import assert from 'node:assert/strict';
import { addDays, nightsBetween, overlaps, monthOf } from '../packages/core/dates.mjs';

test('nights between two dates in summer', () => {
  assert.equal(nightsBetween('2026-06-01', '2026-06-05'), 4);
  assert.equal(nightsBetween('2026-06-30', '2026-07-02'), 2);
});
test('addDays crosses month and year ends', () => {
  assert.equal(addDays('2026-06-28', 5), '2026-07-03');
  assert.equal(addDays('2026-12-30', 3), '2027-01-02');
});
test('stays are half-open', () => {
  assert.equal(overlaps('2026-06-01', '2026-06-05', '2026-06-05', '2026-06-07'), false);
  assert.equal(overlaps('2026-06-01', '2026-06-05', '2026-06-04', '2026-06-07'), true);
  assert.equal(monthOf('2026-06-05'), '2026-06');
});
