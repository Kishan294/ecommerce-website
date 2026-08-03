import { z } from "zod"

export const databaseEnvSchema = {
  DATABASE_URL: z
    .url()
    .default(
      "postgresql://postgres:postgres_password@localhost:5432/ecommerce_db"
    ),
  POSTGRES_DB: z.string().min(1).default("ecommerce_db"),
  POSTGRES_USER: z.string().min(1).default("postgres"),
  POSTGRES_PASSWORD: z.string().min(1).default("postgres_password"),
}
