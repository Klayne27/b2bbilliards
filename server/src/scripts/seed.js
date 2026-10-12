// Creates the settings document if it does not exist. Safe to run more than once.
// The owner account is added here in Slice 5.
import mongoose from 'mongoose';
import { connectDb } from '../config/db.js';
import { getSettings } from '../services/settingsService.js';

await connectDb();

const settings = await getSettings();
console.log(`Settings ready for "${settings.hallName}" in database "${mongoose.connection.name}"`);
console.log(`  ${settings.tableCount} tables, PHP ${settings.ratePerHour}/hour, ${settings.openHour}:00-${settings.closeHour}:00`);

await mongoose.disconnect();
