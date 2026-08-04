import { createLogger } from "@workspace/logger"
import { hatchet } from "./client"
import { aiProductIndexingWorkflow } from "./workflows/aiProductIndexing"
import { visualSearchWorkflow } from "./workflows/visualSearch"
import { sellerPayoutCronWorkflow } from "./workflows/sellerPayoutCron"

const logger = createLogger("hatchet:worker")

async function main() {
  logger.info("Initializing Hatchet Worker...")

  const worker = await hatchet.worker("ecommerce-worker", {
    workflows: [
      aiProductIndexingWorkflow,
      visualSearchWorkflow,
      sellerPayoutCronWorkflow,
    ],
  })

  logger.info(
    "Registered workflows: ai-product-indexing, visual-search-extraction, seller-payout-cron"
  )
  logger.info("Hatchet Worker listening for events on gRPC port 7077...")

  await worker.start()
}

main().catch((err) => {
  logger.error({ err }, "Hatchet Worker encountered a fatal error")
  process.exit(1)
})
