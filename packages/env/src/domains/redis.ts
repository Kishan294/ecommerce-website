import { z } from "zod"

export const redisEnvSchema = {
  REDIS_URL: z.url().default("redis://localhost:6379"),
}
