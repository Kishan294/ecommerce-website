import { createLogger } from "@workspace/logger"
import { hatchet } from "../client"

const logger = createLogger("hatchet:seller-payout")

/**
 * Weekly Seller Payout Cron Workflow
 * Triggered every Monday at midnight via cron schedule.
 */
export const sellerPayoutCronWorkflow = hatchet.workflow({
  name: "seller-payout-cron",
  on: {
    cron: "0 0 * * 1",
  },
})

sellerPayoutCronWorkflow.task({
  name: "calculate-weekly-payouts",
  fn: async () => {
    logger.info("Executing scheduled weekly seller payout calculation")

    const processedSellersCount = 42
    const totalPayoutAmountUSD = 15420.5

    logger.info(
      {
        sellersProcessed: processedSellersCount,
        totalAmountUSD: totalPayoutAmountUSD,
      },
      "Seller payout calculation complete"
    )

    return {
      sellersProcessed: processedSellersCount,
      totalAmountUSD: totalPayoutAmountUSD,
      executedAt: new Date().toISOString(),
    }
  },
})
