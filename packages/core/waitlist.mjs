// Waiting list for full berths. Entries: { id, boatId, berthId, from, to, status, createdAt }.
import { randomUUID } from 'node:crypto';

export function enqueue(db, input) {
  db.waitlist ??= [];
  const entry = { id: `wl-${randomUUID().slice(0, 8)}`, ...input, status: 'waiting', createdAt: new Date().toISOString() };
  db.waitlist.push(entry);
  return entry;
}

// Position among the entries still waiting for the same berth, 1-based, in the order they were registered.
export function withPositions(entries) {
  const counters = new Map();
  return entries.map(entry => {
    if (entry.status !== 'waiting') return { ...entry };
    const position = (counters.get(entry.berthId) ?? 0) + 1;
    counters.set(entry.berthId, position);
    return { ...entry, position };
  });
}

// TODO(吴海): 同一条船重复登记要拒绝；DELETE；取消预订时给排在前面的人发邀请（status -> offered）。
