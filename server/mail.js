import nodemailer from 'nodemailer';
import { db } from './db.js';

const AGENCY = process.env.AGENCY_EMAIL || '';
const SITE = process.env.SITE_URL || 'http://localhost:5173';

// Two ways to send, picked from .env: an SMTP server (Gmail, OVH, any provider) when SMTP_HOST is set,
// otherwise the Resend API when RESEND_API_KEY is set. With neither, mails are only logged.
const smtpPort = +process.env.SMTP_PORT || 465;
const smtp = process.env.SMTP_HOST
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: smtpPort,
      // Port 465 speaks TLS from the first byte, 587 upgrades with STARTTLS.
      secure: process.env.SMTP_SECURE ? process.env.SMTP_SECURE === 'true' : smtpPort === 465,
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    })
  : null;
const FROM = process.env.MAIL_FROM || (smtp && process.env.SMTP_USER ? `Cavale <${process.env.SMTP_USER}>` : 'Cavale <onboarding@resend.dev>');

const logMail = db.prepare(
  'INSERT INTO mails (request_id, to_email, subject, html, status, provider_id, error) VALUES (?, ?, ?, ?, ?, ?, ?)',
);

async function viaSmtp({ to, subject, html, replyTo }) {
  const info = await smtp.sendMail({ from: FROM, to, subject, html, replyTo });
  return info.messageId;
}

async function viaResend({ to, subject, html, replyTo }) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: FROM, to: [to], subject, html, reply_to: replyTo }),
    signal: AbortSignal.timeout(10000),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.message || `HTTP ${res.status}`);
  return body.id;
}

// Sends a mail and always writes a row in the mail log, even when no transport is configured.
export async function sendMail({ to, subject, html, requestId = null, replyTo }) {
  const send = smtp ? viaSmtp : process.env.RESEND_API_KEY ? viaResend : null;
  let status = 'skipped';
  let providerId = null;
  let error = 'No mail transport configured (SMTP_HOST or RESEND_API_KEY)';
  if (send) {
    try {
      providerId = (await send({ to, subject, html, replyTo })) ?? null;
      status = 'sent';
      error = null;
    } catch (e) {
      status = 'failed';
      error = e.message;
    }
  }
  logMail.run(requestId, to, subject, html, status, providerId, error);
  return status;
}

const esc = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const TEXT = {
  fr: {
    subject: {
      booking: 'Votre réservation Cavale est enregistrée',
      appointment: 'Votre rendez-vous Cavale est demandé',
      contact: 'Nous avons bien reçu votre message',
    },
    hello: (name) => `Bonjour ${name},`,
    intro: {
      booking: 'Votre demande de réservation est enregistrée. Nous revenons vers vous pour confirmer la remise des clés.',
      appointment: 'Votre demande de rendez-vous est enregistrée. Nous vous confirmons le créneau par mail très vite.',
      contact: 'Merci pour votre message. Nous vous répondons dès que possible.',
    },
    vehicle: 'Véhicule',
    from: 'Départ',
    to: 'Retour',
    days: 'Durée',
    daysValue: (n) => `${n} jour${n > 1 ? 's' : ''}`,
    km: 'Kilomètres inclus',
    total: 'Total',
    deposit: 'Caution (non débitée)',
    slot: 'Créneau souhaité',
    message: 'Votre message',
    sign: 'À très vite sur la route,',
    team: 'L’équipe Cavale',
    extras: { insurance: 'Assurance tous risques', driver: 'Conducteur additionnel', delivery: 'Livraison à domicile' },
  },
  en: {
    subject: {
      booking: 'Your Cavale booking is registered',
      appointment: 'Your Cavale appointment request',
      contact: 'We received your message',
    },
    hello: (name) => `Hello ${name},`,
    intro: {
      booking: 'Your booking request is registered. We will get back to you to confirm the key handover.',
      appointment: 'Your appointment request is registered. We will confirm the slot by email shortly.',
      contact: 'Thank you for your message. We will reply as soon as we can.',
    },
    vehicle: 'Vehicle',
    from: 'Pick-up',
    to: 'Return',
    days: 'Duration',
    daysValue: (n) => `${n} day${n > 1 ? 's' : ''}`,
    km: 'Kilometres included',
    total: 'Total',
    deposit: 'Deposit (not charged)',
    slot: 'Requested slot',
    message: 'Your message',
    sign: 'See you on the road,',
    team: 'The Cavale team',
    extras: { insurance: 'Full cover insurance', driver: 'Additional driver', delivery: 'Home delivery' },
  },
};

const euro = (amount, locale) =>
  new Intl.NumberFormat(locale === 'en' ? 'en-GB' : 'fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(amount);
const day = (iso, locale) =>
  new Intl.DateTimeFormat(locale === 'en' ? 'en-GB' : 'fr-FR', { dateStyle: 'full', timeZone: 'UTC' }).format(new Date(iso));
const slot = (iso, locale) =>
  new Intl.DateTimeFormat(locale === 'en' ? 'en-GB' : 'fr-FR', { dateStyle: 'full', timeStyle: 'short' }).format(new Date(iso));

// One table based layout, the only kind mail clients render reliably.
function layout(title, bodyRows) {
  return `<!doctype html><html><body style="margin:0;background:#0E0F12;font-family:Arial,Helvetica,sans-serif;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0E0F12;padding:32px 12px;"><tr><td align="center">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;">
<tr><td style="padding:0 4px 20px;font-size:26px;font-weight:900;letter-spacing:1px;color:#F4F5F7;">CAVALE</td></tr>
<tr><td style="background:#F4F5F7;border-radius:18px;padding:32px 28px;color:#0E0F12;">
<h1 style="margin:0 0 18px;font-size:24px;line-height:1.2;">${esc(title)}</h1>
${bodyRows}
</td></tr>
<tr><td style="padding:18px 4px;font-size:12px;color:#8C92A3;">Cavale, location de véhicules premium. <a href="${SITE}" style="color:#8C92A3;">${SITE.replace(/^https?:\/\//, '')}</a></td></tr>
</table></td></tr></table></body></html>`;
}

const p = (text) => `<p style="margin:0 0 14px;font-size:15px;line-height:1.55;">${text}</p>`;
const table = (rows) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:6px 0 18px;border-top:2px solid #0E0F12;">${rows
    .filter(Boolean)
    .map(
      ([label, value, strong]) =>
        `<tr><td style="padding:10px 0;border-bottom:1px solid #D5D8DF;font-size:13px;color:#555B6B;">${esc(label)}</td><td align="right" style="padding:10px 0;border-bottom:1px solid #D5D8DF;font-size:${strong ? 18 : 14}px;font-weight:${strong ? 900 : 600};">${esc(value)}</td></tr>`,
    )
    .join('')}</table>`;

function detailRows(request, locale) {
  const t = TEXT[locale];
  const q = request.quote;
  return [
    request.vehicle_label && [t.vehicle, request.vehicle_label],
    request.start_date && [t.from, day(request.start_date, locale)],
    request.end_date && [t.to, day(request.end_date, locale)],
    q && [t.days, t.daysValue(q.days)],
    ...(q ? q.extras.map((line) => [t.extras[line.key], euro(line.amount, locale)]) : []),
    q && [t.km, `${q.km} km`],
    q && [t.total, euro(q.total, locale), true],
    q && q.deposit > 0 && [t.deposit, euro(q.deposit, locale)],
    request.appointment_at && [t.slot, slot(request.appointment_at, locale)],
  ];
}

export function customerMail(request) {
  const locale = TEXT[request.locale] ? request.locale : 'fr';
  const t = TEXT[locale];
  const rows = detailRows(request, locale);
  const html = layout(
    t.subject[request.type],
    p(esc(t.hello(request.name))) +
      p(t.intro[request.type]) +
      (rows.some(Boolean) ? table(rows) : '') +
      (request.message ? p(`<strong>${t.message}</strong><br>${esc(request.message).replace(/\n/g, '<br>')}`) : '') +
      p(`${t.sign}<br><strong>${t.team}</strong>`),
  );
  return { to: request.email, subject: t.subject[request.type], html };
}

export function agencyMail(request) {
  const label = { booking: 'Nouvelle réservation', appointment: 'Nouveau rendez-vous', contact: 'Nouveau message' }[request.type];
  const html = layout(
    `${label} : ${request.name}`,
    table([
      ['Nom', request.name],
      ['Email', request.email],
      request.phone && ['Téléphone', request.phone],
      ...detailRows(request, 'fr'),
    ]) + (request.message ? p(`<strong>Message</strong><br>${esc(request.message).replace(/\n/g, '<br>')}`) : ''),
  );
  return { to: AGENCY, subject: `${label} : ${request.name}`, html, replyTo: request.email };
}

// Fire both mails for a new request. Never throws: a mail failure must not lose the request.
// Resolves to true when the customer's mail was really sent.
export async function notify(request) {
  const jobs = [sendMail({ ...customerMail(request), requestId: request.id })];
  if (AGENCY) jobs.push(sendMail({ ...agencyMail(request), requestId: request.id }));
  const [customer] = await Promise.allSettled(jobs);
  return customer.value === 'sent';
}
