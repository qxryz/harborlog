import test from 'node:test';
import assert from 'node:assert/strict';
import { withServer } from './helpers.mjs';

test('health and berth list', async t => {
  const { call } = await withServer(t);
  assert.equal((await call('GET', '/api/health')).status, 200);
  const berths = await call('GET', '/api/berths');
  assert.equal(berths.body.length, 12);
  assert.equal((await call('GET', '/api/berths?pier=C')).body.length, 4);
  assert.equal((await call('GET', '/api/berths/Z99')).status, 404);
});
test('create a boat; the same registration written differently is a duplicate', async t => {
  const { call } = await withServer(t);
  const made = await call('POST', '/api/boats', { name: '新船', registration: 'PT-9000-L', lengthM: 8, draftM: 1.2 });
  assert.equal(made.status, 201);
  assert.equal((await call('POST', '/api/boats', { name: '又一条', registration: 'pt 9000 l', lengthM: 8, draftM: 1.2 })).status, 409);
  assert.equal((await call('POST', '/api/boats', { name: '坏的', registration: 'PT-1', lengthM: 8 })).status, 400);
  assert.equal((await call('POST', '/api/boats', { name: '坏的', registration: 'PT-2', lengthM: 8, draftM: 1, colour: 'red' })).status, 400);
});
test('book a berth, then the same dates are taken', async t => {
  const { call } = await withServer(t);
  const first = await call('POST', '/api/bookings', { berthId: 'A04', boatId: 'boat-01', from: '2026-08-01', to: '2026-08-04' });
  assert.equal(first.status, 201);
  assert.equal(first.body.nights, 3);
  assert.equal(first.body.status, 'confirmed');
  assert.equal((await call('POST', '/api/bookings', { berthId: 'A04', boatId: 'boat-03', from: '2026-08-03', to: '2026-08-06' })).status, 409);
  assert.equal((await call('POST', '/api/bookings', { berthId: 'A04', boatId: 'boat-03', from: '2026-08-04', to: '2026-08-06' })).status, 201);
  assert.equal((await call('GET', `/api/bookings/${first.body.id}`)).status, 200);
});
test('a boat that is too big is refused', async t => {
  const { call } = await withServer(t);
  assert.equal((await call('POST', '/api/bookings', { berthId: 'A01', boatId: 'boat-04', from: '2026-09-01', to: '2026-09-03' })).status, 422);
});
test('missing fields are a 400', async t => {
  const { call } = await withServer(t);
  assert.equal((await call('POST', '/api/bookings', { berthId: 'A01' })).status, 400);
});
test('listing bookings returns the paging envelope', async t => {
  const { call } = await withServer(t);
  const page = (await call('GET', '/api/bookings?perPage=5')).body;
  assert.equal(page.total, 32);
  assert.equal(page.perPage, 5);
  assert.ok(Array.isArray(page.items));
});
test('availability answers in metres or feet', async t => {
  const { call } = await withServer(t);
  const metres = (await call('GET', '/api/availability?from=2026-08-01&to=2026-08-03&length=12')).body;
  assert.equal(metres.length, 8);
  const feet = (await call('GET', '/api/availability?from=2026-08-01&to=2026-08-03&length=39.4&unit=ft')).body;
  assert.equal(feet.length, 8);
});
test('logbook import adds new entries', async t => {
  const { call } = await withServer(t);
  const result = await call('POST', '/api/logbook/import', { entries: [{ boatId: 'boat-01', at: '2026-07-01T08:00:00.000Z', kind: 'arrival', text: '抵港' }] });
  assert.deepEqual(result.body, { added: 1, skipped: 0 });
  assert.equal((await call('GET', '/api/logbook?boatId=boat-01')).body.length, 3);
});
test('attachments: unknown name is 404, admin backup needs the token', async t => {
  const { call } = await withServer(t, { env: { HARBOR_ADMIN_TOKEN: 'test-token' } });
  assert.equal((await call('GET', '/api/attachments/nothing.txt')).status, 404);
  assert.equal((await call('POST', '/api/admin/backup')).status, 401);
  assert.equal((await call('POST', '/api/admin/backup', undefined, { 'x-admin-token': 'test-token' })).status, 201);
});
test('the web page is served', async t => {
  const app = await withServer(t);
  const response = await fetch(`${app.url}/`);
  assert.equal(response.status, 200);
  assert.match(await response.text(), /harborlog/);
});
test('cancel: early is free, late costs half, twice is a conflict', async t => {
  const { call } = await withServer(t);
  const early = await call('POST', '/api/bookings/bk-002/cancel?today=2026-06-01');
  assert.equal(early.status, 200);
  assert.equal(early.body.cancellationFee, 0);
  const late = await call('POST', '/api/bookings/bk-004/cancel?today=2026-06-01');
  assert.equal(late.body.status, 'cancelled');
  assert.ok(late.body.cancellationFee > 0);
  assert.equal((await call('POST', '/api/bookings/bk-004/cancel')).status, 409);
});
test('revenue report for June', async t => {
  const { call } = await withServer(t);
  const report = (await call('GET', '/api/reports/revenue?month=2026-06')).body;
  assert.equal(report.month, '2026-06');
  assert.ok(report.confirmedCount > 10);
  assert.ok(Math.abs(report.total - (report.bookingRevenue + report.cancellationFees)) < 0.005);
});
