import test from 'node:test';
import assert from 'node:assert/strict';
import { titleCase, hexColor, dateTime, day } from './util.js';

test('titleCase keeps short acronyms and capitalises each part', () => {
  assert.equal(titleCase('PORSCHE'), 'Porsche');
  assert.equal(titleCase('BMW'), 'BMW');
  assert.equal(titleCase('MERCEDES-BENZ'), 'Mercedes-Benz');
  assert.equal(titleCase('ALFA ROMEO'), 'Alfa Romeo');
  assert.equal(titleCase('CITROËN'), 'Citroën');
  assert.equal(titleCase(null), '');
});

test('hexColor accepts catalogue codes with or without the hash', () => {
  assert.equal(hexColor('FFD100'), '#ffd100');
  assert.equal(hexColor('#1F4BFF'), '#1f4bff');
  assert.equal(hexColor('red'), '');
  assert.equal(hexColor(null), '');
});

test('dates: SQLite timestamps are read as UTC, rental days never shift', () => {
  assert.match(dateTime('2026-12-01 10:30:00', 'en-GB'), /1 Dec 2026/);
  assert.equal(day('2026-12-05', 'en-GB'), '5 Dec 2026');
  assert.equal(day(null, 'fr'), '');
});
