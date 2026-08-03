import "dotenv/config"
import { drizzle } from "drizzle-orm/postgres-js"
import postgres from "postgres"

import * as schema from "./schema/index"

const connectionString =
  process.env.DATABASE_URL ||
  "postgresql://postgres:postgres_password@localhost:5432/ecommerce_db"

// Global singleton pattern to prevent pool exhaustion during Next.js Hot Module Replacement (HMR)
const globalForDb = globalThis as unknown as {
  client: postgres.Sql | undefined
}

export const client =
  globalForDb.client ??
  postgres(connectionString, {
    max: process.env.DB_MAX_CONNECTIONS
      ? parseInt(process.env.DB_MAX_CONNECTIONS, 10)
      : 10,
    idle_timeout: 20,
    connect_timeout: 10,
  })

if (process.env.NODE_ENV !== "production") {
  globalForDb.client = client
}

// Create Drizzle ORM database client with full schema
export const db = drizzle(client, { schema })

export * from "./schema/index"
export { schema }
