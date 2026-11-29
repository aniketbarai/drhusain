import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { clinic, telHref } from '../../clinic.config';

const future = new Date(Date.now() + 7 * 86400_000).toISOString().slice(0, 10);
async function fillRequest(page: Page) {
  await page.getByRole('link', { name: 'Book a visit for Dental Care', exact: true }).click();
  await page.getByLabel('Name', { exact: true }).fill('Demo Visitor');
  await page.getByLabel('Phone', { exact: true }).fill('9876543210');
  await page.getByLabel('Preferred date').fill(future);
  await page.getByLabel('Preferred slot').selectOption('evening');
  await page.getByLabel('I consent to sharing').check();
}

test('layout, local assets, navigation and accessible content', async ({ page, viewport }) => {
  const failures: string[] = [];
  page.on('pageerror', (error) => failures.push(error.message));
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'One Clinic. Complete Care for You & Your Family.',
  );
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(viewport!.width);
  await expect(page.locator('.service-tile')).toHaveCount(4);
  await expect(page.locator('.doctor-card')).toHaveCount(2);
  await expect(page.locator('iframe')).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Call Now', exact: true })).toHaveAttribute(
    'href',
    telHref(clinic.doctors[0].phone),
  );
  if (viewport!.width < 900) {
    const trigger = page.getByRole('button', { name: 'Open navigation menu' });
    await trigger.click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(trigger).toBeFocused();
    await trigger.click();
    await page
      .getByRole('navigation', { name: 'Mobile navigation' })
      .getByRole('link', { name: /Services/ })
      .click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
  } else {
    await page
      .getByRole('navigation', { name: 'Main navigation' })
      .getByRole('link', { name: 'Services' })
      .click();
  }
  await expect(page).toHaveURL(/#services$/);
  const bottom = page.getByRole('navigation', { name: 'Quick contact' });
  if (viewport!.width < 600) await expect(bottom).toBeVisible();
  else await expect(bottom).toHaveCount(0);
  const audit = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(audit.violations.map((v) => ({ id: v.id, issues: v.nodes.map((n) => n.target) }))).toEqual(
    [],
  );
  expect(failures).toEqual([]);
});

test('all specialty links preselect the right provider; slot links preserve the selection', async ({
  page,
}) => {
  await page.goto('/');
  for (const g of clinic.services) {
    await page.getByRole('link', { name: `Book a visit for ${g.title}`, exact: true }).click();
    await expect(page).toHaveURL(/#appointment$/);
    await expect(page.getByLabel('Doctor', { exact: true })).toHaveValue(g.doctorId);
    await expect(page.getByLabel('Service', { exact: true })).toHaveValue(g.title);
  }
  await page.locator('.slot-card').last().click();
  await expect(page.getByLabel('Preferred slot')).toHaveValue('evening');
  await expect(page.getByLabel('Service', { exact: true })).toHaveValue('Laser & Aesthetics');
  await page.getByLabel('Doctor', { exact: true }).selectOption('j-husain');
  await expect(page.getByLabel('Service', { exact: true })).toHaveValue('');
  await expect(page.locator('#book-service option[value="Dental Implants"]')).toHaveCount(0);
});

test('email request validates, handles failure, and clears the form only on success', async ({
  page,
}) => {
  await page.goto('/#appointment');
  const submit = page.getByRole('button', { name: 'Request appointment', exact: true });
  await submit.click();
  await expect(page.getByLabel('Name', { exact: true })).toBeFocused();
  await expect(
    page.getByText('Your consent is required to send this request.', { exact: true }),
  ).toBeVisible();
  await fillRequest(page);
  let sent = 0;
  await page.route('**/api/appointment', async (route) => {
    sent++;
    const body = route.request().postDataJSON();
    expect(body).toMatchObject({
      doctor: 'zeba-husain',
      service: 'Dental Care',
      phone: '9876543210',
      consent: true,
    });
    await route.fulfill(
      sent === 1
        ? { status: 503, json: { error: 'Email is unavailable. Please use WhatsApp.' } }
        : { json: { success: true } },
    );
  });
  await submit.click();
  await expect(page.getByRole('alert').filter({ hasText: 'Email is unavailable' })).toBeVisible();
  await expect(page.getByLabel('Name', { exact: true })).toHaveValue('Demo Visitor');
  await submit.click();
  await expect(page.getByText('Request received', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Request another visit' }).click();
  await expect(page.getByLabel('Phone', { exact: true })).toHaveValue('');
  expect(sent).toBe(2);
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0]);
});

test('WhatsApp handoff uses consent, the chosen doctor and entered details', async ({
  page,
  context,
}) => {
  // The handoff is intercepted locally. No personal data or request goes to WhatsApp.
  await context.route('https://wa.me/**', (route) => route.fulfill({ body: 'Test handoff' }));
  await page.goto('/');
  await fillRequest(page);
  await page.getByLabel('I consent to sharing').uncheck();
  await page.getByRole('button', { name: 'Send on WhatsApp' }).click();
  await expect(page.getByLabel('I consent to sharing')).toBeFocused();
  expect(context.pages().length).toBe(1);
  await page.getByLabel('I consent to sharing').check();
  const open = context.waitForEvent('page');
  await page.getByRole('button', { name: 'Send on WhatsApp' }).click();
  const popup = await open;
  await popup.waitForLoadState();
  const url = new URL(popup.url());
  expect(url.pathname).toBe('/919970728206');
  expect(url.searchParams.get('text')).toContain('Doctor: Dr. Zeba Husain');
  expect(url.searchParams.get('text')).toContain('Service: Dental Care');
  expect(url.searchParams.get('text')).toContain(future);
  expect(page.url()).not.toContain('Demo');
  await popup.close();
});

test('live hours change at IST boundaries even when the browser is overseas', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-11-29T06:25:00Z') });
  await page.goto('/');
  await expect(page.locator('.open-badge')).toHaveText('Closed');
  await page.clock.fastForward(5 * 60_000 + 100);
  await expect(page.locator('.open-badge')).toHaveText('Open now');
  await expect(page.locator('.current-slot')).toContainText('Morning');
  await page.clock.fastForward(3 * 60 * 60_000 + 100);
  await expect(page.locator('.open-badge')).toHaveText('Closed');
  await expect(page.locator('.current-slot')).toHaveCount(0);
});

test('map is opt-in, lazy and clearly labelled as an overview until configured', async ({
  page,
}) => {
  await page.route('https://maps.google.com/**', (route) => route.fulfill({ body: 'Map test' }));
  await page.goto('/#contact');
  await expect(page.locator('iframe')).toHaveCount(0);
  await page.getByRole('button', { name: 'Load Google Map' }).click();
  await expect(page.locator('iframe')).toHaveAttribute('loading', 'lazy');
  await expect(page.locator('iframe')).toHaveAttribute(
    'src',
    clinic.location.embedUrl || clinic.location.overviewEmbedUrl,
  );
  await page.getByRole('button', { name: 'Close Google Map' }).click();
  await expect(page.locator('iframe')).toHaveCount(0);
});
