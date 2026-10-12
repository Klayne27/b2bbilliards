import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkAdminBookingRules, earlyCompletion, noShowAllowedFrom } from '../src/services/bookingRules.js';
import { adminCancelSchema, adminCreateSchema } from '../src/validators/adminValidators.js';
import { Settings } from '../src/models/Settings.js';

const settings = { ...new Settings().toObject(), closedDates: ['2026-10-20'] };
const now = new Date('2026-10-17T06:30:00Z'); // Saturday 17 Oct 2026, 2:30 PM in Manila

function codeFor(input, at = now) {
  try {
    checkAdminBookingRules({ date: '2026-10-17', tableNo: 1, startHour: 15, hours: 1, ...input }, settings, at);
    return 'OK';
  } catch (err) {
    return err.code;
  }
}

test('the owner can add a walk-in for the hour already in progress', () => {
  assert.equal(codeFor({ startHour: 14 }), 'OK'); // 2 PM slot at 2:30 PM
  assert.equal(codeFor({ startHour: 13 }), 'IN_THE_PAST'); // 1 PM slot ended at 2 PM
  assert.equal(codeFor({ startHour: 12, hours: 3 }), 'OK'); // 12 to 3 PM is still running
});

test('the owner is not bound by customer limits', () => {
  assert.equal(codeFor({ startHour: 15, hours: 9 }), 'OK'); // more than 3 hours
  assert.equal(codeFor({ date: '2026-12-25', startHour: 10, hours: 14 }), 'OK'); // far ahead, whole day
  assert.equal(codeFor({ date: '2026-10-20' }), 'OK'); // a closed date
});

test('the owner is still bound by tables and opening hours', () => {
  assert.equal(codeFor({ tableNo: 4 }), 'INVALID_TABLE');
  assert.equal(codeFor({ date: '2026-10-18', startHour: 9 }), 'OUTSIDE_HOURS');
  assert.equal(codeFor({ startHour: 23, hours: 2 }), 'OUTSIDE_HOURS');
  assert.equal(codeFor({ date: '2026-10-16' }), 'IN_THE_PAST');
});

const booking = { startAt: new Date('2026-10-17T10:00:00Z'), hours: 3 }; // 6 PM to 9 PM Manila
const at = (iso) => new Date(iso);

test('a no-show can be recorded 15 minutes after the start', () => {
  assert.equal(noShowAllowedFrom(booking, settings).toISOString(), '2026-10-17T10:15:00.000Z');
});

test('ending early keeps the hour in progress and releases the rest', () => {
  // 6:20 PM: still in the first hour.
  assert.deepEqual(earlyCompletion(booking, at('2026-10-17T10:20:00Z')), { hours: 1, endAt: at('2026-10-17T11:00:00Z') });
  // 7:05 PM: the second hour has begun.
  assert.deepEqual(earlyCompletion(booking, at('2026-10-17T11:05:00Z')), { hours: 2, endAt: at('2026-10-17T12:00:00Z') });
  // Exactly 7:00 PM: one full hour used.
  assert.deepEqual(earlyCompletion(booking, at('2026-10-17T11:00:00Z')), { hours: 1, endAt: at('2026-10-17T11:00:00Z') });
  // After the booked end: nothing changes.
  assert.deepEqual(earlyCompletion(booking, at('2026-10-17T14:00:00Z')), { hours: 3, endAt: at('2026-10-17T13:00:00Z') });
});

test('the walk-in form accepts empty optional fields and rejects bad ones', () => {
  const base = { type: 'walkin', date: '2026-10-17', tableNo: 1, startHour: 15, hours: 2 };

  const bare = adminCreateSchema.parse({ ...base, name: '', mobile: '', note: '  ' });
  assert.equal(bare.name, undefined);
  assert.equal(bare.mobile, undefined);
  assert.equal(bare.note, undefined);

  const full = adminCreateSchema.parse({ ...base, name: ' Juan  Cruz ', mobile: '+63 917 123 4567', note: 'Regular' });
  assert.deepEqual([full.name, full.mobile, full.note], ['Juan Cruz', '09171234567', 'Regular']);

  for (const bad of [{ type: 'online' }, { mobile: '12345' }, { hours: 0 }, { tableNo: 1.5 }, { date: '2026-02-30' }, { note: 'x'.repeat(201) }]) {
    assert.equal(adminCreateSchema.safeParse({ ...base, ...bad }).success, false, JSON.stringify(bad));
  }
});

test('refundDue defaults to false and must be a real boolean', () => {
  const id = '65f1c0ffee65f1c0ffee65f1';
  assert.equal(adminCancelSchema.parse({ id }).refundDue, false);
  assert.equal(adminCancelSchema.parse({ id, refundDue: true }).refundDue, true);
  assert.equal(adminCancelSchema.safeParse({ id, refundDue: 'yes' }).success, false);
});
