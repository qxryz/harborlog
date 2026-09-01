import { daysUntil, nightsBetween, overlaps } from './dates.mjs';
import { longStayDiscountPct, stayTotal } from './money.mjs';

export const isActive = booking => booking.status !== 'cancelled';

export function quote(berth, from, to, taxBp = 0) {
  const nights = nightsBetween(from, to);
  const rateCents = Math.round(berth.rate * 100);
  return { nights, rateCents, ...stayTotal({ rateCents, nights, discountPct: longStayDiscountPct(nights), taxBp }) };
}

export function findConflict(bookings, berthId, from, to, ignoreId) {
  return bookings.find(booking => isActive(booking) && booking.berthId === berthId && booking.id !== ignoreId && overlaps(booking.from, booking.to, from, to));
}

export function fits(boat, berth) {
  return boat.lengthM <= berth.lengthM && boat.draftM <= berth.maxDraftM;
}

// Cancelling at least 2 days before arrival is free; later than that costs half the stay, rounded up to the cent.
export function cancellationFeeCents(totalCents, from, today) {
  if (daysUntil(today, from) >= 2) return 0;
  return Math.floor((totalCents + 1) / 2);
}
