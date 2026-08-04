import { z } from "zod"

export const hatchetEnvSchema = {
  HATCHET_CLIENT_TOKEN: z.string().optional(),
  HATCHET_CLIENT_HOST_PORT: z.string().default("localhost:7077"),
  HATCHET_CLIENT_TLS_STRATEGY: z.enum(["tls", "none"]).default("none"),
}
