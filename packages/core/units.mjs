// Length and speed conversions. Everything goes through SI base units (metres, metres per second).
const LENGTH = { m: 1, km: 1000, ft: 0.3048, fathom: 1.6764, nm: 1852 };
const SPEED = { ms: 1, kn: 1852 / 3600, kmh: 1000 / 3600, mph: 1609.344 / 3600 };
const ALIASES = {
  '米': 'm', '公里': 'km', '英尺': 'ft', feet: 'ft', foot: 'ft', '英寻': 'fathom', fm: 'fathom', fathoms: 'fathom',
  '海里': 'nm', '节': 'kn', knot: 'kn', knots: 'kn', 'km/h': 'kmh', 'm/s': 'ms', meter: 'm', metre: 'm',
};

export function normalizeUnit(unit) {
  const key = String(unit).trim().toLowerCase();
  const resolved = ALIASES[key] ?? key;
  if (resolved in LENGTH || resolved in SPEED) return resolved;
  throw new RangeError(`未知单位：${unit}`);
}

export function convert(value, from, to) {
  const a = normalizeUnit(from);
  const b = normalizeUnit(to);
  const table = a in LENGTH ? LENGTH : SPEED;
  if (!(b in table)) throw new TypeError(`不能把 ${a} 换成 ${b}`);
  return (value * table[a]) / table[b];
}

// "12 ft" -> { value: 12, unit: 'ft' }
export function parseQuantity(text) {
  const match = /^\s*(-?\d+(?:\.\d+)?)\s*([^\d\s].*?)\s*$/.exec(String(text));
  if (!match) throw new SyntaxError(`看不懂的数量：${text}`);
  return { value: Number(match[1]), unit: normalizeUnit(match[2]) };
}

export function formatLength(metres, unit = 'm', digits = 1) {
  return `${convert(metres, 'm', unit).toFixed(digits)} ${normalizeUnit(unit)}`;
}
