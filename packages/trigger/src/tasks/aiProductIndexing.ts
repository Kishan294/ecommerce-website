import { task, logger as triggerLogger } from "@trigger.dev/sdk"
import { createLogger } from "@workspace/logger"

const appLogger = createLogger("trigger:ai-product-indexing")

export interface AIProductIndexingPayload {
  productId: string
  title: string
  description: string
  images: string[]
}

export interface AIProductIndexingResult {
  productId: string
  aiTags: string[]
  success: boolean
}

/**
 * Task: ai-product-indexing
 * Triggered asynchronously when a seller uploads a new product.
 * Analyzes product details & images to generate AI search tags.
 */
export const aiProductIndexingTask = task({
  id: "ai-product-indexing",
  retry: {
    maxAttempts: 3,
    minTimeoutInMs: 1000,
    maxTimeoutInMs: 10000,
    factor: 2,
  },
  run: async (
    payload: AIProductIndexingPayload
  ): Promise<AIProductIndexingResult> => {
    appLogger.info(
      { productId: payload.productId, title: payload.title },
      "Starting AI Product Indexing task"
    )
    triggerLogger.info("Starting AI Product Indexing task", {
      productId: payload.productId,
      title: payload.title,
    })

    // Mock AI Tag extraction (Integration point for @google/genai Gemini Vision)
    const generatedTags = [
      ...payload.title
        .toLowerCase()
        .split(" ")
        .filter((w) => w.length > 3),
      "ai-analyzed",
      "featured-catalog",
    ]

    appLogger.info(
      { productId: payload.productId, tags: generatedTags },
      "AI Tags successfully generated"
    )
    triggerLogger.info("AI Tags successfully generated", {
      productId: payload.productId,
      tags: generatedTags,
    })

    return {
      productId: payload.productId,
      aiTags: Array.from(new Set(generatedTags)),
      success: true,
    }
  },
})
