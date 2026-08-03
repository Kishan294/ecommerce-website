import { relations } from "drizzle-orm"
import { pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core"
import { idColumn, moneyColumn, timestamps } from "./common"
import { orderItems } from "./orders"
import { sellerProfiles } from "./users"

export const payoutStatusEnum = pgEnum("payout_status", [
  "pending",
  "processing",
  "paid",
  "failed",
])

export const sellerPayouts = pgTable("seller_payouts", {
  id: idColumn(),
  sellerId: uuid("seller_id")
    .references(() => sellerProfiles.id, { onDelete: "cascade" })
    .notNull(),
  payoutNumber: text("payout_number").notNull().unique(),
  totalEarnings: moneyColumn("total_earnings").notNull(),
  commissionDeducted: moneyColumn("commission_deducted").notNull(),
  taxDeducted: moneyColumn("tax_deducted").default("0.00").notNull(), // TDS / TCS
  netPayoutAmount: moneyColumn("net_payout_amount").notNull(),
  status: payoutStatusEnum("status").default("pending").notNull(),
  bankReferenceNumber: text("bank_reference_number"),
  periodStart: timestamp("period_start").notNull(),
  periodEnd: timestamp("period_end").notNull(),
  paidAt: timestamp("paid_at"),
  ...timestamps,
})

export const sellerPayoutItems = pgTable("seller_payout_items", {
  id: idColumn(),
  payoutId: uuid("payout_id")
    .references(() => sellerPayouts.id, { onDelete: "cascade" })
    .notNull(),
  orderItemId: uuid("order_item_id")
    .references(() => orderItems.id, { onDelete: "cascade" })
    .notNull(),
  grossAmount: moneyColumn("gross_amount").notNull(),
  commissionAmount: moneyColumn("commission_amount").notNull(),
  taxAmount: moneyColumn("tax_amount").default("0.00").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
})

// Drizzle Relations (SoC)
export const sellerPayoutsRelations = relations(
  sellerPayouts,
  ({ one, many }) => ({
    seller: one(sellerProfiles, {
      fields: [sellerPayouts.sellerId],
      references: [sellerProfiles.id],
    }),
    items: many(sellerPayoutItems),
  })
)

export const sellerPayoutItemsRelations = relations(
  sellerPayoutItems,
  ({ one }) => ({
    payout: one(sellerPayouts, {
      fields: [sellerPayoutItems.payoutId],
      references: [sellerPayouts.id],
    }),
    orderItem: one(orderItems, {
      fields: [sellerPayoutItems.orderItemId],
      references: [orderItems.id],
    }),
  })
)

export type SellerPayout = typeof sellerPayouts.$inferSelect
export type NewSellerPayout = typeof sellerPayouts.$inferInsert
export type SellerPayoutItem = typeof sellerPayoutItems.$inferSelect
export type NewSellerPayoutItem = typeof sellerPayoutItems.$inferInsert
