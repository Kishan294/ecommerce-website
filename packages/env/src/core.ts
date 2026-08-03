import { createEnv } from "@t3-oss/env-core"
import { aiEnvSchema } from "./domains/ai"
import { appServerEnvSchema } from "./domains/app"
import { databaseEnvSchema } from "./domains/database"
import { mailEnvSchema } from "./domains/mail"
import { redisEnvSchema } from "./domains/redis"
import { triggerEnvSchema } from "./domains/trigger"

/**
 * Pure Node.js Environment Validation for Backend Services, Database Seeders,
 * Migration Scripts, and Background Workers.
 */
export const env = createEnv({
  server: {
    ...appServerEnvSchema,
    ...databaseEnvSchema,
    ...redisEnvSchema,
    ...mailEnvSchema,
    ...aiEnvSchema,
    ...triggerEnvSchema,
  },
  runtimeEnv: process.env,
  skipValidation:
    !!process.env.SKIP_ENV_VALIDATION ||
    process.env.npm_lifecycle_event === "lint",
})

export type CoreEnv = typeof env
