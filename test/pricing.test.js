import test from 'node:test';
import assert from 'node:assert/strict';
import { quote, rentalDays, overlaps } from '../src/lib/pricing.js';

const car = { price_day: 300, price_week: 1500, km_per_day: 200, deposit: 3000 };

test('counts whole days', () => {
  assert.equal(rentalDays('2026-12-12', '2026-12-14'), 2);
  assert.equal(rentalDays('2026-12-14', '2026-12-12'), 0);
  assert.equal(rentalDays('nope', '2026-12-12'), 0);
});

test('day rate under a week', () => {
  const q = quote(car, '2026-12-12', '2026-12-15');
  assert.equal(q.base, 900);
  assert.equal(q.saving, 0);
  assert.equal(q.km, 600);
});

test('leftover days are capped at one week rate', () => {
  // 6 days at 300 is 1800, more than the 1500 week rate
  assert.equal(quote(car, '2026-12-01', '2026-12-07').base, 1500);
  // 13 days: one week + 6 days capped
  assert.equal(quote(car, '2026-12-01', '2026-12-14').base, 3000);
});

test('week rate and saving', () => {
  const q = quote(car, '2026-12-01', '2026-12-10');
  assert.equal(q.base, 1500 + 600);
  assert.equal(q.saving, 9 * 300 - 2100);
});

test('extras, unknown and duplicate keys', () => {
  const q = quote(car, '2026-12-12', '2026-12-14', ['insurance', 'delivery', 'delivery', 'hack']);
  assert.equal(q.total, 600 + 58 + 90);
  assert.equal(q.extras.length, 2);
});

test('rejects empty and too long rentals', () => {
  assert.equal(quote(car, '2026-12-12', '2026-12-12'), null);
  assert.equal(quote(car, '2026-01-01', '2026-12-12'), null);
});

test('overlap is end exclusive', () => {
  const booked = [{ start: '2026-12-10', end: '2026-12-14' }];
  assert.equal(overlaps('2026-12-14', '2026-12-16', booked), false);
  assert.equal(overlaps('2026-12-13', '2026-12-16', booked), true);
  assert.equal(overlaps('2026-12-08', '2026-12-10', booked), false);
});
