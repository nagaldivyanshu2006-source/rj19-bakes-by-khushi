import test from 'node:test';
import assert from 'node:assert/strict';
import type http from 'node:http';
import {
  detectChannelsSummary,
  dispatchNewOrderNotifications,
  escapeHtml,
  hashPasscode,
  signOrderDecisionToken,
  signSessionToken,
  verifyPasscodeHash,
  verifySessionToken,
  verifyStatelessDecisionToken,
} from './notify.ts';
import { SESSION_SECRET, createApiApp } from './app.ts';
import {
  buildVerifiedOrderFromInput,
  stripOrderSecrets,
  verifyOrderDecisionToken,
} from './store.ts';
import { encodeOrderDecisionPayload } from '../src/utils/orderNotification.ts';

test('escapeHtml neutralizes HTML injection characters', () => {
  assert.equal(
    escapeHtml('<script>alert("xss")</script>'),
    '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;'
  );
});

test('scrypt passcode hashing and verification work securely', () => {
  const hash = hashPasscode('khushi2026');
  assert.ok(hash.includes(':'));
  assert.equal(verifyPasscodeHash('khushi2026', hash), true);
  assert.equal(verifyPasscodeHash('wrongpass', hash), false);
});

test('session and stateless order decision tokens enforce expiry and integrity', () => {
  const secret = 'test-session-secret-key';
  const token = signSessionToken(secret, 60_000);
  assert.equal(verifySessionToken(token, secret), true);
  assert.equal(verifySessionToken(token, 'other-secret'), false);
  const expired = signSessionToken(secret, -1000);
  assert.equal(verifySessionToken(expired, secret), false);

  const orderToken = signOrderDecisionToken('RJ19-7777', secret, 60_000);
  assert.ok(orderToken.startsWith('ordv1.'));
  assert.equal(verifyStatelessDecisionToken('RJ19-7777', orderToken, secret), true);
  assert.equal(verifyStatelessDecisionToken('RJ19-9999', orderToken, secret), false);
  assert.equal(verifyStatelessDecisionToken('RJ19-7777', orderToken, 'wrong-secret'), false);
});

test('buildVerifiedOrderFromInput recomputes authoritative prices from catalog', () => {
  const result = buildVerifiedOrderFromInput(
    [
      {
        productId: 'rocher-hazelnut-cake',
        weight: '1 kg',
        inscription: 'Happy Bday',
        quantity: 2,
      },
    ],
    {
      customerName: 'Aarav Patel',
      phone: '9876543210',
      email: 'aarav@example.com',
      occasionDate: '2026-12-25',
      fulfillment: 'Local Delivery',
      address: '104 Palanpur Canal Road, Surat',
      notes: 'Ring bell',
    }
  );
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal(result.record.subtotalInr, 2960);
  assert.equal(result.record.deliveryFeeInr, 0);
  assert.equal(result.record.totalInr, 2960);
  assert.equal(verifyOrderDecisionToken(result.record, result.record.decisionToken), true);
  assert.equal(verifyOrderDecisionToken(result.record, 'tampered'), false);
  const pub = stripOrderSecrets(result.record);
  assert.equal('decisionToken' in pub, false);
});

test('detectChannelsSummary and dispatchNewOrderNotifications report unconfigured gateways honestly and suppress preview links', async () => {
  const summary = detectChannelsSummary({});
  assert.equal(summary.emailConfigured, false);
  assert.equal(summary.whatsappConfigured, false);
  assert.equal(summary.whatsappProvider, null);

  const callMeBotSummary = detectChannelsSummary({ CALLMEBOT_APIKEY: 'abc', SMTP_USER: 'u', SMTP_PASS: 'p' });
  assert.equal(callMeBotSummary.emailConfigured, true);
  assert.equal(callMeBotSummary.whatsappConfigured, true);
  assert.equal(callMeBotSummary.whatsappProvider, 'callmebot');

  const built = buildVerifiedOrderFromInput(
    [{ productId: 'classic-chocolate-cake', weight: '0.5 kg', quantity: 1 }],
    {
      customerName: 'Meera Shah',
      phone: '9988776655',
      occasionDate: '2026-12-26',
      fulfillment: 'Home Pickup',
      address: '',
      notes: '',
    }
  );
  assert.equal(built.ok, true);
  if (!built.ok) return;

  const dispatch = await dispatchNewOrderNotifications(
    stripOrderSecrets(built.record),
    built.record.decisionToken,
    'https://preview-test.asia-southeast1.run.app',
    {}
  );
  assert.equal(dispatch.whatsapp.status, 'not_configured');
  assert.equal(dispatch.email.status, 'not_configured');
});

test('WEB3FORMS_ACCESS_KEY filters private preview domains from owner email alerts', async () => {
  const summary = detectChannelsSummary({ WEB3FORMS_ACCESS_KEY: 'sample-web3forms-key' });
  assert.equal(summary.emailConfigured, true);
  assert.equal(summary.emailProvider, 'web3forms');

  const built = buildVerifiedOrderFromInput(
    [{ productId: 'lotus-biscoff-cake', weight: '0.5 kg', quantity: 1 }],
    {
      customerName: 'Kavya Mehta',
      phone: '9876501234',
      email: 'kavya@example.com',
      occasionDate: '2026-12-28',
      fulfillment: 'Home Pickup',
      address: '',
      notes: 'No nuts',
    }
  );
  assert.equal(built.ok, true);
  if (!built.ok) return;

  const originalFetch = globalThis.fetch;
  let capturedUrl = '';
  const capturedBodies: Array<Record<string, unknown>> = [];
  globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
    capturedUrl = String(input);
    capturedBodies.push(JSON.parse(String(init?.body || '{}')) as Record<string, unknown>);
    return new Response(JSON.stringify({ success: true, message: 'Email sent' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }) as typeof fetch;

  try {
    const dispatchPreview = await dispatchNewOrderNotifications(
      stripOrderSecrets(built.record),
      built.record.decisionToken,
      'https://preview-test.asia-southeast1.run.app',
      {
        OWNER_EMAIL: 'rj19bakes@gmail.com',
        WEB3FORMS_ACCESS_KEY: 'sample-web3forms-key',
      }
    );
    assert.equal(capturedUrl, 'https://api.web3forms.com/submit');
    assert.equal(capturedBodies[0]?.access_key, 'sample-web3forms-key');
    assert.equal(capturedBodies[0]?.name, 'Kavya Mehta');
    assert.equal(String(capturedBodies[0]?.message || '').includes('.run.app'), false);
    assert.equal(dispatchPreview.email.status, 'sent');
    assert.equal(dispatchPreview.email.provider, 'web3forms');

    const dispatchPublic = await dispatchNewOrderNotifications(
      stripOrderSecrets(built.record),
      built.record.decisionToken,
      'https://rj19bakes.vercel.app',
      {
        OWNER_EMAIL: 'rj19bakes@gmail.com',
        WEB3FORMS_ACCESS_KEY: 'sample-web3forms-key',
      }
    );
    assert.equal(dispatchPublic.email.status, 'sent');
    const publicMessage = String(capturedBodies[1]?.message || '');
    assert.ok(publicMessage.includes('https://rj19bakes.vercel.app/?orderDecision=accept'));
    assert.ok(publicMessage.includes('https://rj19bakes.vercel.app/?orderDecision=reject'));
    assert.ok(publicMessage.includes('orderData='));
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('API handles stateless order token-preview and rejection on serverless cold starts', async () => {
  const built = buildVerifiedOrderFromInput(
    [{ productId: 'lotus-biscoff-cake', weight: '0.5 kg', quantity: 1 }],
    {
      customerName: 'Nisha Jain',
      phone: '9825011223',
      email: 'nisha@example.com',
      occasionDate: '2026-12-30',
      fulfillment: 'Home Pickup',
      address: '',
      notes: '',
    }
  );
  assert.equal(built.ok, true);
  if (!built.ok) return;

  const publicOrder = stripOrderSecrets(built.record);
  const signedToken = signOrderDecisionToken(publicOrder.orderNumber, SESSION_SECRET);
  const orderData = encodeOrderDecisionPayload(publicOrder);

  const app = await createApiApp({ includeFrontend: false });
  const server: http.Server = await new Promise((resolve) => {
    const srv = app.listen(0, '127.0.0.1', () => resolve(srv));
  });

  try {
    const address = server.address();
    assert.ok(address && typeof address === 'object');
    const baseUrl = `http://127.0.0.1:${address.port}`;

    // Verify token-preview recovers order from signed token + orderData even if server store is empty
    const previewRes = await fetch(
      `${baseUrl}/api/orders/token-preview?orderNumber=${encodeURIComponent(
        publicOrder.orderNumber
      )}&token=${encodeURIComponent(signedToken)}&orderData=${encodeURIComponent(orderData)}`
    );
    assert.equal(previewRes.status, 200);
    const previewJson = (await previewRes.json()) as { order?: { orderNumber?: string } };
    assert.equal(previewJson.order?.orderNumber, publicOrder.orderNumber);

    // Verify decision endpoint rejects order cleanly with stateless token + orderSnapshot recovery
    const rejectRes = await fetch(
      `${baseUrl}/api/orders/${encodeURIComponent(publicOrder.orderNumber)}/decision`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          decision: 'Rejected',
          reason: 'Out of town on this date',
          token: signedToken,
          orderSnapshot: publicOrder,
        }),
      }
    );
    assert.equal(rejectRes.status, 200);
    const rejectJson = (await rejectRes.json()) as {
      order?: { status?: string; decisionReason?: string };
    };
    assert.equal(rejectJson.order?.status, 'Rejected');
    assert.equal(rejectJson.order?.decisionReason, 'Out of town on this date');
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});
