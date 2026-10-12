import bcrypt from 'bcryptjs';
import { Admin } from '../models/Admin.js';

export const BCRYPT_COST = 12;

// Compared against when the username does not exist, so a wrong username takes as long
// as a wrong password and the response time does not reveal which usernames are real.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', BCRYPT_COST);

// Returns the admin if the username and password match, otherwise null.
export async function verifyLogin(username, password) {
  const admin = await Admin.findOne({ username: username.toLowerCase() }).lean();
  const matches = await bcrypt.compare(password, admin?.passwordHash ?? DUMMY_HASH);
  return admin && matches ? admin : null;
}

// Creates the owner account, or resets its password if it already exists. Used by the seed script.
export async function upsertAdmin(username, password) {
  const passwordHash = await bcrypt.hash(password, BCRYPT_COST);
  return Admin.findOneAndUpdate(
    { username: username.toLowerCase() },
    { $set: { passwordHash } },
    { upsert: true, returnDocument: 'after' },
  ).lean();
}
