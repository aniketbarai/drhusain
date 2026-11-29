import test from 'node:test';
import assert from 'node:assert/strict';
import { clinicTime } from '@/lib/availability';

for (const [utc, expected] of [
  ['06:29:59', null],
  ['06:30:00', 'morning'],
  ['09:29:59', 'morning'],
  ['09:30:00', null],
  ['13:59:59', null],
  ['14:00:00', 'evening'],
  ['17:29:59', 'evening'],
  ['17:30:00', null],
] as const) {
  test(`IST slot at ${utc} UTC is ${expected || 'closed'}`, () => {
    assert.equal(clinicTime(new Date(`2026-11-29T${utc}Z`)).slot, expected);
  });
}
test('local calendar rolls over at IST midnight, not UTC midnight', () => {
  assert.equal(clinicTime(new Date('2026-11-29T18:30:00Z')).date, '2026-11-30');
});
