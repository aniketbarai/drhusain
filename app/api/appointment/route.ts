import { clinic } from '@/clinic.config';
import { appointmentMessage, appointmentSchema, formErrors } from '@/lib/appointment';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const MAX_BYTES = 12_288;
const json = (body: object, status = 200) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

export async function POST(request: Request) {
  if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') {
    return json({ error: 'Send the request as JSON.' }, 415);
  }
  if (Number(request.headers.get('content-length')) > MAX_BYTES)
    return json({ error: 'Request too large.' }, 413);
  let data: unknown;
  try {
    // Bound streamed bodies too; content-length is optional and untrusted.
    const reader = request.body?.getReader();
    if (!reader) return json({ error: 'Empty request.' }, 400);
    const chunks: Uint8Array[] = [];
    let length = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > MAX_BYTES) {
        await reader.cancel();
        return json({ error: 'Request too large.' }, 413);
      }
      chunks.push(value);
    }
    data = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    return json({ error: 'Could not read the request.' }, 400);
  }
  // Silently discard honeypot submissions, even if other form fields are invalid.
  if (
    data &&
    typeof data === 'object' &&
    'website' in data &&
    typeof data.website === 'string' &&
    data.website.trim()
  ) {
    return json({ success: true });
  }
  const parsed = appointmentSchema().safeParse(data);
  if (!parsed.success)
    return json({ error: 'Please check your details.', fields: formErrors(parsed.error) }, 422);
  const {
    RESEND_API_KEY: key,
    APPOINTMENT_FROM_EMAIL: from,
    APPOINTMENT_TO_EMAIL: to,
  } = process.env;
  if (!key || !from || !to)
    return json(
      { error: 'Email booking is not available. Please call or send your request on WhatsApp.' },
      503,
    );
  try {
    // Plain text, fixed recipients/subject, no patient details in URLs or logs.
    const result = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from,
        to: [to],
        subject: `Appointment request · ${clinic.name}`,
        text: appointmentMessage(parsed.data),
      }),
      cache: 'no-store',
      signal: AbortSignal.timeout(10_000),
    });
    if (!result.ok) throw new Error('Delivery unavailable');
    return json({ success: true });
  } catch {
    return json(
      { error: 'Your request could not be sent. Please try again, call, or use WhatsApp.' },
      502,
    );
  }
}
