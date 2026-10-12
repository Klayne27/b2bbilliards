import { z } from 'zod';
import { isValidDateKey } from '../lib/time.js';
import { normalizeMobile } from '../lib/phone.js';
import { normalizeRef } from '../lib/ref.js';

const dateKey = z.string().refine(isValidDateKey, 'Date must look like 2026-10-17.');

const mobile = z
  .string()
  .max(30)
  .transform(normalizeMobile)
  .refine((value) => value !== null, 'Enter a valid PH mobile number, for example 0917 123 4567.');

const ref = z
  .string()
  .max(20)
  .transform(normalizeRef)
  .refine((value) => value !== null, 'Enter your booking code, for example BB-7K3QXM.');

const name = z
  .string()
  .transform((value) => value.replace(/\s+/g, ' ').trim())
  .pipe(z.string().min(2, 'Enter your name.').max(60, 'Name is too long.'));

// Shape and type checks only. Whether the time is actually bookable (opening hours,
// lead time, limits) depends on settings and is checked in services/bookingRules.js.
export const createBookingSchema = z.object({
  date: dateKey,
  tableNo: z.number().int().min(1).max(50),
  startHour: z.number().int().min(0).max(23),
  hours: z.number().int().min(1).max(24),
  name,
  mobile,
});

export const lookupSchema = z.object({ ref, mobile });

// The GCash reference number is optional. Spaces are dropped; an empty box means "not given".
const gcashRefNo = z
  .string()
  .max(40)
  .transform((value) => value.replace(/\s/g, ''))
  .refine((value) => value === '' || /^[A-Za-z0-9]{6,20}$/.test(value), 'That GCash reference number does not look right.')
  .transform((value) => value || undefined)
  .optional();

// Text fields of the proof upload form. The image itself is checked in middleware/upload.js.
export const proofSchema = z.object({ ref, mobile, gcashRefNo });

export const availabilityQuerySchema = z.object({ date: dateKey });
