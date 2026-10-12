import { getBooking, getSummary, listBookings } from '../services/adminBookingService.js';
import { approvePayment, rejectPayment } from '../services/reviewService.js';

export async function summary(req, res) {
  res.json(await getSummary());
}

export async function list(req, res) {
  res.json(await listBookings(req.valid));
}

export async function detail(req, res) {
  res.json(await getBooking(req.valid.id));
}

export async function approve(req, res) {
  res.json(await approvePayment(req.valid.id));
}

export async function reject(req, res) {
  res.json(await rejectPayment(req.valid.id, req.valid.reason));
}
