'use client';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { clinicTime } from '@/lib/availability';

const Clock = createContext<ReturnType<typeof clinicTime> | null>(null);
export const useClinicClock = () => useContext(Clock);
export function ClinicClock({ children }: { children: ReactNode }) {
  const [time, setTime] = useState<ReturnType<typeof clinicTime> | null>(null);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      clearTimeout(timer);
      setTime(clinicTime());
      timer = setTimeout(tick, 60_020 - (Date.now() % 60_000));
    };
    tick();
    document.addEventListener('visibilitychange', tick);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', tick);
    };
  }, []);
  return <Clock.Provider value={time}>{children}</Clock.Provider>;
}
export function OpenBadge() {
  const time = useClinicClock();
  return (
    <span className={`open-badge ${time?.slot ? 'is-open' : 'is-closed'}`} role="status">
      <i />
      {time ? (time.slot ? 'Open now' : 'Closed') : 'Clinic hours'}
    </span>
  );
}
