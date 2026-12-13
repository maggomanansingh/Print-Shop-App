import pino from 'pino';
import { env } from '../config/env.js';

export const logger = pino({
  level: env.LOG_LEVEL,
  // Pretty output only in development; JSON logs elsewhere.
  transport: env.NODE_ENV === 'development' ? { target: 'pino-pretty' } : undefined,
});
