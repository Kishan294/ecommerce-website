import { z } from "zod"

export const appServerEnvSchema = {
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  LOG_LEVEL: z
    .enum(["trace", "debug", "info", "warn", "error", "fatal"])
    .default("info"),
}

export const appClientEnvSchema = {
  NEXT_PUBLIC_APP_URL: z.url().default("http://localhost:3000"),
  NEXT_PUBLIC_ENABLE_AI_CHAT: z.coerce.boolean().default(true),
}
