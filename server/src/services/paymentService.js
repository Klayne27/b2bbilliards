import { Booking } from '../models/Booking.js';
import { releaseExpired } from './sweepService.js';
import { deleteImage, uploadImage } from './uploadService.js';
import { AppError } from '../lib/errors.js';

const PROOF_FOLDER = 'b2b/proofs';

const notFound = () =>
  new AppError(404, 'BOOKING_NOT_FOUND', 'We could not find a booking with that code and mobile number.');

const holdExpired = () =>
  new AppError(409, 'HOLD_EXPIRED', 'This hold has run out and the table was released. Please book again.');

// The customer says they have paid and attaches a screenshot.
// This NEVER confirms the booking. It only moves it to "payment_review", where it waits
// for the owner to check his GCash and approve or reject it by hand.
export async function submitProof({ ref, mobile, gcashRefNo, fileBuffer }, now = new Date()) {
  await releaseExpired(now);

  const booking = await Booking.findOne({ ref }).lean();
  if (!booking || booking.mobile !== mobile) throw notFound();

  if (booking.status === 'expired') throw holdExpired();
  if (booking.status !== 'pending_payment') {
    throw new AppError(409, 'NOT_AWAITING_PAYMENT', 'This booking is not waiting for payment.');
  }

  // Checked first, uploaded second: a request for a dead booking never reaches Cloudinary.
  const image = await uploadImage(fileBuffer, PROOF_FOLDER);

  // The upload took a moment. Only move the booking on if it is STILL waiting for payment;
  // if the hold was swept or the customer cancelled meanwhile, nothing matches and nothing changes.
  const payment = { 'payment.proofUrl': image.url, 'payment.proofPublicId': image.publicId, 'payment.uploadedAt': now };
  if (gcashRefNo) payment['payment.gcashRefNo'] = gcashRefNo;

  const updated = await Booking.findOneAndUpdate(
    { _id: booking._id, status: 'pending_payment' },
    { $set: { status: 'payment_review', ...payment }, $unset: { holdExpiresAt: '' } },
    { returnDocument: 'after' },
  ).lean();

  if (!updated) {
    await deleteImage(image.publicId);
    throw holdExpired();
  }

  return updated;
}
