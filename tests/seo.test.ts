import test from 'node:test';
import assert from 'node:assert/strict';
import { clinic, seo } from '@/clinic.config';
import { clinicSchema, siteOrigin } from '@/lib/seo';
import robots from '@/app/robots';
import sitemap from '@/app/sitemap';

test('discovery routes, structured data and canonical origin agree', (t) => {
  const previous = process.env.NEXT_PUBLIC_SITE_URL;
  process.env.NEXT_PUBLIC_SITE_URL = 'https://clinic.example.test/';
  t.after(() => {
    if (previous === undefined) delete process.env.NEXT_PUBLIC_SITE_URL;
    else process.env.NEXT_PUBLIC_SITE_URL = previous;
  });
  assert.equal(siteOrigin(), 'https://clinic.example.test');
  assert.equal(sitemap()[0].url, `${siteOrigin()}/`);
  assert.equal(robots().sitemap, `${siteOrigin()}/sitemap.xml`);
  const json = clinicSchema();
  assert.equal(json['@type'], 'MedicalClinic');
  assert.deepEqual(json.openingHours, ['Mo-Su 12:00-15:00', 'Mo-Su 19:30-23:00']);
  assert.deepEqual(
    json.employee.map((d) => d.name),
    clinic.doctors.map((d) => d.name),
  );
  assert.deepEqual(
    json.employee.map((d) => d['@type'][1]),
    ['Physician', 'Dentist'],
  );
  assert.equal(json.address.addressLocality, clinic.location.city);
  assert.ok(seo.description.includes(clinic.location.city));
});
