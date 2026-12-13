# Print Shop API

Backend for a college print shop app: students order and pay ahead, collect with a token.
Node.js (LTS) + Express + PostgreSQL + Redis. Plain JavaScript (ES modules).

## Run it locally

```bash
cp .env.example .env          # dev-only values; never commit real secrets
docker compose up -d          # Postgres 16 and Redis 7
npm install
npm run migrate:up            # creates users, shops, price_rules
npm run dev                   # http://localhost:3000/health and /health/db
npm test
```

## Layout

```
migrations/           database schema changes, in order
src/config/env.js     validated environment variables
src/db/pool.js        PostgreSQL connection pool
src/routes/           HTTP routes
src/modules/pricing/  pricing logic (pure, unit tested)
test/                 Vitest + Supertest
```

## Rules

- Money is whole paise (integer). Rs. 2 per page = 200.
- The server always recalculates price; the client's price is never trusted.
- Never commit secrets. Use `.env` locally and CI/host secrets elsewhere.
