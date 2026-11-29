'use client';
import { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, CalendarDays, X } from 'lucide-react';
import { clinic } from '@/clinic.config';

export default function MobileMenu({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    const before = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      el.close();
      document.body.style.overflow = before;
    };
  }, []);
  function dismiss() {
    // Remove modal inertness before restoring keyboard focus to the trigger.
    dialog.current?.close();
    onClose();
  }
  function jump(id: string) {
    dismiss();
    requestAnimationFrame(() => document.getElementById(id)?.focus({ preventScroll: true }));
  }
  return (
    <dialog
      ref={dialog}
      className="sheet-dialog"
      aria-labelledby="menu-title"
      onCancel={(event) => {
        event.preventDefault();
        dismiss();
      }}
      onClick={(event) => {
        if (event.target === dialog.current) dismiss();
      }}
    >
      <motion.div
        className="sheet-panel"
        initial={reduced ? false : { y: 70, opacity: 0.8 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.23, ease: 'easeOut' }}
      >
        <div className="sheet-handle" />
        <div className="sheet-heading">
          <h2 id="menu-title">Clinic menu</h2>
          <button
            type="button"
            className="icon-button"
            aria-label="Close navigation menu"
            onClick={dismiss}
          >
            <X />
          </button>
        </div>
        <nav aria-label="Mobile navigation">
          {clinic.navigation.map((link, index) => (
            <a href={`#${link.id}`} key={link.id} onClick={() => jump(link.id)}>
              <span className="menu-index">0{index + 1}</span>
              {link.label}
              <ArrowUpRight />
            </a>
          ))}
        </nav>
        <a
          className="neu-button button-primary"
          href="#appointment"
          onClick={() => jump('appointment')}
        >
          <CalendarDays />
          Book Appointment
        </a>
      </motion.div>
    </dialog>
  );
}
