import mongoose from 'mongoose';

export const BOOKING_TYPES = ['online', 'walkin', 'block'];

// See BLUEPRINT.md section 5.2 for what each status means and how they change.
export const BOOKING_STATUSES = [
  'pending_payment',
  'payment_review',
  'confirmed',
  'completed',
  'expired',
  'rejected',
  'cancelled',
  'no_show',
];

const bookingSchema = new mongoose.Schema(
  {
    ref: { type: String, required: true },
    type: { type: String, enum: BOOKING_TYPES, required: true },
    status: { type: String, enum: BOOKING_STATUSES, required: true },

    tableNo: { type: Number, required: true },
    startAt: { type: Date, required: true }, // UTC
    endAt: { type: Date, required: true }, // UTC
    hours: { type: Number, required: true },

    // Present only while the booking holds its slots. Released with $unset, never with [].
    // `default: undefined` matters: Mongoose would otherwise store [] and an empty array is
    // still indexed, so two released bookings would collide on the unique index.
    slotKeys: { type: [String], default: undefined },

    customerName: String,
    mobile: String, // normalised to 09XXXXXXXXX
    note: String,

    // Whole pesos, copied from settings when the booking is made so later rate changes do not affect it.
    ratePerHour: { type: Number, required: true },
    totalAmount: { type: Number, required: true },
    amountDue: { type: Number, required: true },

    holdExpiresAt: Date, // only while pending_payment

    payment: {
      proofUrl: String,
      proofPublicId: String,
      gcashRefNo: String,
      uploadedAt: Date,
      reviewedAt: Date,
      rejectReason: String,
    },

    refundStatus: { type: String, enum: ['none', 'due', 'done'], default: 'none' },
    cancelledBy: { type: String, enum: ['customer', 'admin'] },
  },
  { timestamps: true },
);

// THE double-booking guard. Sparse, so released bookings (no slotKeys field) are not indexed.
bookingSchema.index({ slotKeys: 1 }, { unique: true, sparse: true, name: 'slot_guard' });

bookingSchema.index({ ref: 1 }, { unique: true });

// One unpaid hold per mobile number at a time, enforced by the database.
bookingSchema.index(
  { mobile: 1 },
  { unique: true, partialFilterExpression: { status: 'pending_payment' }, name: 'one_hold_per_mobile' },
);

bookingSchema.index({ startAt: 1 });
bookingSchema.index({ status: 1, holdExpiresAt: 1 });

export const Booking = mongoose.model('Booking', bookingSchema);
