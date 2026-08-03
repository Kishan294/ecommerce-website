import { configure } from "@trigger.dev/sdk"
import { env } from "@workspace/env/core"

/**
 * Configure Trigger.dev client for self-hosted or cloud execution.
 * Uses validated environment variables TRIGGER_API_URL and TRIGGER_SECRET_KEY.
 */
export function initTriggerClient() {
  const apiUrl = env.TRIGGER_API_URL
  const secretKey = env.TRIGGER_SECRET_KEY

  if (secretKey) {
    configure({
      secretKey,
      baseURL: apiUrl,
    })
  }

  return {
    apiUrl,
    isConfigured: Boolean(secretKey),
  }
}

export * from "@trigger.dev/sdk"
