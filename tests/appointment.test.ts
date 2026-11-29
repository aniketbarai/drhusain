import test from 'node:test';
import assert from 'node:assert/strict';
import {
  appointmentMessage,
  appointmentSchema,
  formErrors,
  type Appointment,
} from '@/lib/appointment';
import { clinic } from '@/clinic.config';

const schema = appointmentSchema(new Date('2026-11-29T14:30:00Z'));
const data: Appointment = {
  name: '  Demo Visitor  ',
  phone: '9876543210',
  doctor: 'zeba-husain',
  service: 'Dental Implants',
  date: '2026-11-30',
  slot: 'morning',
  message: '',
  consent: true,
  website: '',
};
test('every configured group and treatment is bookable with its provider', () => {
  for (const group of clinic.services)
    for (const service of [group.title, ...group.treatments]) {
      assert.ok(schema.safeParse({ ...data, doctor: group.doctorId, service }).success);
    }
});
test('valid requests are normalised and rendered as plain text for either channel', () => {
  const parsed = schema.parse(data);
  assert.equal(parsed.name, 'Demo Visitor');
  assert.match(appointmentMessage(parsed), /Dr\. Zeba Husain/);
  assert.match(appointmentMessage(parsed), /12:00 PM – 3:00 PM IST/);
  assert.doesNotMatch(appointmentMessage(parsed), /website|undefined/);
});
for (const [field, value] of [
  ['name', '  '],
  ['phone', '1234567890'],
  ['phone', '98765'],
  ['phone', '+919876543210'],
  ['date', '2026-11-28'],
  ['date', '2027-02-30'],
  ['service', 'Fever & Infections'],
  ['slot', 'anytime'],
  ['doctor', ''],
  ['consent', false],
  ['message', 'x'.repeat(601)],
] as const) {
  test(`rejects invalid ${field}: ${String(value).slice(0, 18)}`, () => {
    const result = schema.safeParse({ ...data, [field]: value });
    assert.equal(result.success, false);
    if (!result.success) assert.ok(formErrors(result.error)[field]);
  });
}
test('today: a completed morning cannot be booked, but evening can', () => {
  assert.equal(schema.safeParse({ ...data, date: '2026-11-29' }).success, false);
  assert.equal(schema.safeParse({ ...data, date: '2026-11-29', slot: 'evening' }).success, true);
});
test('no arbitrary recipient or other extra fields accepted', () => {
  assert.equal(schema.safeParse({ ...data, to: 'visitor@example.test' }).success, false);
});
