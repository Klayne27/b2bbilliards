import { z } from 'zod';

// Length limits only. Password rules are enforced when the account is created (seed script),
// and bcrypt ignores anything past 72 bytes, so a huge password is refused instead of hashed.
export const loginSchema = z.object({
  username: z.string().trim().min(1, 'Enter your username.').max(60),
  password: z.string().min(1, 'Enter your password.').max(72),
});
