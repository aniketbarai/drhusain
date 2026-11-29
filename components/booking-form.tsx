'use client';
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import {
  ArrowRight,
  CalendarCheck2,
  Check,
  CheckCircle2,
  ChevronDown,
  LoaderCircle,
  LockKeyhole,
  MessageCircle,
} from 'lucide-react';
import { clinic, primaryDoctor, telHref, whatsappHref } from '@/clinic.config';
import type { Appointment, FormErrors } from '@/lib/appointment';
import { toMinutes } from '@/lib/availability';
import { bookingEvent, type BookingSelection } from './booking-link';
import { useClinicClock } from './clinic-clock';
import { BentoCard, NeuButton, NeuInput, SectionHeading } from './ui';

const initial: Appointment = {
  name: '',
  phone: '',
  doctor: '',
  service: '',
  date: '',
  slot: '',
  message: '',
  consent: false,
  website: '',
};
type Status =
  | { kind: 'idle' | 'sending' | 'sent' }
  | { kind: 'whatsapp'; url: string }
  | { kind: 'error'; text: string };
// Defer validation code until the visitor interacts. Only code, never form values, is cached.
let validator: typeof import('@/lib/appointment') | undefined;
async function loadValidator() {
  return (validator ??= await import('@/lib/appointment'));
}
function Field({
  id,
  label,
  error,
  children,
  optional = false,
  className = '',
}: {
  id: keyof Appointment;
  label: string;
  error?: string;
  children: ReactNode;
  optional?: boolean;
  className?: string;
}) {
  return (
    <div className={`field ${className}`}>
      <label htmlFor={`book-${id}`}>
        {label}
        {optional && <span className="optional">Optional</span>}
      </label>
      {children}
      {error && (
        <span className="field-error" id={`error-${id}`}>
          {error}
        </span>
      )}
    </div>
  );
}
export function BookingForm() {
  const [values, setValues] = useState<Appointment>({ ...initial });
  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const [attempt, setAttempt] = useState(0);
  const feedback = useRef<HTMLDivElement>(null);
  const inFlight = useRef(false);
  const clock = useClinicClock();
  const groups = clinic.services.filter((s) => s.doctorId === values.doctor);
  const selectedDoctor = clinic.doctors.find((d) => d.id === values.doctor);
  const busy = status.kind === 'sending';
  useEffect(() => {
    function choose(event: Event) {
      if (inFlight.current) return;
      const selection = (event as CustomEvent<BookingSelection>).detail;
      setValues((old) => ({
        ...old,
        ...selection,
        service:
          selection.service ??
          (selection.doctor && selection.doctor !== old.doctor ? '' : old.service),
      }));
      setErrors({});
      setStatus({ kind: 'idle' });
    }
    window.addEventListener(bookingEvent, choose);
    return () => window.removeEventListener(bookingEvent, choose);
  }, []);
  useEffect(() => {
    if (status.kind === 'sent') feedback.current?.focus({ preventScroll: true });
  }, [status.kind]);
  function update<K extends keyof Appointment>(key: K, value: Appointment[K]) {
    setValues((old) => ({ ...old, [key]: value, ...(key === 'doctor' ? { service: '' } : {}) }));
    setErrors((old) => ({
      ...old,
      [key]: undefined,
      ...(key === 'doctor' ? { service: undefined } : {}),
    }));
    setStatus({ kind: 'idle' });
  }
  function binding(key: keyof Appointment) {
    return {
      id: `book-${key}`,
      name: key,
      'aria-invalid': !!errors[key],
      'aria-describedby': errors[key] ? `error-${key}` : undefined,
    };
  }
  function showErrors(fields: FormErrors) {
    setErrors(fields);
    setStatus({ kind: 'idle' });
    setAttempt((a) => a + 1);
    const first = Object.keys(fields)[0];
    requestAnimationFrame(() => document.getElementById(`book-${first}`)?.focus());
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    const via = ((event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null)?.value;
    inFlight.current = true;
    try {
      const { appointmentSchema, formErrors, appointmentMessage } =
        validator ?? (await loadValidator());
      const result = appointmentSchema().safeParse(values);
      if (!result.success) {
        showErrors(formErrors(result.error));
        return;
      }
      setErrors({});
      if (via === 'whatsapp') {
        const url = whatsappHref(selectedDoctor!.phone, appointmentMessage(result.data));
        window.open(url, '_blank', 'noopener,noreferrer');
        setStatus({ kind: 'whatsapp', url });
        return;
      }
      setStatus({ kind: 'sending' });
      const res = await fetch('/api/appointment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(result.data),
        cache: 'no-store',
        signal: AbortSignal.timeout(18_000),
      });
      const data = await res.json();
      if (res.status === 422 && data.fields) {
        showErrors(data.fields);
        return;
      }
      if (!res.ok || !data.success) {
        setStatus({
          kind: 'error',
          text: data.error || 'We could not send your request. Please try calling the clinic.',
        });
        return;
      }
      setValues({ ...initial });
      setStatus({ kind: 'sent' });
    } catch {
      setStatus({
        kind: 'error',
        text: 'We could not confirm delivery. Please call the clinic to check before trying again.',
      });
    } finally {
      inFlight.current = false;
    }
  }
  const invalidCount = Object.values(errors).filter(Boolean).length;
  return (
    <section
      id="appointment"
      className="appointment-section"
      aria-labelledby="appointment-heading"
      tabIndex={-1}
    >
      <SectionHeading {...clinic.sections.appointment} id="appointment-heading" />
      <BentoCard className="booking-panel">
        {status.kind === 'sent' ? (
          <div className="booking-success" ref={feedback} tabIndex={-1} role="status">
            <span className="success-icon">
              <CalendarCheck2 />
            </span>
            <p className="eyebrow">Request received</p>
            <h3>Thank you for reaching out.</h3>
            <p>
              Your appointment request has been sent. The clinic will call to confirm your date and
              time.
            </p>
            <NeuButton
              onClick={() => {
                setStatus({ kind: 'idle' });
                requestAnimationFrame(() => document.getElementById('book-name')?.focus());
              }}
            >
              Request another visit
              <ArrowRight />
            </NeuButton>
          </div>
        ) : (
          <form
            method="post"
            action="/api/appointment"
            noValidate
            onSubmit={submit}
            onFocusCapture={() => {
              if (!validator) void loadValidator().catch(() => {});
            }}
            autoComplete="off"
            aria-label="Appointment request"
            aria-busy={busy}
          >
            <noscript>
              <p className="form-alert">
                Online requests need JavaScript.{' '}
                <a href={telHref(primaryDoctor.phone)}>Call the clinic to book instead.</a>
              </p>
            </noscript>
            <p className="form-intro">{clinic.sections.appointment.note}</p>
            <fieldset disabled={busy} className="form-fields">
              <legend className="sr-only">Appointment details</legend>
              <Field id="name" label="Name" error={errors.name}>
                <NeuInput
                  {...binding('name')}
                  value={values.name}
                  onChange={(e) => update('name', e.target.value)}
                  placeholder="Your full name"
                  required
                  maxLength={100}
                />
              </Field>
              <Field id="phone" label="Phone" error={errors.phone}>
                <div className="phone-input">
                  <span>+{clinic.countryCode}</span>
                  <NeuInput
                    {...binding('phone')}
                    value={values.phone}
                    onChange={(e) => update('phone', e.target.value)}
                    inputMode="tel"
                    type="tel"
                    placeholder="10-digit mobile number"
                    required
                    maxLength={10}
                  />
                </div>
              </Field>
              <Field id="doctor" label="Doctor" error={errors.doctor}>
                <div className="select-wrap">
                  <select
                    {...binding('doctor')}
                    className="neu-input"
                    required
                    value={values.doctor}
                    onChange={(e) => update('doctor', e.target.value)}
                  >
                    <option value="">Select a doctor</option>
                    {clinic.doctors.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown />
                </div>
              </Field>
              <Field id="service" label="Service" error={errors.service}>
                <div className="select-wrap">
                  <select
                    {...binding('service')}
                    className="neu-input"
                    required
                    value={values.service}
                    onChange={(e) => update('service', e.target.value)}
                    disabled={!values.doctor}
                  >
                    <option value="">
                      {values.doctor ? 'Select a service' : 'Choose a doctor first'}
                    </option>
                    {groups.map((g) => (
                      <optgroup key={g.id} label={g.title}>
                        <option value={g.title}>{g.title} · consultation</option>
                        {g.treatments.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                  <ChevronDown />
                </div>
              </Field>
              <Field id="date" label="Preferred date" error={errors.date}>
                <NeuInput
                  {...binding('date')}
                  type="date"
                  value={values.date}
                  min={clock?.date}
                  required
                  onChange={(e) => update('date', e.target.value)}
                />
              </Field>
              <Field
                id="slot"
                label={`Preferred slot (${clinic.timeZoneLabel})`}
                error={errors.slot}
              >
                <div className="select-wrap">
                  <select
                    {...binding('slot')}
                    className="neu-input"
                    value={values.slot}
                    required
                    onChange={(e) => update('slot', e.target.value)}
                  >
                    <option value="">Select a slot</option>
                    {clinic.slots.map((slot) => (
                      <option
                        key={slot.id}
                        value={slot.id}
                        disabled={
                          !!clock &&
                          values.date === clock.date &&
                          clock.minute >= toMinutes(slot.end)
                        }
                      >
                        {slot.label} · {slot.display}
                      </option>
                    ))}
                  </select>
                  <ChevronDown />
                </div>
              </Field>
              <Field
                id="message"
                label="Message"
                optional
                error={errors.message}
                className="full-field"
              >
                <textarea
                  {...binding('message')}
                  className="neu-input"
                  value={values.message}
                  onChange={(e) => update('message', e.target.value)}
                  rows={3}
                  maxLength={600}
                  placeholder="Any scheduling preferences? Please leave out medical details."
                />
              </Field>
              <div className="honey-field" aria-hidden="true">
                <label htmlFor="book-website">Leave this blank</label>
                <input
                  id="book-website"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={values.website}
                  onChange={(e) => update('website', e.target.value)}
                />
              </div>
              <div className="full-field consent-wrap">
                <label className="consent">
                  <input
                    {...binding('consent')}
                    type="checkbox"
                    checked={values.consent}
                    required
                    onChange={(e) => update('consent', e.target.checked)}
                  />
                  <span>
                    I consent to sharing these details with the clinic by email or WhatsApp and
                    being contacted about my visit.
                  </span>
                </label>
                {errors.consent && (
                  <span className="field-error" id="error-consent">
                    {errors.consent}
                  </span>
                )}
              </div>
            </fieldset>
            <div aria-live="polite" aria-atomic="true" className="sr-only">
              {invalidCount
                ? `Attempt ${attempt}: Please review ${invalidCount} fields. ${Object.values(errors).filter(Boolean).join(' ')}`
                : ''}
            </div>
            {status.kind === 'error' && (
              <div className="form-alert" role="alert">
                {status.text}{' '}
                <a href={telHref(selectedDoctor?.phone || primaryDoctor.phone)}>Call the clinic</a>
              </div>
            )}
            {status.kind === 'whatsapp' && (
              <div className="form-feedback" role="status">
                <CheckCircle2 />
                <span>
                  Tap Send in WhatsApp to share your request. Didn’t open?{' '}
                  <a
                    className="underline"
                    href={status.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Open WhatsApp
                  </a>
                  .
                </span>
              </div>
            )}
            <div className="form-actions">
              <NeuButton type="submit" variant="primary" value="email" disabled={busy}>
                {busy ? <LoaderCircle className="spin" /> : <Check />}
                {busy ? 'Sending…' : 'Request appointment'}
              </NeuButton>
              <NeuButton type="submit" value="whatsapp" disabled={busy}>
                <MessageCircle />
                Send on WhatsApp
              </NeuButton>
            </div>
            <p className="privacy-note">
              <LockKeyhole />
              No booking details are saved on this website.
            </p>
          </form>
        )}
      </BentoCard>
    </section>
  );
}
