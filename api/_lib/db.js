import { neon } from '@neondatabase/serverless';

let cachedSql = null;
let tablesReadyPromise = null;

export function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  if (!cachedSql) {
    cachedSql = neon(url);
  }
  return cachedSql;
}

export async function ensureTables(sql) {
  if (!tablesReadyPromise) {
    tablesReadyPromise = Promise.all([
      sql`
        CREATE TABLE IF NOT EXISTS orders (
          order_id TEXT PRIMARY KEY,
          customer_name TEXT NOT NULL,
          customer_email TEXT NOT NULL,
          shipping_address JSONB NOT NULL,
          items JSONB NOT NULL,
          item_count INTEGER NOT NULL,
          subtotal INTEGER NOT NULL,
          discount INTEGER NOT NULL DEFAULT 0,
          shipping_cost INTEGER NOT NULL DEFAULT 0,
          total INTEGER NOT NULL,
          eta TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `,
      sql`
        CREATE TABLE IF NOT EXISTS newsletter_subscribers (
          email TEXT PRIMARY KEY,
          promo_code TEXT NOT NULL DEFAULT 'WELCOME10',
          subscribed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `,
    ]).catch((err) => {
      tablesReadyPromise = null;
      throw err;
    });
  }
  return tablesReadyPromise;
}
