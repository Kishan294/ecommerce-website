import { relations } from "drizzle-orm"
import {
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core"
import { idColumn, moneyColumn, timestamps } from "./common"
import { orders } from "./orders"
import { users } from "./users"

export const paymentGatewayEnum = pgEnum("payment_gateway", [
  "stripe",
  "razorpay",
  "paypal",
  "upi",
  "cod",
  "wallet",
])

export const paymentModeEnum = pgEnum("payment_mode", [
  "card",
  "upi",
  "net_banking",
  "wallet",
  "cod",
  "emi",
])

export const paymentTransactionStatusEnum = pgEnum(
  "payment_transaction_status",
  ["initiated", "pending", "success", "failed", "refunded"]
)

export const refundStatusEnum = pgEnum("refund_status", [
  "pending",
  "processed",
  "failed",
])

export const walletTransactionTypeEnum = pgEnum("wallet_transaction_type", [
  "credit",
  "debit",
])

export const payments = pgTable("payments", {
  id: idColumn(),
  orderId: uuid("order_id")
    .references(() => orders.id, { onDelete: "cascade" })
    .notNull(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
  gateway: paymentGatewayEnum("gateway").notNull(),
  method: paymentModeEnum("method"),
  transactionId: text("transaction_id"),
  amount: moneyColumn("amount").notNull(),
  currency: text("currency").default("INR").notNull(),
  status: paymentTransactionStatusEnum("status").default("initiated").notNull(),
  rawGatewayResponse: jsonb("raw_gateway_response").$type<
    Record<string, unknown>
  >(),
  ...timestamps,
})

export const refunds = pgTable("refunds", {
  id: idColumn(),
  paymentId: uuid("payment_id")
    .references(() => payments.id, { onDelete: "cascade" })
    .notNull(),
  orderId: uuid("order_id")
    .references(() => orders.id, { onDelete: "cascade" })
    .notNull(),
  refundNumber: text("refund_number").notNull().unique(),
  amount: moneyColumn("amount").notNull(),
  reason: text("reason"),
  status: refundStatusEnum("status").default("pending").notNull(),
  gatewayRefundId: text("gateway_refund_id"),
  processedAt: timestamp("processed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
})

export const wallets = pgTable("wallets", {
  id: idColumn(),
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull()
    .unique(),
  balance: moneyColumn("balance").default("0.00").notNull(),
  currency: text("currency").default("INR").notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
})

export const walletTransactions = pgTable("wallet_transactions", {
  id: idColumn(),
  walletId: uuid("wallet_id")
    .references(() => wallets.id, { onDelete: "cascade" })
    .notNull(),
  type: walletTransactionTypeEnum("type").notNull(),
  amount: moneyColumn("amount").notNull(),
  referenceType: text("reference_type"), // refund, cashback, order_payment
  referenceId: text("reference_id"),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
})

// Drizzle Relations (SoC)
export const paymentsRelations = relations(payments, ({ one, many }) => ({
  order: one(orders, {
    fields: [payments.orderId],
    references: [orders.id],
  }),
  user: one(users, {
    fields: [payments.userId],
    references: [users.id],
  }),
  refunds: many(refunds),
}))

export const refundsRelations = relations(refunds, ({ one }) => ({
  payment: one(payments, {
    fields: [refunds.paymentId],
    references: [payments.id],
  }),
  order: one(orders, {
    fields: [refunds.orderId],
    references: [orders.id],
  }),
}))

export const walletsRelations = relations(wallets, ({ one, many }) => ({
  user: one(users, {
    fields: [wallets.userId],
    references: [users.id],
  }),
  transactions: many(walletTransactions),
}))

export const walletTransactionsRelations = relations(
  walletTransactions,
  ({ one }) => ({
    wallet: one(wallets, {
      fields: [walletTransactions.walletId],
      references: [wallets.id],
    }),
  })
)

export type Payment = typeof payments.$inferSelect
export type NewPayment = typeof payments.$inferInsert
export type Refund = typeof refunds.$inferSelect
export type NewRefund = typeof refunds.$inferInsert
export type Wallet = typeof wallets.$inferSelect
export type NewWallet = typeof wallets.$inferInsert
export type WalletTransaction = typeof walletTransactions.$inferSelect
export type NewWalletTransaction = typeof walletTransactions.$inferInsert
