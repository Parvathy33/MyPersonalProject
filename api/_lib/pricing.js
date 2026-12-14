import { PRODUCTS } from '../../src/data/products.js';

export const FREE_SHIPPING_THRESHOLD = 75;

export const PROMO_CODES = {
  GLOW15: { code: 'GLOW15', type: 'percent', value: 15, label: '15% off your ritual' },
  WELCOME10: { code: 'WELCOME10', type: 'fixed', value: 10, label: '$10 off your order' },
};

export function validatePromoCode(rawCode) {
  const normalized = String(rawCode || '').trim().toUpperCase();
  if (!normalized) {
    return { valid: false, error: 'Enter a promo code to apply.' };
  }
  const promo = PROMO_CODES[normalized];
  if (!promo) {
    return { valid: false, error: 'Invalid code. Try GLOW15 or WELCOME10.' };
  }
  return { valid: true, code: normalized, promo };
}

export function calculateOrderPricing({ items = [], promoCode = '', shippingMethod = 'standard' }) {
  if (!Array.isArray(items) || items.length === 0) {
    return { error: 'Your bag is empty.' };
  }

  const verifiedItems = [];
  let subtotal = 0;
  let itemCount = 0;

  for (const item of items) {
    const product = PRODUCTS.find((p) => p.id === item.productId);
    if (!product) {
      return { error: `Unknown product: ${item.productId}` };
    }

    const variant =
      product.variants.find((v) => v.id === item.variantId) || product.variants[0];
    const quantity = Number(item.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      return { error: `Invalid quantity for ${product.name}.` };
    }

    const unitPrice = variant.price ?? product.price;
    subtotal += unitPrice * quantity;
    itemCount += quantity;

    verifiedItems.push({
      productId: product.id,
      name: product.name,
      variantId: variant.id,
      variantLabel: variant.label,
      unitPrice,
      quantity,
      lineTotal: unitPrice * quantity,
    });
  }

  let discount = 0;
  let appliedPromo = null;
  if (promoCode) {
    const promoResult = validatePromoCode(promoCode);
    if (!promoResult.valid) {
      return { error: promoResult.error };
    }
    appliedPromo = promoResult.promo;
    discount =
      appliedPromo.type === 'percent'
        ? Math.round((subtotal * appliedPromo.value) / 100)
        : Math.min(subtotal, appliedPromo.value);
  }

  const discountedSubtotal = Math.max(0, subtotal - discount);
  const qualifiesForFreeShipping = discountedSubtotal >= FREE_SHIPPING_THRESHOLD;
  const normalizedShipping = shippingMethod === 'express' ? 'express' : 'standard';
  const shippingCost =
    normalizedShipping === 'express' ? 14 : qualifiesForFreeShipping ? 0 : 6;
  const total = discountedSubtotal + shippingCost;

  return {
    items: verifiedItems,
    itemCount,
    subtotal,
    discount,
    appliedPromo,
    discountedSubtotal,
    shippingMethod: normalizedShipping,
    shippingCost,
    total,
  };
}
