import { getSettings, toPublicConfig, updateSettings } from '../services/settingsService.js';
import { replaceGcashQr } from '../services/qrService.js';

export async function readSettings(req, res) {
  res.json(toPublicConfig(await getSettings()));
}

export async function saveSettings(req, res) {
  res.json(toPublicConfig(await updateSettings(req.valid)));
}

export async function uploadQr(req, res) {
  res.json(toPublicConfig(await replaceGcashQr(req.file.buffer)));
}
