import { createOnlineBooking, findBookingForCustomer, toCustomerView } from '../services/bookingService.js';

export async function createBooking(req, res) {
  const booking = await createOnlineBooking(req.valid);
  res.status(201).json(toCustomerView(booking));
}

export async function lookupBooking(req, res) {
  const booking = await findBookingForCustomer(req.valid.ref, req.valid.mobile);
  res.json(toCustomerView(booking));
}
