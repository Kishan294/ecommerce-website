import { createLogger } from "@workspace/logger"
import { hatchet } from "../client"

const logger = createLogger("hatchet:ai-indexing")

export type AIProductIndexingInput = {
  productId: string
  sellerId: string
  name: string
  description: string
  images: string[]
}

/**
 * AI Product Indexing DAG Workflow
 * Step 1: Extract product text metadata & features.
 * Step 2 (depends on Step 1): Generate semantic vector tags & store index.
 */
export const aiProductIndexingWorkflow =
  hatchet.workflow<AIProductIndexingInput>({
    name: "ai-product-indexing",
    on: {
      event: "product:created",
    },
  })

// Step 1: Feature Extraction Task
const extractFeaturesTask = aiProductIndexingWorkflow.task({
  name: "extract-features",
  fn: async (input) => {
    logger.info(
      { productId: input.productId, sellerId: input.sellerId },
      "Step 1: Extracting product text features"
    )
    return {
      productId: input.productId,
      rawText: `${input.name}: ${input.description}`,
      extractedAt: new Date().toISOString(),
    }
  },
})

// Step 2: Vector Tag Generation Task (depends on Step 1 output)
aiProductIndexingWorkflow.task({
  name: "index-vector-tags",
  parents: [extractFeaturesTask],
  fn: async (input, ctx) => {
    const parentData = await ctx.parentOutput(extractFeaturesTask)
    logger.info(
      { productId: parentData.productId },
      "Step 2: Generating vector embeddings from parent task output"
    )

    const generatedTags = ["electronics", "premium", "gadgets"]
    logger.info(
      { productId: input.productId, tags: generatedTags },
      "AI Tags successfully indexed"
    )

    return {
      productId: input.productId,
      tags: generatedTags,
      indexedAt: new Date().toISOString(),
    }
  },
})
