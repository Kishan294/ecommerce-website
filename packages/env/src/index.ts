import { createEnv } from "@t3-oss/env-nextjs"
import { aiEnvSchema } from "./domains/ai"
import { appClientEnvSchema, appServerEnvSchema } from "./domains/app"
import { databaseEnvSchema } from "./domains/database"
import { mailEnvSchema } from "./domains/mail"
import { redisEnvSchema } from "./domains/redis"
import { triggerEnvSchema } from "./domains/trigger"

/**
 * Next.js Environment Variable Validation for App Router Frontend & Server Components.
 * Enforces Client/Server Boundaries and Runtime Destructuring.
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
  client: {
    ...appClientEnvSchema,
  },
  experimental__runtimeEnv: {
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_ENABLE_AI_CHAT: process.env.NEXT_PUBLIC_ENABLE_AI_CHAT,
  },
  skipValidation:
    !!process.env.SKIP_ENV_VALIDATION ||
    !!process.env.CI ||
    process.env.npm_lifecycle_event === "lint",
})

export type Env = typeof env
