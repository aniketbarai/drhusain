'use client';
import { ArrowUpRight, Clock3, MoonStar, Phone, Sun } from 'lucide-react';
import { clinic, primaryDoctor, telHref } from '@/clinic.config';
import { BookingLink } from './booking-link';
import { useClinicClock } from './clinic-clock';
import { IconWell, SectionHeading } from './ui';

export function Timings() {
  const time = useClinicClock();
  return (
    <section
      id="timings"
      className="timings-section"
      aria-labelledby="timings-heading"
      tabIndex={-1}
    >
      <SectionHeading {...clinic.sections.timings} id="timings-heading" />
      <p className="timezone-note">
        <Clock3 aria-hidden="true" />
        All times in Indian Standard Time ({clinic.timeZoneLabel})
      </p>
      <div className="slot-list">
        {clinic.slots.map((slot) => {
          const current = time?.slot === slot.id;
          const Icon = slot.icon === 'sun' ? Sun : MoonStar;
          return (
            <BookingLink
              key={slot.id}
              className={`bento-card slot-card ${current ? 'current-slot' : ''}`}
              selection={{ slot: slot.id }}
            >
              <div className="slot-top">
                <IconWell>
                  <Icon />
                </IconWell>
                {current ? (
                  <span className="current-label">Current slot</span>
                ) : (
                  <ArrowUpRight className="slot-arrow" />
                )}
              </div>
              <p className="eyebrow">{slot.label}</p>
              <h3>{slot.display}</h3>
              <span className="sr-only"> IST. Choose this appointment slot.</span>
            </BookingLink>
          );
        })}
      </div>
      <a href={telHref(primaryDoctor.phone)} className="availability-note">
        <Phone aria-hidden="true" />
        {clinic.sections.timings.note}
      </a>
    </section>
  );
}
