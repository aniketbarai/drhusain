import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        surface: '#EEF2F7',
        navy: '#0B2A5B',
        teal: '#0E8FA8',
        'teal-ink': '#086C7B',
        plum: '#7B2D8E',
        muted: '#5B6B80',
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'Arial', 'sans-serif'],
        display: ['var(--font-jakarta)', 'Arial', 'sans-serif'],
      },
      boxShadow: {
        neu: '8px 8px 18px #cdd5e0, -8px -8px 18px #ffffff',
        'neu-sm': '4px 4px 9px #cdd5e0, -4px -4px 9px #ffffff',
        'neu-inset': 'inset 6px 6px 12px #cdd5e0, inset -6px -6px 12px #ffffff',
      },
      borderRadius: { bento: '24px', inner: '16px' },
      transitionDuration: { clinic: '240ms' },
    },
  },
  plugins: [],
};
export default config;
