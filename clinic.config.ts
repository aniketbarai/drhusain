/** Edit clinic content here. No booking credentials belong in this public file. */
export type Accent = 'teal' | 'plum';
export interface Doctor {
  id: string;
  name: string;
  shortName: string;
  designation: string;
  previewDesignation: string;
  department: string;
  portraitLabel: string;
  phone: string;
  photo: string;
  photoAlt: string;
  accent: Accent;
  schemaType: 'Physician' | 'Dentist';
  chips: string[];
}
export interface Specialty {
  id: string;
  doctorId: string;
  title: string;
  description: string;
  icon: 'medicine' | 'dental' | 'skin' | 'laser';
  accent: Accent;
  treatments: string[];
}
export interface ConsultationSlot {
  id: string;
  label: string;
  start: string;
  end: string;
  display: string;
  icon: 'sun' | 'moon';
}

const doctors: Doctor[] = [
  {
    id: 'j-husain',
    name: 'Dr. J. Husain',
    shortName: 'Dr. Husain',
    designation: 'Family Physician & Surgeon',
    previewDesignation: 'Family Physician & Surgeon',
    department: 'Family medicine',
    portraitLabel: 'Family physician',
    phone: '9867434841',
    photo: '/doctors/dr-j-husain.webp',
    photoAlt: 'Illustrative portrait for Dr. J. Husain',
    accent: 'teal',
    schemaType: 'Physician',
    chips: ['General Medicine', 'Diabetes & Hypertension', 'Minor Surgical Procedures'],
  },
  {
    id: 'zeba-husain',
    name: 'Dr. Zeba Husain',
    shortName: 'Dr. Zeba',
    designation: 'Dental Surgeon, Skin, Dermacosmetologist, Hair & Laser Clinic',
    previewDesignation: 'Dental Surgeon & Dermacosmetologist',
    department: 'Dental, skin & laser',
    portraitLabel: 'Dental, skin & laser',
    phone: '9970728206',
    photo: '/doctors/dr-zeba-husain.webp',
    photoAlt: 'Illustrative portrait for Dr. Zeba Husain',
    accent: 'plum',
    schemaType: 'Dentist',
    chips: ['Dental Implants', 'PRP & GFC Hair Therapy', 'Laser Hair Reduction'],
  },
];
const services: Specialty[] = [
  {
    id: 'family',
    doctorId: 'j-husain',
    title: 'General & Family Medicine',
    description: 'Everyday healthcare for every generation.',
    icon: 'medicine',
    accent: 'teal',
    treatments: [
      'General Medicine',
      'Diabetes & Hypertension',
      'Fever & Infections',
      'Minor Surgical Procedures',
      'Complete Family Healthcare',
    ],
  },
  {
    id: 'dental',
    doctorId: 'zeba-husain',
    title: 'Dental Care',
    description: 'Care for a healthy, confident smile.',
    icon: 'dental',
    accent: 'teal',
    treatments: [
      'Root Canal Treatment (RCT)',
      'Dental Implants',
      'Braces & Aligners',
      'Teeth Whitening',
    ],
  },
  {
    id: 'skin-hair',
    doctorId: 'zeba-husain',
    title: 'Skin & Hair',
    description: 'Focused care for your skin and scalp.',
    icon: 'skin',
    accent: 'plum',
    treatments: [
      'PRP & GFC Hair Therapy',
      'Hair Growth Treatments',
      'Acne & Pigmentation Treatment',
    ],
  },
  {
    id: 'laser',
    doctorId: 'zeba-husain',
    title: 'Laser & Aesthetics',
    description: 'Specialist laser and aesthetic treatments.',
    icon: 'laser',
    accent: 'plum',
    treatments: ['Laser Hair Reduction', 'Botox & Fillers'],
  },
];
function slot(details: Omit<ConsultationSlot, 'display'>): ConsultationSlot {
  const format = (clock: string) => {
    const [hour, minute] = clock.split(':');
    return `${Number(hour) % 12 || 12}:${minute} ${Number(hour) < 12 ? 'AM' : 'PM'}`;
  };
  return { ...details, display: `${format(details.start)} – ${format(details.end)}` };
}
const slots = [
  slot({ id: 'morning', label: 'Morning', start: '12:00', end: '15:00', icon: 'sun' }),
  slot({ id: 'evening', label: 'Evening', start: '19:30', end: '23:00', icon: 'moon' }),
];
export const clinic = {
  name: "Dr. Husain's Clinic",
  tagline: 'One Clinic… Complete Care for You & Your Family',
  footerLine: 'Your Health… Our Priority',
  descriptor: 'Family medicine, dental, skin, hair and laser care under one roof.',
  disclaimer:
    'Information on this website is for general awareness and not a substitute for professional medical advice.',
  countryCode: '91',
  timeZone: 'Asia/Kolkata',
  timeZoneLabel: 'IST',
  days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
  doctors,
  services,
  slots,
  navigation: [
    { label: 'Services', id: 'services' },
    { label: 'Doctors', id: 'doctors' },
    { label: 'Timings', id: 'timings' },
    { label: 'Contact', id: 'contact' },
  ],
  hero: {
    eyebrow: 'Multi-specialty family clinic',
    headline: ['One Clinic.', 'Complete Care for', 'You & Your Family.'],
    description: 'Personalised family medicine, dental, skin and hair care — all under one roof.',
    teamNote: 'One dedicated care team',
    scopeLabel: 'Multispecialty care',
    scopeNote: 'Family Care + Dental + Skin & Laser',
    hoursLabel: 'Open Morning & Evening',
  },
  sections: {
    services: {
      eyebrow: 'Our specialties',
      title: 'Care for every need.',
    },
    doctors: {
      eyebrow: 'Your care team',
      title: 'Meet the doctors.',
      note: 'Illustrative portraits',
    },
    timings: {
      eyebrow: 'Visiting hours',
      title: 'Consultation timings.',
      note: 'Call to confirm availability.',
    },
    appointment: {
      eyebrow: 'Plan your visit',
      title: 'Book an appointment.',
      note: 'Share your preference. Our team will call to confirm your visit.',
    },
    reasons: { eyebrow: 'Why choose us', title: 'Care that fits your life.' },
    contact: { eyebrow: 'Get in touch', title: 'Contact the clinic.' },
  },
  reasons: [
    {
      icon: 'team',
      title: 'Two specialists under one roof',
      text: 'Family medicine and specialist care in one place.',
    },
    {
      icon: 'heart',
      title: 'Whole-family care',
      text: 'A place for the healthcare needs of every generation.',
    },
    {
      icon: 'technology',
      title: 'Modern dental & laser technology',
      text: 'Dental implants, aligners and laser treatments.',
    },
    {
      icon: 'hours',
      title: 'Evening hours for working families',
      text: 'Plan your visit around your working day.',
    },
  ],
  location: {
    address: '[PLACEHOLDER: clinic address, Google Maps link]',
    city: '[CITY]',
    country: 'IN',
    // Supply BOTH URLs for the clinic's actual location before launch.
    mapsUrl: '',
    embedUrl: '',
    overviewEmbedUrl: 'https://maps.google.com/maps?q=India&z=4&output=embed',
  },
  whatsappGreeting: "Hello Dr. Husain's Clinic, I would like to ask about an appointment.",
};
export const primaryDoctor = clinic.doctors[0];
export const telHref = (phone: string) => `tel:+${clinic.countryCode}${phone}`;
export const whatsappHref = (phone: string, message = clinic.whatsappGreeting) =>
  `https://wa.me/${clinic.countryCode}${phone}?text=${encodeURIComponent(message)}`;

export const seo = {
  title: `${clinic.name} | Family Medicine, Dental, Skin & Laser Care`,
  description: `${clinic.tagline}. Family physician, dental clinic, skin and laser clinic, and hair PRP treatment in ${clinic.location.city}. View timings and book a visit.`,
  keywords: [
    'family physician',
    'dental clinic',
    'skin and laser clinic',
    `hair PRP treatment in ${clinic.location.city}`,
    clinic.name,
  ],
  medicalSpecialties: ['PrimaryCare', 'Dentistry', 'Dermatology'],
};
