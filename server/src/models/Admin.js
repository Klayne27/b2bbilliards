import mongoose from 'mongoose';

// The single owner account. Created and updated only by `npm run seed`; there is no sign-up.
const adminSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true }, // bcrypt; the password itself is never stored
  },
  { timestamps: true },
);

export const Admin = mongoose.model('Admin', adminSchema);
