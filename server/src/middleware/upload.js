import multer from 'multer';
import { AppError } from '../lib/errors.js';
import { detectImageType } from '../lib/imageType.js';

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

// The file is kept in memory (never written to the server's disk) and is capped at 5 MB,
// one file, and a handful of small text fields.
const parseForm = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_BYTES, files: 1, fields: 5, fieldSize: 1024 },
}).single('file');

// Reads one image from a multipart form field called "file" into req.file.
// Rejects anything that is missing, too big, or not really a JPG, PNG, or WebP.
export function receiveImage(req, res, next) {
  parseForm(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      const tooBig = err.code === 'LIMIT_FILE_SIZE';
      return next(
        tooBig
          ? new AppError(413, 'FILE_TOO_LARGE', 'That image is too big. The limit is 5 MB.')
          : new AppError(400, 'UPLOAD_INVALID', 'That upload could not be read. Please try again.'),
      );
    }
    if (err) return next(err);

    if (!req.file) {
      return next(new AppError(400, 'FILE_REQUIRED', 'Attach your payment screenshot.'));
    }
    if (!detectImageType(req.file.buffer)) {
      return next(new AppError(415, 'INVALID_FILE_TYPE', 'Upload a JPG, PNG, or WebP image.'));
    }

    next();
  });
}
