// One table describes every field of every request body; unknown fields are rejected.
export class ValidationError extends Error {
  constructor(message) { super(message); this.name = 'ValidationError'; }
}

const SCHEMAS = {
  boat: {
    name: { type: 'string', required: true, max: 80 },
    registration: { type: 'string', required: true, max: 20 },
    lengthM: { type: 'number', required: true, min: 1, max: 200 },
    draftM: { type: 'number', required: true, min: 0.1, max: 20 },
    owner: { type: 'string', max: 80 },
  },
  booking: {
    berthId: { type: 'string', required: true },
    boatId: { type: 'string', required: true },
    from: { type: 'date', required: true },
    to: { type: 'date', required: true },
    note: { type: 'string', max: 200 },
  },
};

const TYPES = {
  string: value => typeof value === 'string',
  number: value => typeof value === 'number' && Number.isFinite(value),
  date: value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value),
};

export function validate(kind, body) {
  const schema = SCHEMAS[kind];
  for (const key of Object.keys(body)) {
    if (!(key in schema)) throw new ValidationError(`未知字段：${key}`);
  }
  const clean = {};
  for (const [key, rule] of Object.entries(schema)) {
    const value = body[key];
    if (value === undefined || value === '') {
      if (rule.required) throw new ValidationError(`缺少 ${key}`);
      continue;
    }
    if (!TYPES[rule.type](value)) throw new ValidationError(`${key} 的类型不对（需要 ${rule.type}）`);
    if (rule.max !== undefined && (typeof value === 'string' ? value.length : value) > rule.max) throw new ValidationError(`${key} 太大`);
    if (rule.min !== undefined && value < rule.min) throw new ValidationError(`${key} 太小`);
    clean[key] = typeof value === 'string' ? value.trim() : value;
  }
  return clean;
}
