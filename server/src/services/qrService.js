import { Settings } from '../models/Settings.js';
import { getSettings } from './settingsService.js';
import { deleteImage, uploadImage } from './uploadService.js';

const QR_FOLDER = 'b2b/qr';

// Replaces the GCash QR image customers see on the pay step, then removes the old one.
export async function replaceGcashQr(fileBuffer) {
  const previous = await getSettings();
  const image = await uploadImage(fileBuffer, QR_FOLDER);

  const updated = await Settings.findOneAndUpdate(
    { key: 'main' },
    { $set: { gcashQrUrl: image.url, gcashQrPublicId: image.publicId } },
    { returnDocument: 'after' },
  ).lean();

  if (previous.gcashQrPublicId) await deleteImage(previous.gcashQrPublicId);
  return updated;
}
