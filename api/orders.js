import { calculateOrderPricing } from './_lib/pricing.js';

export default function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const { customer = {}, items = [], promoCode = '', shippingMethod = 'standard' } = req.body || {};

  const fullName = String(customer.fullName || '').trim();
  const email = String(customer.email || '').trim();
  const address = String(customer.address || '').trim();
  const city = String(customer.city || '').trim();
  const postal = String(customer.postal || '').trim();

  if (!fullName || !email || !address || !city) {
    return res.status(400).json({
      message: 'Please complete your name, email, and delivery address.',
    });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ message: 'Please enter a valid email address.' });
  }

  const pricing = calculateOrderPricing({ items, promoCode, shippingMethod });
  if (pricing.error) {
    return res.status(400).json({ message: pricing.error });
  }

  const orderId = `VD-${Math.floor(100000 + Math.random() * 900000)}`;
  const order = {
    orderId,
    status: 'confirmed',
    name: fullName,
    email,
    shippingAddress: { address, city, postal },
    items: pricing.items,
    itemCount: pricing.itemCount,
    subtotal: pricing.subtotal,
    discount: pricing.discount,
    shippingCost: pricing.shippingCost,
    total: pricing.total,
    eta: pricing.shippingMethod === 'express' ? '2 Business Days' : '4–6 Business Days',
    createdAt: new Date().toISOString(),
  };

  return res.status(201).json(order);
}
