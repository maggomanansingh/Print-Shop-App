import { z } from 'zod';

// Validate environment variables once at startup so the app fails fast
// with a clear message instead of breaking later in a random place.
const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  LOG_LEVEL: z.enum(['silent', 'fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  REDIS_URL: z.string().min(1).optional(),
});

const parsed = schema.safeParse({
  ...process.env,
  // Tests must not need a real database to load the app.
  DATABASE_URL: process.env.DATABASE_URL ?? (process.env.NODE_ENV === 'test' ? 'postgres://test' : undefined),
});

if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
