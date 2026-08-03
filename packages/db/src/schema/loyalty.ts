import { relations } from "drizzle-orm"
import {
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core"
import { idColumn, timestamps } from "./common"
import { orders } from "./orders"
import { users } from "./users"

export const loyaltyTierEnum = pgEnum("loyalty_tier", [
  "bronze",
  "silver",
  "gold",
  "platinum",
  "vip",
])

export const rewardTransactionTypeEnum = pgEnum("reward_transaction_type", [
  "earned",
  "redeemed",
  "expired",
  "bonus",
])

export const loyaltyAccounts = pgTable("loyalty_accounts", {
  id: idColumn(),
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull()
    .unique(),
  pointsBalance: integer("points_balance").default(0).notNull(),
  lifetimePointsEarned: integer("lifetime_points_earned").default(0).notNull(),
  tier: loyaltyTierEnum("tier").default("bronze").notNull(),
  ...timestamps,
})

export const rewardTransactions = pgTable("reward_transactions", {
  id: idColumn(),
  accountId: uuid("account_id")
    .references(() => loyaltyAccounts.id, { onDelete: "cascade" })
    .notNull(),
  orderId: uuid("order_id").references(() => orders.id, {
    onDelete: "set null",
  }),
  type: rewardTransactionTypeEnum("type").notNull(),
  points: integer("points").notNull(),
  description: text("description").notNull(),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
})

// Drizzle Relations (SoC)
export const loyaltyAccountsRelations = relations(
  loyaltyAccounts,
  ({ one, many }) => ({
    user: one(users, {
      fields: [loyaltyAccounts.userId],
      references: [users.id],
    }),
    transactions: many(rewardTransactions),
  })
)

export const rewardTransactionsRelations = relations(
  rewardTransactions,
  ({ one }) => ({
    account: one(loyaltyAccounts, {
      fields: [rewardTransactions.accountId],
      references: [loyaltyAccounts.id],
    }),
    order: one(orders, {
      fields: [rewardTransactions.orderId],
      references: [orders.id],
    }),
  })
)

export type LoyaltyAccount = typeof loyaltyAccounts.$inferSelect
export type NewLoyaltyAccount = typeof loyaltyAccounts.$inferInsert
export type RewardTransaction = typeof rewardTransactions.$inferSelect
export type NewRewardTransaction = typeof rewardTransactions.$inferInsert
