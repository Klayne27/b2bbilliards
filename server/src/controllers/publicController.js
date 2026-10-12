import { getSettings, toPublicConfig } from '../services/settingsService.js';
import { getAvailability } from '../services/availabilityService.js';

export async function getConfig(req, res) {
  const settings = await getSettings();
  res.json(toPublicConfig(settings));
}

export async function getAvailabilityForDate(req, res) {
  res.json(await getAvailability(req.valid.date));
}
