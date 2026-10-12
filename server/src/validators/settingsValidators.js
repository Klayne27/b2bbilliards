import { z } from 'zod';
import { isValidDateKey } from '../lib/time.js';
import { normalizeMobile } from '../lib/phone.js';

// A whole number within a range, with a message the owner can act on.
const whole = (label, min, max) =>
  z
    .number({ error: `${label} must be a number.` })
    .int(`${label} must be a whole number.`)
    .min(min, `${label} must be at least ${min}.`)
    .max(max, `${label} must be at most ${max}.`);

const text = (label, min, max) =>
  z
    .string()
    .transform((value) => value.replace(/\s+/g, ' ').trim())
    .pipe(z.string().min(min, `${label} is too short.`).max(max, `${label} is too long.`));

const mobile = (label) =>
  z
    .string()
    .max(30)
    .transform(normalizeMobile)
    .refine((value) => value !== null, `${label} must be a valid PH mobile number.`);

// Everything the Settings page can change, sent together. The ranges are guard rails against
// typos (a ₱10,000 rate, a 0-minute hold), not business decisions. The GCash QR image is not
// here; it has its own upload route.
export const updateSettingsSchema = z
  .object({
    hallName: text('Hall name', 2, 60),
    contactMobile: mobile('Contact number'),

    tableCount: whole('Number of tables', 1, 10),
    ratePerHour: whole('Rate', 1, 5000),
    openHour: whole('Opening hour', 0, 23),
    closeHour: whole('Closing hour', 1, 24),
    closedDates: z
      .array(z.string().refine(isValidDateKey, 'Closed dates must look like 2026-12-25.'))
      .max(100, 'That is too many closed dates.')
      .transform((dates) => [...new Set(dates)].sort()),

    depositPercent: whole('Deposit', 1, 100),
    holdMinutes: whole('Payment hold', 1, 120),
    maxHoursPerBooking: whole('Maximum hours per booking', 1, 12),
    minLeadMinutes: whole('Minimum notice', 0, 1440),
    maxAdvanceDays: whole('Booking window', 0, 60),
    cancelCutoffHours: whole('Cancellation cut-off', 0, 72),
    noShowGraceMinutes: whole('No-show grace', 0, 120),

    gcashName: text('GCash account name', 2, 60),
    gcashNumber: mobile('GCash number'),
  })
  .refine((settings) => settings.openHour < settings.closeHour, {
    message: 'Closing time must be after opening time.',
    path: [],
  })
  .refine((settings) => settings.maxHoursPerBooking <= settings.closeHour - settings.openHour, {
    message: 'Maximum hours per booking cannot be longer than the opening hours.',
    path: [],
  });
