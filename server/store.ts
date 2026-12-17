import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { BAKERY_PRODUCTS } from '../src/data/products.ts';
import type {
  BagItem,
  ConfirmedOrder,
  OrderCustomerDetails,
  OrderStatus,
} from '../src/utils/orderMath.ts';
import {
  calculateBagTotals,
  calculateUnitPrice,
  validateOrderCustomer,
} from '../src/utils/orderMath.ts';
import type { BakerAvailability } from '../src/utils/orderNotification.ts';
import { DEFAULT_BAKER_AVAILABILITY } from '../src/utils/orderNotification.ts';

export interface StoredOrderRecord extends ConfirmedOrder {
  decisionToken: string;
}

interface PersistedStore {
  orders: StoredOrderRecord[];
  availability: BakerAvailability;
  bakerPasscodeHash: string | null;
}

function resolveDataDir(): string {
  const configured = process.env.DATA_DIR?.trim();
  if (configured) {
    return path.resolve(configured);
  }
  const isServerless = Boolean(
    process.env.VERCEL || process.env.NOW_REGION || process.env.AWS_LAMBDA_FUNCTION_NAME
  );
  if (isServerless) {
    return path.resolve('/tmp', 'rj19-bakes-data');
  }
  return path.resolve(process.cwd(), 'data');
}

const DATA_DIR = resolveDataDir();
const STORE_PATH = path.resolve(DATA_DIR, 'bakery-store.json');

if (!STORE_PATH.startsWith(DATA_DIR + path.sep)) {
  throw new Error('Invalid store path');
}

const DEFAULT_STORE: PersistedStore = {
  orders: [],
  availability: DEFAULT_BAKER_AVAILABILITY,
  bakerPasscodeHash: null,
};

export function loadStore(): PersistedStore {
  try {
    if (!fs.existsSync(STORE_PATH)) {
      return {
        orders: [],
        availability: { ...DEFAULT_BAKER_AVAILABILITY },
        bakerPasscodeHash: null,
      };
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<PersistedStore>;
    return {
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      availability: {
        ...DEFAULT_BAKER_AVAILABILITY,
        ...(parsed.availability ?? {}),
      },
      bakerPasscodeHash:
        typeof parsed.bakerPasscodeHash === 'string' ? parsed.bakerPasscodeHash : null,
    };
  } catch {
    return { ...DEFAULT_STORE };
  }
}

export function saveStore(store: PersistedStore): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tempPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(store, null, 2), 'utf8');
  fs.renameSync(tempPath, STORE_PATH);
}

export function stripOrderSecrets(record: StoredOrderRecord): ConfirmedOrder {
  const { decisionToken: _token, ...publicOrder } = record;
  return publicOrder;
}

export function verifyOrderDecisionToken(record: StoredOrderRecord, token: string): boolean {
  if (!record.decisionToken || !token) return false;
  const a = Buffer.from(record.decisionToken, 'utf8');
  const b = Buffer.from(token, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export interface IncomingItemInput {
  productId: string;
  weight: string;
  inscription?: string;
  quantity: number;
}

export function buildVerifiedOrderFromInput(
  rawItems: unknown,
  rawCustomer: unknown
): { ok: true; record: StoredOrderRecord } | { ok: false; error: string } {
  if (!Array.isArray(rawItems) || rawItems.length === 0 || rawItems.length > 50) {
    return { ok: false, error: 'Order must contain between 1 and 50 items.' };
  }
  if (!rawCustomer || typeof rawCustomer !== 'object') {
    return { ok: false, error: 'Customer details are required.' };
  }

  const c = rawCustomer as Partial<OrderCustomerDetails>;
  const customer: OrderCustomerDetails = {
    customerName: typeof c.customerName === 'string' ? c.customerName.trim().slice(0, 120) : '',
    phone: typeof c.phone === 'string' ? c.phone.trim().slice(0, 30) : '',
    email: typeof c.email === 'string' ? c.email.trim().slice(0, 140) : '',
    occasionDate: typeof c.occasionDate === 'string' ? c.occasionDate.trim().slice(0, 30) : '',
    fulfillment: c.fulfillment === 'Local Delivery' ? 'Local Delivery' : 'Home Pickup',
    address: typeof c.address === 'string' ? c.address.trim().slice(0, 300) : '',
    notes: typeof c.notes === 'string' ? c.notes.trim().slice(0, 300) : '',
  };

  const customerErrors = validateOrderCustomer(customer);
  const firstCustomerError = Object.values(customerErrors)[0];
  if (firstCustomerError) {
    return { ok: false, error: firstCustomerError };
  }

  const verifiedItems: BagItem[] = [];
  for (const rawItem of rawItems) {
    if (!rawItem || typeof rawItem !== 'object') {
      return { ok: false, error: 'Invalid item entry.' };
    }
    const input = rawItem as Partial<IncomingItemInput>;
    const product = BAKERY_PRODUCTS.find((p) => p.id === input.productId);
    if (!product) {
      return { ok: false, error: `Unknown bakery item: ${String(input.productId)}` };
    }
    const allowedWeight = product.availableWeights.find((w) => w === input.weight);
    if (!allowedWeight) {
      return {
        ok: false,
        error: `Invalid weight "${String(input.weight)}" for ${product.name}.`,
      };
    }
    const qty = Number(input.quantity);
    if (!Number.isInteger(qty) || qty < 1 || qty > 25) {
      return { ok: false, error: `Invalid quantity for ${product.name}.` };
    }
    const cleanInscription =
      typeof input.inscription === 'string' ? input.inscription.trim().slice(0, 80) : '';
    const unitPriceInr = calculateUnitPrice(
      product.basePriceInr,
      allowedWeight,
      product.defaultWeight
    );
    const key = `${product.id}__${allowedWeight}__${cleanInscription.toLowerCase()}`;
    verifiedItems.push({
      key,
      productId: product.id,
      name: product.name,
      image: product.image,
      weight: allowedWeight,
      inscription: cleanInscription,
      unitPriceInr,
      quantity: qty,
    });
  }

  const totals = calculateBagTotals(verifiedItems, customer.fulfillment);
  const orderNumber = `RJ19-${crypto.randomInt(1000, 9999)}`;
  const decisionToken = crypto.randomBytes(24).toString('hex');

  return {
    ok: true,
    record: {
      orderNumber,
      createdAt: new Date().toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
      items: verifiedItems,
      subtotalInr: totals.subtotalInr,
      deliveryFeeInr: totals.deliveryFeeInr,
      totalInr: totals.totalInr,
      customer,
      status: 'Pending' as OrderStatus,
      decisionToken,
    },
  };
}
