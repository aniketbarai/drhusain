import { z } from 'zod';
import { clinic } from '@/clinic.config';
import { clinicTime, toMinutes, isConsultationDay } from './availability';

const realDate = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
};
/** Same validator on the client and in the API. The clock is evaluated per submission. */
export function appointmentSchema(now = new Date()) {
  const local = clinicTime(now);
  return z
    .object({
      name: z
        .string()
        .trim()
        .min(2, 'Enter your name (at least 2 characters).')
        .max(100, 'Please use at most 100 characters.'),
      phone: z
        .string()
        .trim()
        .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number.'),
      doctor: z
        .string()
        .refine((id) => clinic.doctors.some((d) => d.id === id), 'Choose a doctor.'),
      service: z.string().min(1, 'Choose a service.').max(120),
      date: z
        .string()
        .refine(realDate, 'Choose a valid date.')
        .refine((d) => !realDate(d) || d >= local.date, 'Choose today or a future date (IST).'),
      slot: z
        .string()
        .refine((id) => clinic.slots.some((s) => s.id === id), 'Choose a consultation slot.'),
      message: z.string().trim().max(600, 'Keep your message under 600 characters.').default(''),
      consent: z.boolean().refine(Boolean, 'Your consent is required to send this request.'),
      website: z.string().max(200).default(''),
    })
    .strict()
    .superRefine((data, ctx) => {
      if (
        data.service &&
        !clinic.services.some(
          (group) =>
            group.doctorId === data.doctor &&
            (group.title === data.service || group.treatments.includes(data.service)),
        )
      ) {
        ctx.addIssue({
          code: 'custom',
          path: ['service'],
          message: 'Choose a service offered by this doctor.',
        });
      }
      if (realDate(data.date) && !isConsultationDay(data.date)) {
        ctx.addIssue({ code: 'custom', path: ['date'], message: 'Choose a consultation day.' });
      }
      const slot = clinic.slots.find((s) => s.id === data.slot);
      if (slot && data.date === local.date && local.minute >= toMinutes(slot.end)) {
        ctx.addIssue({
          code: 'custom',
          path: ['slot'],
          message: 'This slot has ended. Choose another date or slot.',
        });
      }
    });
}
export type Appointment = z.infer<ReturnType<typeof appointmentSchema>>;
export type FormErrors = Partial<Record<keyof Appointment, string>>;
export function formErrors(error: z.ZodError): FormErrors {
  return error.issues.reduce<FormErrors>((all, issue) => {
    const key = issue.path[0] as keyof Appointment;
    if (key && !all[key]) all[key] = issue.message;
    return all;
  }, {});
}
export function appointmentMessage(data: Appointment) {
  const doctor = clinic.doctors.find((d) => d.id === data.doctor)!;
  const slot = clinic.slots.find((s) => s.id === data.slot)!;
  return [
    `Appointment request for ${clinic.name}`,
    '',
    `Name: ${data.name}`,
    `Phone: ${data.phone}`,
    `Doctor: ${doctor.name}`,
    `Service: ${data.service}`,
    `Preferred date: ${data.date}`,
    `Preferred slot: ${slot.label} (${slot.display} ${clinic.timeZoneLabel})`,
    ...(data.message ? [`Message: ${data.message}`] : []),
    '',
    'I consent to being contacted about this appointment request.',
  ].join('\n');
}
