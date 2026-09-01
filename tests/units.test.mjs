import test from 'node:test';
import assert from 'node:assert/strict';
import { convert, normalizeUnit, parseQuantity, formatLength } from '../packages/core/units.mjs';

test('feet and metres', () => {
  assert.ok(Math.abs(convert(10, 'ft', 'm') - 3.048) < 1e-9);
  assert.ok(Math.abs(convert(3.048, 'm', 'ft') - 10) < 1e-9);
});
test('nautical miles and kilometres', () => {
  assert.ok(Math.abs(convert(1, 'nm', 'km') - 1.852) < 1e-9);
});
test('speed: knots to km/h', () => {
  assert.ok(Math.abs(convert(10, 'kn', 'kmh') - 18.52) < 1e-9);
});
test('aliases and parsing', () => {
  assert.equal(normalizeUnit('英尺'), 'ft');
  assert.deepEqual(parseQuantity('12 ft'), { value: 12, unit: 'ft' });
  assert.equal(formatLength(3.048, 'ft'), '10.0 ft');
});
test('unknown units and mixed dimensions throw', () => {
  assert.throws(() => convert(1, 'parsec', 'm'), RangeError);
  assert.throws(() => convert(1, 'm', 'kn'), TypeError);
});
