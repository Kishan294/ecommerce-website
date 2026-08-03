import { z } from "zod"

export const aiEnvSchema = {
  GEMINI_API_KEY: z.string().optional(),
  OPENAI_API_KEY: z.string().optional(),
}
