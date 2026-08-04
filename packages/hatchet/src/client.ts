import { Hatchet } from "@hatchet-dev/typescript-sdk"

/**
 * Initialize Hatchet client instance.
 * Automatically picks up environment configuration (HATCHET_CLIENT_TOKEN, HATCHET_CLIENT_HOST_PORT, HATCHET_CLIENT_TLS_STRATEGY).
 */
export const hatchet = new Hatchet()
