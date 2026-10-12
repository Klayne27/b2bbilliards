import mongoose from 'mongoose';

// One document only (key: "main"). The defaults are the values chosen in BLUEPRINT.md section 5.1.
const settingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'main', unique: true, immutable: true },

    hallName: { type: String, default: 'B2B Billiards' },
    contactMobile: { type: String, default: '09170000000' },

    tableCount: { type: Number, default: 3 },
    ratePerHour: { type: Number, default: 100 },
    openHour: { type: Number, default: 10 },
    closeHour: { type: Number, default: 24 },
    closedDates: { type: [String], default: [] },

    depositPercent: { type: Number, default: 100 },
    holdMinutes: { type: Number, default: 15 },
    maxHoursPerBooking: { type: Number, default: 3 },
    minLeadMinutes: { type: Number, default: 60 },
    maxAdvanceDays: { type: Number, default: 14 },
    cancelCutoffHours: { type: Number, default: 3 },
    noShowGraceMinutes: { type: Number, default: 15 },

    gcashName: { type: String, default: 'B2B BILLIARDS' },
    gcashNumber: { type: String, default: '09170000000' },
    gcashQrUrl: { type: String, default: '' },
    gcashQrPublicId: { type: String, default: '' },
  },
  { timestamps: true },
);

export const Settings = mongoose.model('Settings', settingsSchema);
