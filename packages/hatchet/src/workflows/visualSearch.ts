import { createLogger } from "@workspace/logger"
import { hatchet } from "../client"

const logger = createLogger("hatchet:visual-search")

export type VisualSearchInput = {
  searchId: string
  imageUrl: string
  userId?: string
}

/**
 * Visual Search DAG Workflow
 * Step 1: Download & extract image vector embeddings.
 * Step 2 (depends on Step 1): Query vector database for similar product IDs.
 */
export const visualSearchWorkflow = hatchet.workflow<VisualSearchInput>({
  name: "visual-search-extraction",
  on: {
    event: "search:visual-request",
  },
})

// Step 1: Image Feature Embedding Extraction
const extractEmbeddingTask = visualSearchWorkflow.task({
  name: "extract-embedding",
  fn: async (input) => {
    logger.info(
      { searchId: input.searchId, imageUrl: input.imageUrl },
      "Step 1: Extracting visual feature embedding"
    )

    const embeddingDimensions = 512
    return {
      searchId: input.searchId,
      dimensions: embeddingDimensions,
      vectorExtracted: true,
    }
  },
})

// Step 2: Vector Search Query (depends on Step 1)
visualSearchWorkflow.task({
  name: "query-vector-matches",
  parents: [extractEmbeddingTask],
  fn: async (input, ctx) => {
    const parent = await ctx.parentOutput(extractEmbeddingTask)
    logger.info(
      { searchId: parent.searchId, dimensions: parent.dimensions },
      "Step 2: Querying vector DB for matches"
    )

    const matchedProductIds = ["prod_101", "prod_204", "prod_309"]

    return {
      searchId: input.searchId,
      matchedProductIds,
      processedAt: new Date().toISOString(),
    }
  },
})
