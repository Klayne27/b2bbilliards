// Proves the double-booking guard against the real database.
// Run after any change to booking creation:  npm run check:concurrency
//
// It fires many booking requests at the same instant and checks what MongoDB let through.
// Everything it creates is deleted at the end. Do not run it against production.
import mongoose from 'mongoose';
import { connectDb } from '../config/db.js';
import { verifyBookingIndexes } from '../lib/verifyIndexes.js';
import { Booking } from '../models/Booking.js';
import { createOnlineBooking } from '../services/bookingService.js';
import { getSettings } from '../services/settingsService.js';
import { addDays, manilaDateKey } from '../lib/time.js';

const TEST_NAME = 'Concurrency Check';
const PARALLEL = 20;
let failures = 0;
let mobileCounter = 0;

// A different fake mobile each time, so the one-hold-per-mobile rule does not interfere.
const nextMobile = () => `0999${String(1000000 + mobileCounter++)}`;

function check(label, pass, detail) {
  if (!pass) failures++;
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${label}  (${detail})`);
}

// Runs all requests at once; returns the bookings that got through and the error codes of the rest.
async function fire(requests) {
  const results = await Promise.allSettled(requests.map((request) => createOnlineBooking(request)));
  const created = results.filter((r) => r.status === 'fulfilled').map((r) => r.value);
  const codes = results.filter((r) => r.status === 'rejected').map((r) => r.reason.code ?? r.reason.message);
  return { created, codes };
}

const count = (codes, code) => codes.filter((c) => c === code).length;

await connectDb();
await verifyBookingIndexes();
await Booking.deleteMany({ customerName: TEST_NAME });

const settings = await getSettings();
// A date a week out, moved along if the hall is closed that day.
let date = addDays(manilaDateKey(), Math.min(7, settings.maxAdvanceDays));
while (settings.closedDates.includes(date)) date = addDays(date, -1);

const hour = settings.openHour;
const base = { date, name: TEST_NAME };
console.log(`Database "${mongoose.connection.name}", test date ${date}\n`);

try {
  // 1. Twenty people book the exact same table and time.
  const same = await fire(
    Array.from({ length: PARALLEL }, () => ({ ...base, tableNo: 1, startHour: hour, hours: 2, mobile: nextMobile() })),
  );
  check(
    'identical requests: exactly one wins',
    same.created.length === 1 && count(same.codes, 'SLOT_TAKEN') === PARALLEL - 1,
    `${same.created.length} created, ${count(same.codes, 'SLOT_TAKEN')} SLOT_TAKEN`,
  );

  // 2. Twenty overlapping 2-hour bookings on one table, starting at three staggered hours.
  const overlapping = await fire(
    Array.from({ length: PARALLEL }, (_, i) => ({
      ...base,
      tableNo: 2,
      startHour: hour + (i % 3),
      hours: 2,
      mobile: nextMobile(),
    })),
  );
  const heldKeys = overlapping.created.flatMap((booking) => booking.slotKeys);
  check(
    'overlapping requests: no hour is held twice',
    overlapping.created.length >= 1 && new Set(heldKeys).size === heldKeys.length,
    `${overlapping.created.length} created holding ${heldKeys.length} distinct hours`,
  );
  check(
    'overlapping requests: every loser was told SLOT_TAKEN',
    count(overlapping.codes, 'SLOT_TAKEN') === overlapping.codes.length,
    `${overlapping.codes.length} rejected`,
  );

  // 3. One mobile number tries to hold five different slots at once.
  const oneMobile = nextMobile();
  const hoarder = await fire(
    Array.from({ length: 5 }, (_, i) => ({ ...base, tableNo: 3, startHour: hour + i, hours: 1, mobile: oneMobile })),
  );
  check(
    'one mobile number: only one unpaid hold',
    hoarder.created.length === 1 && count(hoarder.codes, 'HOLD_EXISTS') === 4,
    `${hoarder.created.length} created, ${count(hoarder.codes, 'HOLD_EXISTS')} HOLD_EXISTS`,
  );

  // 4. What the database itself says: no slot key appears in more than one booking.
  const duplicates = await Booking.aggregate([
    { $match: { slotKeys: { $exists: true } } },
    { $unwind: '$slotKeys' },
    { $group: { _id: '$slotKeys', holders: { $sum: 1 } } },
    { $match: { holders: { $gt: 1 } } },
  ]);
  check('database: no slot held by two bookings', duplicates.length === 0, `${duplicates.length} duplicates`);

  // 5. An expired hold frees its slot for the next customer.
  const [held] = same.created;
  await Booking.updateOne({ _id: held._id }, { $set: { holdExpiresAt: new Date(Date.now() - 1000) } });
  const retry = await fire([{ ...base, tableNo: 1, startHour: hour, hours: 2, mobile: nextMobile() }]);
  const expired = await Booking.findById(held._id).lean();
  check(
    'expired hold: slot is released and can be booked again',
    retry.created.length === 1 && expired.status === 'expired' && expired.slotKeys === undefined,
    `old booking is "${expired.status}", rebooked: ${retry.created.length === 1}`,
  );
} finally {
  const { deletedCount } = await Booking.deleteMany({ customerName: TEST_NAME });
  console.log(`\nCleaned up ${deletedCount} test bookings.`);
  await mongoose.disconnect();
}

console.log(failures === 0 ? 'All checks passed.' : `${failures} check(s) FAILED.`);
process.exit(failures === 0 ? 0 : 1);
