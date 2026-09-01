// Browser UI. The render* functions are pure (data in, HTML string out) so tests can call them without a DOM.
export function renderBookingRow(row) {
  return `<tr class="booking ${row.status}" data-id="${row.id}"><td title="${row.note ?? ''}">${row.boatName}</td><td>${row.berthName}</td><td>${row.from} → ${row.to}</td><td>€${Number(row.total).toFixed(2)}</td></tr>`;
}

export function renderBookingList(rows) {
  return rows.length ? rows.map(renderBookingRow).join('') : '<tr><td colspan="4">还没有预订</td></tr>';
}

export function renderLogEntry(entry) {
  return `<li class="log ${entry.kind}"><time datetime="${entry.at}">${entry.at}</time> <strong>${entry.boatName}</strong>：${entry.text}</li>`;
}

async function init() {
  const [bookings, boats, berths, log] = await Promise.all(['/api/bookings?perPage=100', '/api/boats', '/api/berths', '/api/logbook'].map(url => fetch(url).then(response => response.json())));
  const boatById = new Map(boats.map(boat => [boat.id, boat]));
  const berthById = new Map(berths.map(berth => [berth.id, berth]));
  document.querySelector('#bookings').innerHTML = renderBookingList(bookings.items.map(booking => ({ ...booking, boatName: boatById.get(booking.boatId)?.name ?? booking.boatId, berthName: berthById.get(booking.berthId)?.name ?? booking.berthId })));
  document.querySelector('#log').innerHTML = log.map(entry => renderLogEntry({ ...entry, boatName: boatById.get(entry.boatId)?.name ?? entry.boatId })).join('');
}

if (typeof document !== 'undefined') init();
