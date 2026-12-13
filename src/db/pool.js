import pg from 'pg';
import { env } from '../config/env.js';

// A pool keeps a few database connections open and reuses them.
// Opening a new connection for every request would be slow.
export const pool = new pg.Pool({ connectionString: env.DATABASE_URL, max: 10 });

export const query = (text, params) => pool.query(text, params);
