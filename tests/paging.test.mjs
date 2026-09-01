import test from 'node:test';
import assert from 'node:assert/strict';
import { paginate } from '../packages/core/paging.mjs';

test('result carries the paging fields', () => {
  const result = paginate(Array.from({ length: 5 }, (_, i) => i), { page: 1, perPage: 2 });
  assert.equal(result.total, 5);
  assert.equal(result.perPage, 2);
  assert.equal(result.page, 1);
});
test('empty list', () => {
  assert.deepEqual(paginate([], { page: 1, perPage: 10 }).items, []);
});
