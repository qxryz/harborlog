import test from 'node:test';
import assert from 'node:assert/strict';
import { withServer } from './helpers.mjs';

test('registering puts you at the back of the queue for that berth', async t => {
  const { call } = await withServer(t);
  const first = await call('POST', '/api/waitlist', { boatId: 'boat-06', berthId: 'B03', from: '2026-07-11', to: '2026-07-13' });
  assert.equal(first.status, 201);
  assert.equal(first.body.status, 'waiting');
  assert.equal(first.body.position, 1);
  const second = await call('POST', '/api/waitlist', { boatId: 'boat-07', berthId: 'B03', from: '2026-07-12', to: '2026-07-14' });
  assert.equal(second.body.position, 2);
  assert.equal((await call('GET', '/api/waitlist')).body.length, 2);
});
test('a missing field is a 400', async t => {
  const { call } = await withServer(t);
  assert.equal((await call('POST', '/api/waitlist', { boatId: 'boat-06' })).status, 400);
});
