import { clinic, primaryDoctor, seo } from '@/clinic.config';

export function siteOrigin() {
  const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  return new URL(
    process.env.NEXT_PUBLIC_SITE_URL ||
      (vercelHost ? `https://${vercelHost}` : 'http://localhost:3000'),
  ).origin;
}
export function clinicSchema() {
  const url = siteOrigin();
  return {
    '@context': 'https://schema.org',
    '@type': 'MedicalClinic',
    '@id': `${url}/#clinic`,
    url,
    name: clinic.name,
    description: clinic.descriptor,
    slogan: clinic.tagline,
    telephone: `+${clinic.countryCode}${primaryDoctor.phone}`,
    address: {
      '@type': 'PostalAddress',
      streetAddress: clinic.location.address,
      addressLocality: clinic.location.city,
      addressCountry: clinic.location.country,
    },
    ...(clinic.location.mapsUrl && { hasMap: clinic.location.mapsUrl }),
    openingHours: clinic.slots.map(
      (s) =>
        `${clinic.days.length === 7 ? 'Mo-Su' : clinic.days.map((d) => d.slice(0, 2)).join(',')} ${s.start}-${s.end}`,
    ),
    openingHoursSpecification: clinic.slots.map((s) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: clinic.days.map((d) => `https://schema.org/${d}`),
      opens: s.start,
      closes: s.end,
    })),
    medicalSpecialty: seo.medicalSpecialties.map((s) => `https://schema.org/${s}`),
    employee: clinic.doctors.map((d) => ({
      '@type': ['Person', d.schemaType],
      '@id': `${url}/#profile-${d.id}`,
      name: d.name,
      jobTitle: d.designation,
      telephone: `+${clinic.countryCode}${d.phone}`,
      image: `${url}${d.photo}`,
      worksFor: { '@id': `${url}/#clinic` },
    })),
  };
}
