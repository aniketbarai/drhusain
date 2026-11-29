import { ImageResponse } from 'next/og';
import { clinic } from '@/clinic.config';
export const alt = `${clinic.name} — ${clinic.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const dynamic = 'force-static';
export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        padding: '72px 80px',
        background: '#EEF2F7',
        color: '#0B2A5B',
      }}
    >
      <div style={{ display: 'flex', fontSize: 32, color: '#086C7B' }}>
        <svg width="38" height="38" viewBox="0 0 32 32" style={{ marginRight: 14 }}>
          <path fill="#087788" d="M11 2h10v9h9v10h-9v9H11v-9H2V11h9z" />
        </svg>
        {clinic.name}
      </div>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          fontSize: 76,
          lineHeight: 1.08,
          letterSpacing: -4,
          marginTop: 48,
        }}
      >
        {clinic.hero.headline.map((line, i) => (
          <span key={line} style={{ color: i === 2 ? '#086C7B' : '#0B2A5B' }}>
            {line}
          </span>
        ))}
      </div>
      <div style={{ display: 'flex', fontSize: 26, color: '#5B6B80', marginTop: 'auto' }}>
        {clinic.hero.scopeNote}
      </div>
    </div>,
    size,
  );
}
