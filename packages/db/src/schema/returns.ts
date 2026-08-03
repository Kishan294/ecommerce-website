import { relations } from "drizzle-orm"
import {
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  uuid,
} from "drizzle-orm/pg-core"
import type { AddressDetails } from "./common"
import { idColumn, moneyColumn, timestamps, tzTimestamp } from "./common"
import { orders, orderItems } from "./orders"
import { users } from "./users"

export const returnReasonEnum = pgEnum("return_reason", [
  "defective_item",
  "wrong_item_delivered",
  "size_fit_issue",
  "item_not_as_described",
  "quality_not_expected",
  "changed_mind",
])

export const returnStatusEnum = pgEnum("return_status", [
  "requested",
  "approved",
  "pickup_scheduled",
  "item_picked_up",
  "inspected",
  "completed",
  "rejected",
])

export const returnTypeEnum = pgEnum("return_type", [
  "refund",
  "replacement",
  "exchange",
])

export const returnRequests = pgTable("return_requests", {
  id: idColumn(),
  returnNumber: text("return_number").notNull().unique(),
  orderId: uuid("order_id")
    .references(() => orders.id, { onDelete: "cascade" })
    .notNull(),
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  type: returnTypeEnum("type").default("refund").notNull(),
  status: returnStatusEnum("status").default("requested").notNull(),
  pickupAddress: jsonb("pickup_address").$type<AddressDetails>().notNull(),
  totalRefundAmount: moneyColumn("total_refund_amount"),
  pickupDate: tzTimestamp("pickup_date"),
  adminNotes: text("admin_notes"),
  ...timestamps,
})

export const returnItems = pgTable("return_items", {
  id: idColumn(),
  returnRequestId: uuid("return_request_id")
    .references(() => returnRequests.id, { onDelete: "cascade" })
    .notNull(),
  orderItemId: uuid("order_item_id")
    .references(() => orderItems.id, { onDelete: "cascade" })
    .notNull(),
  quantity: integer("quantity").notNull(),
  reason: returnReasonEnum("reason").notNull(),
  userComments: text("user_comments"),
  proofImages: jsonb("proof_images").$type<string[]>().default([]).notNull(),
  inspectionStatus: text("inspection_status").default("pending"),
  refundAmount: moneyColumn("refund_amount").notNull(),
  createdAt: tzTimestamp("created_at").defaultNow().notNull(),
})

// Drizzle Relations (SoC)
export const returnRequestsRelations = relations(
  returnRequests,
  ({ one, many }) => ({
    order: one(orders, {
      fields: [returnRequests.orderId],
      references: [orders.id],
    }),
    user: one(users, {
      fields: [returnRequests.userId],
      references: [users.id],
    }),
    items: many(returnItems),
  })
)

export const returnItemsRelations = relations(returnItems, ({ one }) => ({
  returnRequest: one(returnRequests, {
    fields: [returnItems.returnRequestId],
    references: [returnRequests.id],
  }),
  orderItem: one(orderItems, {
    fields: [returnItems.orderItemId],
    references: [orderItems.id],
  }),
}))

export type ReturnRequest = typeof returnRequests.$inferSelect
export type NewReturnRequest = typeof returnRequests.$inferInsert
export type ReturnItem = typeof returnItems.$inferSelect
export type NewReturnItem = typeof returnItems.$inferInsert
