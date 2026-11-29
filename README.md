# Dr. Husain's Clinic

A single-page family clinic website built with Next.js **14.2 (App Router)**, TypeScript, Tailwind CSS, Framer Motion, Lucide and Zod. The page is statically rendered; only appointment delivery requires a server. No database, external font service, or CMS is needed.

## Run locally

Use **Node.js 22 LTS** (minimum 20.19) and npm. Run commands from the repository root, not the `drhusain/` directory.

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`. To run the production version:

```sh
npm run build
npm start
```

Both servers bind to `0.0.0.0`. The browser posts to the same-origin `/api/appointment`, so hosted previews do not need an API URL. You can explore the site, use the phone links, and prepare WhatsApp requests without email credentials. Without credentials, email submission returns an actionable error, **not** a simulated success.

## Configure the clinic

Edit **`clinic.config.ts`** for brand copy, doctors, designations, telephone numbers, images, services, weekdays, consultation slots, address, map URLs and local SEO. The service dropdown, preselected booking links, call links, WhatsApp recipients and structured data use this configuration.

- **Location:** replace `location.address` and `location.city`. Paste the real Google Maps share link into `location.mapsUrl` and the **iframe `src` URL** from Maps → Share → Embed a map into `location.embedUrl`. Until then, the page shows the supplied address placeholder and offers a clearly labelled **India overview**, not an invented clinic pin. Google is contacted only when the visitor presses **Load Google Map**.
- **Portraits:** replace `public/doctors/dr-j-husain.webp` and `public/doctors/dr-zeba-husain.webp` with authorised portraits. The included images depict fictional stand-ins, not the actual clinicians. A square crop around 900 × 900 px, with room above the head, works well. Update each `photoAlt` and the doctors section's “Illustrative portraits” note. For immediate CDN updates, use a versioned filename in the config.
- **Hours:** start and end values use a 24-hour clock; display labels are derived automatically. The supplied windows are applied daily unless `clinic.days` is changed. The badge and current-slot outline update on the minute and when a tab resumes. Dates and availability use **Asia/Kolkata**, independent of the visitor's time zone. End times are exclusive.
- **Design:** `tailwind.config.ts` defines the palette, fonts, radii and `shadow-neu`, `shadow-neu-sm`, `shadow-neu-inset`. The 12-column layouts, focus rings, interaction states, mobile dock and reduced-motion rules are in `app/globals.css`.

## Email and environment

| Variable                 | Purpose                                                                                                                                                                                 |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`   | Final public HTTPS origin for canonical, Open Graph, sitemap and JSON-LD. Set it **before building**. Without it, Vercel's production/project URL is used, or localhost in development. |
| `RESEND_API_KEY`         | Server-only Resend sending key.                                                                                                                                                         |
| `APPOINTMENT_FROM_EMAIL` | Sender email address on a **verified Resend domain**.                                                                                                                                   |
| `APPOINTMENT_TO_EMAIL`   | The clinic inbox that should receive requests.                                                                                                                                          |

Verify the sender domain in Resend (including its required DNS records), create a sending key, and set the last three variables on the server. Do not prefix them with `NEXT_PUBLIC_`, commit `.env.local`, or put secrets in `clinic.config.ts`. Restart the local server after changing environment values.

### Booking behaviour

- Service and doctor links carry their selection **in memory** to the on-page form. Changing the doctor clears incompatible services. A timing card selects the preferred slot without replacing other details.
- Both delivery options validate the name, 10-digit Indian mobile number (starting with 6–9), doctor/service pairing, clinic-local date, preferred slot, message length and consent. Past dates, non-consultation days, and finished same-day slots are rejected.
- **Email:** `POST /api/appointment` accepts JSON (`name`, `phone`, `doctor`, `service`, `date`, `slot`, `message`, `consent`, `website`). The route independently validates the payload with the same schema, bounds streamed requests to 12 KiB, silently discards the honeypot and calls the Resend REST API. Recipient and subject are server-controlled; user text is plain text, not HTML. Responses are `no-store`.
- **Responses:** `200` for accepted delivery (or silent honeypot discard); `400` malformed body, `413` oversized, `415` unsupported content type, `422` validation errors, `503` missing configuration, `502` delivery failure. Failed submissions keep the user's edits and offer alternatives.
- **WhatsApp:** a separate, consent-gated action opens `wa.me` for the selected doctor, with the entered details. The visitor must tap **Send in WhatsApp**. It does not send email too. The general contact buttons use only a greeting.
- An accepted request is **not a confirmed appointment**. The clinic must confirm availability with the visitor.

### Privacy and accessibility

No analytics, patient database, browser storage, tracking cookies, or payload logging are used. Form values exist only in transient memory. The optional message asks for scheduling preferences, not medical history. Resend, the recipient's inbox, and WhatsApp are external delivery channels with their own retention practices; review those policies before launch.

The site includes labelled controls, field-linked and announced errors, first-error focus, semantic headings, a skip link, reduced-motion support, and a native modal mobile menu with keyboard confinement, Escape dismissal and focus restoration. Status is indicated by text as well as colour. All doctor photos use `next/image`, explicit dimensions or reserved frames, and responsive WebP delivery. Only the lead portrait is prioritised. The fonts are self-hosted with `next/font/local`; Inter and Plus Jakarta Sans are bundled under their included SIL Open Font Licenses. The booking validator and animated menu are loaded on demand.

## Deploy to Vercel

1. Import this repository in Vercel. Select the **Next.js** preset, repository root (`.`), and Node.js 22.x. Use `npm ci` for installation and `npm run build` for the build command. Keep the default Next.js output; **do not use a static export**, since the API needs a Node runtime.
2. Add the four environment variables above for the intended deployment environments. Use a test inbox for previews.
3. Replace the location/city placeholders and portraits, verify the phone/WhatsApp numbers and consultation days with the clinic, and connect the production domain.
4. Deploy or redeploy after config or environment changes. Check `/robots.txt`, `/sitemap.xml`, `/opengraph-image`, the canonical URL and `MedicalClinic` JSON-LD on the deployed domain.
5. Send a consented test request and confirm receipt in the intended inbox. Test both mobile call links, the WhatsApp handoff and the actual map pin. Configure a Vercel Firewall rate-limit rule for `POST /api/appointment` appropriate to expected traffic; a honeypot alone is not a public endpoint rate limiter.

## Checks

```sh
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

On Linux, `npx playwright install --with-deps chromium` also installs browser libraries. Playwright starts the built site on port 3100. Set `PLAYWRIGHT_PORT` to reuse another local production server, or `PLAYWRIGHT_CHROMIUM_EXECUTABLE` to use an existing Chromium binary.

The unit/API suite covers IST boundaries, midnight rollover, service compatibility, consent, invalid dates and numbers, honeypot handling, size limits, provider acceptance/failure and SEO. Delivery tests mock the provider; they do **not** send a real email. Browser tests run at **360, 768, 1024 and 1440 px**, covering navigation, horizontal overflow, axe accessibility checks, prefilling, validation, success and error states, WhatsApp, live hours, and opt-in maps. External handoffs are intercepted in tests.

For repeatable performance measurements, audit `npm start`, not the development server. Run Lighthouse on the production URL again after replacing photography or adding third-party scripts. Network, device, hosting and image cache state affect the result.

### Verified production-build results

Local Lighthouse **12.8.2**, 29 November 2026, default simulated mobile and desktop presets. These are lab measurements, not promises about a deployed domain.

| Profile | Performance | Accessibility | Best Practices | SEO |    LCP |    CLS |
| ------- | ----------: | ------------: | -------------: | --: | -----: | -----: |
| Mobile  |          99 |           100 |            100 | 100 | 2.18 s |      0 |
| Desktop |         100 |           100 |            100 | 100 | 0.55 s | <0.001 |

Production build, typecheck, lint, **31 unit/API/metadata tests** and **24 browser tests** passed. The automated axe checks found no violations of the tested rules at the four target widths. Confirm real email delivery with your verified sender and inbox before launch.

## Full project tree

Generated output, installed packages and private environment files are omitted.

```text
.
├── app/
│   ├── api/appointment/route.ts     # Validated, server-only Resend delivery
│   ├── fonts/
│   │   ├── inter-latin.woff2
│   │   ├── inter-LICENSE.txt
│   │   ├── plus-jakarta-sans-latin.woff2
│   │   └── plus-jakarta-sans-LICENSE.txt
│   ├── globals.css
│   ├── icon.svg
│   ├── layout.tsx                   # Self-hosted fonts, metadata, viewport
│   ├── not-found.tsx
│   ├── opengraph-image.tsx
│   ├── page.tsx                     # Page composition and JSON-LD
│   ├── robots.ts
│   └── sitemap.ts
├── components/
│   ├── booking-form.tsx
│   ├── booking-link.tsx
│   ├── brand.tsx                    # Original tooth + stethoscope mark
│   ├── clinic-clock.tsx
│   ├── clinic-map.tsx
│   ├── contact.tsx                   # Why choose us, contact and map
│   ├── doctors.tsx                   # DoctorCard
│   ├── footer.tsx                    # Footer and mobile action bar
│   ├── hero.tsx
│   ├── mobile-menu.tsx
│   ├── navigation.tsx
│   ├── services.tsx                  # ServiceTile
│   ├── timings.tsx
│   └── ui.tsx                        # BentoCard, NeuButton, NeuInput, SectionHeading, IconWell
├── lib/
│   ├── appointment.ts                # Shared Zod validation and plain-text message
│   ├── availability.ts               # Clinic-local date, clock and weekdays
│   └── seo.ts
├── public/doctors/
│   ├── dr-j-husain.webp
│   └── dr-zeba-husain.webp
├── tests/
│   ├── appointment.test.ts
│   ├── availability.test.ts
│   ├── route.test.ts
│   ├── seo.test.ts
│   └── browser/clinic.spec.ts
├── drhusain/DOCS.md
├── .env.example
├── .eslintrc.json
├── .gitignore
├── .prettierignore
├── .prettierrc.json
├── clinic.config.ts
├── next-env.d.ts
├── next.config.mjs
├── package.json
├── package-lock.json
├── playwright.config.ts
├── postcss.config.mjs
├── tailwind.config.ts
├── tsconfig.json
└── README.md
```
