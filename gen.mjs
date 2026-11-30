// A big harbour for benchmarks: node scripts/gen.mjs <berths> <bookings> -> { berths, bookings } on stdout. Deterministic.
export function generate(berthCount = 300, bookingCount = 12000) {
  let seed = 11;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const int = (min, max) => min + Math.floor(random() * (max - min + 1));
  const start = Date.UTC(2026, 0, 1);
  const day = index => new Date(start + index * 86400000).toISOString().slice(0, 10);
  const berths = Array.from({ length: berthCount }, (_, i) => ({
    id: `B${i}`, name: `B${i}`, pier: 'ABCDEFGH'[i % 8], lengthM: int(6, 30), maxDraftM: int(10, 40) / 10, rate: int(20, 120),
  }));
  const cursor = berths.map(() => int(0, 5));
  const bookings = [];
  for (let i = 0; i < bookingCount; i++) {
    const index = i % berthCount;
    const from = cursor[index];
    const to = from + int(1, 6);
    cursor[index] = to + int(0, 5);
    bookings.push({ id: `k${i}`, berthId: berths[index].id, boatId: `boat-${i % 50}`, from: day(from), to: day(to), status: random() < 0.1 ? 'cancelled' : 'confirmed' });
  }
  return { berths, bookings };
}
if (process.argv[1]?.endsWith('gen.mjs')) process.stdout.write(JSON.stringify(generate(Number(process.argv[2]) || 300, Number(process.argv[3]) || 12000)));
