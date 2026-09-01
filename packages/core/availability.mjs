import { parseDate } from './dates.mjs';

function datesOverlap(aFrom, aTo, bFrom, bTo) {
  return parseDate(aFrom) < parseDate(bTo) && parseDate(bFrom) < parseDate(aTo);
}

const isFree = (bookings, berthId, from, to) =>
  !bookings.some(booking => booking.berthId === berthId && booking.status !== 'cancelled' && datesOverlap(booking.from, booking.to, from, to));

// Berths that are long and deep enough for the boat and have no active booking inside [from, to).
export function availableBerths(berths, bookings, { from, to, minLengthM = 0, draftM = 0 }) {
  return berths.filter(berth => berth.lengthM >= minLengthM && berth.maxDraftM >= draftM && isFree(bookings, berth.id, from, to));
}
