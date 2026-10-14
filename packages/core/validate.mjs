export class ValidationError extends Error {
  constructor(message) { super(message); this.name = 'ValidationError'; }
}

const ensure = (body, allowed) => {
  for (const key of Object.keys(body)) if (!allowed.includes(key)) throw new ValidationError(`未知字段：${key}`);
};
const text = (body, key, { required = false, max = 80 } = {}) => {
  const value = body[key];
  if (value === undefined || value === '') { if (required) throw new ValidationError(`缺少 ${key}`); return undefined; }
  if (typeof value !== 'string') throw new ValidationError(`${key} 要是文字`);
  if (value.length > max) throw new ValidationError(`${key} 太长`);
  return value.trim();
};
const number = (body, key, min, max) => {
  const value = body[key];
  if (value === undefined) throw new ValidationError(`缺少 ${key}`);
  if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max) throw new ValidationError(`${key} 不对`);
  return value;
};

export function validateBoat(body) {
  ensure(body, ['name', 'registration', 'lengthM', 'draftM', 'owner']);
  const boat = { name: text(body, 'name', { required: true }), registration: text(body, 'registration', { required: true, max: 20 }), lengthM: number(body, 'lengthM', 1, 200), draftM: number(body, 'draftM', 0.1, 20) };
  const owner = text(body, 'owner');
  return owner === undefined ? boat : { ...boat, owner };
}

export function validateBooking(body) {
  ensure(body, ['berthId', 'boatId', 'from', 'to', 'note']);
  const input = { berthId: text(body, 'berthId', { required: true }), boatId: text(body, 'boatId', { required: true }), from: text(body, 'from', { required: true }), to: text(body, 'to', { required: true }) };
  for (const key of ['from', 'to']) if (!/^\d{4}-\d{2}-\d{2}$/.test(input[key])) throw new ValidationError(`${key} 要写成 YYYY-MM-DD`);
  const note = text(body, 'note', { max: 200 });
  return note === undefined ? input : { ...input, note };
}

export function validateWaitlist(body) {
  ensure(body, ['boatId', 'berthId', 'from', 'to']);
  const input = { boatId: text(body, 'boatId', { required: true }), berthId: text(body, 'berthId', { required: true }), from: text(body, 'from', { required: true }), to: text(body, 'to', { required: true }) };
  for (const key of ['from', 'to']) if (!/^\d{4}-\d{2}-\d{2}$/.test(input[key])) throw new ValidationError(`${key} 要写成 YYYY-MM-DD`);
  return input;
}
