import { env } from "@workspace/env/core"
import pino from "pino"

/**
 * Common sensitive field paths to automatically redact from log output
 */
const REDACTION_PATHS = [
  "password",
  "token",
  "secret",
  "authorization",
  "cookie",
  "creditCard",
  "gstinTaxId",
  "*.password",
  "*.token",
  "*.secret",
  "*.authorization",
  "*.cookie",
  "*.creditCard",
  "*.gstinTaxId",
  "user.password",
  "body.password",
  "headers.authorization",
  "headers.cookie",
]

/**
 * Configure Pino transport based on execution environment
 */
const transport =
  env.NODE_ENV !== "production"
    ? pino.transport({
        target: "pino-pretty",
        options: {
          colorize: true,
          translateTime: "SYS:standard",
          ignore: "pid,hostname",
        },
      })
    : undefined

/**
 * World-class singleton Pino logger instance
 */
export const logger = pino(
  {
    level: env.LOG_LEVEL || "info",
    redact: {
      paths: REDACTION_PATHS,
      censor: "[REDACTED]",
    },
    base: {
      env: env.NODE_ENV,
    },
  },
  transport
)

/**
 * Scoped child logger factory helper for domain-specific logging (e.g. orders, db, ai, auth)
 *
 * @param moduleName The domain or module name (e.g. 'orders', 'payments', 'db')
 * @param defaultContext Optional key-value pairs attached to every log statement
 */
export const createLogger = (
  moduleName: string,
  defaultContext?: Record<string, unknown>
) => {
  return logger.child({
    module: moduleName,
    ...defaultContext,
  })
}

export type Logger = typeof logger
