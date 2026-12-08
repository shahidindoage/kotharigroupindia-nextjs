import { NextResponse } from 'next/server';
import {
  createTransporter,
  sendMailWithFallback,
  escapeHtml,
  verifyRecaptchaToken,
  NOT_CONFIGURED,
} from '@/lib/mailer';

export const runtime = 'nodejs';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_LEN = {
  fullName: 100,
  email: 160,
  phone: 30,
  brochure: 200,
  documentUrl: 500,
} as const;

// Route to the divisional inbox based on the product's division.
// Pipe Division → pipe inbox, anything else → irrigation inbox.
function resolveRecipient(division: string): string {
  if (/pipe/i.test(division)) {
    return process.env.CONTACT_PIPE_EMAIL || 'sales.pipe@kotharigroupindia.com';
  }
  return (
    process.env.CONTACT_IRRIGATION_EMAIL ||
    'sales.irrigation@kotharigroupindia.com'
  );
}

// Turn a brochure name like "Technical-Catalogue.pdf" into a safe slug.
function sanitizeFileName(text: string): string {
  return text
    .toLowerCase()
    .replace(/\.pdf$/i, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Invalid request body.' },
      { status: 400 }
    );
  }

  const data = body as Record<string, unknown>;
  const fullName = String(data.fullName ?? '').trim();
  const email = String(data.email ?? '').trim();
  const phone = String(data.phone ?? '').trim();
  const brochure = String(data.brochure ?? '').trim();
  const division = String(data.division ?? '').trim();
  const documentUrl = String(data.documentUrl ?? '').trim();

  if (!fullName || !phone || !email) {
    return NextResponse.json(
      { ok: false, error: 'Name, email and phone are required.' },
      { status: 400 }
    );
  }
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json(
      { ok: false, error: 'Enter a valid email address.' },
      { status: 400 }
    );
  }
  if (!documentUrl) {
    return NextResponse.json(
      { ok: false, error: 'Brochure document is missing.' },
      { status: 400 }
    );
  }
  if (
    fullName.length > MAX_LEN.fullName ||
    email.length > MAX_LEN.email ||
    phone.length > MAX_LEN.phone ||
    brochure.length > MAX_LEN.brochure ||
    documentUrl.length > MAX_LEN.documentUrl
  ) {
    return NextResponse.json(
      { ok: false, error: 'One or more fields are too long.' },
      { status: 400 }
    );
  }

  // reCAPTCHA v3 spam check — enforced only when a secret is configured.
  const recaptchaError = await verifyRecaptchaToken(data.recaptchaToken);
  if (recaptchaError) {
    return NextResponse.json(
      { ok: false, error: recaptchaError },
      { status: 403 }
    );
  }

  const transporter = createTransporter();
  if (!transporter) {
    console.error(
      '[brochure-request] Email is not configured (GMAIL_USER + GMAIL_APP_PASSWORD missing).'
    );
    return NextResponse.json(NOT_CONFIGURED, { status: 500 });
  }

  const to = resolveRecipient(division);
  if (!to) {
    console.error('[brochure-request] No recipient configured.');
    return NextResponse.json(NOT_CONFIGURED, { status: 500 });
  }

  let pdfBuffer: Buffer;
  try {
    const pdfRes = await fetch(documentUrl, { cache: 'no-store' });
    if (!pdfRes.ok) throw new Error(`PDF fetch failed: ${pdfRes.status}`);
    pdfBuffer = Buffer.from(await pdfRes.arrayBuffer());
  } catch (error) {
    console.error('[brochure-request] Failed to download brochure:', documentUrl, error);
    return NextResponse.json(
      { ok: false, error: 'Could not download the brochure. Please try again later.' },
      { status: 502 }
    );
  }

  const fileName = `${sanitizeFileName(brochure) || 'Brochure'}.pdf`;
  const from = process.env.GMAIL_USER as string;

  // 1) Email the brochure PDF directly to the requester.
  try {
    await sendMailWithFallback({
      from: `"Kothari Group" <${from}>`,
      to: email,
      subject: `Your Kothari Group brochure — ${brochure}`,
      text: `Dear ${fullName},\n\nThank you for your interest in "${brochure}". Please find the requested product brochure attached as a PDF.\n\nIn case you need any assistance, feel free to reach out to us.\n\nWarm regards,\nKothari Group India`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 560px;">
          <h2 style="margin: 0 0 12px;">Your Kothari Group brochure</h2>
          <p>Dear ${escapeHtml(fullName)},</p>
          <p>Thank you for your interest in <strong>${escapeHtml(brochure)}</strong>. Please find the requested product brochure attached as a PDF.</p>
          <p>If you have any questions about the product, our specialists would be happy to help.</p>
          <p style="margin-top: 24px;">Warm regards,<br />Kothari Group India</p>
        </div>
      `,
      attachments: [
        { filename: fileName, content: pdfBuffer, contentType: 'application/pdf' },
      ],
    });
  } catch (error) {
    console.error('[brochure-request] sendMail to requester failed:', error);
    return NextResponse.json(
      { ok: false, error: 'Could not send your request. Please try again later.' },
      { status: 502 }
    );
  }

  // 2) Notify the divisional inbox with the requester's details.
  const subject = `PRODUCT BROCHURE REQUEST - ${brochure.toUpperCase()} - ${fullName.toUpperCase()}`;
  const text = [
    `Name: ${fullName}`,
    `Email: ${email}`,
    `Phone: ${phone}`,
    `Brochure: ${brochure}`,
    `Division: ${division || '-'}`,
    `Brochure emailed to: ${email}`,
  ].join('\n');
  const notificationHtml = `
    <h2>New product brochure request</h2>
    <table cellpadding="6" cellspacing="0" border="0">
      <tr><td><strong>Name</strong></td><td>${escapeHtml(fullName)}</td></tr>
      <tr><td><strong>Email</strong></td><td>${escapeHtml(email)}</td></tr>
      <tr><td><strong>Phone</strong></td><td>${escapeHtml(phone)}</td></tr>
      <tr><td><strong>Brochure</strong></td><td>${escapeHtml(brochure || '-')}</td></tr>
      <tr><td><strong>Division</strong></td><td>${escapeHtml(division || '-')}</td></tr>
      <tr><td><strong>Status</strong></td><td>Brochure emailed to ${escapeHtml(email)}</td></tr>
    </table>
  `;

  try {
    await sendMailWithFallback({
      from: `"Kothari Group" <${from}>`,
      to,
      replyTo: `"${fullName.replace(/"/g, '')}" <${email}>`,
      subject,
      text,
      html: notificationHtml,
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('[brochure-request] sendMail notification failed:', error);
    return NextResponse.json(
      { ok: false, error: 'Could not send your request. Please try again later.' },
      { status: 502 }
    );
  }
}
