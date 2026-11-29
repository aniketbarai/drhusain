import Image from 'next/image';
import {
  Activity,
  ArrowUpRight,
  CalendarDays,
  Clock3,
  HeartPulse,
  Phone,
  Plus,
  UsersRound,
} from 'lucide-react';
import { clinic, primaryDoctor, telHref, type Doctor } from '@/clinic.config';
import { BentoCard, IconWell, NeuButton } from './ui';
import { CareMotif } from './brand';
import { OpenBadge } from './clinic-clock';

function PortraitCard({ doctor, first }: { doctor: Doctor; first: boolean }) {
  return (
    <a
      className="bento-card portrait-card"
      data-accent={doctor.accent}
      href={`#profile-${doctor.id}`}
    >
      <div className="portrait-frame">
        <Image
          src={doctor.photo}
          alt={doctor.photoAlt}
          fill
          sizes="(max-width: 599px) calc(39vw - 21px), (max-width: 999px) 18vw, (max-width: 1520px) calc(23vw - 28px), 312px"
          priority={first}
          quality={82}
        />
        <span className="portrait-label">
          <i />
          {doctor.portraitLabel}
        </span>
      </div>
      <div className="portrait-info">
        <div className="portrait-name">
          <h2>{doctor.name}</h2>
          <span className="round-arrow">
            <ArrowUpRight />
          </span>
        </div>
        <p>{doctor.previewDesignation}</p>
      </div>
    </a>
  );
}
export function Hero() {
  return (
    <section id="home" aria-labelledby="hero-heading" className="hero-grid bento-grid">
      <BentoCard className="hero-copy">
        <CareMotif />
        <p className="hero-label eyebrow">
          <Plus aria-hidden="true" />
          {clinic.hero.eyebrow}
        </p>
        <h1 id="hero-heading">
          {clinic.hero.headline.map((line, i) => (
            <span key={line} className={i === 2 ? 'hero-accent' : ''}>
              {line}
              {i < 2 && ' '}
            </span>
          ))}
        </h1>
        <p className="hero-description">{clinic.hero.description}</p>
        <div className="hero-actions">
          <NeuButton href={telHref(primaryDoctor.phone)} variant="primary">
            <Phone />
            Call Now
          </NeuButton>
          <NeuButton href="#appointment">
            <CalendarDays />
            Book Appointment
          </NeuButton>
        </div>
      </BentoCard>
      {clinic.doctors.map((doctor, i) => (
        <PortraitCard key={doctor.id} doctor={doctor} first={!i} />
      ))}
      <BentoCard className="stat-tile stat-team">
        <IconWell>
          <UsersRound />
        </IconWell>
        <div>
          <h3>{clinic.doctors.length} Specialists</h3>
          <p>{clinic.hero.teamNote}</p>
        </div>
      </BentoCard>
      <BentoCard className="stat-tile stat-care">
        <IconWell>
          <HeartPulse />
        </IconWell>
        <div>
          <h3>{clinic.hero.scopeLabel}</h3>
          <p>{clinic.hero.scopeNote}</p>
        </div>
        <Activity className="mini-ecg" aria-hidden="true" />
      </BentoCard>
      <a href="#timings" className="bento-card stat-tile stat-hours">
        <IconWell>
          <Clock3 />
        </IconWell>
        <div>
          <h3>{clinic.hero.hoursLabel}</h3>
          <div className="status-row">
            <OpenBadge />
            <span className="status-divider" />
            {clinic.timeZoneLabel}
          </div>
        </div>
        <ArrowUpRight className="stat-arrow" aria-hidden="true" />
      </a>
    </section>
  );
}
