import {
  ArrowUpRight,
  HeartHandshake,
  MapPin,
  MessageCircle,
  MoonStar,
  Phone,
  ScanLine,
  UsersRound,
} from 'lucide-react';
import { clinic, primaryDoctor, telHref, whatsappHref } from '@/clinic.config';
import { BentoCard, IconWell, NeuButton, SectionHeading } from './ui';
import { ClinicMap } from './clinic-map';

const reasonIcons = {
  team: UsersRound,
  heart: HeartHandshake,
  technology: ScanLine,
  hours: MoonStar,
};
export function WhyChooseUs() {
  return (
    <section className="section-space" id="why-us" aria-labelledby="why-heading">
      <SectionHeading {...clinic.sections.reasons} id="why-heading" />
      <div className="bento-grid reason-grid">
        {clinic.reasons.map((reason) => {
          const Icon = reasonIcons[reason.icon as keyof typeof reasonIcons];
          return (
            <BentoCard className="reason-tile" key={reason.icon}>
              <IconWell>
                <Icon />
              </IconWell>
              <h3>{reason.title}</h3>
              <p>{reason.text}</p>
            </BentoCard>
          );
        })}
      </div>
    </section>
  );
}
export function Contact() {
  return (
    <section
      id="contact"
      className="section-space contact-section"
      tabIndex={-1}
      aria-labelledby="contact-heading"
    >
      <SectionHeading {...clinic.sections.contact} id="contact-heading" />
      <div className="bento-grid contact-grid">
        <BentoCard className="contact-details">
          <div className="address-row">
            <IconWell>
              <MapPin />
            </IconWell>
            <div>
              <h3>Visit us</h3>
              <address>{clinic.location.address}</address>
              {clinic.location.mapsUrl && (
                <a
                  className="text-link"
                  href={clinic.location.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Get directions
                  <ArrowUpRight />
                </a>
              )}
            </div>
          </div>
          <div className="contact-phones">
            {clinic.doctors.map((doctor) => (
              <a href={telHref(doctor.phone)} key={doctor.id} data-accent={doctor.accent}>
                <span className="contact-name">{doctor.name}</span>
                <span className="contact-phone">
                  <Phone aria-hidden="true" />
                  {doctor.phone}
                </span>
              </a>
            ))}
          </div>
          <NeuButton
            href={whatsappHref(primaryDoctor.phone)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle />
            WhatsApp the clinic
            <ArrowUpRight />
          </NeuButton>
        </BentoCard>
        <ClinicMap />
      </div>
    </section>
  );
}
