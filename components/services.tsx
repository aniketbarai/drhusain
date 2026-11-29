import { ArrowUpRight, Check, Flower2, LayoutGrid, Sparkles, Stethoscope } from 'lucide-react';
import { clinic, type Specialty } from '@/clinic.config';
import { BentoCard, IconWell, SectionHeading } from './ui';
import { ToothIcon } from './brand';
import { BookingLink } from './booking-link';

const icons = { medicine: Stethoscope, dental: ToothIcon, skin: Flower2, laser: Sparkles };
export function ServiceTile({ service, index }: { service: Specialty; index: number }) {
  const Icon = icons[service.icon];
  return (
    <article
      className="service-item"
      data-accent={service.accent}
      aria-labelledby={`service-${service.id}`}
    >
      <BentoCard className="service-tile">
        <div className="service-top">
          <IconWell accent={service.accent}>
            <Icon />
          </IconWell>
          <span className="tile-number" aria-hidden="true">
            0{index + 1}
            <span> / 0{clinic.services.length}</span>
          </span>
        </div>
        <h3 id={`service-${service.id}`}>{service.title}</h3>
        <p className="service-description">{service.description}</p>
        <ul className="treatment-list">
          {service.treatments.map((s) => (
            <li key={s}>
              <Check aria-hidden="true" />
              {s}
            </li>
          ))}
        </ul>
        <BookingLink
          selection={{ doctor: service.doctorId, service: service.title }}
          className="tile-link"
        >
          Book a visit<span className="sr-only"> for {service.title}</span>
          <ArrowUpRight aria-hidden="true" />
        </BookingLink>
      </BentoCard>
    </article>
  );
}
export function Services() {
  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="section-space"
      tabIndex={-1}
    >
      <SectionHeading
        {...clinic.sections.services}
        id="services-heading"
        aside={
          <span className="count-badge">
            <LayoutGrid aria-hidden="true" />0{clinic.services.length} care areas
          </span>
        }
      />
      <div className="bento-grid service-grid">
        {clinic.services.map((service, i) => (
          <ServiceTile key={service.id} service={service} index={i} />
        ))}
      </div>
    </section>
  );
}
