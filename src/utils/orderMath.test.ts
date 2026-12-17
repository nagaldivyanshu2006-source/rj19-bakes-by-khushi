import test from 'node:test';
import assert from 'node:assert/strict';
import { BAKERY_PRODUCTS } from '../data/products';
import {
  addItemToBag,
  calculateBagTotals,
  calculateUnitPrice,
  filterProducts,
  updateBagItemQuantity,
  validateOrderCustomer,
} from './orderMath';

test('calculateUnitPrice scales weight multipliers and bento/cupcake upgrades accurately', () => {
  assert.equal(calculateUnitPrice(650, '0.5 kg', '0.5 kg'), 650);
  assert.equal(calculateUnitPrice(650, '1 kg', '0.5 kg'), 1200);
  assert.equal(calculateUnitPrice(390, '250g Bento', '250g Bento'), 390);
  assert.equal(calculateUnitPrice(390, '0.5 kg', '250g Bento'), 640);
  assert.equal(calculateUnitPrice(480, 'Box of 6', 'Box of 6'), 480);
  assert.equal(calculateUnitPrice(340, 'Box of 6', 'Box of 4'), 490);
});

test('filterProducts filters by category (including JustBake Premium, Bento & Cookies) and search query', () => {
  const all = filterProducts(BAKERY_PRODUCTS, 'All Bakes', '');
  assert.equal(all.length, 27);
  assert.equal(BAKERY_PRODUCTS.some((p) => p.id === 'gourmet-cupcakes-box'), false);

  const premium = filterProducts(BAKERY_PRODUCTS, 'Premium Cakes', '');
  assert.equal(premium.length, 3);

  const bentos = filterProducts(BAKERY_PRODUCTS, 'Bento Cakes', '');
  assert.equal(bentos.length, 2);

  const cookies = filterProducts(BAKERY_PRODUCTS, 'Cookies', '');
  assert.equal(cookies.length, 10);

  const fusion = filterProducts(BAKERY_PRODUCTS, 'Fruit & Fusion', '');
  assert.equal(fusion.length, 5);

  const kitkat = filterProducts(BAKERY_PRODUCTS, 'All Bakes', 'kitkat');
  assert.equal(kitkat.length, 1);
  assert.equal(kitkat[0].id, 'kitkat-cake');

  const rocher = filterProducts(BAKERY_PRODUCTS, 'Premium Cakes', 'rocher');
  assert.equal(rocher.length, 1);
  assert.equal(rocher[0].id, 'rocher-hazelnut-cake');

  const strawberry = BAKERY_PRODUCTS.find((p) => p.id === 'strawberry-cream-cake');
  assert.ok(strawberry);
  assert.equal(strawberry.image, '/images/download_d25bf83e.jpg');
});

test('requested cake base prices strictly match updated menu pricing', () => {
  const expectedPrices: Record<string, number> = {
    'rocher-hazelnut-cake': 800,
    'lotus-biscoff-cake': 800,
    'blueberry-cake': 800,
    'gulab-jamun-cake': 750,
    'rasmalai-cake': 750,
    'classic-vanilla-cake': 400,
    'strawberry-cream-cake': 450,
    'pineapple-cake': 450,
    'black-forest-cake': 500,
    'white-forest-cake': 500,
    'classic-chocolate-cake': 500,
    'chocolate-truffle-cake': 600,
  };
  for (const [id, price] of Object.entries(expectedPrices)) {
    const product = BAKERY_PRODUCTS.find((p) => p.id === id);
    assert.ok(product, `Expected product ${id} to exist`);
    assert.equal(product.basePriceInr, price, `Unexpected price for ${product.name}`);
  }

  const expectedCookies: Array<[string, string, number, string]> = [
    ['butter-cookies-300g', 'Butter Cookies', 180, '/images/1_b42ef36d.jpeg'],
    ['ajwain-cookies-300g', 'Ajwain Cookies', 160, '/images/2_3cf03471.jpeg'],
    ['chocolate-cookies-300g', 'Chocolate Cookies', 210, '/images/3_86b6a637.jpeg'],
    ['nankhatai-cookies-300g', 'Nankhatai Cookies', 190, '/images/4_dd9025a4.jpeg'],
    ['ragi-cookies-300g', 'Ragi Cookies', 210, '/images/5_a36df640.jpeg'],
    ['choco-chips-cookies-300g', 'Choco Chips Cookies', 220, '/images/6_d9679e9a.jpeg'],
    ['kaju-pista-cookies-300g', 'Kaju Pista Cookies', 260, '/images/7_739314d0.jpeg'],
    ['oats-and-berries-cookies-300g', 'Oats and Berries Cookies', 240, '/images/8_89ff30c2.jpeg'],
    ['jeera-cookies-300g', 'Jeera Cookies', 160, '/images/9_fe7a8718.jpeg'],
    ['badam-cookies-300g', 'Badam Cookies', 240, '/images/10_1e07ae14.jpeg'],
  ];
  for (const [id, name, price, image] of expectedCookies) {
    const cookie = BAKERY_PRODUCTS.find((p) => p.id === id);
    assert.ok(cookie, `Expected cookie ${id} to exist`);
    assert.equal(cookie.name, name);
    assert.equal(cookie.basePriceInr, price);
    assert.equal(cookie.image, image);
  }
});

test('addItemToBag merges identical customizations and separates distinct inscriptions', () => {
  const gulab = BAKERY_PRODUCTS.find((p) => p.id === 'gulab-jamun-cake')!;
  let bag = addItemToBag([], gulab, '1 kg', 'Happy Anniversary', 1);
  bag = addItemToBag(bag, gulab, '1 kg', 'happy anniversary', 2);
  assert.equal(bag.length, 1);
  assert.equal(bag[0].quantity, 3);

  bag = addItemToBag(bag, gulab, '0.5 kg', '', 1);
  assert.equal(bag.length, 2);

  bag = updateBagItemQuantity(bag, bag[1].key, -1);
  assert.equal(bag.length, 1);
});

test('calculateBagTotals applies free delivery over 1200 and pickup at 0', () => {
  const bento = BAKERY_PRODUCTS.find((p) => p.id === 'pastel-floral-bento')!;
  const smallBag = addItemToBag([], bento, '250g Bento', 'Love U', 1);
  const deliveryTotals = calculateBagTotals(smallBag, 'Local Delivery');
  assert.equal(deliveryTotals.subtotalInr, 390);
  assert.equal(deliveryTotals.deliveryFeeInr, 80);
  assert.equal(deliveryTotals.totalInr, 470);

  const pickupTotals = calculateBagTotals(smallBag, 'Home Pickup');
  assert.equal(pickupTotals.deliveryFeeInr, 0);
  assert.equal(pickupTotals.totalInr, 390);
});

test('validateOrderCustomer rejects incomplete required fields', () => {
  const invalid = validateOrderCustomer({
    customerName: '',
    phone: '123',
    occasionDate: '',
    fulfillment: 'Local Delivery',
    address: 'abc',
    notes: '',
  });
  assert.ok(invalid.customerName);
  assert.ok(invalid.phone);
  assert.ok(invalid.occasionDate);
  assert.ok(invalid.address);

  const valid = validateOrderCustomer({
    customerName: 'Ananya Sharma',
    phone: '9876543210',
    occasionDate: '2026-12-15',
    fulfillment: 'Home Pickup',
    address: '',
    notes: '',
  });
  assert.deepEqual(valid, {});
});
