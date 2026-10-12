import { createOnlineBooking, findBookingForCustomer, toCustomerView } from '../services/bookingService.js';
import { submitProof } from '../services/paymentService.js';
import { cancelByCustomer } from '../services/cancelService.js';
import { getSettings } from '../services/settingsService.js';

async function sendBooking(res, booking, status = 200) {
  const settings = await getSettings();
  res.status(status).json(toCustomerView(booking, settings));
}

export async function createBooking(req, res) {
  await sendBooking(res, await createOnlineBooking(req.valid), 201);
}

export async function lookupBooking(req, res) {
  await sendBooking(res, await findBookingForCustomer(req.valid.ref, req.valid.mobile));
}

export async function uploadProof(req, res) {
  await sendBooking(res, await submitProof({ ...req.valid, fileBuffer: req.file.buffer }));
}

export async function cancelBooking(req, res) {
  await sendBooking(res, await cancelByCustomer(req.valid));
}
