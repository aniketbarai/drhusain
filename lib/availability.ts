import { clinic } from '@/clinic.config';

const clock = new Intl.DateTimeFormat('en-GB', {
  timeZone: clinic.timeZone,
  weekday: 'long',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});
export function toMinutes(time: string) {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}
/** The visitor's timezone never affects the schedule or the booking date. End times are exclusive. */
export function clinicTime(at = new Date()) {
  const parts = Object.fromEntries(clock.formatToParts(at).map(({ type, value }) => [type, value]));
  const minute = toMinutes(`${parts.hour}:${parts.minute}`);
  const slot =
    clinic.days.includes(parts.weekday) &&
    clinic.slots.find((s) => minute >= toMinutes(s.start) && minute < toMinutes(s.end));
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    minute,
    slot: (slot && slot.id) || null,
  };
}

/** A date input is already a clinic-local calendar date; UTC here only derives its weekday. */
export function isConsultationDay(isoDate: string) {
  const weekday = new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: 'UTC' }).format(
    new Date(`${isoDate}T12:00:00Z`),
  );
  return clinic.days.includes(weekday);
}
