import { nightsBetween, monthOf } from './dates.mjs';
import { eurosToCents } from './money.mjs';

// Revenue for the month a stay starts in. Money in euros in the result (see docs/POLICY.md for what counts).
export function revenueReport(bookings, month) {
  let bookingCents = 0;
  let feeCents = 0;
  let nights = 0;
  let confirmedCount = 0;
  let cancelledCount = 0;
  for (const booking of bookings) {
    if (monthOf(booking.from) !== month) continue;
    if (booking.status === 'cancelled') {
      const fee = eurosToCents(booking.cancellationFee ?? 0);
      if (fee > 0) { cancelledCount += 1; feeCents += fee; }
    } else {
      confirmedCount += 1;
      nights += nightsBetween(booking.from, booking.to);
      bookingCents += eurosToCents(booking.total);
    }
  }
  return { month, confirmedCount, cancelledCount, nights, bookingRevenue: bookingCents / 100, cancellationFees: feeCents / 100, total: (bookingCents + feeCents) / 100 };
}
