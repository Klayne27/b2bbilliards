import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openState } from '../src/services/statusService.js';
import { manilaHour } from '../src/lib/time.js';
import { Settings } from '../src/models/Settings.js';

// Open 10 AM to midnight. Closed on Sun 18 and Mon 19 Oct 2026.
const settings = { ...new Settings().toObject(), closedDates: ['2026-10-18', '2026-10-19'] };

// Manila time written plainly; the helper converts to the UTC instant.
const manila = (date, time) => new Date(`${date}T${time}:00+08:00`);
const state = (date, time, s = settings) => {
  const { isOpen, closesAt, opensAt } = openState(s, manila(date, time));
  return { isOpen, closesAt: closesAt?.toISOString() ?? null, opensAt: opensAt?.toISOString() ?? null };
};

test('manilaHour reads the hour in Manila, not UTC', () => {
  assert.equal(manilaHour(new Date('2026-10-17T02:30:00Z')), 10);
  assert.equal(manilaHour(new Date('2026-10-17T15:59:00Z')), 23);
  assert.equal(manilaHour(new Date('2026-10-17T16:00:00Z')), 0);
});

test('open during opening hours, with the closing time', () => {
  assert.deepEqual(state('2026-10-16', '10:00'), { isOpen: true, closesAt: '2026-10-16T16:00:00.000Z', opensAt: null });
  assert.deepEqual(state('2026-10-16', '23:59'), { isOpen: true, closesAt: '2026-10-16T16:00:00.000Z', opensAt: null });
});

test('before opening: closed, opens later today', () => {
  assert.deepEqual(state('2026-10-16', '09:59'), { isOpen: false, closesAt: null, opensAt: '2026-10-16T02:00:00.000Z' });
  // Just after midnight is a new Manila day that has not opened yet.
  assert.deepEqual(state('2026-10-17', '00:05'), { isOpen: false, closesAt: null, opensAt: '2026-10-17T02:00:00.000Z' });
});

test('after closing: opens tomorrow', () => {
  const earlyClose = { ...settings, closeHour: 22 };
  assert.deepEqual(state('2026-10-15', '22:00', earlyClose), { isOpen: false, closesAt: null, opensAt: '2026-10-16T02:00:00.000Z' });
});

test('a closed date is closed all day, and closed dates are skipped when finding the next opening', () => {
  // Sunday the 18th at 3 PM: closed; Monday is closed too; opens Tuesday the 20th at 10 AM.
  assert.deepEqual(state('2026-10-18', '15:00'), { isOpen: false, closesAt: null, opensAt: '2026-10-20T02:00:00.000Z' });
  // Saturday the 17th just before opening still opens that same day.
  assert.equal(state('2026-10-17', '08:00').opensAt, '2026-10-17T02:00:00.000Z');
  // Early morning of a closed date does not "open later today".
  assert.equal(state('2026-10-18', '08:00').opensAt, '2026-10-20T02:00:00.000Z');
});
