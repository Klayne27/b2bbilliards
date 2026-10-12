import { Settings } from '../models/Settings.js';

// Returns the single settings document, creating it with defaults the first time.
export async function getSettings() {
  const existing = await Settings.findOne({ key: 'main' }).lean();
  if (existing) return existing;

  return Settings.findOneAndUpdate(
    { key: 'main' },
    { $setOnInsert: { key: 'main' } },
    { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
  ).lean();
}

// What any visitor may see. Listed field by field so new settings are private until added here.
export function toPublicConfig(settings) {
  return {
    hallName: settings.hallName,
    contactMobile: settings.contactMobile,
    tableCount: settings.tableCount,
    ratePerHour: settings.ratePerHour,
    openHour: settings.openHour,
    closeHour: settings.closeHour,
    closedDates: settings.closedDates,
    depositPercent: settings.depositPercent,
    holdMinutes: settings.holdMinutes,
    maxHoursPerBooking: settings.maxHoursPerBooking,
    minLeadMinutes: settings.minLeadMinutes,
    maxAdvanceDays: settings.maxAdvanceDays,
    cancelCutoffHours: settings.cancelCutoffHours,
    noShowGraceMinutes: settings.noShowGraceMinutes,
    gcashName: settings.gcashName,
    gcashNumber: settings.gcashNumber,
    gcashQrUrl: settings.gcashQrUrl,
  };
}
