import { ensureTables, getSql } from './_lib/db.js';
import { calculateOrderPricing } from './_lib/pricing.js';

export default async function handler(req, res) {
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
  const shippingAddress = { address, city, postal };
  const eta = pricing.shippingMethod === 'express' ? '2 Business Days' : '4–6 Business Days';
  const createdAt = new Date().toISOString();

  const sql = getSql();
  if (!sql) {
    return res.status(503).json({
      message: 'Database is not configured (DATABASE_URL is missing). Order was not saved.',
    });
  }

  try {
    await ensureTables(sql);
    await sql`
      INSERT INTO orders (
        order_id,
        customer_name,
        customer_email,
        shipping_address,
        items,
        item_count,
        subtotal,
        discount,
        shipping_cost,
        total,
        eta,
        created_at
      ) VALUES (
        ${orderId},
        ${fullName},
        ${email},
        ${JSON.stringify(shippingAddress)}::jsonb,
        ${JSON.stringify(pricing.items)}::jsonb,
        ${pricing.itemCount},
        ${pricing.subtotal},
        ${pricing.discount},
        ${pricing.shippingCost},
        ${pricing.total},
        ${eta},
        ${createdAt}::timestamptz
      )
    `;
  } catch (err) {
    console.error('Failed to save order:', err);
    return res.status(500).json({ message: 'Unable to save order to database.' });
  }

  return res.status(201).json({
    orderId,
    status: 'confirmed',
    persisted: true,
    name: fullName,
    email,
    shippingAddress,
    items: pricing.items,
    itemCount: pricing.itemCount,
    subtotal: pricing.subtotal,
    discount: pricing.discount,
    shippingCost: pricing.shippingCost,
    total: pricing.total,
    eta,
    createdAt,
  });
}
