import { ensureTables, getSql } from './_lib/db.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const email = String(req.body?.email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ message: 'Please enter a valid email address.' });
  }

  const sql = getSql();
  if (!sql) {
    return res.status(503).json({
      message: 'Database is not configured (DATABASE_URL is missing). Subscription was not saved.',
    });
  }

  try {
    await ensureTables(sql);
    await sql`
      INSERT INTO newsletter_subscribers (email, promo_code)
      VALUES (${email}, 'WELCOME10')
      ON CONFLICT (email) DO NOTHING
    `;
  } catch (err) {
    console.error('Failed to save newsletter subscription:', err);
    return res.status(500).json({ message: 'Unable to save subscription to database.' });
  }

  return res.status(201).json({
    subscribed: true,
    persisted: true,
    email,
    promoCode: 'WELCOME10',
  });
}
