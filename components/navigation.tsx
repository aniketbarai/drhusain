'use client';
import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { ArrowUpRight, CalendarDays, Menu } from 'lucide-react';
import { clinic } from '@/clinic.config';
import { Brand } from './brand';
import { NeuButton } from './ui';

const MobileMenu = dynamic(() => import('./mobile-menu'), { ssr: false });
export function Navigation() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting)
            setActive(entry.target.id === 'appointment' ? 'timings' : entry.target.id);
        }
      },
      { rootMargin: '-14% 0px -58% 0px' },
    );
    document.querySelectorAll('main section[id]').forEach((el) => observer.observe(el));
    const wide = window.matchMedia('(min-width: 900px)');
    const resize = () => {
      if (wide.matches) setOpen(false);
    };
    wide.addEventListener('change', resize);
    return () => {
      observer.disconnect();
      wide.removeEventListener('change', resize);
    };
  }, []);
  return (
    <header className="site-header">
      <div className="shell nav-inner">
        <Brand />
        <nav aria-label="Main navigation" className="desktop-nav">
          {clinic.navigation.map((link) => (
            <a
              href={`#${link.id}`}
              key={link.id}
              aria-current={active === link.id ? 'location' : undefined}
            >
              {link.label}
            </a>
          ))}
        </nav>
        <div className="nav-actions">
          <NeuButton href="#appointment" className="header-book" variant="primary">
            <CalendarDays />
            Book Appointment
            <ArrowUpRight className="header-arrow" />
          </NeuButton>
          <button
            ref={trigger}
            className="icon-button menu-trigger"
            type="button"
            aria-label="Open navigation menu"
            aria-expanded={open}
            aria-haspopup="dialog"
            onClick={() => setOpen(true)}
          >
            <Menu />
          </button>
        </div>
        {open && (
          <MobileMenu
            onClose={() => {
              setOpen(false);
              trigger.current?.focus({ preventScroll: true });
            }}
          />
        )}
      </div>
    </header>
  );
}
