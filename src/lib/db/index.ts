import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

declare global {
  var __shomonnoyPool: Pool | undefined;
}

function createPool(): Pool {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      "DATABASE_URL is not configured. Copy .env.example to .env.local and provide a PostgreSQL URL."
    );
  }

  const requiresSsl =
    connectionString.includes("sslmode=require") ||
    connectionString.includes("sslmode=verify-full");

  return new Pool({
    connectionString,
    max: 5,
    idleTimeoutMillis: 20_000,
    connectionTimeoutMillis: 10_000,
    ssl: requiresSsl ? { rejectUnauthorized: true } : undefined,
  });
}

export function getPool(): Pool {
  if (!globalThis.__shomonnoyPool) {
    globalThis.__shomonnoyPool = createPool();
  }
  return globalThis.__shomonnoyPool;
}

export function getDb() {
  return drizzle(getPool(), { schema });
}

export { schema };
