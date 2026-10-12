import { Booking } from '../models/Booking.js';
import { getSettings } from './settingsService.js';
import { checkOnlineBookingRules, customerCancelCheck } from './bookingRules.js';
import { releaseExpired } from './sweepService.js';
import { buildSlotKeys } from '../lib/slots.js';
import { MINUTE_MS, slotStart } from '../lib/time.js';
import { generateRef } from '../lib/ref.js';
import { AppError } from '../lib/errors.js';

const DUPLICATE_KEY = 11000;
const MAX_REF_ATTEMPTS = 5;

// Creates a customer booking that holds its slots until payment proof is uploaded or the hold expires.
// `input` has already been validated and normalised by the route's Zod schema.
export async function createOnlineBooking(input, now = new Date()) {
  const { date, tableNo, startHour, hours, name, mobile } = input;

  const settings = await getSettings();
  checkOnlineBookingRules(input, settings, now);

  // Free any holds that have run out, so they cannot block this booking.
  await releaseExpired(now);

  const totalAmount = settings.ratePerHour * hours;
  const fields = {
    type: 'online',
    status: 'pending_payment',
    tableNo,
    startAt: slotStart(date, startHour),
    endAt: slotStart(date, startHour + hours),
    hours,
    slotKeys: buildSlotKeys(tableNo, date, startHour, hours),
    customerName: name,
    mobile,
    ratePerHour: settings.ratePerHour,
    totalAmount,
    amountDue: Math.ceil((totalAmount * settings.depositPercent) / 100),
    holdExpiresAt: new Date(now.getTime() + settings.holdMinutes * MINUTE_MS),
  };

  return insertBooking(fields);
}

// The one place a booking document is created, for customers and for the owner alike.
// There is deliberately no "is this slot free?" query before it. The insert IS the check:
// MongoDB accepts the whole document or rejects it with a duplicate-key error, so two
// requests arriving at the same instant cannot both succeed.
export async function insertBooking(fields) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await Booking.create({ ...fields, ref: generateRef() });
    } catch (err) {
      if (err.code !== DUPLICATE_KEY) throw err;

      const field = Object.keys(err.keyPattern ?? {})[0];

      if (field === 'slotKeys') {
        throw new AppError(409, 'SLOT_TAKEN', 'Sorry, that slot was just taken. Please pick another time.');
      }
      if (field === 'mobile') {
        throw new AppError(
          409,
          'HOLD_EXISTS',
          'You already have a booking waiting for payment. Finish or cancel it before making another.',
        );
      }
      // A reference-code clash is astronomically unlikely; just draw another code.
      if (field === 'ref' && attempt < MAX_REF_ATTEMPTS) continue;

      throw err;
    }
  }
}

// A booking is only revealed to someone who knows both its code and its mobile number.
// Wrong code and wrong number give the same answer, so neither can be guessed separately.
export async function findBookingForCustomer(ref, mobile, now = new Date()) {
  await releaseExpired(now);

  const booking = await Booking.findOne({ ref }).lean();
  if (!booking || booking.mobile !== mobile) {
    throw new AppError(404, 'BOOKING_NOT_FOUND', 'We could not find a booking with that code and mobile number.');
  }

  return booking;
}

// What the customer may see about their own booking. Listed field by field on purpose.
export function toCustomerView(booking, settings, now = new Date()) {
  const cancel = customerCancelCheck(booking, settings, now);

  return {
    ref: booking.ref,
    status: booking.status,
    tableNo: booking.tableNo,
    startAt: booking.startAt,
    endAt: booking.endAt,
    hours: booking.hours,
    customerName: booking.customerName,
    ratePerHour: booking.ratePerHour,
    totalAmount: booking.totalAmount,
    amountDue: booking.amountDue,
    holdExpiresAt: booking.holdExpiresAt ?? null,
    refundStatus: booking.refundStatus,
    proofUploadedAt: booking.payment?.uploadedAt ?? null,
    rejectReason: booking.payment?.rejectReason ?? null,
    createdAt: booking.createdAt,
    // Lets the page show or hide the cancel button, and say whether a refund follows.
    canCancel: cancel.allowed,
    cancelRefundDue: cancel.allowed && cancel.refundDue,
  };
}
