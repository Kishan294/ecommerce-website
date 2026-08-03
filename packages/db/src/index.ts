import "dotenv/config"
import { env } from "@workspace/env/core"
import { drizzle } from "drizzle-orm/postgres-js"
import postgres from "postgres"

import * as schema from "./schema/index"

// Global singleton pattern to prevent pool exhaustion during Next.js Hot Module Replacement (HMR)
const globalForDb = globalThis as unknown as {
  client: postgres.Sql | undefined
}

export const client =
  globalForDb.client ??
  postgres(env.DATABASE_URL, {
    max: 10,
    idle_timeout: 20,
    connect_timeout: 10,
  })

if (env.NODE_ENV !== "production") {
  globalForDb.client = client
}

// Create Drizzle ORM database client with full schema & relations
export const db = drizzle(client, { schema })

export * from "./schema/index"
export { schema }
