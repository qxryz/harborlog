// Logbook entries: { boatId, at, kind, text, ...extra }. Importing the same trip twice must not duplicate entries.
const keyOf = entry => [entry.boatId, entry.at, entry.kind, entry.text].join('|');

export function mergeLogs(existing, incoming) {
  const seen = new Set(existing.map(keyOf));
  const entries = [...existing];
  let added = 0;
  let skipped = 0;
  for (const entry of incoming) {
    const key = keyOf(entry);
    if (seen.has(key)) { skipped += 1; continue; }
    seen.add(key);
    entries.push(entry);
    added += 1;
  }
  entries.sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0));
  return { entries, added, skipped };
}
