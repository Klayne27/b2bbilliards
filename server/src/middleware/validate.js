import { AppError } from '../lib/errors.js';

// Checks req.body (or req.query, or whatever `source(req)` returns) against a Zod schema.
// The parsed, normalised result is put on req.valid; controllers read only from there.
export function validate(schema, source = 'body') {
  return (req, res, next) => {
    const input = typeof source === 'function' ? source(req) : req[source];
    const result = schema.safeParse(input ?? {});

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
