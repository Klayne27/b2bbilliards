import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkOnlineBookingRules } from '../src/services/bookingRules.js';
import { Settings } from '../src/models/Settings.js';
import { createBookingSchema } from '../src/validators/bookingValidators.js';

const settings = { ...new Settings().toObject(), closedDates: ['2026-10-20'] };

// "Now" is Saturday 17 Oct 2026, 2:00 PM in Manila.
const now = new Date('2026-10-17T06:00:00Z');
const valid = { date: '2026-10-17', tableNo: 1, startHour: 19, hours: 2 };

function codeFor(input, at = now) {
  try {
    checkOnlineBookingRules({ ...valid, ...input }, settings, at);
    return 'OK';
  } catch (err) {
    return err.code;
  }
}

test('a normal booking passes', () => {
  assert.equal(codeFor({}), 'OK');
});

test('table must exist', () => {
  assert.equal(codeFor({ tableNo: 0 }), 'INVALID_TABLE');
  assert.equal(codeFor({ tableNo: 3 }), 'OK');
  assert.equal(codeFor({ tableNo: 4 }), 'INVALID_TABLE');
});

test('at most 3 hours per booking', () => {
  assert.equal(codeFor({ hours: 3 }), 'OK');
  assert.equal(codeFor({ hours: 4 }), 'TOO_MANY_HOURS');
});

test('must fit inside opening hours (10 AM to midnight)', () => {
  assert.equal(codeFor({ date: '2026-10-18', startHour: 10, hours: 1 }), 'OK');
  assert.equal(codeFor({ date: '2026-10-18', startHour: 9, hours: 1 }), 'OUTSIDE_HOURS');
  assert.equal(codeFor({ startHour: 23, hours: 1 }), 'OK'); // last slot, ends at midnight
  assert.equal(codeFor({ startHour: 23, hours: 2 }), 'OUTSIDE_HOURS'); // would run past closing
  assert.equal(codeFor({ startHour: 22, hours: 2 }), 'OK');
});

test('closed dates are refused', () => {
  assert.equal(codeFor({ date: '2026-10-20' }), 'CLOSED_DATE');
});

test('at most 14 days ahead', () => {
  assert.equal(codeFor({ date: '2026-10-31' }), 'OK');
  assert.equal(codeFor({ date: '2026-11-01' }), 'TOO_FAR_AHEAD');
});

test('must start at least 60 minutes from now', () => {
  // Now is 2:00 PM. 3 PM is exactly 60 minutes away and allowed; 2 PM is not.
  assert.equal(codeFor({ startHour: 15, hours: 1 }), 'OK');
  assert.equal(codeFor({ startHour: 14, hours: 1 }), 'TOO_SOON');
  // At 2:01 PM, 3 PM is only 59 minutes away.
  assert.equal(codeFor({ startHour: 15, hours: 1 }, new Date('2026-10-17T06:01:00Z')), 'TOO_SOON');
});

test('past times and past dates are refused', () => {
  assert.equal(codeFor({ startHour: 11, hours: 1 }), 'TOO_SOON');
  assert.equal(codeFor({ date: '2026-10-16' }), 'TOO_SOON');
});

test('"today" is the Manila date even when UTC is still on the previous day', () => {
  // 7:00 AM Sunday 18 Oct in Manila is 23:00 Saturday 17 Oct in UTC.
  const earlyMorning = new Date('2026-10-17T23:00:00Z');
  assert.equal(codeFor({ date: '2026-11-01' }, earlyMorning), 'OK');
  assert.equal(codeFor({ date: '2026-11-02' }, earlyMorning), 'TOO_FAR_AHEAD');
});

test('the request schema normalises name and mobile, and rejects bad shapes', () => {
  const body = { ...valid, name: '  Juan   dela Cruz ', mobile: '+63 917 123 4567' };
  const parsed = createBookingSchema.parse(body);
  assert.equal(parsed.name, 'Juan dela Cruz');
  assert.equal(parsed.mobile, '09171234567');

  const bad = [
    { ...body, date: '2026-02-30' },
    { ...body, tableNo: '1' },
    { ...body, hours: 1.5 },
    { ...body, startHour: 24 },
    { ...body, name: 'J' },
    { ...body, mobile: '12345' },
    { ...body, name: { $ne: null } },
  ];
  for (const input of bad) {
    assert.equal(createBookingSchema.safeParse(input).success, false, JSON.stringify(input));
  }
});
