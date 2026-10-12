import { AppError } from '../lib/errors.js';

// Checks req.body (or req.query / req.params) against a Zod schema.
// The parsed, normalised result is put on req.valid; controllers read only from there.
export function validate(schema, source = 'body') {
  return (req, res, next) => {
    const result = schema.safeParse(req[source] ?? {});

    if (!result.success) {
      const issue = result.error.issues[0];
      const field = issue.path.join('.');
      const message = field ? `${field}: ${issue.message}` : issue.message;
      return next(new AppError(400, 'VALIDATION', message));
    }

    req.valid = result.data;
    next();
  };
}
