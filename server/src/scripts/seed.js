// Safe to run more than once.
// - Creates the settings document if it does not exist (existing settings are left alone).
// - Creates the owner account from ADMIN_USERNAME / ADMIN_PASSWORD, or resets its password
//   if the account already exists. This is also how a forgotten password is fixed.
import mongoose from 'mongoose';
import { connectDb } from '../config/db.js';
import { getSettings } from '../services/settingsService.js';
import { upsertAdmin } from '../services/authService.js';

const MIN_PASSWORD_LENGTH = 12;
const { ADMIN_USERNAME: username, ADMIN_PASSWORD: password } = process.env;

await connectDb();
console.log(`Database "${mongoose.connection.name}"`);

const settings = await getSettings();
console.log(`Settings ready for "${settings.hallName}": ${settings.tableCount} tables, PHP ${settings.ratePerHour}/hour`);

if (!username || !password) {
  console.log('Owner account skipped: set ADMIN_USERNAME and ADMIN_PASSWORD to create it.');
} else if (password.length < MIN_PASSWORD_LENGTH || password.length > 72) {
  console.error(`Owner account NOT saved: ADMIN_PASSWORD must be ${MIN_PASSWORD_LENGTH} to 72 characters.`);
  process.exitCode = 1;
} else {
  const admin = await upsertAdmin(username, password);
  console.log(`Owner account ready: "${admin.username}" (password set from ADMIN_PASSWORD)`);
}

await mongoose.disconnect();
