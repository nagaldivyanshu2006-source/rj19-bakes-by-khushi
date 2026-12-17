import crypto from 'node:crypto';
import path from 'node:path';
import express from 'express';
import {
  detectChannelsSummary,
  dispatchCustomerDecisionNotifications,
  dispatchNewOrderNotifications,
  hashPasscode,
  signOrderDecisionToken,
  signSessionToken,
  verifyPasscodeHash,
  verifyPlainPasscode,
  verifySessionToken,
  verifyStatelessDecisionToken,
} from './notify.ts';
import {
  buildVerifiedOrderFromInput,
  loadStore,
  saveStore,
  stripOrderSecrets,
  verifyOrderDecisionToken,
  type StoredOrderRecord,
} from './store.ts';
import type { ConfirmedOrder } from '../src/utils/orderMath.ts';
import {
  decodeOrderDecisionPayload,
  resolvePublicSiteBaseUrl,
} from '../src/utils/orderNotification.ts';

function resolveSessionSecret(): string {
  const configured = process.env.SESSION_SECRET?.trim();
  if (configured) return configured;

  const isServerless = Boolean(
    process.env.VERCEL || process.env.NOW_REGION || process.env.AWS_LAMBDA_FUNCTION_NAME
  );
  if (isServerless) {
    const seed =
      process.env.BAKER_PASSCODE?.trim() ||
      process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim() ||
      process.env.VERCEL_URL?.trim() ||
      'rj19-bakes-serverless';
    return crypto.createHash('sha256').update(`${seed}::rj19-bakes-session-v1`).digest('hex');
  }

  return crypto.randomBytes(32).toString('hex');
}

export const SESSION_SECRET = resolveSessionSecret();

export function resolveSafeBaseUrl(req: express.Request): string | undefined {
  const rawForwardedHost = req.get('x-forwarded-host')?.split(',')[0]?.trim();
  const host = rawForwardedHost || req.get('host');
  let candidate: string | undefined;
  if (host && /^[a-zA-Z0-9.:-]+$/.test(host)) {
    const rawProto = req.get('x-forwarded-proto')?.split(',')[0]?.trim();
    const proto = rawProto === 'https' || req.protocol === 'https' ? 'https' : 'http';
    candidate = `${proto}://${host}`;
  }
  return resolvePublicSiteBaseUrl(candidate, process.env);
}

function extractBearerToken(req: express.Request): string | null {
  const auth = req.get('authorization');
  if (!auth || !auth.startsWith('Bearer ')) return null;
  return auth.slice('Bearer '.length).trim() || null;
}

function isBakerAuthenticated(req: express.Request): boolean {
  const token = extractBearerToken(req);
  if (!token) return false;
  return verifySessionToken(token, SESSION_SECRET);
}

function requireBakerAuth(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
): void {
  if (!isBakerAuthenticated(req)) {
    res.status(401).json({ error: 'Baker sign-in required.' });
    return;
  }
  next();
}

function parseOrderSnapshotFallback(
  orderNumber: string,
  rawSnapshot: unknown
): ConfirmedOrder | null {
  if (!rawSnapshot || typeof rawSnapshot !== 'object') return null;
  const snap = rawSnapshot as Partial<ConfirmedOrder>;
  if (snap.orderNumber !== orderNumber) return null;
  if (!snap.customer || typeof snap.customer !== 'object') return null;
  const customerName =
    typeof snap.customer.customerName === 'string' ? snap.customer.customerName.trim() : '';
  const phone = typeof snap.customer.phone === 'string' ? snap.customer.phone.trim() : '';
  if (!customerName || !phone) return null;

  return {
    orderNumber,
    createdAt:
      typeof snap.createdAt === 'string' && snap.createdAt
        ? snap.createdAt
        : new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
    items: Array.isArray(snap.items) ? snap.items : [],
    subtotalInr: typeof snap.subtotalInr === 'number' ? snap.subtotalInr : 0,
    deliveryFeeInr: typeof snap.deliveryFeeInr === 'number' ? snap.deliveryFeeInr : 0,
    totalInr: typeof snap.totalInr === 'number' ? snap.totalInr : 0,
    customer: {
      customerName,
      phone,
      email: typeof snap.customer.email === 'string' ? snap.customer.email.trim() : undefined,
      occasionDate:
        typeof snap.customer.occasionDate === 'string' ? snap.customer.occasionDate : '',
      fulfillment:
        snap.customer.fulfillment === 'Local Delivery' ? 'Local Delivery' : 'Home Pickup',
      address: typeof snap.customer.address === 'string' ? snap.customer.address : '',
      notes: typeof snap.customer.notes === 'string' ? snap.customer.notes : '',
    },
    status: snap.status ?? 'Pending',
    decisionReason: typeof snap.decisionReason === 'string' ? snap.decisionReason : undefined,
    decidedAt: typeof snap.decidedAt === 'string' ? snap.decidedAt : undefined,
  };
}

export async function createApiApp(options?: {
  includeFrontend?: boolean;
}): Promise<express.Express> {
  const includeFrontend = options?.includeFrontend ?? false;
  const app = express();
  app.set('trust proxy', 1);

  const jsonParser = express.json({ limit: '256kb' });
  app.use((req, res, next) => {
    if (typeof req.body === 'object' && req.body !== null) {
      next();
      return;
    }
    jsonParser(req, res, next);
  });

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      channels: detectChannelsSummary(),
    });
  });

  app.get('/api/availability', (_req, res) => {
    const store = loadStore();
    res.json({ availability: store.availability });
  });

  app.post('/api/orders', async (req, res) => {
    const verified = buildVerifiedOrderFromInput(req.body?.items, req.body?.customer);
    if (!verified.ok) {
      res.status(400).json({ error: verified.error });
      return;
    }

    const signedToken = signOrderDecisionToken(verified.record.orderNumber, SESSION_SECRET);
    const recordToSave: StoredOrderRecord = {
      ...verified.record,
      decisionToken: signedToken,
    };

    const store = loadStore();
    store.orders = [
      recordToSave,
      ...store.orders.filter((o) => o.orderNumber !== recordToSave.orderNumber),
    ];
    saveStore(store);

    const baseUrl = resolveSafeBaseUrl(req);
    const dispatch = await dispatchNewOrderNotifications(
      stripOrderSecrets(recordToSave),
      recordToSave.decisionToken,
      baseUrl
    );

    res.status(201).json({
      order: stripOrderSecrets(recordToSave),
      dispatch,
      channelsConfigured: detectChannelsSummary(),
    });
  });

  app.get('/api/orders/token-preview', (req, res) => {
    const orderNumber =
      typeof req.query.orderNumber === 'string' ? req.query.orderNumber.trim() : '';
    const token = typeof req.query.token === 'string' ? req.query.token.trim() : '';
    const orderDataParam =
      typeof req.query.orderData === 'string' ? req.query.orderData.trim() : '';
    if (!orderNumber || !token) {
      res.status(400).json({ error: 'Missing orderNumber or token.' });
      return;
    }

    const store = loadStore();
    const record = store.orders.find((o) => o.orderNumber === orderNumber);
    const statelessValid = verifyStatelessDecisionToken(orderNumber, token, SESSION_SECRET);

    if (record && (verifyOrderDecisionToken(record, token) || statelessValid)) {
      res.json({
        order: stripOrderSecrets(record),
        availability: store.availability,
        channels: detectChannelsSummary(),
      });
      return;
    }

    if (statelessValid && orderDataParam) {
      const recovered = decodeOrderDecisionPayload(orderDataParam);
      if (recovered && recovered.orderNumber === orderNumber) {
        res.json({
          order: recovered,
          availability: store.availability,
          channels: detectChannelsSummary(),
        });
        return;
      }
    }

    res.status(403).json({ error: 'Invalid or expired order decision link.' });
  });

  app.post('/api/orders/:orderNumber/decision', async (req, res) => {
    const orderNumber = String(req.params.orderNumber || '').trim();
    const decision = req.body?.decision;
    const reason =
      typeof req.body?.reason === 'string' ? req.body.reason.trim().slice(0, 240) : '';
    const token = typeof req.body?.token === 'string' ? req.body.token.trim() : '';

    if (decision !== 'Accepted' && decision !== 'Rejected') {
      res.status(400).json({ error: 'Decision must be Accepted or Rejected.' });
      return;
    }

    const store = loadStore();
    const index = store.orders.findIndex((o) => o.orderNumber === orderNumber);
    const bakerAuthed = isBakerAuthenticated(req);
    const statelessValid = verifyStatelessDecisionToken(orderNumber, token, SESSION_SECRET);

    let baseRecord: StoredOrderRecord | null = index !== -1 ? store.orders[index] : null;
    if (!baseRecord) {
      if (!bakerAuthed && !statelessValid) {
        res.status(index === -1 && !token && !bakerAuthed ? 401 : 404).json({
          error:
            !token && !bakerAuthed
              ? 'Unauthorized to update this order.'
              : 'Order not found on server.',
        });
        return;
      }
      const recoveredSnapshot = parseOrderSnapshotFallback(orderNumber, req.body?.orderSnapshot);
      if (!recoveredSnapshot) {
        res.status(404).json({ error: 'Order not found.' });
        return;
      }
      baseRecord = {
        ...recoveredSnapshot,
        decisionToken: token || signOrderDecisionToken(orderNumber, SESSION_SECRET),
      };
    }

    const authorized =
      bakerAuthed || verifyOrderDecisionToken(baseRecord, token) || statelessValid;
    if (!authorized) {
      res.status(401).json({ error: 'Unauthorized to update this order.' });
      return;
    }

    const decidedAt = new Date().toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
    const finalReason =
      decision === 'Rejected'
        ? reason || 'Out of town on the requested occasion date'
        : undefined;

    const updatedRecord: StoredOrderRecord = {
      ...baseRecord,
      status: decision,
      decisionReason: finalReason,
      decidedAt,
    };
    if (index !== -1) {
      store.orders[index] = updatedRecord;
    } else {
      store.orders = [updatedRecord, ...store.orders];
    }
    saveStore(store);

    const publicOrder = stripOrderSecrets(updatedRecord);
    const customerDispatch = await dispatchCustomerDecisionNotifications(
      publicOrder,
      decision,
      finalReason
    );

    res.json({
      order: publicOrder,
      customerDispatch,
    });
  });

  app.get('/api/baker/status', (req, res) => {
    const envPasscode = process.env.BAKER_PASSCODE?.trim();
    const store = loadStore();
    const usingEnvPasscode = Boolean(envPasscode);
    const hasPasscodeConfigured = usingEnvPasscode || Boolean(store.bakerPasscodeHash);
    res.json({
      hasPasscodeConfigured,
      usingEnvPasscode,
      authenticated: isBakerAuthenticated(req),
      channels: detectChannelsSummary(),
    });
  });

  app.post('/api/baker/claim', (req, res) => {
    const envPasscode = process.env.BAKER_PASSCODE?.trim();
    const store = loadStore();
    if (envPasscode || store.bakerPasscodeHash) {
      res.status(409).json({ error: 'Baker passcode is already configured. Please sign in.' });
      return;
    }
    const passcode =
      typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (passcode.length < 6 || passcode.length > 64) {
      res.status(400).json({ error: 'Passcode must be between 6 and 64 characters.' });
      return;
    }
    store.bakerPasscodeHash = hashPasscode(passcode);
    saveStore(store);
    res.status(201).json({ token: signSessionToken(SESSION_SECRET) });
  });

  app.post('/api/baker/login', (req, res) => {
    const passcode =
      typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (!passcode) {
      res.status(400).json({ error: 'Passcode is required.' });
      return;
    }
    const envPasscode = process.env.BAKER_PASSCODE?.trim();
    const store = loadStore();

    let valid = false;
    if (envPasscode) {
      valid = verifyPlainPasscode(passcode, envPasscode);
    } else if (store.bakerPasscodeHash) {
      valid = verifyPasscodeHash(passcode, store.bakerPasscodeHash);
    } else {
      res.status(409).json({ error: 'No baker passcode set yet. Create your passcode first.' });
      return;
    }

    if (!valid) {
      res.status(401).json({ error: 'Incorrect baker passcode.' });
      return;
    }
    res.json({ token: signSessionToken(SESSION_SECRET) });
  });

  app.get('/api/orders', requireBakerAuth, (_req, res) => {
    const store = loadStore();
    res.json({
      orders: store.orders.map(stripOrderSecrets),
      channels: detectChannelsSummary(),
    });
  });

  app.put('/api/availability', requireBakerAuth, (req, res) => {
    const store = loadStore();
    const isOutOfTown = Boolean(req.body?.isOutOfTown);
    const returnDate =
      typeof req.body?.returnDate === 'string' ? req.body.returnDate.trim().slice(0, 60) : '';
    const awayMessage =
      typeof req.body?.awayMessage === 'string' && req.body.awayMessage.trim()
        ? req.body.awayMessage.trim().slice(0, 300)
        : store.availability.awayMessage;

    store.availability = {
      isOutOfTown,
      returnDate,
      awayMessage,
    };
    saveStore(store);
    res.json({ availability: store.availability });
  });

  app.delete('/api/orders/:orderNumber', requireBakerAuth, (req, res) => {
    const orderNumber = String(req.params.orderNumber || '').trim();
    const store = loadStore();
    store.orders = store.orders.filter((o) => o.orderNumber !== orderNumber);
    saveStore(store);
    res.json({ ok: true });
  });

  if (includeFrontend) {
    if (process.env.NODE_ENV !== 'production') {
      const { createServer: createViteServer } = await import('vite');
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: 'spa',
      });
      app.use(vite.middlewares);
    } else {
      const distDir = path.resolve(process.cwd(), 'dist');
      app.use(express.static(distDir));
      app.get('/{*splat}', (_req, res) => {
        res.sendFile(path.resolve(distDir, 'index.html'));
      });
    }
  }

  return app;
}
