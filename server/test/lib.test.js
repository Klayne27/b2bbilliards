import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addDays, isValidDateKey, manilaDateKey, slotStart } from '../src/lib/time.js';
import { buildSlotKeys, slotKey } from '../src/lib/slots.js';
import { normalizeMobile } from '../src/lib/phone.js';
import { generateRef, normalizeRef } from '../src/lib/ref.js';

test('slotStart converts Manila hours to UTC (Manila is UTC+8)', () => {
  assert.equal(slotStart('2026-10-17', 10).toISOString(), '2026-10-17T02:00:00.000Z');
  assert.equal(slotStart('2026-10-17', 19).toISOString(), '2026-10-17T11:00:00.000Z');
  assert.equal(slotStart('2026-10-17', 23).toISOString(), '2026-10-17T15:00:00.000Z');
});

test('slotStart handles hours before 8 AM, which fall on the previous UTC day', () => {
  assert.equal(slotStart('2026-10-17', 0).toISOString(), '2026-10-16T16:00:00.000Z');
});

test('hour 24 is midnight at the end of the Manila day', () => {
  assert.equal(slotStart('2026-10-17', 24).toISOString(), '2026-10-17T16:00:00.000Z');
  assert.equal(slotStart('2026-10-17', 24).getTime(), slotStart('2026-10-18', 0).getTime());
});

test('manilaDateKey gives the Manila calendar date, not the UTC one', () => {
  // 15:59 UTC is 23:59 in Manila, still the 17th.
  assert.equal(manilaDateKey(new Date('2026-10-17T15:59:00Z')), '2026-10-17');
  // 16:00 UTC is midnight in Manila, the 18th.
  assert.equal(manilaDateKey(new Date('2026-10-17T16:00:00Z')), '2026-10-18');
});

test('addDays crosses month and year ends', () => {
  assert.equal(addDays('2026-10-31', 1), '2026-11-01');
  assert.equal(addDays('2026-12-25', 14), '2027-01-08');
});

test('isValidDateKey accepts real dates only', () => {
  assert.equal(isValidDateKey('2026-10-17'), true);
  assert.equal(isValidDateKey('2028-02-29'), true);
  assert.equal(isValidDateKey('2026-02-30'), false);
  assert.equal(isValidDateKey('2026-13-01'), false);
  assert.equal(isValidDateKey('17-10-2026'), false);
  assert.equal(isValidDateKey('2026-10-17T00:00'), false);
  assert.equal(isValidDateKey(20261017), false);
});

test('buildSlotKeys makes one key per consecutive hour', () => {
  assert.deepEqual(buildSlotKeys(2, '2026-10-17', 19, 3), [
    '2|2026-10-17T11:00:00.000Z',
    '2|2026-10-17T12:00:00.000Z',
    '2|2026-10-17T13:00:00.000Z',
  ]);
});

test('overlapping bookings on one table share a key; other tables do not', () => {
  const sevenToNine = buildSlotKeys(1, '2026-10-17', 19, 2);
  const eightToTen = buildSlotKeys(1, '2026-10-17', 20, 2);
  const nineToTen = buildSlotKeys(1, '2026-10-17', 21, 1);
  const otherTable = buildSlotKeys(2, '2026-10-17', 19, 2);

  assert.equal(sevenToNine.some((key) => eightToTen.includes(key)), true);
  assert.equal(sevenToNine.some((key) => nineToTen.includes(key)), false); // back-to-back is allowed
  assert.equal(sevenToNine.some((key) => otherTable.includes(key)), false);
  assert.equal(slotKey(1, slotStart('2026-10-17', 19)), sevenToNine[0]);
});

test('normalizeMobile accepts the common PH formats', () => {
  for (const input of ['09171234567', '0917 123 4567', '0917-123-4567', '+639171234567', '639171234567', '+63 (917) 123 4567']) {
    assert.equal(normalizeMobile(input), '09171234567', input);
  }
});

test('normalizeMobile rejects everything else', () => {
  for (const input of ['', '0917123456', '091712345678', '08171234567', '9171234567', '+19171234567', 'abc', null, 9171234567]) {
    assert.equal(normalizeMobile(input), null, String(input));
  }
});

test('generateRef makes codes that normalizeRef accepts', () => {
  for (let i = 0; i < 200; i++) {
    const ref = generateRef();
    assert.match(ref, /^BB-[2-9A-HJKMNP-Z]{6}$/);
    assert.equal(normalizeRef(ref), ref);
  }
});

test('normalizeRef tidies what a customer types', () => {
  assert.equal(normalizeRef('bb-7k3qxm'), 'BB-7K3QXM');
  assert.equal(normalizeRef(' BB 7K3QXM '), 'BB-7K3QXM');
  assert.equal(normalizeRef('7k3qxm'), 'BB-7K3QXM');
  assert.equal(normalizeRef('bb7k3qxm'), 'BB-7K3QXM');
  assert.equal(normalizeRef('BBQ234'), 'BB-BBQ234'); // six characters that happen to start with BB
});

test('normalizeRef rejects wrong lengths and look-alike characters', () => {
  assert.equal(normalizeRef('BB-7K3QX'), null);
  assert.equal(normalizeRef('BB-7K3QXMM'), null);
  assert.equal(normalizeRef('BB-7K3QX0'), null); // zero is never used
  assert.equal(normalizeRef('BB-7K3QXI'), null); // nor the letter I
  assert.equal(normalizeRef(''), null);
  assert.equal(normalizeRef(undefined), null);
});
