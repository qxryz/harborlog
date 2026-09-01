import test from 'node:test';
import assert from 'node:assert/strict';
import { renderBookingRow, renderBookingList, renderLogEntry } from '../web/app.mjs';

const row = { id: 'bk-1', status: 'confirmed', boatName: '海燕号', berthName: 'A01', from: '2026-06-01', to: '2026-06-05', total: 110 };
test('a booking row shows boat, berth, dates and total', () => {
  const html = renderBookingRow(row);
  assert.match(html, /海燕号/);
  assert.match(html, /2026-06-01 → 2026-06-05/);
  assert.match(html, /€110\.00/);
});
test('an empty list says so', () => {
  assert.match(renderBookingList([]), /还没有预订/);
});
test('a log entry shows the text', () => {
  assert.match(renderLogEntry({ at: '2026-06-01T08:00:00.000Z', kind: 'arrival', boatName: '海燕号', text: '抵港' }), /抵港/);
});
