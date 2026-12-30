import assert from 'node:assert/strict';
import test from 'node:test';
import {
  addItemToCart,
  calculateCalories,
  calculateCartTotals,
  calculateSaladCalories,
  calculateSaladPrice,
  calculateUnitPrice,
  createCartItem,
  createOrderRecord,
  createSaladCartItem,
  formatCustomizationSummary,
  formatSaladSummary,
  updateCartItemQuantity,
  wrapFlavorIndex,
} from './pricing.js';
import { FLAVORS, SALADS } from './data.js';

const matcha = FLAVORS[0];

test('calculateUnitPrice adds size, milk, and topping deltas accurately', () => {
  const price = calculateUnitPrice(matcha, {
    size: 'large',
    ice: 'normal',
    sweetness: 75,
    milk: 'oat',
    toppings: ['boba-pearls', 'vanilla-syrup'],
  });
  assert.equal(price, 10.75);
});

test('calculateCalories adjusts for size, milk, toppings, and sweetness', () => {
  const calories = calculateCalories(matcha, {
    size: 'medium',
    ice: 'normal',
    sweetness: 100,
    milk: 'oat',
    toppings: ['whipped-cream'],
  });
  assert.equal(calories, 275);
});

test('formatCustomizationSummary creates readable summary string', () => {
  const summary = formatCustomizationSummary({
    size: 'small',
    ice: 'less',
    sweetness: 50,
    milk: 'coconut',
    toppings: ['boba-pearls'],
  });
  assert.equal(summary, 'Small · Coconut Milk · 50% Sweet · Less Ice · + Boba Pearls');
});

test('cart item keys ignore topping order and merge duplicates', () => {
  const itemA = createCartItem(matcha, {
    size: 'medium',
    ice: 'normal',
    sweetness: 75,
    milk: 'whole',
    toppings: ['boba-pearls', 'caramel-drizzle'],
  });
  const itemB = createCartItem(matcha, {
    size: 'medium',
    ice: 'normal',
    sweetness: 75,
    milk: 'whole',
    toppings: ['caramel-drizzle', 'boba-pearls'],
  });
  const merged = addItemToCart(addItemToCart([], itemA), itemB);
  assert.equal(merged.length, 1);
  assert.equal(merged[0].quantity, 2);
});

test('updateCartItemQuantity increments, decrements, and removes at zero', () => {
  const item = createCartItem(matcha, {
    size: 'medium',
    ice: 'normal',
    sweetness: 75,
    milk: 'whole',
    toppings: [],
  });
  let cart = addItemToCart([], item);
  cart = updateCartItemQuantity(cart, item.key, 1);
  assert.equal(cart[0].quantity, 2);
  cart = updateCartItemQuantity(cart, item.key, -2);
  assert.equal(cart.length, 0);
});

test('calculateCartTotals computes subtotal, 8% tax, and grand total', () => {
  const item = createCartItem(matcha, {
    size: 'medium',
    ice: 'normal',
    sweetness: 75,
    milk: 'whole',
    toppings: [],
  });
  const cart = addItemToCart(addItemToCart([], item), item);
  const totals = calculateCartTotals(cart);
  assert.equal(totals.itemCount, 2);
  assert.equal(totals.subtotal, 15);
  assert.equal(totals.tax, 1.2);
  assert.equal(totals.total, 16.2);
});

test('wrapFlavorIndex wraps cleanly in both directions for 7 flavors', () => {
  assert.equal(wrapFlavorIndex(0, -1, 7), 6);
  assert.equal(wrapFlavorIndex(6, 1, 7), 0);
  assert.equal(wrapFlavorIndex(2, 1, 7), 3);
});

test('createOrderRecord preserves items, customer name, and order ID format', () => {
  const item = createCartItem(FLAVORS[5], {
    size: 'medium',
    ice: 'normal',
    sweetness: 75,
    milk: 'whole',
    toppings: [],
  });
  const order = createOrderRecord([item], '  Sam  ', 0);
  assert.equal(order.id, '#PCL-4820');
  assert.equal(order.customerName, 'Sam');
  assert.equal(order.items.length, 1);
});

test('SALADS catalog exposes 5 distinct salad flavors', () => {
  assert.equal(SALADS.length, 5);
  assert.equal(new Set(SALADS.map((s) => s.id)).size, 5);
});

test('calculateSaladPrice and calculateSaladCalories reflect size, dressing, and add-ons', () => {
  const avocado = SALADS[0];
  const price = calculateSaladPrice(avocado, {
    size: 'large',
    dressing: 'light',
    addons: ['grilled-chicken', 'toasted-seeds'],
  });
  const calories = calculateSaladCalories(avocado, {
    size: 'large',
    dressing: 'light',
    addons: ['grilled-chicken', 'toasted-seeds'],
  });
  assert.equal(price, 19);
  assert.equal(calories, Math.round(390 * 1.35 - 45 + 185 + 75));
});

test('salad cart items merge regardless of addon order and combine with drinks', () => {
  const caesar = SALADS[4];
  const a = createSaladCartItem(caesar, {
    size: 'regular',
    dressing: 'side',
    addons: ['extra-avocado', 'crispy-tofu'],
  });
  const b = createSaladCartItem(caesar, {
    size: 'regular',
    dressing: 'side',
    addons: ['crispy-tofu', 'extra-avocado'],
  });
  const drink = createCartItem(matcha, {
    size: 'medium',
    ice: 'normal',
    sweetness: 75,
    milk: 'whole',
    toppings: [],
  });
  const cart = addItemToCart(addItemToCart(addItemToCart([], a), b), drink);
  assert.equal(cart.length, 2);
  assert.equal(cart[0].quantity, 2);
  assert.equal(
    formatSaladSummary({ size: 'regular', dressing: 'side', addons: ['extra-avocado'] }),
    'Regular Bowl · On Side Dressing · + Extra Avocado'
  );
  const totals = calculateCartTotals(cart);
  assert.equal(totals.itemCount, 3);
});
