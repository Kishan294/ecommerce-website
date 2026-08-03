import { relations } from "drizzle-orm"
import { pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core"
import { idColumn, moneyColumn, ratingColumn, timestamps } from "./common"
import { orders } from "./orders"
import { users } from "./users"

export const affiliateStatusEnum = pgEnum("affiliate_status", [
  "pending",
  "active",
  "suspended",
  "rejected",
])

export const referralCommissionStatusEnum = pgEnum(
  "referral_commission_status",
  ["pending", "approved", "paid", "rejected"]
)

export const affiliateAccounts = pgTable("affiliate_accounts", {
  id: idColumn(),
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull()
    .unique(),
  referralCode: text("referral_code").notNull().unique(), // e.g. REF-JOHN123
  commissionRate: ratingColumn("commission_rate").default("5.00").notNull(), // Percentage
  totalEarnings: moneyColumn("total_earnings").default("0.00").notNull(),
  paidEarnings: moneyColumn("paid_earnings").default("0.00").notNull(),
  status: affiliateStatusEnum("status").default("pending").notNull(),
  ...timestamps,
})

export const affiliateReferrals = pgTable("affiliate_referrals", {
  id: idColumn(),
  affiliateId: uuid("affiliate_id")
    .references(() => affiliateAccounts.id, { onDelete: "cascade" })
    .notNull(),
  referredUserId: uuid("referred_user_id").references(() => users.id, {
    onDelete: "set null",
  }),
  orderId: uuid("order_id")
    .references(() => orders.id, { onDelete: "cascade" })
    .notNull(),
  commissionAmount: moneyColumn("commission_amount").notNull(),
  status: referralCommissionStatusEnum("status").default("pending").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
})

// Drizzle Relations (SoC)
export const affiliateAccountsRelations = relations(
  affiliateAccounts,
  ({ one, many }) => ({
    user: one(users, {
      fields: [affiliateAccounts.userId],
      references: [users.id],
    }),
    referrals: many(affiliateReferrals),
  })
)

export const affiliateReferralsRelations = relations(
  affiliateReferrals,
  ({ one }) => ({
    affiliate: one(affiliateAccounts, {
      fields: [affiliateReferrals.affiliateId],
      references: [affiliateAccounts.id],
    }),
    referredUser: one(users, {
      fields: [affiliateReferrals.referredUserId],
      references: [users.id],
    }),
    order: one(orders, {
      fields: [affiliateReferrals.orderId],
      references: [orders.id],
    }),
  })
)

export type AffiliateAccount = typeof affiliateAccounts.$inferSelect
export type NewAffiliateAccount = typeof affiliateAccounts.$inferInsert
export type AffiliateReferral = typeof affiliateReferrals.$inferSelect
export type NewAffiliateReferral = typeof affiliateReferrals.$inferInsert
