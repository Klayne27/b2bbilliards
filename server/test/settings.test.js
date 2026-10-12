import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toPublicConfig } from '../src/services/settingsService.js';
import { Settings } from '../src/models/Settings.js';

test('settings defaults match the blueprint values', () => {
  const s = new Settings().toObject();

  assert.equal(s.tableCount, 3);
  assert.equal(s.ratePerHour, 100);
  assert.equal(s.openHour, 10);
  assert.equal(s.closeHour, 24);
  assert.equal(s.depositPercent, 100);
  assert.equal(s.holdMinutes, 15);
  assert.equal(s.maxHoursPerBooking, 3);
  assert.equal(s.minLeadMinutes, 60);
  assert.equal(s.maxAdvanceDays, 14);
  assert.equal(s.cancelCutoffHours, 3);
  assert.equal(s.noShowGraceMinutes, 15);
});

test('public config leaves out internal fields', () => {
  const config = toPublicConfig(new Settings().toObject());

  assert.equal(config.ratePerHour, 100);
  assert.equal('gcashQrPublicId' in config, false);
  assert.equal('_id' in config, false);
  assert.equal('key' in config, false);
});
