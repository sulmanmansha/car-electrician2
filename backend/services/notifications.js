import dns from 'node:dns';
import nodemailer from 'nodemailer';
import { sendNotification, setVapidDetails } from 'web-push';

// Some networks advertise an IPv6 address for Gmail but cannot actually route to
// it. Prefer IPv4 so nodemailer never stalls on an unreachable AAAA record.
dns.setDefaultResultOrder?.('ipv4first');

/**
 * Central notification service.
 *
 * Two independent channels are supported:
 *  1. SMTP email to the configured admin inbox (nodemailer).
 *  2. Browser Web Push to subscribed devices (web-push + service worker).
 *
 * Both are optional: missing configuration only disables that channel, it never
 * blocks an appointment or complaint from being stored.
 */

const adminEmail = process.env.ADMIN_EMAIL?.trim();
const smtpHost = process.env.SMTP_HOST?.trim();
const smtpPort = Number(process.env.SMTP_PORT || 587);
const smtpUser = process.env.SMTP_USER?.trim();
const smtpPass = process.env.SMTP_PASS;
const smtpFrom = process.env.SMTP_FROM?.trim();

const vapidPublicKey = process.env.VAPID_PUBLIC_KEY?.trim();
const vapidPrivateKey = process.env.VAPID_PRIVATE_KEY?.trim();
const vapidSubject =
  process.env.VAPID_SUBJECT?.trim() || (adminEmail ? `mailto:${adminEmail}` : 'mailto:admin@localhost');

/** In-memory push subscriptions. Replace with a DB collection for multi-instance deployments. */
const subscriptions = new Set();

let transporter;
let transporterInitialised = false;

if (smtpHost && smtpPort && smtpUser && smtpPass && adminEmail) {
  transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpPort === 465,
    auth: { user: smtpUser, pass: smtpPass },
    family: 4,
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 15000,
  });
  transporterInitialised = true;
  console.log('[notifications] SMTP email alerts enabled.');
} else {
  console.warn('[notifications] SMTP not configured — admin email alerts disabled.');
}

if (vapidPublicKey && vapidPrivateKey) {
  try {
    setVapidDetails(vapidSubject, vapidPublicKey, vapidPrivateKey);
  } catch (error) {
    console.warn(`[notifications] Invalid VAPID keys — web push disabled: ${error.message}`);
  }
} else {
  console.warn('[notifications] VAPID keys missing — web push disabled.');
}

export function isEmailConfigured() {
  return transporterInitialised;
}

export function isPushConfigured() {
  return Boolean(vapidPublicKey && vapidPrivateKey);
}

export function getVapidPublicKey() {
  return vapidPublicKey || null;
}

export function getSubscriptionCount() {
  return subscriptions.size;
}

export function addSubscription(subscription) {
  if (!subscription?.endpoint) return false;
  subscriptions.add({
    endpoint: subscription.endpoint,
    keys: {
      p256dh: subscription.keys?.p256dh,
      auth: subscription.keys?.auth,
    },
  });
  return true;
}

export function removeSubscription(endpoint) {
  if (!endpoint) return false;
  for (const subscription of subscriptions) {
    if (subscription.endpoint === endpoint) {
      subscriptions.delete(subscription);
      return true;
    }
  }
  return false;
}

const escapeHtml = (value) =>
  String(value ?? '—')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const display = (value) => (value === undefined || value === null || value === '' ? '—' : String(value));

function buildMessage(type, record) {
  const isAppointment = type === 'appointment';
  const name = display(record.fullName || record.name);
  const phone = display(record.phone || record.contactNumber);
  const car = `${display(record.carBrand)} ${display(record.carModel)}`.trim();
  const date = display(
    isAppointment
      ? record.preferredDate || record.date
      : record.complaintDate || record.date,
  );
  const description = display(
    isAppointment
      ? record.problemDescription || record.description || record.notes
      : record.complaintDescription || record.description || record.message,
  );
  const label = isAppointment ? 'New appointment request' : 'New complaint received';
  const service = isAppointment ? `\nService: ${display(record.service)}` : '';

  const text = [
    `${label} — VoltEdge Auto`,
    '',
    `Name: ${name}`,
    `Phone: ${phone}`,
    `Car: ${car}`,
    `Date: ${date}`,
    service ? service.trim() : null,
    `${isAppointment ? 'Problem' : 'Details'}: ${description}`,
    `Submitted: ${display(record.createdAt)}`,
  ]
    .filter(Boolean)
    .join('\n');

  const html = `
    <div style="font-family:Arial,sans-serif;background:#151515;padding:32px;color:#f5f5f5;">
      <div style="max-width:560px;margin:auto;border:1px solid #252525;background:#1b1b1b;padding:28px;">
        <p style="color:#e86b25;font-size:12px;letter-spacing:3px;font-weight:bold;margin:0 0 8px;">VOLTEDGE AUTO</p>
        <h1 style="font-size:24px;margin:0 0 20px;">${escapeHtml(label)}</h1>
        <table style="width:100%;font-size:14px;line-height:1.9;">
          <tr><td style="color:#a5a5a5;">Name</td><td style="color:#f5f5f5;">${escapeHtml(name)}</td></tr>
          <tr><td style="color:#a5a5a5;">Phone</td><td style="color:#f5f5f5;">${escapeHtml(phone)}</td></tr>
          <tr><td style="color:#a5a5a5;">Car</td><td style="color:#f5f5f5;">${escapeHtml(car)}</td></tr>
          <tr><td style="color:#a5a5a5;">Date</td><td style="color:#f5f5f5;">${escapeHtml(date)}</td></tr>
          ${isAppointment ? `<tr><td style="color:#a5a5a5;">Service</td><td style="color:#f5f5f5;">${escapeHtml(record.service)}</td></tr>` : ''}
          <tr><td style="color:#a5a5a5;">${isAppointment ? 'Problem' : 'Details'}</td><td style="color:#f5f5f5;">${escapeHtml(description)}</td></tr>
        </table>
        <p style="color:#a5a5a5;font-size:12px;margin:24px 0 0;">Sign in to the admin dashboard to review this request.</p>
      </div>
    </div>`;

  return {
    subject: `${label}: ${name} — VoltEdge Auto`,
    text,
    html,
    pushTitle: label,
    pushBody: `${name} • ${car} • ${phone}`,
    tag: `${type}-${record._id || Date.now()}`,
  };
}

export async function sendAdminEmail(type, record) {
  if (!transporterInitialised) return false;
  const { subject, text, html } = buildMessage(type, record);
  try {
    await transporter.sendMail({
      from: smtpFrom || `"VoltEdge Auto" <${smtpUser}>`,
      to: adminEmail,
      subject,
      text,
      html,
    });
    console.log(`[notifications] Admin email sent (${type}).`);
    return true;
  } catch (error) {
    console.warn(`[notifications] Admin email failed: ${error.message}`);
    return false;
  }
}

export async function sendAdminPush(type, record) {
  if (!isPushConfigured() || subscriptions.size === 0) return 0;
  const { pushTitle, pushBody, tag } = buildMessage(type, record);
  const payload = JSON.stringify({
    title: pushTitle,
    body: pushBody,
    tag,
    type,
    url: '/admin',
  });

  const results = await Promise.allSettled(
    [...subscriptions].map(async (subscription) => {
      try {
        await sendNotification(subscription, payload, { TTL: 120 });
      } catch (error) {
        const status = error.statusCode;
        if (status === 404 || status === 410) {
          subscriptions.delete(subscription);
          console.warn('[notifications] Removed an expired push subscription.');
        } else {
          console.warn(`[notifications] Push delivery failed: ${error.message}`);
        }
      }
    }),
  );

  return results.filter((result) => result.status === 'fulfilled').length;
}

/**
 * Email the customer their reference and full details immediately after submission.
 * Only used when an optional email was provided in the booking/complaint form.
 */
export async function sendTicketEmail(type, record) {
  if (!transporterInitialised || !record?.contactEmail) return false;

  const isAppointment = type === 'appointment';
  const label = isAppointment ? 'Appointment' : 'Complaint';
  const name = display(record.fullName || record.name);
  const trackingId = display(record.trackingId);
  const car = `${display(record.carBrand)} ${display(record.carModel)}`.trim();
  const date = display(
    isAppointment
      ? record.preferredDate || record.date
      : record.complaintDate || record.date,
  );
  const description = display(
    isAppointment
      ? record.problemDescription || record.description || record.notes
      : record.complaintDescription || record.description || record.message,
  );
  const origin = (process.env.CLIENT_URL || 'http://localhost:5173').split(',')[0].trim();
  const trackUrl = `${origin}/track?ref=${encodeURIComponent(trackingId)}&type=${type}`;

  const text = [
    `Thanks for contacting VoltEdge Auto, ${name}.`,
    '',
    `Your ${label.toLowerCase()} has been logged.`,
    `Reference: ${trackingId}`,
    '',
    'Details we received:',
    `Car: ${car}`,
    `Date: ${date}`,
    isAppointment ? `Service: ${display(record.service)}` : null,
    `${isAppointment ? 'Problem' : 'Details'}: ${description}`,
    '',
    `Track your status: ${trackUrl}`,
    'You will receive email updates whenever the status changes.',
  ]
    .filter(Boolean)
    .join('\n');

  const html = `
    <div style="font-family:Arial,sans-serif;background:#151515;padding:32px;color:#f5f5f5;">
      <div style="max-width:560px;margin:auto;border:1px solid #252525;background:#1b1b1b;padding:28px;">
        <p style="color:#e86b25;font-size:12px;letter-spacing:3px;font-weight:bold;margin:0 0 8px;">VOLTEDGE AUTO</p>
        <h1 style="font-size:24px;margin:0 0 6px;">Your ${label} is logged</h1>
        <p style="color:#a5a5a5;font-size:13px;margin:0 0 24px;">Keep this reference safe for future tracking.</p>
        <div style="border:1px solid rgba(232,107,37,0.45);border-left:3px solid #e86b25;background:rgba(232,107,37,0.08);padding:14px 18px;margin-bottom:22px;">
          <p style="color:#a5a5a5;font-size:11px;letter-spacing:2px;margin:0 0 4px;">REFERENCE NUMBER</p>
          <p style="color:#e86b25;font-size:22px;font-weight:bold;letter-spacing:2px;margin:0;">${escapeHtml(trackingId)}</p>
        </div>
        <table style="width:100%;font-size:14px;line-height:1.9;">
          <tr><td style="color:#a5a5a5;">Car</td><td style="color:#f5f5f5;">${escapeHtml(car)}</td></tr>
          <tr><td style="color:#a5a5a5;">Date</td><td style="color:#f5f5f5;">${escapeHtml(date)}</td></tr>
          ${isAppointment ? `<tr><td style="color:#a5a5a5;">Service</td><td style="color:#f5f5f5;">${escapeHtml(record.service)}</td></tr>` : ''}
          <tr><td style="color:#a5a5a5;">${isAppointment ? 'Problem' : 'Details'}</td><td style="color:#f5f5f5;">${escapeHtml(description)}</td></tr>
        </table>
        <a href="${escapeHtml(trackUrl)}" style="display:inline-block;margin-top:24px;background:#e86b25;color:#fff;text-decoration:none;padding:12px 22px;font-weight:bold;font-size:14px;">Track your ${label.toLowerCase()}</a>
        <p style="color:#a5a5a5;font-size:12px;margin:22px 0 0;">Status updates will keep coming to this email address. You can also track with your reference and the phone number you provided.</p>
      </div>
    </div>`;

  try {
    await transporter.sendMail({
      from: smtpFrom || `"VoltEdge Auto" <${smtpUser}>`,
      to: record.contactEmail,
      subject: `Your ${label.toLowerCase()} reference: ${trackingId} — VoltEdge Auto`,
      text,
      html,
    });
    console.log(`[notifications] Ticket email sent to customer (${type}).`);
    return true;
  } catch (error) {
    console.warn(`[notifications] Ticket email failed: ${error.message}`);
    return false;
  }
}

/**
 * Fire-and-forget: never delay the HTTP response to the customer.
 * All channels are attempted independently, so one failing cannot cancel the others.
 */
export function notifyNewRequest(type, record) {
  const channels = [sendAdminEmail(type, record), sendAdminPush(type, record)];
  if (record?.contactEmail) channels.push(sendTicketEmail(type, record));
  Promise.allSettled(channels);
}

/** Email the customer when an admin moves their request to a new status. */
export async function sendStatusEmail(type, record, previousStatus) {
  if (!transporterInitialised || !record?.contactEmail) return false;

  const isAppointment = type === 'appointment';
  const label = isAppointment ? 'Appointment' : 'Complaint';
  const status = display(record.status);
  const previous = display(previousStatus);
  const trackingId = display(record.trackingId);
  const note = display(record.statusHistory?.[record.statusHistory.length - 1]?.note);
  const origin = (process.env.CLIENT_URL || 'http://localhost:5173').split(',')[0].trim();
  const trackUrl = `${origin}/track?ref=${encodeURIComponent(trackingId)}&type=${type}`;

  const text = [
    `${label} status updated — VoltEdge Auto`,
    '',
    `Reference: ${trackingId}`,
    `Status: ${previous} → ${status}`,
    note !== '—' ? `Note: ${note}` : null,
    '',
    `Track it here: ${trackUrl}`,
  ]
    .filter(Boolean)
    .join('\n');

  const html = `
    <div style="font-family:Arial,sans-serif;background:#151515;padding:32px;color:#f5f5f5;">
      <div style="max-width:560px;margin:auto;border:1px solid #252525;background:#1b1b1b;padding:28px;">
        <p style="color:#e86b25;font-size:12px;letter-spacing:3px;font-weight:bold;margin:0 0 8px;">VOLTEDGE AUTO</p>
        <h1 style="font-size:24px;margin:0 0 4px;">${label} status updated</h1>
        <p style="color:#a5a5a5;font-size:13px;margin:0 0 24px;">Reference ${escapeHtml(trackingId)}</p>
        <div style="border-left:3px solid #e86b25;padding:4px 0 4px 16px;margin-bottom:20px;">
          <p style="font-size:15px;margin:0;">${escapeHtml(previous)} <span style="color:#e86b25;">→</span> <strong>${escapeHtml(status)}</strong></p>
          ${note !== '—' ? `<p style="color:#a5a5a5;font-size:13px;margin:6px 0 0;">${escapeHtml(note)}</p>` : ''}
        </div>
        <a href="${escapeHtml(trackUrl)}" style="display:inline-block;background:#e86b25;color:#fff;text-decoration:none;padding:12px 22px;font-weight:bold;font-size:14px;">Track your ${label.toLowerCase()}</a>
      </div>
    </div>`;

  try {
    await transporter.sendMail({
      from: smtpFrom || `"VoltEdge Auto" <${smtpUser}>`,
      to: record.contactEmail,
      subject: `${label} ${status}: ${trackingId} — VoltEdge Auto`,
      text,
      html,
    });
    console.log(`[notifications] Status email sent to customer (${type}).`);
    return true;
  } catch (error) {
    console.warn(`[notifications] Status email failed: ${error.message}`);
    return false;
  }
}

export function notifyStatusChange(type, record, previousStatus) {
  if (!record?.contactEmail) return;
  Promise.allSettled([sendStatusEmail(type, record, previousStatus)]);
}
