import test from 'node:test';
import assert from 'node:assert/strict';
import { stayTotal, eurosToCents, longStayDiscountPct } from '../packages/core/money.mjs';

test('plain stay', () => {
  assert.deepEqual(stayTotal({ rateCents: 4500, nights: 3 }), { subtotalCents: 13500, discountCents: 0, taxCents: 0, totalCents: 13500 });
});
test('discount and tax on round numbers', () => {
  assert.deepEqual(stayTotal({ rateCents: 10000, nights: 7, discountPct: 10, taxBp: 600 }), { subtotalCents: 70000, discountCents: 7000, taxCents: 3780, totalCents: 66780 });
});
test('long-stay discount tiers', () => {
  assert.deepEqual([1, 6, 7, 29, 30].map(longStayDiscountPct), [0, 0, 10, 10, 20]);
  assert.equal(eurosToCents(41.99), 4199);
});
