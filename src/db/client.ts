// The one database connection pool for the whole app.
//
// A pool keeps a few connections open and hands them out per query, like
// the connection pooling ADO.NET does behind EF Core.
//
// In development Next.js reloads this file on every code change. Without the
// globalThis trick each reload would open a new pool and the database would
// run out of connections, so the pool is kept on globalThis and reused.

import "server-only";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as { pool?: Pool };

const pool =
  globalForDb.pool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5,
  });

if (process.env.NODE_ENV !== "production") globalForDb.pool = pool;

export const db = drizzle(pool, { schema });
