// Pure pricing, calorie, cart, order, and wrapping helpers (Vanilla JS)

import {
  ICE_OPTIONS,
  MILK_OPTIONS,
  SALAD_ADDON_OPTIONS,
  SALAD_DRESSING_OPTIONS,
  SALAD_SIZE_OPTIONS,
  SIZE_OPTIONS,
  TOPPING_OPTIONS,
} from './data.js';

export const TAX_RATE = 0.08;
export const CART_STORAGE_KEY = 'pocalo_cart_v1';
export const ORDERS_STORAGE_KEY = 'pocalo_orders_v1';

export function formatCurrency(amount) {
  return `$${Number(amount).toFixed(2)}`;
}

export function calculateUnitPrice(flavor, customization) {
  const size = SIZE_OPTIONS.find((s) => s.id === customization.size) || SIZE_OPTIONS[1];
  const milk = MILK_OPTIONS.find((m) => m.id === customization.milk) || MILK_OPTIONS[0];
  const toppingsTotal = customization.toppings.reduce((sum, id) => {
    const found = TOPPING_OPTIONS.find((t) => t.id === id);
    return sum + (found ? found.priceDelta : 0);
  }, 0);

  return Math.round((flavor.basePrice + size.priceDelta + milk.priceDelta + toppingsTotal) * 100) / 100;
}

export function calculateCalories(flavor, customization) {
  const size = SIZE_OPTIONS.find((s) => s.id === customization.size) || SIZE_OPTIONS[1];
  const milk = MILK_OPTIONS.find((m) => m.id === customization.milk) || MILK_OPTIONS[0];
  const toppingsCalories = customization.toppings.reduce((sum, id) => {
    const found = TOPPING_OPTIONS.find((t) => t.id === id);
    return sum + (found ? found.calorieDelta : 0);
  }, 0);
  const sweetnessDelta = Math.round(((customization.sweetness - 75) / 25) * 15);
  return Math.max(
    40,
    Math.round(flavor.caloriesBase * size.calorieMultiplier + milk.calorieDelta + toppingsCalories + sweetnessDelta)
  );
}

export function formatCustomizationSummary(customization) {
  const size = SIZE_OPTIONS.find((s) => s.id === customization.size)?.label || 'Medium';
  const milk = MILK_OPTIONS.find((m) => m.id === customization.milk)?.label || 'Whole';
  const ice = ICE_OPTIONS.find((i) => i.id === customization.ice)?.label || 'Normal';
  const toppingLabels = customization.toppings
    .map((id) => TOPPING_OPTIONS.find((t) => t.id === id)?.label)
    .filter(Boolean);

  const baseParts = [
    size,
    `${milk} Milk`,
    `${customization.sweetness}% Sweet`,
    ice === 'No Ice' ? 'No Ice' : `${ice} Ice`,
  ];

  if (toppingLabels.length > 0) {
    baseParts.push(`+ ${toppingLabels.join(', ')}`);
  }

  return baseParts.join(' · ');
}

export function buildCartItemKey(flavorId, customization) {
  const sortedToppings = [...customization.toppings].sort().join(',');
  return [
    flavorId,
    customization.size,
    customization.ice,
    customization.sweetness,
    customization.milk,
    sortedToppings,
  ].join('|');
}

export function createCartItem(flavor, customization) {
  const normalized = {
    ...customization,
    toppings: [...customization.toppings].sort(),
  };

  return {
    key: buildCartItemKey(flavor.id, normalized),
    flavorId: flavor.id,
    flavorName: flavor.name,
    image: flavor.image,
    accentColor: flavor.cardAccent,
    customization: normalized,
    summary: formatCustomizationSummary(normalized),
    unitPrice: calculateUnitPrice(flavor, normalized),
    calories: calculateCalories(flavor, normalized),
    quantity: 1,
  };
}

export function calculateSaladPrice(salad, customization) {
  const size = SALAD_SIZE_OPTIONS.find((s) => s.id === customization.size) || SALAD_SIZE_OPTIONS[0];
  const addonsTotal = customization.addons.reduce((sum, id) => {
    const found = SALAD_ADDON_OPTIONS.find((a) => a.id === id);
    return sum + (found ? found.priceDelta : 0);
  }, 0);
  return Math.round((salad.basePrice + size.priceDelta + addonsTotal) * 100) / 100;
}

export function calculateSaladCalories(salad, customization) {
  const size = SALAD_SIZE_OPTIONS.find((s) => s.id === customization.size) || SALAD_SIZE_OPTIONS[0];
  const dressingDelta = customization.dressing === 'light' ? -45 : 0;
  const addonsCalories = customization.addons.reduce((sum, id) => {
    const found = SALAD_ADDON_OPTIONS.find((a) => a.id === id);
    return sum + (found ? found.calorieDelta : 0);
  }, 0);
  return Math.max(120, Math.round(salad.caloriesBase * size.calorieMultiplier + dressingDelta + addonsCalories));
}

export function formatSaladSummary(customization) {
  const size = SALAD_SIZE_OPTIONS.find((s) => s.id === customization.size)?.label || 'Regular';
  const dressing = SALAD_DRESSING_OPTIONS.find((d) => d.id === customization.dressing)?.label || 'Tossed';
  const addonLabels = customization.addons
    .map((id) => SALAD_ADDON_OPTIONS.find((a) => a.id === id)?.label)
    .filter(Boolean);

  const parts = [`${size} Bowl`, `${dressing} Dressing`];
  if (addonLabels.length > 0) {
    parts.push(`+ ${addonLabels.join(', ')}`);
  }
  return parts.join(' · ');
}

export function buildSaladCartKey(saladId, customization) {
  const sortedAddons = [...customization.addons].sort().join(',');
  return ['salad', saladId, customization.size, customization.dressing, sortedAddons].join('|');
}

export function createSaladCartItem(salad, customization) {
  const normalized = {
    size: customization.size,
    dressing: customization.dressing,
    addons: [...customization.addons].sort(),
  };

  return {
    key: buildSaladCartKey(salad.id, normalized),
    itemType: 'salad',
    flavorId: salad.id,
    flavorName: salad.name,
    image: salad.image,
    accentColor: salad.cardAccent,
    customization: normalized,
    summary: formatSaladSummary(normalized),
    unitPrice: calculateSaladPrice(salad, normalized),
    calories: calculateSaladCalories(salad, normalized),
    quantity: 1,
  };
}

export function addItemToCart(cart, newItem) {
  const existingIndex = cart.findIndex((item) => item.key === newItem.key);
  if (existingIndex === -1) {
    return [...cart, { ...newItem }];
  }
  return cart.map((item, idx) =>
    idx === existingIndex ? { ...item, quantity: item.quantity + newItem.quantity } : item
  );
}

export function updateCartItemQuantity(cart, itemKey, delta) {
  return cart
    .map((item) => (item.key === itemKey ? { ...item, quantity: item.quantity + delta } : item))
    .filter((item) => item.quantity > 0);
}

export function calculateCartTotals(items) {
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const rawSubtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const subtotal = Math.round(rawSubtotal * 100) / 100;
  const tax = Math.round(subtotal * TAX_RATE * 100) / 100;
  const total = Math.round((subtotal + tax) * 100) / 100;
  return { itemCount, subtotal, tax, total };
}

export function wrapFlavorIndex(current, delta, total) {
  if (total <= 0) return 0;
  return ((current + delta) % total + total) % total;
}

export function generateOrderId(seedNumber) {
  const num = seedNumber ?? Math.floor(1000 + Math.random() * 9000);
  return `#PCL-${num}`;
}

export function createOrderRecord(items, customerName, existingCount = 0) {
  const totals = calculateCartTotals(items);
  const prepMinutes = Math.min(14, Math.max(4, 3 + items.reduce((sum, i) => sum + i.quantity, 0)));
  return {
    id: generateOrderId(4820 + existingCount),
    customerName: customerName.trim(),
    placedAt: new Date().toISOString(),
    prepMinutes,
    items: items.map((item) => ({ ...item })),
    subtotal: totals.subtotal,
    tax: totals.tax,
    total: totals.total,
  };
}
