import test from 'node:test';
import assert from 'node:assert/strict';
import { ConfirmedOrder, validateOrderCustomer } from './orderMath';
import {
  buildCustomerReplyMailtoUrl,
  buildCustomerReplyWhatsAppUrl,
  buildDecisionUrls,
  buildEmailSafeOrderMessage,
  buildOwnerMailtoUrl,
  buildOwnerWhatsAppUrl,
  decodeOrderDecisionPayload,
  encodeOrderDecisionPayload,
  formatCleanIndianPhone,
  isPrivatePreviewHost,
  resolvePublicSiteBaseUrl,
  submitDecisionViaWeb3Forms,
  submitOrderViaWeb3Forms,
} from './orderNotification';

const SAMPLE_ORDER: ConfirmedOrder = {
  orderNumber: 'RJ19-4821',
  createdAt: '16 Dec 2026, 4:15 PM',
  items: [
    {
      key: 'rocher__1 kg__happy bday',
      productId: 'rocher-hazelnut-cake',
      name: 'Ferrero Rocher Cake',
      image: '/images/justbake_rocher_cake_1796728901936.jpg',
      weight: '1 kg',
      inscription: 'Happy Bday Aarav',
      unitPriceInr: 1390,
      quantity: 1,
    },
  ],
  subtotalInr: 1390,
  deliveryFeeInr: 0,
  totalInr: 1390,
  customer: {
    customerName: 'Rohan Verma',
    phone: '9876543210',
    email: 'rohan@example.com',
    occasionDate: '2026-12-20',
    fulfillment: 'Home Pickup',
    address: '',
    notes: 'Evening 6 PM pickup',
  },
  status: 'Pending',
};

test('formatCleanIndianPhone normalizes 10-digit and leading-zero Indian numbers', () => {
  assert.equal(formatCleanIndianPhone('6376660957'), '916376660957');
  assert.equal(formatCleanIndianPhone('09876543210'), '919876543210');
  assert.equal(formatCleanIndianPhone('+91 98765 43210'), '919876543210');
});

test('isPrivatePreviewHost & resolvePublicSiteBaseUrl strip private preview URLs and prioritize public Vercel hosts', () => {
  assert.equal(isPrivatePreviewHost('preview-xyz.asia-southeast1.run.app'), true);
  assert.equal(isPrivatePreviewHost('studio.google.com'), true);
  assert.equal(isPrivatePreviewHost('rj19bakes.vercel.app'), false);

  assert.equal(
    buildDecisionUrls(SAMPLE_ORDER, 'https://preview-xyz.asia-southeast1.run.app'),
    null
  );
  assert.equal(
    buildDecisionUrls(SAMPLE_ORDER, 'https://studio.google.com/preview'),
    null
  );

  const emailWithoutPreview = buildEmailSafeOrderMessage(
    SAMPLE_ORDER,
    'https://preview-xyz.asia-southeast1.run.app'
  );
  assert.equal(emailWithoutPreview.includes('run.app'), false);

  assert.equal(
    resolvePublicSiteBaseUrl('https://preview-xyz.asia-southeast1.run.app', {
      VERCEL: '1',
      APP_URL: 'http://localhost:3000',
      VERCEL_PROJECT_PRODUCTION_URL: 'rj19bakes.vercel.app',
    }),
    'https://rj19bakes.vercel.app'
  );
});

test('buildOwnerWhatsAppUrl and buildOwnerMailtoUrl include order details and decision links', () => {
  const waUrl = buildOwnerWhatsAppUrl(SAMPLE_ORDER, '6376660957', 'https://rj19bakes.vercel.app/');
  assert.ok(waUrl.startsWith('https://wa.me/916376660957?text='));
  const decodedWa = decodeURIComponent(waUrl.split('text=')[1]);
  assert.ok(decodedWa.includes('RJ19-4821'));
  assert.ok(decodedWa.includes('Ferrero Rocher Cake'));
  assert.ok(decodedWa.includes('orderDecision=accept'));
  assert.ok(decodedWa.includes('orderDecision=reject'));
  assert.ok(decodedWa.includes('orderNumber=RJ19-4821'));

  const mailUrl = buildOwnerMailtoUrl(SAMPLE_ORDER, 'rj19bakes@gmail.com', 'https://rj19bakes.vercel.app/');
  assert.ok(mailUrl.startsWith('mailto:rj19bakes@gmail.com?subject='));
  const decodedMail = decodeURIComponent(mailUrl);
  assert.ok(decodedMail.includes('Rohan Verma'));
  assert.ok(decodedMail.includes('Accept Order'));
});

test('encodeOrderDecisionPayload and decodeOrderDecisionPayload round-trip weights and inscriptions cleanly', () => {
  const encoded = encodeOrderDecisionPayload(SAMPLE_ORDER);
  const decoded = decodeOrderDecisionPayload(encoded);
  assert.ok(decoded);
  assert.equal(decoded.orderNumber, 'RJ19-4821');
  assert.equal(decoded.customer.customerName, 'Rohan Verma');
  assert.equal(decoded.customer.phone, '9876543210');
  assert.equal(decoded.customer.email, 'rohan@example.com');
  assert.equal(decoded.totalInr, 1390);
  assert.equal(decoded.items[0]?.name, 'Ferrero Rocher Cake');
  assert.equal(decoded.items[0]?.weight, '1 kg');
  assert.equal(decoded.items[0]?.inscription, 'Happy Bday Aarav');
});

test('customer reply links format Accepted and Out-of-Town Rejected messages accurately', () => {
  const acceptWa = buildCustomerReplyWhatsAppUrl(SAMPLE_ORDER, 'Accepted');
  assert.ok(acceptWa.startsWith('https://wa.me/919876543210?text='));
  assert.ok(decodeURIComponent(acceptWa).includes('ACCEPTED by Khushi'));

  const rejectMail = buildCustomerReplyMailtoUrl(
    SAMPLE_ORDER,
    'Rejected',
    'Out of town until 24 Dec'
  );
  assert.ok(rejectMail.startsWith('mailto:rohan@example.com?subject='));
  assert.ok(decodeURIComponent(rejectMail).includes('Out of town until 24 Dec'));
});

test('validateOrderCustomer validates optional customer email only when provided', () => {
  const invalid = validateOrderCustomer({
    ...SAMPLE_ORDER.customer,
    email: 'invalid-email',
  });
  assert.ok(invalid.email);

  const validNoEmail = validateOrderCustomer({
    ...SAMPLE_ORDER.customer,
    email: '',
  });
  assert.equal(validNoEmail.email, undefined);
});

test('buildEmailSafeOrderMessage avoids base64 orderData links and links cleanly to Baker Desk', () => {
  const msg = buildEmailSafeOrderMessage(SAMPLE_ORDER, 'https://rj19bakes.example.com/?foo=bar');
  assert.ok(msg.includes('https://rj19bakes.example.com/?baker=1'));
  assert.equal(msg.includes('orderData='), false);
});

test('submitOrderViaWeb3Forms sends simple CORS FormData without custom headers and handles blank email', async () => {
  const originalFetch = globalThis.fetch;
  let capturedUrl = '';
  let capturedHeaders: RequestInit['headers'] | undefined;
  const capturedForms: FormData[] = [];
  globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
    capturedUrl = String(input);
    capturedHeaders = init?.headers;
    if (init?.body instanceof FormData) {
      capturedForms.push(init.body);
    }
    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }) as typeof fetch;

  try {
    const res = await submitOrderViaWeb3Forms(
      SAMPLE_ORDER,
      'sample-web3forms-key',
      'https://rj19bakes.example.com'
    );
    assert.equal(res.ok, true);
    assert.equal(capturedUrl, 'https://api.web3forms.com/submit');
    assert.equal(capturedHeaders, undefined);
    assert.equal(capturedForms[0]?.get('access_key'), 'sample-web3forms-key');
    assert.equal(capturedForms[0]?.get('name'), 'Rohan Verma');
    assert.equal(capturedForms[0]?.get('email'), 'rohan@example.com');

    const noEmailOrder: ConfirmedOrder = {
      ...SAMPLE_ORDER,
      customer: { ...SAMPLE_ORDER.customer, email: '' },
    };
    await submitOrderViaWeb3Forms(noEmailOrder, 'sample-web3forms-key');
    assert.equal(capturedForms[1]?.get('email'), 'orders@rj19bakes.in');
    assert.equal(capturedForms[1]?.get('replyto'), null);

    const decisionRes = await submitDecisionViaWeb3Forms(
      SAMPLE_ORDER,
      'Accepted',
      'sample-web3forms-key',
      undefined,
      'https://rj19bakes.example.com'
    );
    assert.equal(decisionRes.ok, true);
    assert.equal(capturedForms[2]?.get('order_status'), 'Accepted');
  } finally {
    globalThis.fetch = originalFetch;
  }
});
