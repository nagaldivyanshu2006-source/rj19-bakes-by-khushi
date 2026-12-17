import type { BakeryProduct, ProductCategory, WeightOption } from '../data/products.ts';

export interface BagItem {
  key: string;
  productId: string;
  name: string;
  image: string;
  weight: WeightOption;
  inscription: string;
  unitPriceInr: number;
  quantity: number;
}

export type OrderStatus = 'Pending' | 'Accepted' | 'Rejected';

export interface OrderCustomerDetails {
  customerName: string;
  phone: string;
  email?: string;
  occasionDate: string;
  fulfillment: 'Home Pickup' | 'Local Delivery';
  address: string;
  notes: string;
}

export interface ConfirmedOrder {
  orderNumber: string;
  createdAt: string;
  items: BagItem[];
  subtotalInr: number;
  deliveryFeeInr: number;
  totalInr: number;
  customer: OrderCustomerDetails;
  status?: OrderStatus;
  decisionReason?: string;
  decidedAt?: string;
}

const WEIGHT_MULTIPLIERS: Record<WeightOption, number> = {
  '250g Bento': 1,
  '0.5 kg': 1,
  '1 kg': 1.85,
  '1.5 kg': 2.65,
  '2 kg': 3.4,
  'Box of 4': 1,
  'Box of 6': 1,
  'Single Roll': 1,
  '300g Packet': 1,
  '500g Packet': 1.6,
  '1kg Pack': 2.8,
};

export function calculateUnitPrice(
  basePriceInr: number,
  weight: WeightOption,
  defaultWeight?: WeightOption
): number {
  // Handle Bento Cake upgraded to 0.5 kg, or Box of 4 Cupcakes upgraded to Box of 6
  if (defaultWeight === '250g Bento' && weight === '0.5 kg') {
    return Math.round((basePriceInr * 1.65) / 10) * 10;
  }
  if (defaultWeight === 'Box of 4' && weight === 'Box of 6') {
    return Math.round((basePriceInr * 1.45) / 10) * 10;
  }
  if (defaultWeight === 'Box of 6' && weight === 'Box of 4') {
    return Math.round((basePriceInr * 0.72) / 10) * 10;
  }
  const multiplier = WEIGHT_MULTIPLIERS[weight] ?? 1;
  return Math.round((basePriceInr * multiplier) / 10) * 10;
}

export function buildBagItemKey(
  productId: string,
  weight: WeightOption,
  inscription: string
): string {
  const cleanNote = inscription.trim().toLowerCase();
  return `${productId}__${weight}__${cleanNote}`;
}

export function addItemToBag(
  bag: BagItem[],
  product: BakeryProduct,
  weight: WeightOption,
  inscription: string,
  quantity: number
): BagItem[] {
  const safeQty = Math.max(1, Math.floor(quantity));
  const cleanInscription = inscription.trim();
  const key = buildBagItemKey(product.id, weight, cleanInscription);
  const unitPriceInr = calculateUnitPrice(product.basePriceInr, weight, product.defaultWeight);

  const existing = bag.find((item) => item.key === key);
  if (existing) {
    return bag.map((item) =>
      item.key === key ? { ...item, quantity: item.quantity + safeQty } : item
    );
  }

  return [
    ...bag,
    {
      key,
      productId: product.id,
      name: product.name,
      image: product.image,
      weight,
      inscription: cleanInscription,
      unitPriceInr,
      quantity: safeQty,
    },
  ];
}

export function updateBagItemQuantity(bag: BagItem[], key: string, delta: number): BagItem[] {
  return bag
    .map((item) => (item.key === key ? { ...item, quantity: item.quantity + delta } : item))
    .filter((item) => item.quantity > 0);
}

export function filterProducts(
  products: BakeryProduct[],
  category: ProductCategory | 'All Bakes',
  searchQuery: string
): BakeryProduct[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();
  return products.filter((product) => {
    const matchesCategory = category === 'All Bakes' || product.category === category;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;
    const haystack = `${product.name} ${product.category} ${product.shortNote} ${product.description}`.toLowerCase();
    return haystack.includes(normalizedQuery);
  });
}

export function calculateBagTotals(
  bag: BagItem[],
  fulfillment: 'Home Pickup' | 'Local Delivery'
): { itemCount: number; subtotalInr: number; deliveryFeeInr: number; totalInr: number } {
  const itemCount = bag.reduce((sum, item) => sum + item.quantity, 0);
  const subtotalInr = bag.reduce((sum, item) => sum + item.unitPriceInr * item.quantity, 0);
  const deliveryFeeInr =
    fulfillment === 'Local Delivery' && subtotalInr > 0 && subtotalInr < 1200 ? 80 : 0;
  return {
    itemCount,
    subtotalInr,
    deliveryFeeInr,
    totalInr: subtotalInr + deliveryFeeInr,
  };
}

export function validateOrderCustomer(
  details: OrderCustomerDetails
): Partial<Record<keyof OrderCustomerDetails, string>> {
  const errors: Partial<Record<keyof OrderCustomerDetails, string>> = {};
  if (!details.customerName.trim()) {
    errors.customerName = 'Please enter your name.';
  }
  const digits = details.phone.replace(/\D/g, '');
  if (digits.length < 10) {
    errors.phone = 'Please enter a valid 10-digit phone number.';
  }
  if (details.email && details.email.trim()) {
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email.trim());
    if (!emailOk) {
      errors.email = 'Please enter a valid email address.';
    }
  }
  if (!details.occasionDate.trim()) {
    errors.occasionDate = 'Please select your preferred occasion or delivery date.';
  }
  if (details.fulfillment === 'Local Delivery' && details.address.trim().length < 6) {
    errors.address = 'Please enter your delivery address.';
  }
  return errors;
}

export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function buildLocalConfirmedOrder(
  items: BagItem[],
  customer: OrderCustomerDetails
): ConfirmedOrder {
  const totals = calculateBagTotals(items, customer.fulfillment);
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return {
    orderNumber: `RJ19-${randomDigits}`,
    createdAt: new Date().toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }),
    items: items.map((item) => ({ ...item })),
    subtotalInr: totals.subtotalInr,
    deliveryFeeInr: totals.deliveryFeeInr,
    totalInr: totals.totalInr,
    customer: {
      ...customer,
      customerName: customer.customerName.trim(),
      phone: customer.phone.trim(),
      email: customer.email?.trim() || undefined,
      address: customer.address.trim(),
      notes: customer.notes.trim(),
    },
    status: 'Pending',
  };
}
