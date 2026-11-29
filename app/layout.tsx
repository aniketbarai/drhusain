import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { clinic, seo } from '@/clinic.config';
import { siteOrigin } from '@/lib/seo';
import './globals.css';

const inter = localFont({
  src: './fonts/inter-latin.woff2',
  variable: '--font-inter',
  preload: false,
  // Avoid a late body-font swap on slow connections. The heading font stays preloaded.
  display: 'optional',
  weight: '100 900',
});
const jakarta = localFont({
  src: './fonts/plus-jakarta-sans-latin.woff2',
  variable: '--font-jakarta',
  display: 'swap',
  weight: '200 800',
});
const { title, description, keywords } = seo;
export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin()),
  title,
  description,
  alternates: { canonical: '/' },
  keywords,
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    title,
    description,
    siteName: clinic.name,
    url: '/',
  },
  twitter: { card: 'summary_large_image', title, description, images: ['/opengraph-image'] },
};
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#EEF2F7',
  viewportFit: 'cover',
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN" className={`${inter.variable} ${jakarta.variable}`}>
      <body>{children}</body>
    </html>
  );
}
