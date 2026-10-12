import { test } from 'node:test';
import assert from 'node:assert/strict';
import { detectImageType } from '../src/lib/imageType.js';
import { customerCancelCheck } from '../src/services/bookingRules.js';
import { proofSchema } from '../src/validators/bookingValidators.js';
import { Settings } from '../src/models/Settings.js';

const bytes = (...values) => Buffer.from(values);

test('detectImageType recognises JPG, PNG, and WebP by their first bytes', () => {
  assert.equal(detectImageType(bytes(0xff, 0xd8, 0xff, 0xe0, 0x00)), 'image/jpeg');
  assert.equal(detectImageType(bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00)), 'image/png');
  assert.equal(detectImageType(Buffer.concat([Buffer.from('RIFF'), bytes(1, 2, 3, 4), Buffer.from('WEBPVP8 ')])), 'image/webp');
});

test('detectImageType rejects other files, whatever they are named', () => {
  assert.equal(detectImageType(Buffer.from('%PDF-1.7 ...')), null); // PDF
  assert.equal(detectImageType(Buffer.from('MZ\x90\x00\x03', 'latin1')), null); // Windows .exe
  assert.equal(detectImageType(Buffer.from('GIF89a')), null); // GIF is not accepted
  assert.equal(detectImageType(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg">')), null); // SVG can carry scripts
  assert.equal(detectImageType(Buffer.concat([Buffer.from('RIFF'), bytes(1, 2, 3, 4), Buffer.from('WAVE')])), null); // audio
  assert.equal(detectImageType(Buffer.alloc(0)), null);
  assert.equal(detectImageType('not a buffer'), null);
});

const settings = new Settings().toObject(); // cancelCutoffHours = 3
const startAt = new Date('2026-10-17T11:00:00Z'); // 7 PM Manila
const hoursBefore = (hours) => new Date(startAt.getTime() - hours * 60 * 60 * 1000);
const check = (status, now) => customerCancelCheck({ status, startAt }, settings, now);

test('an unpaid booking can always be cancelled, with no refund', () => {
  assert.deepEqual(check('pending_payment', hoursBefore(0.5)), { allowed: true, refundDue: false });
});

test('a paid booking can be cancelled up to 3 hours before, and a refund is due', () => {
  for (const status of ['payment_review', 'confirmed']) {
    assert.deepEqual(check(status, hoursBefore(5)), { allowed: true, refundDue: true });
    assert.deepEqual(check(status, hoursBefore(3)), { allowed: true, refundDue: true }); // exactly at the cutoff
    assert.deepEqual(check(status, hoursBefore(2.99)), { allowed: false, code: 'CANCEL_TOO_LATE' });
  }
});

test('finished and dead bookings cannot be cancelled', () => {
  for (const status of ['completed', 'expired', 'rejected', 'cancelled', 'no_show']) {
    assert.deepEqual(check(status, hoursBefore(48)), { allowed: false, code: 'CANNOT_CANCEL' });
  }
});

test('the proof form accepts an optional GCash reference number', () => {
  const base = { ref: 'bb-7k3qxm', mobile: '0917 123 4567' };

  assert.deepEqual(proofSchema.parse(base), { ref: 'BB-7K3QXM', mobile: '09171234567' });
  assert.equal(proofSchema.parse({ ...base, gcashRefNo: '' }).gcashRefNo, undefined);
  assert.equal(proofSchema.parse({ ...base, gcashRefNo: '1234 567 890123' }).gcashRefNo, '1234567890123');
  assert.equal(proofSchema.safeParse({ ...base, gcashRefNo: '<script>' }).success, false);
  assert.equal(proofSchema.safeParse({ ...base, gcashRefNo: '123' }).success, false);
});
