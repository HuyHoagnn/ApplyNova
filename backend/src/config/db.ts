import { Pool } from 'pg';
import { env } from './env';

const connectionUrl = new URL(env.databaseUrl);
const requiresSsl =
  connectionUrl.searchParams.has('sslmode') ||
  connectionUrl.hostname.includes('supabase');
connectionUrl.searchParams.delete('sslmode');

export const pool = new Pool({
  connectionString: connectionUrl.toString(),
  ssl: requiresSsl ? { rejectUnauthorized: false } : undefined,
  max: 10,
});

pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL pool error:', err);
});
