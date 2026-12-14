import { getSql } from './_lib/db.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const sql = getSql();
  let database = 'not-configured';

  if (sql) {
    try {
      await sql`SELECT 1`;
      database = 'connected';
    } catch {
      return res.status(500).json({
        ok: false,
        service: 'velvet-dew-api',
        database: 'error',
        timestamp: new Date().toISOString(),
      });
    }
  }

  return res.status(200).json({
    ok: true,
    service: 'velvet-dew-api',
    database,
    timestamp: new Date().toISOString(),
  });
}
