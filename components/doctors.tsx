import Image from 'next/image';
import { ArrowUpRight, Phone } from 'lucide-react';
import { clinic, telHref, type Doctor } from '@/clinic.config';
import { BentoCard, NeuButton, SectionHeading } from './ui';
import { BookingLink } from './booking-link';

export function DoctorCard({ doctor }: { doctor: Doctor }) {
  return (
    <article
      id={`profile-${doctor.id}`}
      className="doctor-item"
      data-accent={doctor.accent}
      tabIndex={-1}
      aria-labelledby={`name-${doctor.id}`}
    >
      <BentoCard className="doctor-card">
        <div className="doctor-intro">
          <div className="profile-photo">
            <Image src={doctor.photo} alt={doctor.photoAlt} width={160} height={160} sizes="88px" />
          </div>
          <div>
            <p className="eyebrow department">{doctor.department}</p>
            <h3 id={`name-${doctor.id}`}>{doctor.name}</h3>
            <p className="doctor-role">{doctor.designation}</p>
          </div>
        </div>
        <ul className="chip-list" aria-label="Areas of care">
          {doctor.chips.map((chip) => (
            <li key={chip}>{chip}</li>
          ))}
        </ul>
        <div className="doctor-actions">
          <NeuButton
            href={telHref(doctor.phone)}
            aria-label={`Call ${doctor.name} on ${doctor.phone}`}
          >
            <Phone />
            {doctor.phone}
          </NeuButton>
          <BookingLink className="text-link" selection={{ doctor: doctor.id }}>
            Book a visit
            <ArrowUpRight />
          </BookingLink>
        </div>
      </BentoCard>
    </article>
  );
}
export function Doctors() {
  return (
    <section id="doctors" className="section-space" aria-labelledby="doctors-heading" tabIndex={-1}>
      <SectionHeading
        {...clinic.sections.doctors}
        id="doctors-heading"
        aside={<span className="aside-copy">{clinic.sections.doctors.note}</span>}
      />
      <div className="bento-grid doctor-grid">
        {clinic.doctors.map((doctor) => (
          <DoctorCard key={doctor.id} doctor={doctor} />
        ))}
      </div>
    </section>
  );
}
