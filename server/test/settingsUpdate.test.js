import { test } from 'node:test';
import assert from 'node:assert/strict';
import { updateSettingsSchema } from '../src/validators/settingsValidators.js';
import { isStranded, toPublicConfig } from '../src/services/settingsService.js';
import { Settings } from '../src/models/Settings.js';

// What the Settings page sends when nothing has been changed: the defaults.
const current = toPublicConfig(new Settings().toObject());
delete current.gcashQrUrl;

const errorFor = (changes) => {
  const result = updateSettingsSchema.safeParse({ ...current, ...changes });
  return result.success ? null : result.error.issues[0].message;
};

test('the default settings are themselves valid', () => {
  assert.equal(errorFor({}), null);
});

test('text and numbers are tidied', () => {
  const saved = updateSettingsSchema.parse({
    ...current,
    hallName: '  B2B   Billiards ',
    gcashNumber: '+63 917 123 4567',
    closedDates: ['2026-12-25', '2026-11-01', '2026-12-25'],
  });
  assert.equal(saved.hallName, 'B2B Billiards');
  assert.equal(saved.gcashNumber, '09171234567');
  assert.deepEqual(saved.closedDates, ['2026-11-01', '2026-12-25']); // sorted, duplicates removed
});

test('out-of-range values are refused with a readable message', () => {
  assert.equal(errorFor({ ratePerHour: 0 }), 'Rate must be at least 1.');
  assert.equal(errorFor({ ratePerHour: 100000 }), 'Rate must be at most 5000.');
  assert.equal(errorFor({ ratePerHour: 99.5 }), 'Rate must be a whole number.');
  assert.equal(errorFor({ ratePerHour: '100' }), 'Rate must be a number.');
  assert.equal(errorFor({ tableCount: 0 }), 'Number of tables must be at least 1.');
  assert.equal(errorFor({ depositPercent: 101 }), 'Deposit must be at most 100.');
  assert.equal(errorFor({ holdMinutes: 0 }), 'Payment hold must be at least 1.');
  assert.equal(errorFor({ gcashNumber: '12345' }), 'GCash number must be a valid PH mobile number.');
  assert.equal(errorFor({ hallName: 'x' }), 'Hall name is too short.');
  assert.equal(errorFor({ closedDates: ['25/12/2026'] }), 'Closed dates must look like 2026-12-25.');
});

test('opening hours must make sense together', () => {
  assert.equal(errorFor({ openHour: 22, closeHour: 10 }), 'Closing time must be after opening time.');
  assert.equal(errorFor({ openHour: 12, closeHour: 12 }), 'Closing time must be after opening time.');
  assert.equal(
    errorFor({ openHour: 10, closeHour: 12, maxHoursPerBooking: 3 }),
    'Maximum hours per booking cannot be longer than the opening hours.',
  );
  assert.equal(errorFor({ openHour: 0, closeHour: 24 }), null);
});

test('fields that are not settings are dropped, and required ones cannot be left out', () => {
  const saved = updateSettingsSchema.parse({ ...current, key: 'other', gcashQrUrl: 'https://evil.example/qr.png', _id: 'x' });
  assert.equal('key' in saved, false);
  assert.equal('gcashQrUrl' in saved, false);
  assert.equal('_id' in saved, false);

  const { ratePerHour, ...missingRate } = current;
  assert.equal(updateSettingsSchema.safeParse(missingRate).success, false);
});

test('a settings change may not strand upcoming bookings', () => {
  const hours = { tableCount: 3, openHour: 10, closeHour: 24 };
  // Table 3, 10 PM to midnight Manila (14:00 to 16:00 UTC).
  const late = { tableNo: 3, startAt: new Date('2026-10-17T14:00:00Z'), endAt: new Date('2026-10-17T16:00:00Z') };
  // Table 1, 10 AM to 11 AM Manila.
  const early = { tableNo: 1, startAt: new Date('2026-10-17T02:00:00Z'), endAt: new Date('2026-10-17T03:00:00Z') };

  assert.equal(isStranded(late, hours), false);
  assert.equal(isStranded(early, hours), false);
  assert.equal(isStranded(late, { ...hours, tableCount: 2 }), true); // its table is removed
  assert.equal(isStranded(late, { ...hours, closeHour: 23 }), true); // closing earlier cuts it off
  assert.equal(isStranded(late, { ...hours, closeHour: 24, openHour: 12 }), false);
  assert.equal(isStranded(early, { ...hours, openHour: 11 }), true); // opening later cuts it off
});
