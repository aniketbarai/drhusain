import { ArrowUp, MessageCircle, Phone } from 'lucide-react';
import { clinic, primaryDoctor, telHref, whatsappHref } from '@/clinic.config';
import { Brand } from './brand';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="footer-main">
          <div className="footer-brand">
            <Brand />
            <div className="footer-tagline">{clinic.tagline}</div>
            <p>{clinic.footerLine}</p>
          </div>
          <div>
            <h2 className="footer-label">Quick links</h2>
            <nav aria-label="Footer navigation" className="footer-links">
              {clinic.navigation.map((link) => (
                <a href={`#${link.id}`} key={link.id}>
                  {link.label}
                </a>
              ))}
            </nav>
          </div>
          <div>
            <h2 className="footer-label">Consultation timings · {clinic.timeZoneLabel}</h2>
            <dl className="footer-hours">
              {clinic.slots.map((s) => (
                <div key={s.id}>
                  <dt>{s.label}</dt>
                  <dd>{s.display}</dd>
                </div>
              ))}
            </dl>
          </div>
          <a className="icon-button back-top" href="#top" aria-label="Back to top">
            <ArrowUp />
          </a>
        </div>
        <div className="footer-bottom">
          <span>
            © {new Date().getUTCFullYear()} {clinic.name}
          </span>
          <p>{clinic.disclaimer}</p>
        </div>
      </div>
    </footer>
  );
}
export function MobileActions() {
  return (
    <nav className="mobile-actions" aria-label="Quick contact">
      {clinic.doctors.map((doctor) => (
        <a href={telHref(doctor.phone)} key={doctor.id} data-accent={doctor.accent}>
          <Phone aria-hidden="true" />
          <span>Call {doctor.shortName}</span>
        </a>
      ))}
      <a href={whatsappHref(primaryDoctor.phone)} target="_blank" rel="noopener noreferrer">
        <MessageCircle aria-hidden="true" />
        <span>WhatsApp</span>
      </a>
    </nav>
  );
}
