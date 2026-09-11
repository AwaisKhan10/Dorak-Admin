# Dorak backend — permanent DB pool fix (Vercel + Postgres)

Give this file to the backend repo (`dorak-backend`).

Production error from `https://dorak-backend.vercel.app`:

```
Server failed to initialize.
((EMAXCONNSESSION) max clients reached in session mode
- max clients are limited to pool_size: 15)
```

Admin (`https://dorak-admin.vercel.app`) cannot reliably create/update data until this is fixed.

---

## What is broken

Vercel serverless opens a **new Node process (and DB client) per request**.

Postgres / PgBouncer is running in **session mode** with **`pool_size: 15`**.

Each cold start holds a session connection. Admin login fires many `/admin/*` calls. Connections are not returned, the pool fills, then **every** request fails — including Add Category / Add Game.

Health (`GET /api/health`) still works because it does not open Postgres.

---

## Fix (do all three)

### 1) Use the pooled (transaction) connection URL

Do **not** use the direct / session URL on Vercel.

| Provider | Wrong (causes this error) | Correct on Vercel |
|---|---|---|
| **Neon** | `ep-xxx.region.aws.neon.tech` (direct) | `ep-xxx-pooler.region.aws.neon.tech` |
| **Supabase** | Port **5432** | Port **6543** (Transaction pooler) |
| **PgBouncer** | `pool_mode=session` | `pool_mode=transaction` |

Vercel env:

```
DATABASE_URL=<pooled / transaction URL>
DIRECT_URL=<direct / session URL>   # migrations only, not the app
```

Neon pooled URL example:

```
postgresql://USER:PASSWORD@ep-xxxx-pooler.region.aws.neon.tech/neondb?sslmode=require
```

Supabase pooled URL example:

```
postgresql://postgres.PROJECT:PASSWORD@aws-0-REGION.pooler.supabase.com:6543/postgres
```

### 2) One DB connection per serverless instance

Append to `DATABASE_URL`:

```
?sslmode=require&pgbouncer=true&connection_limit=1
```

If the URL already has `?`, use `&`.

**Prisma** (`schema.prisma`):

```prisma
datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}
```

Reuse **one** Prisma client (do not `new PrismaClient()` inside each handler):

```js
// src/db.js  (or lib/prisma.js)
import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: ['error'],
  })

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}
```

**node-postgres / Knex / Drizzle:**

```js
import pg from 'pg'

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  max: 1,
  idleTimeoutMillis: 10_000,
  connectionTimeoutMillis: 5_000,
  allowExitOnIdle: true,
})
```

Never create a new `Pool()` / `PrismaClient()` on every request.

### 3) Do not connect to the DB while the server is “booting”

The current error is `Server failed to initialize` — the app tries to connect at **startup**. On Vercel that runs on **every** cold start and burns pool slots.

- Connect lazily on the **first real query**, not in `index.js` top-level `await pool.connect()`.
- Keep `/api/health` free of Postgres.
- If DB is down, return `503` with JSON — **do not** skip CORS middleware.

CORS must run **before** DB init so the admin origin always gets:

```
Access-Control-Allow-Origin: https://dorak-admin.vercel.app
Access-Control-Allow-Credentials: true
Access-Control-Allow-Headers: Content-Type, Authorization
```

Also allow:

- `https://dorak-admin.vercel.app`
- `http://localhost:5174`
- `http://localhost:5173`

Right now CORS is missing on pool failures, so the browser shows `Failed to fetch`.

---

## Prisma + Vercel checklist

```bash
npx prisma migrate deploy   # uses DIRECT_URL
```

Runtime uses `DATABASE_URL` (pooled, `connection_limit=1`).

`vercel.json` / project env:

- `DATABASE_URL` = pooled
- `DIRECT_URL` = direct (migrations / introspection only)

---

## How to verify

1. Redeploy backend.
2. Hit `GET https://dorak-backend.vercel.app/api/health` → 200.
3. Login as admin, then:

```
POST /api/admin/categories
GET  /api/admin/games
GET  /api/admin/dashboard/stats
```

4. Repeat ~20 times quickly. You should **not** see `EMAXCONNSESSION`.
5. Admin: Add Category / Add Game should save without the pink banner.

---

## Do not

- Increase `pool_size` on a tiny Neon/Supabase plan and call it fixed (serverless will still leak session connections).
- Use session-mode PgBouncer with Vercel.
- Create a DB pool per request.
- Connect to Postgres in the health route.

---

## Optional (best for Vercel + Neon)

Use Neon’s serverless driver instead of a TCP pool:

```bash
npm i @neondatabase/serverless
```

```js
import { neon } from '@neondatabase/serverless'

export const sql = neon(process.env.DATABASE_URL)
```

Or Prisma adapter `@prisma/adapter-neon`. This avoids held TCP sessions entirely.
