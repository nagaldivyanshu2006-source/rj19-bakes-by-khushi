import crypto from 'node:crypto';
import nodemailer from 'nodemailer';
import type { ConfirmedOrder, OrderStatus } from '../src/utils/orderMath.ts';
import { formatInr } from '../src/utils/orderMath.ts';
import {
  buildCustomerDecisionText,
  buildEmailSafeOrderMessage,
  buildOrderSummaryText,
  encodeOrderDecisionPayload,
  formatCleanIndianPhone,
  normalizePublicOrigin,
  resolvePublicSiteBaseUrl,
} from '../src/utils/orderNotification.ts';

export interface ChannelDispatchResult {
  channel: 'whatsapp' | 'email';
  status: 'sent' | 'not_configured' | 'failed' | 'skipped';
  provider?: string;
  detail: string;
}

export interface ServerChannelsSummary {
  emailConfigured: boolean;
  emailProvider?: 'smtp' | 'web3forms' | null;
  whatsappConfigured: boolean;
  whatsappProvider: string | null;
}

export function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function hashPasscode(passcode: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPasscodeHash(passcode: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  const actualBuf = crypto.scryptSync(passcode, salt, 64);
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

export function verifyPlainPasscode(input: string, expected: string): boolean {
  const a = Buffer.from(input, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function signSessionToken(secret: string, ttlMs = 1000 * 60 * 60 * 12): string {
  const exp = Date.now() + ttlMs;
  const payload = Buffer.from(JSON.stringify({ role: 'baker', exp }), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string, secret: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  if (!payload || !sig) return false;
  const expectedSig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  const a = Buffer.from(sig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return decoded.role === 'baker' && typeof decoded.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

export function signOrderDecisionToken(
  orderNumber: string,
  secret: string,
  ttlMs = 1000 * 60 * 60 * 24 * 30
): string {
  const exp = Date.now() + ttlMs;
  const payload = Buffer.from(
    JSON.stringify({ kind: 'order-decision', orderNumber, exp }),
    'utf8'
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  return `ordv1.${payload}.${sig}`;
}

export function verifyStatelessDecisionToken(
  orderNumber: string,
  token: string,
  secret: string
): boolean {
  if (!token || !token.startsWith('ordv1.')) return false;
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  const [, payload, sig] = parts;
  if (!payload || !sig) return false;
  const expectedSig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  const a = Buffer.from(sig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      kind?: string;
      orderNumber?: string;
      exp?: number;
    };
    return (
      decoded.kind === 'order-decision' &&
      decoded.orderNumber === orderNumber &&
      typeof decoded.exp === 'number' &&
      decoded.exp > Date.now()
    );
  } catch {
    return false;
  }
}

export function detectChannelsSummary(env: NodeJS.ProcessEnv = process.env): ServerChannelsSummary {
  const hasSmtp = Boolean(env.SMTP_USER?.trim() && env.SMTP_PASS?.trim());
  const hasWeb3Forms = Boolean(env.WEB3FORMS_ACCESS_KEY?.trim());
  const emailProvider: ServerChannelsSummary['emailProvider'] = hasSmtp
    ? 'smtp'
    : hasWeb3Forms
    ? 'web3forms'
    : null;
  const emailConfigured = emailProvider !== null;
  let whatsappProvider: string | null = null;
  if (env.WHATSAPP_CLOUD_TOKEN?.trim() && env.WHATSAPP_PHONE_NUMBER_ID?.trim()) {
    whatsappProvider = 'meta-cloud';
  } else if (
    env.TWILIO_ACCOUNT_SID?.trim() &&
    env.TWILIO_AUTH_TOKEN?.trim() &&
    env.TWILIO_WHATSAPP_FROM?.trim()
  ) {
    whatsappProvider = 'twilio';
  } else if (env.CALLMEBOT_APIKEY?.trim()) {
    whatsappProvider = 'callmebot';
  }
  return {
    emailConfigured,
    emailProvider,
    whatsappConfigured: whatsappProvider !== null,
    whatsappProvider,
  };
}

function buildServerDecisionLinks(
  order: ConfirmedOrder,
  decisionToken: string,
  siteBaseUrl?: string,
  env: NodeJS.ProcessEnv = process.env
): {
  acceptUrl: string;
  rejectUrl: string;
  cleanBase: string;
  plainAcceptUrl: string;
  plainRejectUrl: string;
} | null {
  const cleanBase =
    normalizePublicOrigin(siteBaseUrl) ?? resolvePublicSiteBaseUrl(undefined, env);
  if (!cleanBase) return null;
  const encOrder = encodeURIComponent(order.orderNumber);
  const encToken = encodeURIComponent(decisionToken);
  const encOrderData = encodeURIComponent(encodeOrderDecisionPayload(order));
  return {
    acceptUrl: `${cleanBase}/?orderDecision=accept&orderNumber=${encOrder}&token=${encToken}&orderData=${encOrderData}`,
    rejectUrl: `${cleanBase}/?orderDecision=reject&orderNumber=${encOrder}&token=${encToken}&orderData=${encOrderData}`,
    cleanBase,
    plainAcceptUrl: `${cleanBase}/?orderDecision=accept&orderNumber=${encOrder}&token=${encToken}`,
    plainRejectUrl: `${cleanBase}/?orderDecision=reject&orderNumber=${encOrder}&token=${encToken}`,
  };
}

function formatServerOrderMessage(
  order: ConfirmedOrder,
  links: { acceptUrl: string; rejectUrl: string } | null
): string {
  const baseText = buildOrderSummaryText(order);
  if (!links) return baseText;
  return [
    baseText,
    '',
    '*Baker Decision Links (Accept / Out-of-Town Reject):*',
    `Accept Order: ${links.acceptUrl}`,
    `Reject (Out of Town): ${links.rejectUrl}`,
  ].join('\n');
}

function formatOwnerOrderEmailHtml(
  order: ConfirmedOrder,
  links: { acceptUrl: string; rejectUrl: string } | null
): string {
  const itemRows = order.items
    .map(
      (item) => `
      <tr>
        <td style="padding:8px 12px;border-bottom:1px solid #eadfd5;">
          <strong>${escapeHtml(item.name)}</strong> (${escapeHtml(item.weight)}) &times; ${item.quantity}
          ${item.inscription ? `<br/><span style="color:#b21236;font-size:12px;">Note: &ldquo;${escapeHtml(item.inscription)}&rdquo;</span>` : ''}
        </td>
        <td style="padding:8px 12px;border-bottom:1px solid #eadfd5;text-align:right;font-weight:bold;">
          ${escapeHtml(formatInr(item.unitPriceInr * item.quantity))}
        </td>
      </tr>`
    )
    .join('');

  const actionsHtml = links
    ? `<div style="margin-top:20px;padding:16px;background:#fff8eb;border:2px solid #feb914;border-radius:12px;">
        <p style="margin:0 0 12px;font-weight:bold;color:#60150d;">Quick Baker Action (Respond Even If Out of Town):</p>
        <a href="${escapeHtml(links.acceptUrl)}" style="display:inline-block;margin-right:10px;padding:10px 18px;background:#1f7c7e;color:#ffffff;text-decoration:none;border-radius:999px;font-weight:bold;font-size:13px;">Accept Order</a>
        <a href="${escapeHtml(links.rejectUrl)}" style="display:inline-block;padding:10px 18px;background:#b21236;color:#ffffff;text-decoration:none;border-radius:999px;font-weight:bold;font-size:13px;">Reject (Out of Town)</a>
      </div>`
    : '';

  return `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#efefe3;padding:24px;border-radius:16px;color:#60150d;">
      <h2 style="margin:0 0 4px;color:#b21236;">New Order Request #${escapeHtml(order.orderNumber)}</h2>
      <p style="margin:0 0 16px;font-size:13px;color:#60150d;">Received ${escapeHtml(order.createdAt)}</p>
      <div style="background:#ffffff;padding:16px;border-radius:12px;border:1px solid #eadfd5;">
        <p style="margin:4px 0;"><strong>Customer:</strong> ${escapeHtml(order.customer.customerName)}</p>
        <p style="margin:4px 0;"><strong>Phone:</strong> ${escapeHtml(order.customer.phone)}</p>
        ${order.customer.email ? `<p style="margin:4px 0;"><strong>Email:</strong> ${escapeHtml(order.customer.email)}</p>` : ''}
        <p style="margin:4px 0;"><strong>Occasion Date:</strong> ${escapeHtml(order.customer.occasionDate)}</p>
        <p style="margin:4px 0;"><strong>Fulfillment:</strong> ${escapeHtml(order.customer.fulfillment)}</p>
        ${order.customer.address ? `<p style="margin:4px 0;"><strong>Address:</strong> ${escapeHtml(order.customer.address)}</p>` : ''}
        ${order.customer.notes ? `<p style="margin:4px 0;"><strong>Special Notes:</strong> ${escapeHtml(order.customer.notes)}</p>` : ''}
      </div>
      <table style="width:100%;margin-top:16px;background:#ffffff;border-collapse:collapse;border-radius:12px;overflow:hidden;">
        ${itemRows}
        <tr>
          <td style="padding:10px 12px;font-weight:bold;color:#b21236;">Total Payable</td>
          <td style="padding:10px 12px;text-align:right;font-weight:bold;color:#b21236;font-size:16px;">${escapeHtml(formatInr(order.totalInr))}</td>
        </tr>
      </table>
      ${actionsHtml}
    </div>`;
}

async function sendSmtpEmail(
  to: string,
  subject: string,
  text: string,
  html: string,
  env: NodeJS.ProcessEnv = process.env
): Promise<ChannelDispatchResult> {
  const user = env.SMTP_USER?.trim();
  const pass = env.SMTP_PASS?.trim();
  if (!user || !pass) {
    return {
      channel: 'email',
      status: 'not_configured',
      detail: 'Use the Email button below to send this update directly to the customer.',
    };
  }

  const host = env.SMTP_HOST?.trim() || 'smtp.gmail.com';
  const port = Number(env.SMTP_PORT) || 465;

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });
    await transporter.sendMail({
      from: env.SMTP_FROM?.trim() || `"RJ19 Bakes Orders" <${user}>`,
      to,
      subject,
      text,
      html,
    });
    return {
      channel: 'email',
      status: 'sent',
      provider: 'smtp',
      detail: `Email automatically sent to ${to}.`,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'SMTP send failed';
    return {
      channel: 'email',
      status: 'failed',
      provider: 'smtp',
      detail: message,
    };
  }
}

async function sendWeb3FormsEmail(
  ownerEmail: string,
  subject: string,
  text: string,
  order: ConfirmedOrder,
  env: NodeJS.ProcessEnv = process.env
): Promise<ChannelDispatchResult> {
  const accessKey = env.WEB3FORMS_ACCESS_KEY?.trim();
  if (!accessKey) {
    return {
      channel: 'email',
      status: 'not_configured',
      detail: 'Web3Forms access key is not configured.',
    };
  }

  try {
    const customerEmail = order.customer.email?.trim();
    const response = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'User-Agent': 'RJ19Bakes-OrderMailer/1.0',
      },
      body: JSON.stringify({
        access_key: accessKey,
        subject,
        from_name: 'RJ19 Bakes Online Orders',
        name: order.customer.customerName,
        email: customerEmail || 'orders@rj19bakes.in',
        ...(customerEmail ? { replyto: customerEmail } : {}),
        message: text,
      }),
    });

    const payload = (await response.json().catch(() => null)) as {
      success?: boolean;
      message?: string;
    } | null;

    if (!response.ok || payload?.success === false) {
      return {
        channel: 'email',
        status: 'failed',
        provider: 'web3forms',
        detail:
          payload?.message ||
          `Server Web3Forms check returned status ${response.status}; browser submission attempted.`,
      };
    }

    return {
      channel: 'email',
      status: 'sent',
      provider: 'web3forms',
      detail: `Order email automatically sent to ${ownerEmail} via Web3Forms.`,
    };
  } catch (err) {
    return {
      channel: 'email',
      status: 'failed',
      provider: 'web3forms',
      detail: err instanceof Error ? err.message : 'Web3Forms request failed',
    };
  }
}

async function sendWhatsAppMessage(
  recipientPhone: string,
  message: string,
  allowCallMeBot: boolean,
  env: NodeJS.ProcessEnv = process.env
): Promise<ChannelDispatchResult> {
  const cleanRecipient = formatCleanIndianPhone(recipientPhone);
  if (!cleanRecipient) {
    return {
      channel: 'whatsapp',
      status: 'skipped',
      detail: 'No valid WhatsApp recipient number.',
    };
  }

  const cloudToken = env.WHATSAPP_CLOUD_TOKEN?.trim();
  const cloudPhoneId = env.WHATSAPP_PHONE_NUMBER_ID?.trim();
  if (cloudToken && cloudPhoneId) {
    try {
      const response = await fetch(
        `https://graph.facebook.com/v21.0/${encodeURIComponent(cloudPhoneId)}/messages`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${cloudToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            messaging_product: 'whatsapp',
            to: cleanRecipient,
            type: 'text',
            text: { body: message },
          }),
        }
      );
      if (!response.ok) {
        const body = await response.text();
        return {
          channel: 'whatsapp',
          status: 'failed',
          provider: 'meta-cloud',
          detail: `Meta WhatsApp API error (${response.status}): ${body.slice(0, 140)}`,
        };
      }
      return {
        channel: 'whatsapp',
        status: 'sent',
        provider: 'meta-cloud',
        detail: `WhatsApp message automatically sent to +${cleanRecipient}.`,
      };
    } catch (err) {
      return {
        channel: 'whatsapp',
        status: 'failed',
        provider: 'meta-cloud',
        detail: err instanceof Error ? err.message : 'Meta WhatsApp request failed',
      };
    }
  }

  const twilioSid = env.TWILIO_ACCOUNT_SID?.trim();
  const twilioToken = env.TWILIO_AUTH_TOKEN?.trim();
  const twilioFrom = env.TWILIO_WHATSAPP_FROM?.trim();
  if (twilioSid && twilioToken && twilioFrom) {
    try {
      const fromNormalized = twilioFrom.startsWith('whatsapp:')
        ? twilioFrom
        : `whatsapp:${twilioFrom}`;
      const toNormalized = `whatsapp:+${cleanRecipient}`;
      const form = new URLSearchParams({
        From: fromNormalized,
        To: toNormalized,
        Body: message,
      });
      const authHeader = Buffer.from(`${twilioSid}:${twilioToken}`, 'utf8').toString('base64');
      const response = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(twilioSid)}/Messages.json`,
        {
          method: 'POST',
          headers: {
            Authorization: `Basic ${authHeader}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: form.toString(),
        }
      );
      if (!response.ok) {
        const body = await response.text();
        return {
          channel: 'whatsapp',
          status: 'failed',
          provider: 'twilio',
          detail: `Twilio WhatsApp error (${response.status}): ${body.slice(0, 140)}`,
        };
      }
      return {
        channel: 'whatsapp',
        status: 'sent',
        provider: 'twilio',
        detail: `WhatsApp message automatically sent to +${cleanRecipient}.`,
      };
    } catch (err) {
      return {
        channel: 'whatsapp',
        status: 'failed',
        provider: 'twilio',
        detail: err instanceof Error ? err.message : 'Twilio request failed',
      };
    }
  }

  const callMeBotKey = env.CALLMEBOT_APIKEY?.trim();
  if (allowCallMeBot && callMeBotKey) {
    const callMeBotPhone = formatCleanIndianPhone(
      env.CALLMEBOT_PHONE?.trim() || cleanRecipient
    );
    try {
      const url = `https://api.callmebot.com/whatsapp.php?phone=${encodeURIComponent(
        callMeBotPhone
      )}&text=${encodeURIComponent(message)}&apikey=${encodeURIComponent(callMeBotKey)}`;
      const response = await fetch(url);
      if (!response.ok) {
        return {
          channel: 'whatsapp',
          status: 'failed',
          provider: 'callmebot',
          detail: `CallMeBot returned status ${response.status}.`,
        };
      }
      return {
        channel: 'whatsapp',
        status: 'sent',
        provider: 'callmebot',
        detail: `WhatsApp message automatically sent to +${callMeBotPhone}.`,
      };
    } catch (err) {
      return {
        channel: 'whatsapp',
        status: 'failed',
        provider: 'callmebot',
        detail: err instanceof Error ? err.message : 'CallMeBot request failed',
      };
    }
  }

  return {
    channel: 'whatsapp',
    status: 'not_configured',
    detail: 'Use the WhatsApp button below to send this message directly.',
  };
}

export async function dispatchNewOrderNotifications(
  order: ConfirmedOrder,
  decisionToken: string,
  siteBaseUrl?: string,
  env: NodeJS.ProcessEnv = process.env
): Promise<{ whatsapp: ChannelDispatchResult; email: ChannelDispatchResult }> {
  const ownerEmail = env.OWNER_EMAIL?.trim() || 'rj19bakes@gmail.com';
  const ownerPhone = env.OWNER_WHATSAPP_NUMBER?.trim() || '916376660957';
  const links = buildServerDecisionLinks(order, decisionToken, siteBaseUrl, env);

  const whatsappText = formatServerOrderMessage(order, links);
  const emailSubject = `New Order #${order.orderNumber} from ${order.customer.customerName} (${order.customer.occasionDate}) - RJ19 Bakes`;
  const emailText = whatsappText.replace(/\*/g, '');
  const web3FormsText = links
    ? [
        buildEmailSafeOrderMessage(order, links.cleanBase),
        '',
        `Accept Order: ${links.acceptUrl}`,
        `Reject (Out of Town): ${links.rejectUrl}`,
      ].join('\n')
    : buildEmailSafeOrderMessage(order);
  const emailHtml = formatOwnerOrderEmailHtml(order, links);

  const hasSmtp = Boolean(env.SMTP_USER?.trim() && env.SMTP_PASS?.trim());
  const hasWeb3Forms = Boolean(env.WEB3FORMS_ACCESS_KEY?.trim());

  const emailPromise = hasSmtp
    ? sendSmtpEmail(ownerEmail, emailSubject, emailText, emailHtml, env)
    : hasWeb3Forms
    ? sendWeb3FormsEmail(ownerEmail, emailSubject, web3FormsText, order, env)
    : sendSmtpEmail(ownerEmail, emailSubject, emailText, emailHtml, env);

  const [whatsapp, email] = await Promise.all([
    sendWhatsAppMessage(ownerPhone, whatsappText, true, env),
    emailPromise,
  ]);

  return { whatsapp, email };
}

export async function dispatchCustomerDecisionNotifications(
  order: ConfirmedOrder,
  decision: Extract<OrderStatus, 'Accepted' | 'Rejected'>,
  reason?: string,
  env: NodeJS.ProcessEnv = process.env
): Promise<{ whatsapp: ChannelDispatchResult; email: ChannelDispatchResult }> {
  const message = buildCustomerDecisionText(order, decision, reason);
  const emailPromise: Promise<ChannelDispatchResult> = order.customer.email?.trim()
    ? sendSmtpEmail(
        order.customer.email.trim(),
        decision === 'Accepted'
          ? `Order #${order.orderNumber} Accepted! - RJ19 Bakes`
          : `Update on Your Order #${order.orderNumber} - RJ19 Bakes`,
        message,
        `<div style="font-family:Arial,sans-serif;max-width:560px;padding:20px;background:#efefe3;border-radius:14px;color:#60150d;">
          <h2 style="color:#b21236;margin-top:0;">${
            decision === 'Accepted' ? 'Order Accepted!' : 'Order Update from RJ19 Bakes'
          }</h2>
          <p style="white-space:pre-line;line-height:1.5;">${escapeHtml(message)}</p>
        </div>`,
        env
      )
    : Promise.resolve({
        channel: 'email',
        status: 'skipped',
        detail: 'Customer did not provide an email address.',
      });

  const whatsappPromise = sendWhatsAppMessage(order.customer.phone, message, false, env);
  const [whatsapp, email] = await Promise.all([whatsappPromise, emailPromise]);
  return { whatsapp, email };
}
