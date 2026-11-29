import test, { type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import { POST } from '@/app/api/appointment/route';
import { clinicTime } from '@/lib/availability';

const request = (body: unknown) =>
  new Request('http://localhost/api/appointment', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
const data = {
  name: 'Demo Visitor',
  phone: '9876543210',
  doctor: 'j-husain',
  service: 'General Medicine',
  date: clinicTime(new Date(Date.now() + 86_400_000)).date,
  slot: 'evening',
  message: 'Please call to confirm.',
  consent: true,
  website: '',
};
function env(t: TestContext, configured: boolean) {
  const entries = {
    RESEND_API_KEY: 'test-only',
    APPOINTMENT_FROM_EMAIL: 'from@example.test',
    APPOINTMENT_TO_EMAIL: 'to@example.test',
  };
  for (const [key, value] of Object.entries(entries)) {
    const previous = process.env[key];
    if (configured) process.env[key] = value;
    else delete process.env[key];
    t.after(() => {
      if (previous === undefined) delete process.env[key];
      else process.env[key] = previous;
    });
  }
}
test('honeypot is discarded without contacting the mail provider', async (t) => {
  const send = t.mock.method(globalThis, 'fetch', () => {
    throw new Error('unexpected delivery');
  });
  const res = await POST(request({ website: 'filled' }));
  assert.deepEqual(await res.json(), { success: true });
  assert.equal(send.mock.callCount(), 0);
});
test('invalid fields are reported without echoing the body', async () => {
  const res = await POST(request({ ...data, phone: 'bad-number', consent: false }));
  assert.equal(res.status, 422);
  const body = await res.json();
  assert.ok(body.fields.phone && body.fields.consent);
  assert.doesNotMatch(JSON.stringify(body), /bad-number|Demo Visitor/);
});
test('requires JSON and rejects unreadable or oversized requests', async () => {
  const raw = (body: string, type: string) =>
    new Request('http://localhost/api/appointment', {
      method: 'POST',
      headers: { 'Content-Type': type },
      body,
    });
  assert.equal((await POST(raw('text', 'text/plain'))).status, 415);
  assert.equal((await POST(raw('{', 'application/json'))).status, 400);
  assert.equal((await POST(raw('a'.repeat(13000), 'application/json'))).status, 413);
});
test('missing delivery configuration is not a successful booking', async (t) => {
  env(t, false);
  assert.equal((await POST(request(data))).status, 503);
});
test('validated requests use Resend with a fixed recipient and a plain-text body', async (t) => {
  env(t, true);
  const send = t.mock.method(globalThis, 'fetch', async (url: string, options: RequestInit) => {
    assert.equal(url, 'https://api.resend.com/emails');
    assert.equal(options.method, 'POST');
    const msg = JSON.parse(String(options.body));
    assert.deepEqual(msg.to, ['to@example.test']);
    assert.equal(msg.from, 'from@example.test');
    assert.equal(msg.html, undefined);
    assert.match(msg.text, /Please call to confirm\./);
    assert.match(msg.text, /Dr\. J\. Husain/);
    return Response.json({ id: 'test-delivery' });
  });
  const res = await POST(request(data));
  assert.equal(send.mock.callCount(), 1);
  assert.deepEqual(await res.json(), { success: true });
  assert.equal(res.headers.get('cache-control'), 'no-store');
});
test('delivery errors do not leak provider details or claim success', async (t) => {
  env(t, true);
  t.mock.method(
    globalThis,
    'fetch',
    async () => new Response('Private provider diagnostic', { status: 500 }),
  );
  const res = await POST(request(data));
  assert.equal(res.status, 502);
  assert.doesNotMatch(await res.text(), /Private provider diagnostic|Demo Visitor/);
});
