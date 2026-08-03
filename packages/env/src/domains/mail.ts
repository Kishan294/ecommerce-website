import { z } from "zod"

export const mailEnvSchema = {
  SMTP_HOST: z.string().min(1).default("localhost"),
  SMTP_PORT: z.coerce.number().default(1025),
}
