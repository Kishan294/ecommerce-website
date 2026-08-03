import "dotenv/config"
import { env } from "@workspace/env/core"
import { createLogger } from "@workspace/logger"
import { drizzle } from "drizzle-orm/postgres-js"
import postgres from "postgres"

import * as schema from "./schema/index"

const dbLogger = createLogger("db")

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
    onnotice: (notice) => {
      dbLogger.info({ notice: notice.message }, "PostgreSQL Notice")
    },
  })

if (env.NODE_ENV !== "production") {
  globalForDb.client = client
}

dbLogger.info(
  { env: env.NODE_ENV, database: env.POSTGRES_DB },
  "PostgreSQL Drizzle ORM client initialized"
)

// Create Drizzle ORM database client with full schema & relations
export const db = drizzle(client, { schema })

export * from "./schema/index"
export { schema }
