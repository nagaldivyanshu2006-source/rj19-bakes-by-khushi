import type { WeightOption } from '../data/products.ts';
import { formatInr, type ConfirmedOrder } from './orderMath.ts';

export interface BakerAvailability {
  isOutOfTown: boolean;
  returnDate: string;
  awayMessage: string;
}

export const DEFAULT_BAKER_AVAILABILITY: BakerAvailability = {
  isOutOfTown: false,
  returnDate: '',
  awayMessage:
    'I am currently out of town and unable to bake right now. Custom pre-orders will be confirmed once I am back in Palanpur, Surat.',
};

export const REJECTION_REASONS = [
  'Out of town on the requested occasion date',
  'Baking slots are fully booked for this date',
  'Custom design requires extra preparation lead time',
] as const;

const VALID_WEIGHT_OPTIONS = new Set<WeightOption>([
  '250g Bento',
  '0.5 kg',
  '1 kg',
  '1.5 kg',
  '2 kg',
  'Box of 4',
  'Box of 6',
  'Single Roll',
  '300g Packet',
  '500g Packet',
  '1kg Pack',
]);

export function formatCleanIndianPhone(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  if (digits.length === 10) {
    return `91${digits}`;
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return `91${digits.slice(1)}`;
  }
  return digits;
}

export function isPrivatePreviewHost(hostname: string): boolean {
  const clean = hostname.trim().toLowerCase().split(':')[0];
  if (!clean) return false;
  return clean.endsWith('.run.app') || clean.endsWith('.google.com');
}

export function normalizePublicOrigin(rawUrl?: string | null): string | undefined {
  if (!rawUrl) return undefined;
  const trimmed = rawUrl.trim();
  if (!trimmed) return undefined;
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withProtocol);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return undefined;
    }
    if (isPrivatePreviewHost(parsed.hostname)) {
      return undefined;
    }
    return parsed.origin;
  } catch {
    return undefined;
  }
}

export function resolvePublicSiteBaseUrl(
  candidateOrigin?: string,
  env: Record<string, string | undefined> = typeof process !== 'undefined' ? process.env : {}
): string | undefined {
  const isVercel = Boolean(env.VERCEL);
  const rawAppUrl = env.APP_URL?.trim();
  const isLocalAppUrl =
    Boolean(rawAppUrl) &&
    /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(rawAppUrl!);

  const orderedCandidates = [
    env.PUBLIC_SITE_URL,
    env.VITE_PUBLIC_SITE_URL,
    ...(isVercel && isLocalAppUrl ? [] : [rawAppUrl]),
    env.VERCEL_PROJECT_PRODUCTION_URL,
    env.VERCEL_URL,
    candidateOrigin,
  ];

  for (const item of orderedCandidates) {
    const normalized = normalizePublicOrigin(item);
    if (normalized) return normalized;
  }
  return undefined;
}

export function resolveClientSiteBaseUrl(): string | undefined {
  const configuredPublicUrl =
    typeof import.meta !== 'undefined' &&
    import.meta.env &&
    typeof import.meta.env.VITE_PUBLIC_SITE_URL === 'string'
      ? import.meta.env.VITE_PUBLIC_SITE_URL
      : undefined;

  const browserHref = typeof window !== 'undefined' ? window.location.href : undefined;
  return normalizePublicOrigin(configuredPublicUrl) ?? normalizePublicOrigin(browserHref);
}

interface CompactOrderPayload {
  n: string;
  c: string;
  p: string;
  e?: string;
  d: string;
  f: 'Home Pickup' | 'Local Delivery';
  a: string;
  no: string;
  t: number;
  i: string[];
}

function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let idx = 0; idx < bytes.length; idx++) {
    binary += String.fromCharCode(bytes[idx]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(encoded: string): string {
  const padded = encoded.replace(/-/g, '+').replace(/_/g, '/');
  const mod = padded.length % 4;
  const normalized = mod === 0 ? padded : padded + '='.repeat(4 - mod);
  const binary = atob(normalized);
  const bytes = new Uint8Array(binary.length);
  for (let idx = 0; idx < binary.length; idx++) {
    bytes[idx] = binary.charCodeAt(idx);
  }
  return new TextDecoder().decode(bytes);
}

function parseCompactItemLabel(label: string): {
  name: string;
  weight: WeightOption;
  quantity: number;
  inscription: string;
} {
  let working = label.trim();
  let inscription = '';
  const inscriptionMatch = working.match(/\s\[([^\]]+)\]$/);
  if (inscriptionMatch) {
    inscription = inscriptionMatch[1].trim();
    working = working.slice(0, inscriptionMatch.index).trim();
  }

  let quantity = 1;
  const qtyMatch = working.match(/\sx(\d+)$/i);
  if (qtyMatch) {
    const parsedQty = Number.parseInt(qtyMatch[1], 10);
    if (Number.isFinite(parsedQty) && parsedQty >= 1) {
      quantity = parsedQty;
    }
    working = working.slice(0, qtyMatch.index).trim();
  }

  let weight: WeightOption = '0.5 kg';
  const weightMatch = working.match(/\s\(([^)]+)\)$/);
  if (weightMatch) {
    const rawWeight = weightMatch[1].trim() as WeightOption;
    if (VALID_WEIGHT_OPTIONS.has(rawWeight)) {
      weight = rawWeight;
      working = working.slice(0, weightMatch.index).trim();
    }
  }

  return {
    name: working || label,
    weight,
    quantity,
    inscription,
  };
}

export function encodeOrderDecisionPayload(order: ConfirmedOrder): string {
  const payload: CompactOrderPayload = {
    n: order.orderNumber,
    c: order.customer.customerName,
    p: order.customer.phone,
    ...(order.customer.email ? { e: order.customer.email } : {}),
    d: order.customer.occasionDate,
    f: order.customer.fulfillment,
    a: order.customer.address,
    no: order.customer.notes,
    t: order.totalInr,
    i: order.items.map(
      (item) =>
        `${item.name} (${item.weight}) x${item.quantity}${item.inscription ? ` [${item.inscription}]` : ''}`
    ),
  };
  return toBase64Url(JSON.stringify(payload));
}

export function decodeOrderDecisionPayload(encoded: string): ConfirmedOrder | null {
  try {
    if (!encoded || encoded.length > 4000) return null;
    const parsed = JSON.parse(fromBase64Url(encoded)) as Partial<CompactOrderPayload>;
    if (!parsed || typeof parsed.n !== 'string' || typeof parsed.c !== 'string') {
      return null;
    }
    const itemsList = Array.isArray(parsed.i) ? parsed.i : [];
    const total = typeof parsed.t === 'number' && Number.isFinite(parsed.t) ? parsed.t : 0;

    return {
      orderNumber: parsed.n,
      createdAt: new Date().toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
      items: itemsList.map((label, idx) => {
        const parsedItem = parseCompactItemLabel(String(label));
        return {
          key: `shared-${idx}`,
          productId: 'custom-shared',
          name: parsedItem.name,
          image: '/images/WhatsApp_Image_2026-12-07_at_11.59.14_AM_53e6f24c.jpeg',
          weight: parsedItem.weight,
          inscription: parsedItem.inscription,
          unitPriceInr: idx === 0 ? Math.round(total / parsedItem.quantity) : 0,
          quantity: parsedItem.quantity,
        };
      }),
      subtotalInr: total,
      deliveryFeeInr: 0,
      totalInr: total,
      customer: {
        customerName: parsed.c,
        phone: typeof parsed.p === 'string' ? parsed.p : '',
        email: typeof parsed.e === 'string' ? parsed.e : undefined,
        occasionDate: typeof parsed.d === 'string' ? parsed.d : '',
        fulfillment: parsed.f === 'Local Delivery' ? 'Local Delivery' : 'Home Pickup',
        address: typeof parsed.a === 'string' ? parsed.a : '',
        notes: typeof parsed.no === 'string' ? parsed.no : '',
      },
      status: 'Pending',
    };
  } catch {
    return null;
  }
}

export function buildDecisionUrls(
  order: ConfirmedOrder,
  siteBaseUrl?: string
): { acceptUrl: string; rejectUrl: string } | null {
  const cleanBase = normalizePublicOrigin(siteBaseUrl);
  if (!cleanBase) return null;
  const payload = encodeOrderDecisionPayload(order);
  const encOrder = encodeURIComponent(order.orderNumber);
  return {
    acceptUrl: `${cleanBase}/?orderDecision=accept&orderNumber=${encOrder}&orderData=${payload}`,
    rejectUrl: `${cleanBase}/?orderDecision=reject&orderNumber=${encOrder}&orderData=${payload}`,
  };
}

export function buildOrderSummaryText(
  order: ConfirmedOrder,
  siteBaseUrl?: string
): string {
  const itemLines = order.items
    .map(
      (item, idx) =>
        `${idx + 1}. ${item.name} (${item.weight}) x ${item.quantity} = ${formatInr(
          item.unitPriceInr * item.quantity
        )}${item.inscription ? ` | Message: "${item.inscription}"` : ''}`
    )
    .join('\n');

  const lines = [
    `*NEW ORDER REQUEST - RJ19 BAKES*`,
    `Order #: ${order.orderNumber}`,
    `Customer: ${order.customer.customerName}`,
    `Phone: ${order.customer.phone}`,
    ...(order.customer.email ? [`Email: ${order.customer.email}`] : []),
    `Occasion Date: ${order.customer.occasionDate}`,
    `Fulfillment: ${order.customer.fulfillment}`,
    ...(order.customer.fulfillment === 'Local Delivery' && order.customer.address
      ? [`Address: ${order.customer.address}`]
      : []),
    ...(order.customer.notes ? [`Special Notes: ${order.customer.notes}`] : []),
    ``,
    `*Order Items:*`,
    itemLines,
    ``,
    `Subtotal: ${formatInr(order.subtotalInr)}`,
    `Delivery: ${order.deliveryFeeInr === 0 ? 'Free' : formatInr(order.deliveryFeeInr)}`,
    `*Total Payable: ${formatInr(order.totalInr)}*`,
  ];

  const decisionUrls = buildDecisionUrls(order, siteBaseUrl);
  if (decisionUrls) {
    lines.push(
      ``,
      `*Baker Action (Accept / Out-of-Town Reject):*`,
      `Accept Order: ${decisionUrls.acceptUrl}`,
      `Reject (Out of Town / Unavailable): ${decisionUrls.rejectUrl}`
    );
  }

  return lines.join('\n');
}

export function buildOwnerWhatsAppUrl(
  order: ConfirmedOrder,
  ownerPhone: string,
  siteBaseUrl?: string
): string {
  const target = formatCleanIndianPhone(ownerPhone);
  const text = buildOrderSummaryText(order, siteBaseUrl);
  return `https://wa.me/${target}?text=${encodeURIComponent(text)}`;
}

export function buildOwnerMailtoUrl(
  order: ConfirmedOrder,
  ownerEmail: string,
  siteBaseUrl?: string
): string {
  const subject = `New Order #${order.orderNumber} from ${order.customer.customerName} (${order.customer.occasionDate}) - RJ19 Bakes`;
  const body = buildOrderSummaryText(order, siteBaseUrl).replace(/\*/g, '');
  return `mailto:${ownerEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function buildCustomerDecisionText(
  order: ConfirmedOrder,
  decision: 'Accepted' | 'Rejected',
  reason?: string
): string {
  const itemSummary = order.items
    .map((item) => `${item.name} (${item.weight}) x${item.quantity}`)
    .join(', ');

  if (decision === 'Accepted') {
    return [
      `Hi ${order.customer.customerName}!`,
      `Great news from RJ19 Bakes! Your order #${order.orderNumber} (${itemSummary}) for ${order.customer.occasionDate} has been ACCEPTED by Khushi.`,
      `Total Amount: ${formatInr(order.totalInr)} (${order.customer.fulfillment}).`,
      `We will bake it fresh for your celebration!`,
      `- Khushi, RJ19 Bakes (6376660957)`,
    ].join('\n\n');
  }

  const finalReason =
    reason?.trim() || 'I am currently out of town on your requested date.';
  return [
    `Hi ${order.customer.customerName},`,
    `Thank you so much for reaching out to RJ19 Bakes for order #${order.orderNumber} (${itemSummary}) on ${order.customer.occasionDate}.`,
    `Unfortunately, we have to politely decline this order right now: ${finalReason}`,
    `We are really sorry for the inconvenience and hope to bake for your next celebration soon!`,
    `- Khushi, RJ19 Bakes (6376660957)`,
  ].join('\n\n');
}

export function buildCustomerReplyWhatsAppUrl(
  order: ConfirmedOrder,
  decision: 'Accepted' | 'Rejected',
  reason?: string
): string {
  const target = formatCleanIndianPhone(order.customer.phone);
  const message = buildCustomerDecisionText(order, decision, reason);
  return `https://wa.me/${target}?text=${encodeURIComponent(message)}`;
}

export function buildCustomerReplyMailtoUrl(
  order: ConfirmedOrder,
  decision: 'Accepted' | 'Rejected',
  reason?: string
): string {
  const recipient = order.customer.email?.trim() || '';
  const subject =
    decision === 'Accepted'
      ? `Order #${order.orderNumber} Accepted! - RJ19 Bakes`
      : `Update on Your Order #${order.orderNumber} - RJ19 Bakes`;
  const body = buildCustomerDecisionText(order, decision, reason);
  return `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function buildEmailSafeOrderMessage(
  order: ConfirmedOrder,
  siteBaseUrl?: string
): string {
  const itemLines = order.items
    .map(
      (item, idx) =>
        `${idx + 1}. ${item.name} (${item.weight}) x ${item.quantity} = ${formatInr(
          item.unitPriceInr * item.quantity
        )}${item.inscription ? ` | Message: "${item.inscription}"` : ''}`
    )
    .join('\n');

  const lines = [
    `NEW ORDER REQUEST - RJ19 BAKES`,
    `Order #: ${order.orderNumber}`,
    `Customer: ${order.customer.customerName}`,
    `Phone: ${order.customer.phone}`,
    ...(order.customer.email ? [`Customer Email: ${order.customer.email}`] : []),
    `Occasion Date: ${order.customer.occasionDate}`,
    `Fulfillment: ${order.customer.fulfillment}`,
    ...(order.customer.fulfillment === 'Local Delivery' && order.customer.address
      ? [`Address: ${order.customer.address}`]
      : []),
    ...(order.customer.notes ? [`Special Notes: ${order.customer.notes}`] : []),
    ``,
    `Order Items:`,
    itemLines,
    ``,
    `Subtotal: ${formatInr(order.subtotalInr)}`,
    `Delivery: ${order.deliveryFeeInr === 0 ? 'Free' : formatInr(order.deliveryFeeInr)}`,
    `Total Payable: ${formatInr(order.totalInr)}`,
  ];

  const cleanBase = normalizePublicOrigin(siteBaseUrl);
  if (cleanBase) {
    lines.push(``, `Manage Order (Accept / Out-of-Town Reject): ${cleanBase}/?baker=1`);
  }

  return lines.join('\n');
}

async function postFormToWeb3Forms(
  fields: Record<string, string>,
  successDetail: string
): Promise<{ ok: boolean; detail: string }> {
  const formData = new FormData();
  for (const [key, value] of Object.entries(fields)) {
    if (value) {
      formData.append(key, value);
    }
  }

  try {
    // Omit custom headers so browsers send a CORS simple request without an OPTIONS preflight
    const response = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      body: formData,
    });
    const data = (await response.json().catch(() => null)) as {
      success?: boolean;
      message?: string;
    } | null;

    if (!response.ok || data?.success === false) {
      return {
        ok: false,
        detail: data?.message || `Web3Forms returned status ${response.status}.`,
      };
    }
    return {
      ok: true,
      detail: successDetail,
    };
  } catch (err) {
    return {
      ok: false,
      detail: err instanceof Error ? err.message : 'Unable to reach Web3Forms',
    };
  }
}

export async function submitOrderViaWeb3Forms(
  order: ConfirmedOrder,
  accessKey: string,
  siteBaseUrl?: string
): Promise<{ ok: boolean; detail: string }> {
  const cleanKey = accessKey.trim();
  if (!cleanKey) {
    return { ok: false, detail: 'Web3Forms access key is missing.' };
  }

  const subject = `New Order #${order.orderNumber} from ${order.customer.customerName} (${order.customer.occasionDate}) - RJ19 Bakes`;
  const message = buildEmailSafeOrderMessage(order, siteBaseUrl);
  const customerEmail = order.customer.email?.trim() || '';

  return postFormToWeb3Forms(
    {
      access_key: cleanKey,
      subject,
      from_name: 'RJ19 Bakes Online Orders',
      name: order.customer.customerName,
      email: customerEmail || 'orders@rj19bakes.in',
      ...(customerEmail ? { replyto: customerEmail } : {}),
      order_number: order.orderNumber,
      phone: order.customer.phone,
      occasion_date: order.customer.occasionDate,
      fulfillment: order.customer.fulfillment,
      total_payable: formatInr(order.totalInr),
      message,
    },
    'Order email automatically sent via Web3Forms to rj19bakes@gmail.com.'
  );
}

export async function submitDecisionViaWeb3Forms(
  order: ConfirmedOrder,
  decision: 'Accepted' | 'Rejected',
  accessKey: string,
  reason?: string,
  siteBaseUrl?: string
): Promise<{ ok: boolean; detail: string }> {
  const cleanKey = accessKey.trim();
  if (!cleanKey) {
    return { ok: false, detail: 'Web3Forms access key is missing.' };
  }

  const subject = `Order #${order.orderNumber} ${decision.toUpperCase()} - ${order.customer.customerName} (${order.customer.occasionDate})`;
  const customerMessage = buildCustomerDecisionText(order, decision, reason);
  const orderSummary = buildEmailSafeOrderMessage(order, siteBaseUrl);
  const customerEmail = order.customer.email?.trim() || '';

  return postFormToWeb3Forms(
    {
      access_key: cleanKey,
      subject,
      from_name: 'RJ19 Bakes Order Desk',
      name: order.customer.customerName,
      email: customerEmail || 'orders@rj19bakes.in',
      ...(customerEmail ? { replyto: customerEmail } : {}),
      order_number: order.orderNumber,
      order_status: decision,
      message: `${customerMessage}\n\n---\n${orderSummary}`,
    },
    `Baker ${decision.toLowerCase()} record sent to rj19bakes@gmail.com via Web3Forms.`
  );
}
