import { createApp } from './app.js';
import { env } from './config/env.js';
import { logger } from './lib/logger.js';
import { pool } from './db/pool.js';

const app = createApp();
const server = app.listen(env.PORT, () => {
  logger.info(`print-shop-api listening on port ${env.PORT}`);
});

// Graceful shutdown: finish in-flight requests, then close the DB pool.
function shutdown(signal) {
  logger.info(`${signal} received, shutting down`);
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
