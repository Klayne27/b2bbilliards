import { z } from 'zod';
import { isValidDateKey } from '../lib/time.js';
import { BOOKING_STATUSES, BOOKING_TYPES } from '../models/Booking.js';

// Length limits only. Password rules are enforced when the account is created (seed script),
// and bcrypt ignores anything past 72 bytes, so a huge password is refused instead of hashed.
export const loginSchema = z.object({
  username: z.string().trim().min(1, 'Enter your username.').max(60),
  password: z.string().min(1, 'Enter your password.').max(72),
});

// A MongoDB document id: 24 hex characters. Checked before it reaches a query.
const id = z.string().regex(/^[a-f0-9]{24}$/i, 'Invalid booking id.');

export const bookingIdSchema = z.object({ id });

// Query-string filters for GET /admin/bookings. All optional; they arrive as strings.
export const listBookingsSchema = z.object({
  date: z.string().refine(isValidDateKey, 'Date must look like 2026-10-17.').optional(),
  status: z.enum(BOOKING_STATUSES).optional(),
  type: z.enum(BOOKING_TYPES).optional(),
  refund: z.enum(['due', 'done']).optional(),
  q: z.string().trim().min(1).max(40).optional(),
  page: z.coerce.number().int().min(1).max(1000).default(1),
});

export const rejectSchema = z.object({
  id,
  reason: z
    .string()
    .transform((value) => value.replace(/\s+/g, ' ').trim())
    .pipe(z.string().min(3, 'Give a short reason the customer will see.').max(200, 'Keep the reason under 200 characters.')),
});
