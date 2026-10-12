import { Booking } from '../models/Booking.js';

// Builds the indexes declared on the model, then checks the one the whole system relies on.
// Throws if the double-booking guard is missing or is not unique, so the server never
// accepts bookings without it.
export async function verifyBookingIndexes() {
  await Booking.init();

  const indexes = await Booking.collection.indexes();
  const guard = indexes.find((index) => index.name === 'slot_guard');

  if (!guard || guard.unique !== true || guard.sparse !== true || guard.key?.slotKeys !== 1) {
    throw new Error('The unique sparse index on bookings.slotKeys is missing or wrong. Refusing to start.');
  }
}
