import { randomUUID } from 'node:crypto';
import express from 'express';
import pinoHttp from 'pino-http';
import { logger } from './lib/logger.js';
import { healthRouter } from './routes/health.routes.js';

// createApp() builds the Express app without starting a server,
// so tests can call it directly with Supertest.
export function createApp() {
  const app = express();
  app.disable('x-powered-by');

  app.use(express.json({ limit: '100kb' }));

  // Every request gets an ID, echoed back in a header and attached to every log line.
  app.use(
    pinoHttp({
      logger,
      genReqId: (req, res) => {
        const id = req.headers['x-request-id'] ?? randomUUID();
        res.setHeader('x-request-id', id);
        return id;
      },
    }),
  );

  app.use(healthRouter);

  app.use((_req, res) => {
    res.status(404).json({ error: 'not_found' });
  });

  // Central error handler: never leak internals to the client.
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, _next) => {
    req.log.error({ err }, 'unhandled error');
    res.status(500).json({ error: 'internal_error' });
  });

  return app;
}
