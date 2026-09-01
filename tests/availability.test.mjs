import test from 'node:test';
import assert from 'node:assert/strict';
import { availableBerths } from '../packages/core/availability.mjs';

const berths = [{ id: 'A', lengthM: 9, maxDraftM: 1.5 }, { id: 'B', lengthM: 14, maxDraftM: 2 }, { id: 'C', lengthM: 20, maxDraftM: 3 }];
const bookings = [
  { id: '1', berthId: 'A', from: '2026-06-01', to: '2026-06-05', status: 'confirmed' },
  { id: '2', berthId: 'B', from: '2026-06-01', to: '2026-06-05', status: 'cancelled' },
];
test('booked and too-small berths are left out', () => {
  assert.deepEqual(availableBerths(berths, bookings, { from: '2026-06-02', to: '2026-06-04', minLengthM: 10 }).map(b => b.id), ['B', 'C']);
  assert.deepEqual(availableBerths(berths, bookings, { from: '2026-06-05', to: '2026-06-06' }).map(b => b.id), ['A', 'B', 'C']);
});
