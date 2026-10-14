// Waiting list for full berths. Entries: { id, boatId, berthId, from, to, status, createdAt }.
import { randomUUID } from 'node:crypto';

export function enqueue(db, input) {
  db.waitlist ??= [];
  const entry = { id: `wl-${randomUUID().slice(0, 8)}`, ...input, status: 'waiting', createdAt: new Date().toISOString() };
  db.waitlist.push(entry);
  return entry;
}
