import { cloudinary } from '../config/cloudinary.js';
import { AppError } from '../lib/errors.js';

// Sends an image buffer to Cloudinary. Cloudinary picks a random, unguessable public ID.
// Uploads are signed with our API secret, so only this server can add files.
export function uploadImage(buffer, folder) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'image', timeout: 30_000 },
      (error, result) => {
        if (error) {
          console.error('Cloudinary upload failed:', error.message);
          return reject(new AppError(502, 'UPLOAD_FAILED', 'We could not save your image. Please try again.'));
        }
        resolve({ url: result.secure_url, publicId: result.public_id });
      },
    );
    stream.end(buffer);
  });
}

// Best effort: used to tidy up an image whose booking update did not go through.
export async function deleteImage(publicId) {
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.warn(`Could not delete Cloudinary image ${publicId}:`, error.message);
  }
}
