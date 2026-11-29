import { ClinicClock } from '@/components/clinic-clock';
import { Navigation } from '@/components/navigation';
import { Hero } from '@/components/hero';
import { Services } from '@/components/services';
import { Doctors } from '@/components/doctors';
import { Timings } from '@/components/timings';
import { BookingForm } from '@/components/booking-form';
import { Contact, WhyChooseUs } from '@/components/contact';
import { Footer, MobileActions } from '@/components/footer';
import { clinicSchema } from '@/lib/seo';

export default function Home() {
  return (
    <>
      <div id="top" />
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Navigation />
      <ClinicClock>
        <main id="main" className="shell" tabIndex={-1}>
          <Hero />
          <Services />
          <Doctors />
          <div className="visit-grid bento-grid section-space">
            <Timings />
            <BookingForm />
          </div>
          <WhyChooseUs />
          <Contact />
        </main>
      </ClinicClock>
      <Footer />
      <MobileActions />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(clinicSchema()).replace(/</g, '\\u003c'),
        }}
      />
    </>
  );
}
