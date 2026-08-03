import { z } from "zod"

export const triggerEnvSchema = {
  TRIGGER_API_URL: z.string().url().default("http://localhost:3040"),
  TRIGGER_SECRET_KEY: z.string().optional(),
}
