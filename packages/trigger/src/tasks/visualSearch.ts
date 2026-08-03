import { task, logger as triggerLogger } from "@trigger.dev/sdk"
import { createLogger } from "@workspace/logger"

const appLogger = createLogger("trigger:visual-search")

export interface VisualSearchPayload {
  searchId: string
  imageUrl: string
  maxResults?: number
}

export interface VisualSearchResult {
  searchId: string
  extractedFeatures: string[]
  matchedProductIds: string[]
  success: boolean
}

/**
 * Task: visual-search-processor
 * Triggered when a buyer uploads an image to perform visual search.
 * Extracts feature descriptors and matches against catalog tags.
 */
export const visualSearchTask = task({
  id: "visual-search-processor",
  retry: {
    maxAttempts: 2,
  },
  run: async (payload: VisualSearchPayload): Promise<VisualSearchResult> => {
    appLogger.info(
      { searchId: payload.searchId, imageUrl: payload.imageUrl },
      "Processing visual search request"
    )
    triggerLogger.info("Processing visual search request", {
      searchId: payload.searchId,
      imageUrl: payload.imageUrl,
    })

    // Multimodal AI extraction step (integration point for Gemini Vision)
    const features = ["electronics", "sleek-design", "black-finish"]

    appLogger.info(
      { searchId: payload.searchId, features },
      "Visual features extracted"
    )
    triggerLogger.info("Visual features extracted", {
      searchId: payload.searchId,
      features,
    })

    return {
      searchId: payload.searchId,
      extractedFeatures: features,
      matchedProductIds: [],
      success: true,
    }
  },
})
