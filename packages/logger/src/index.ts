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
 * Check if code is running in a Node.js server environment (vs Browser/Client Component)
 */
const isServer = typeof window === "undefined"

/**
 * Configure Pino transport based on execution environment
 * Server Dev: pino-pretty worker thread stream
 * Server Prod: Raw JSON stdout stream
 * Client/Browser: Browser fallback
 */
const transport =
  isServer && env.NODE_ENV !== "production"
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
 * World-class isomorphic Pino logger instance
 */
export const logger = pino(
  {
    level: env.LOG_LEVEL || "info",
    browser: {
      asObject: true,
    },
    redact: {
      paths: REDACTION_PATHS,
      censor: "[REDACTED]",
    },
    base: isServer
      ? {
          env: env.NODE_ENV,
        }
      : undefined,
  },
  transport
)

/**
 * Scoped child logger factory helper with generic context typing
 *
 * @example
 * interface OrderContext { orderId: string; userId?: string }
 * const orderLogger = createLogger<OrderContext>("orders", { orderId: "ORD-123" })
 *
 * @param moduleName The domain or module name (e.g. 'orders', 'payments', 'db')
 * @param defaultContext Optional strongly-typed key-value pairs attached to every log statement
 */
export const createLogger = <
  TContext extends Record<string, unknown> = Record<string, unknown>,
>(
  moduleName: string,
  defaultContext?: TContext
): pino.Logger => {
  return logger.child({
    module: moduleName,
    ...defaultContext,
  })
}

/**
 * Type-safe generic structured logging helper functions
 */
export const logInfo = <TMeta extends Record<string, unknown>>(
  meta: TMeta,
  message: string
) => {
  logger.info(meta as object, message)
}

export const logError = <TMeta extends Record<string, unknown>>(
  meta: TMeta,
  message: string,
  error?: Error | unknown
) => {
  logger.error({ ...meta, err: error } as object, message)
}

export const logWarn = <TMeta extends Record<string, unknown>>(
  meta: TMeta,
  message: string
) => {
  logger.warn(meta as object, message)
}

export const logDebug = <TMeta extends Record<string, unknown>>(
  meta: TMeta,
  message: string
) => {
  logger.debug(meta as object, message)
}

export type Logger = pino.Logger
