// npm run bench: how fast is "which berths are free?" on a big harbour. Fails when the median is over the target.
import { generate } from './gen.mjs';
import { availableBerths } from '../packages/core/availability.mjs';

const TARGET_MS = 100;
const { berths, bookings } = generate(2000, 80000);
const query = { from: '2026-06-10', to: '2026-06-14', minLengthM: 8, draftM: 1 };
const times = [];
let found = 0;
for (let run = 0; run < 5; run++) {
  const start = performance.now();
  found = availableBerths(berths, bookings, query).length;
  times.push(performance.now() - start);
}
const median = times.sort((a, b) => a - b)[2];
console.log(`availability: ${berths.length} berths / ${bookings.length} bookings -> ${found} free, median ${median.toFixed(0)} ms (target < ${TARGET_MS} ms)`);
process.exitCode = median < TARGET_MS ? 0 : 1;
