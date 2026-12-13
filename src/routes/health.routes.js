import { Router } from 'express';
import { query } from '../db/pool.js';

export const healthRouter = Router();

// Liveness: is the process up? Needs no database.
healthRouter.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// Readiness: can we reach the database?
healthRouter.get('/health/db', async (_req, res) => {
  try {
    await query('SELECT 1');
    res.json({ status: 'ok', database: 'up' });
  } catch (err) {
    res.status(503).json({ status: 'error', database: 'down' });
  }
});
