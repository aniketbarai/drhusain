import type { SVGProps } from 'react';
import { clinic } from '@/clinic.config';

export function ToothIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M12 4.7c-2.2 0-3.2-2-5.8-1.2-3.5 1-3.8 4.9-2.2 8 .8 1.6 1.3 3.2 1.6 5.1.4 2.7 1.3 4.6 2.7 4.6 1.6 0 1.4-3.1 2.3-5.3.7-1.7 2.1-1.7 2.8 0 .9 2.2.7 5.3 2.3 5.3 1.4 0 2.3-1.9 2.7-4.6.3-1.9.8-3.5 1.6-5.1 1.6-3.1 1.3-7-2.2-8-2.6-.8-3.6 1.2-5.8 1.2Z" />
      <path d="M9.4 4.2c1.6.7 2.6 1.8 4.6 2" />
    </svg>
  );
}
export function BrandMark() {
  return (
    <svg viewBox="0 0 49 46" fill="none" aria-hidden="true" className="brand-mark">
      <g stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 7H6.8c-2.1 0-3.4 1.9-3.1 4.2L5 20.7c.7 5.1 4.1 8.4 8.6 8.4s7.9-3.2 8.6-8.4l1.3-9.5c.3-2.3-1-4.2-3.1-4.2H18" />
        <path d="M13.6 29.5v2.8c0 5.3 3.4 8.6 8.2 8.6 4.7 0 8.2-3.6 8.2-8.1v-1.1" />
        <path d="M8 5.5v3M19 5.5v3" strokeWidth="3.8" />
        <circle cx="30" cy="28.3" r="3.1" />
      </g>
      <path
        d="M35.3 8.3c-1.6 0-2.8-1.6-5-1-2.8.9-3 3.8-1.8 6.4.7 1.4 1.2 2.8 1.4 4.2.4 2.3 1 3.7 2 3.7 1.3 0 1.2-2.6 2-4.3.6-1.4 1.8-1.4 2.4 0 .8 1.7.7 4.3 2 4.3 1 0 1.6-1.4 2-3.7.2-1.4.7-2.8 1.4-4.2 1.2-2.6 1-5.5-1.8-6.4-2.2-.6-3.2 1-4.6 1Z"
        fill="#DDE7EF"
        stroke="#715784"
        strokeWidth="2.15"
        strokeLinejoin="round"
      />
    </svg>
  );
}
export function Brand() {
  return (
    <a href="#top" className="brand" aria-label={`${clinic.name}, back to top`}>
      <BrandMark />
      <span>{clinic.name}</span>
    </a>
  );
}
/** Small, original medical relief. Vector ornament, not a raster hero background. */
export function CareMotif() {
  const plus =
    'M24 4Q24 1 27 1H41Q44 1 44 4V22H62Q65 22 65 25V39Q65 42 62 42H44V60Q44 63 41 63H27Q24 63 24 60V42H6Q3 42 3 39V25Q3 22 6 22H24Z';
  return (
    <svg className="care-motif" viewBox="0 0 160 116" fill="none" aria-hidden="true">
      <defs>
        <pattern id="care-dots" width="9" height="9" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.05" fill="#729DA9" opacity=".3" />
        </pattern>
      </defs>
      <path fill="url(#care-dots)" d="M38 6h119v79H38z" />
      <g transform="translate(61 23) rotate(-13 34 32) skewX(-7)">
        <path d={plus} transform="translate(1 5)" fill="#C1D9DF" />
        <path d={plus} fill="#E2EEF0" stroke="#B7D4D9" strokeWidth="1.25" />
        <path d={plus} transform="translate(3 3) scale(.91)" stroke="#F7FBFC" strokeWidth="1.5" />
      </g>
      <path
        d="M40 79v13m-6.5-6.5h13m87-59v9m-4.5-4.5h9"
        stroke="#A6C8D0"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
