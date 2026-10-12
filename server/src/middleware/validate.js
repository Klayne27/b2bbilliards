import { AppError } from '../lib/errors.js';

// Checks req.body (or req.query, or whatever `source(req)` returns) against a Zod schema.
// The parsed, normalised result is put on req.valid; controllers read only from there.
// Error messages are prefixed with the field name ("mobile: ...") unless the schema's own
// messages already name the field, in which case pass { plainMessages: true }.
export function validate(schema, source = 'body', { plainMessages = false } = {}) {
  return (req, res, next) => {
    const input = typeof source === 'function' ? source(req) : req[source];
    const result = schema.safeParse(input ?? {});

    if (!result.success) {
      const issue = result.error.issues[0];
      const field = issue.path.join('.');
      const message = field && !plainMessages ? `${field}: ${issue.message}` : issue.message;
      return next(new AppError(400, 'VALIDATION', message));
    }

    req.valid = result.data;
    next();
  };
}
