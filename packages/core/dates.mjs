// Calendar-day helpers. Dates are plain "YYYY-MM-DD" strings everywhere (bookings, API, files).
const DAY = 24 * 60 * 60 * 1000;

export function parseDate(text) {
  const [year, month, day] = String(text).split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function formatDate(date) {
  const pad = number => String(number).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function nightsBetween(from, to) {
  return Math.floor((parseDate(to) - parseDate(from)) / DAY);
}

export function daysUntil(today, date) {
  return nightsBetween(today, date);
}

export function addDays(text, days) {
  const date = parseDate(text);
  date.setDate(date.getDate() + days);
  return formatDate(date);
}

// Stays are half-open: [from, to). Checking out on the day someone else checks in is fine.
export function overlaps(aFrom, aTo, bFrom, bTo) {
  return aFrom < bTo && bFrom < aTo;
}

export const monthOf = date => String(date).slice(0, 7);
export const todayString = (now = new Date()) => now.toISOString().slice(0, 10);
