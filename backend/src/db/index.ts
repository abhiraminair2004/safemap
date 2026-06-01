import { Pool } from 'pg';
export const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://admin:safemap123@localhost:5432/safemap'
});
pool.on('error', (err) => console.error('DB pool error:', err.message));
