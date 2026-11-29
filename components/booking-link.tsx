'use client';
import type { AnchorHTMLAttributes, MouseEvent } from 'react';

export interface BookingSelection {
  doctor?: string;
  service?: string;
  slot?: string;
}
export const bookingEvent = 'clinic:booking-selection';
/** A real hash link, enhanced with an in-memory preference (never in the URL). */
export function BookingLink({
  selection,
  children,
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement> & { selection: BookingSelection }) {
  function select(e: MouseEvent<HTMLAnchorElement>) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    window.dispatchEvent(new CustomEvent<BookingSelection>(bookingEvent, { detail: selection }));
  }
  return (
    <a href="#appointment" {...props} onClick={select}>
      {children}
    </a>
  );
}
