'use client';
import { useState } from 'react';
import { Map, MapPin, X } from 'lucide-react';
import { clinic } from '@/clinic.config';

/** Decorative street pattern, not a fabricated clinic pin. Google receives no request until clicked. */
function MapPattern() {
  return (
    <svg
      aria-hidden="true"
      className="map-pattern"
      viewBox="0 0 560 360"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
    >
      <defs>
        <pattern
          id="street-blocks"
          width="54"
          height="48"
          patternTransform="rotate(-24)"
          patternUnits="userSpaceOnUse"
        >
          <rect width="54" height="48" fill="#E2E9E9" />
          <rect
            x="3"
            y="4"
            width="45"
            height="38"
            rx="4"
            fill="#D4E1DE"
            stroke="#EAF0EF"
            strokeWidth="3"
          />
          <path d="M25 4v38M4 21h45" stroke="#EAF0EF" strokeWidth="3.5" />
        </pattern>
      </defs>
      <path fill="url(#street-blocks)" d="M0 0h560v360H0z" />
      <path
        d="M-20 54c100-15 126 73 201 102s185-11 213 90 99 91 195 137"
        stroke="#CADFE1"
        strokeWidth="29"
      />
      <g stroke="#F9FBF9" strokeWidth="11">
        <path d="m-25 280 637-248M23-26l191 427M390-37 260 402M-28 63l645 209" />
        <path d="M75 389 511-37" strokeWidth="7" />
      </g>
      <path d="m-38 236 327-92L576-12" stroke="#CDD7D6" strokeWidth="19" />
      <path d="m-38 236 327-92L576-12" stroke="#F9FAF4" strokeWidth="15" />
    </svg>
  );
}
export function ClinicMap() {
  const [loaded, setLoaded] = useState(false);
  const exact = Boolean(clinic.location.embedUrl);
  return (
    <div className="bento-card map-panel">
      {loaded ? (
        <>
          <iframe
            title={
              exact
                ? `${clinic.name} location on Google Maps`
                : 'Map of India — exact clinic location not yet provided'
            }
            src={clinic.location.embedUrl || clinic.location.overviewEmbedUrl}
            loading="lazy"
            allowFullScreen
            referrerPolicy="no-referrer"
          />
          <button
            type="button"
            className="icon-button map-close"
            aria-label="Close Google Map"
            onClick={() => setLoaded(false)}
          >
            <X />
          </button>
        </>
      ) : (
        <>
          <MapPattern />
          <div className="map-content">
            <span className="map-marker">
              <MapPin />
            </span>
            <h3>Clinic map</h3>
            <p>
              {exact
                ? 'View the clinic location on Google Maps.'
                : 'India overview · Clinic pin not yet added'}
            </p>
            <button
              type="button"
              className="neu-button button-surface"
              onClick={() => setLoaded(true)}
            >
              <Map />
              Load Google Map
            </button>
          </div>
        </>
      )}
    </div>
  );
}
