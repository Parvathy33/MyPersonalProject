import { validatePromoCode } from './_lib/pricing.js';

export default function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const { code } = req.body || {};
  const result = validatePromoCode(code);

  if (!result.valid) {
    return res.status(400).json({ message: result.error });
  }

  return res.status(200).json({
    valid: true,
    code: result.code,
    promo: result.promo,
  });
}
