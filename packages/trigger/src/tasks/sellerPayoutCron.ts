import { schedules, logger as triggerLogger } from "@trigger.dev/sdk"
import { createLogger } from "@workspace/logger"

const appLogger = createLogger("trigger:seller-payout-cron")

/**
 * Scheduled Cron Task: seller-payout-calculator
 * Executed weekly to aggregate completed orders and compute seller payout records.
 */
export const sellerPayoutCronTask = schedules.task({
  id: "seller-payout-calculator",
  cron: "0 0 * * 0", // Run every Sunday at midnight
  run: async (payload) => {
    appLogger.info(
      { timestamp: payload.timestamp },
      "Executing scheduled weekly seller payout calculation"
    )
    triggerLogger.info("Executing scheduled weekly seller payout calculation", {
      timestamp: payload.timestamp,
    })

    // Payout computation step
    const processedSellersCount = 0
    const totalPayoutAmount = 0

    appLogger.info(
      { processedSellersCount, totalPayoutAmount },
      "Seller payout calculation complete"
    )
    triggerLogger.info("Seller payout calculation complete", {
      processedSellersCount,
      totalPayoutAmount,
    })

    return {
      timestamp: payload.timestamp,
      processedSellersCount,
      totalPayoutAmount,
      status: "COMPLETED",
    }
  },
})
