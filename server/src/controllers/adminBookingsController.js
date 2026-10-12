import { getBooking, getSummary, listBookings } from '../services/adminBookingService.js';
import { approvePayment, rejectPayment } from '../services/reviewService.js';
import { cancelByAdmin, createByAdmin, markComplete, markNoShow, markRefunded } from '../services/adminActionService.js';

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

export async function create(req, res) {
  res.status(201).json(await createByAdmin(req.valid));
}

export async function cancel(req, res) {
  res.json(await cancelByAdmin(req.valid.id, req.valid.refundDue));
}

export async function noShow(req, res) {
  res.json(await markNoShow(req.valid.id));
}

export async function complete(req, res) {
  res.json(await markComplete(req.valid.id));
}

export async function refunded(req, res) {
  res.json(await markRefunded(req.valid.id));
}
