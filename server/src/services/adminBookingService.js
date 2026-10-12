import { Booking } from '../models/Booking.js';
import { releaseExpired } from './sweepService.js';
import { manilaDateKey, slotStart } from '../lib/time.js';
import { AppError } from '../lib/errors.js';

const PAGE_SIZE = 50;

// Makes text typed into the search box safe to use inside a regular expression.
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const dayRange = (date) => ({ $gte: slotStart(date, 0), $lt: slotStart(date, 24) });

// Everything about a booking, for the owner only. Includes the payment screenshot URL,
// which is never sent to customers.
export function toAdminView(booking) {
  return {
    id: String(booking._id),
    ref: booking.ref,
    type: booking.type,
    status: booking.status,
    tableNo: booking.tableNo,
    startAt: booking.startAt,
    endAt: booking.endAt,
    hours: booking.hours,
    customerName: booking.customerName ?? null,
    mobile: booking.mobile ?? null,
    note: booking.note ?? null,
    ratePerHour: booking.ratePerHour,
    totalAmount: booking.totalAmount,
    amountDue: booking.amountDue,
    holdExpiresAt: booking.holdExpiresAt ?? null,
    proofUrl: booking.payment?.proofUrl ?? null,
    gcashRefNo: booking.payment?.gcashRefNo ?? null,
    proofUploadedAt: booking.payment?.uploadedAt ?? null,
    reviewedAt: booking.payment?.reviewedAt ?? null,
    rejectReason: booking.payment?.rejectReason ?? null,
    refundStatus: booking.refundStatus,
    cancelledBy: booking.cancelledBy ?? null,
    createdAt: booking.createdAt,
  };
}

// One query serves the Today timeline (date), the payments queue (status), the refunds list
// (refund), and the searchable bookings list (q, type, page).
export async function listBookings({ date, status, type, refund, q, page }, now = new Date()) {
  await releaseExpired(now);

  const filter = {};
  if (date) filter.startAt = dayRange(date);
  if (status) filter.status = status;
  if (type) filter.type = type;
  if (refund) filter.refundStatus = refund;
  if (q) {
    const pattern = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ ref: pattern }, { customerName: pattern }, { mobile: pattern }];
  }

  // The payments queue shows whoever has waited longest first.
  let sort = { startAt: -1 };
  if (status === 'payment_review') sort = { 'payment.uploadedAt': 1 };
  else if (date) sort = { startAt: 1, tableNo: 1 };

  const [items, total] = await Promise.all([
    Booking.find(filter).sort(sort).skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE).lean(),
    Booking.countDocuments(filter),
  ]);

  return { items: items.map(toAdminView), total, page, pageSize: PAGE_SIZE };
}

export async function getBooking(id) {
  const booking = await Booking.findById(id).lean();
  if (!booking) throw new AppError(404, 'BOOKING_NOT_FOUND', 'That booking does not exist.');
  return toAdminView(booking);
}

// Small numbers for the tab badge and the top of the dashboard.
export async function getSummary(now = new Date()) {
  await releaseExpired(now);

  const [awaitingReview, refundsDue, todayBookings] = await Promise.all([
    Booking.countDocuments({ status: 'payment_review' }),
    Booking.countDocuments({ refundStatus: 'due' }),
    Booking.countDocuments({
      startAt: dayRange(manilaDateKey(now)),
      status: { $in: ['pending_payment', 'payment_review', 'confirmed', 'completed'] },
    }),
  ]);

  return { awaitingReview, refundsDue, todayBookings };
}
