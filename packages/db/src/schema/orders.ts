import { relations } from "drizzle-orm"
import {
  doublePrecision,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  uuid,
} from "drizzle-orm/pg-core"
import { affiliateReferrals } from "./affiliates"
import { aiFraudDetectionLogs } from "./ai"
import type { AddressDetails } from "./common"
import { idColumn, moneyColumn, timestamps, tzTimestamp } from "./common"
import { invoices } from "./invoices"
import { rewardTransactions } from "./loyalty"
import { payments, refunds } from "./payments"
import { sellerPayoutItems } from "./payouts"
import { products, productVariants } from "./products"
import { couponUsages } from "./promotions"
import { returnItems, returnRequests } from "./returns"
import { productReviews } from "./reviews"
import { sellerProfiles, users } from "./users"

export const orderStatusEnum = pgEnum("order_status", [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "out_for_delivery",
  "delivered",
  "cancelled",
  "returned",
  "failed",
])

export const orderItemStatusEnum = pgEnum("order_item_status", [
  "pending",
  "confirmed",
  "packed",
  "shipped",
  "out_for_delivery",
  "delivered",
  "cancelled",
  "return_requested",
  "returned",
])

export const paymentStatusEnum = pgEnum("payment_status", [
  "unpaid",
  "authorized",
  "paid",
  "refunded",
  "partially_refunded",
  "failed",
])

export const orders = pgTable("orders", {
  id: idColumn(),
  orderNumber: text("order_number").notNull().unique(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
  status: orderStatusEnum("status").default("pending").notNull(),
  paymentStatus: paymentStatusEnum("payment_status")
    .default("unpaid")
    .notNull(),
  subtotal: moneyColumn("subtotal").notNull(),
  taxAmount: moneyColumn("tax_amount").default("0.00").notNull(),
  shippingFee: moneyColumn("shipping_fee").default("0.00").notNull(),
  discountAmount: moneyColumn("discount_amount").default("0.00").notNull(),
  totalAmount: moneyColumn("total_amount").notNull(),
  shippingAddress: jsonb("shipping_address").$type<AddressDetails>().notNull(),
  billingAddress: jsonb("billing_address").$type<AddressDetails>(),
  estimatedDeliveryDate: tzTimestamp("estimated_delivery_date"),
  ...timestamps,
})

export const orderItems = pgTable("order_items", {
  id: idColumn(),
  orderId: uuid("order_id")
    .references(() => orders.id, { onDelete: "cascade" })
    .notNull(),
  sellerId: uuid("seller_id").references(() => sellerProfiles.id, {
    onDelete: "set null",
  }),
  productId: uuid("product_id").references(() => products.id, {
    onDelete: "set null",
  }),
  variantId: uuid("variant_id").references(() => productVariants.id, {
    onDelete: "set null",
  }),
  productName: text("product_name").notNull(),
  sku: text("sku"),
  quantity: integer("quantity").notNull(),
  price: moneyColumn("price").notNull(),
  tax: moneyColumn("tax").default("0.00").notNull(),
  status: orderItemStatusEnum("status").default("pending").notNull(),
  trackingNumber: text("tracking_number"),
  createdAt: tzTimestamp("created_at").defaultNow().notNull(),
})

export const orderTrackingLogs = pgTable("order_tracking_logs", {
  id: idColumn(),
  orderId: uuid("order_id")
    .references(() => orders.id, { onDelete: "cascade" })
    .notNull(),
  orderItemId: uuid("order_item_id").references(() => orderItems.id, {
    onDelete: "cascade",
  }),
  status: text("status").notNull(),
  location: text("location"),
  notes: text("notes"),
  latitude: doublePrecision("latitude"),
  longitude: doublePrecision("longitude"),
  createdAt: tzTimestamp("created_at").defaultNow().notNull(),
})

export const shipments = pgTable("shipments", {
  id: idColumn(),
  orderId: uuid("order_id")
    .references(() => orders.id, { onDelete: "cascade" })
    .notNull(),
  courierPartner: text("courier_partner").notNull(),
  awbNumber: text("awb_number").notNull().unique(),
  dispatchDate: tzTimestamp("dispatch_date"),
  deliveryDate: tzTimestamp("delivery_date"),
  status: text("status").default("manifested").notNull(),
  createdAt: tzTimestamp("created_at").defaultNow().notNull(),
})

// Drizzle Relations (SoC)
export const ordersRelations = relations(orders, ({ one, many }) => ({
  user: one(users, {
    fields: [orders.userId],
    references: [users.id],
  }),
  items: many(orderItems),
  trackingLogs: many(orderTrackingLogs),
  shipments: many(shipments),
  payments: many(payments),
  refunds: many(refunds),
  invoices: many(invoices),
  returnRequests: many(returnRequests),
  couponUsages: many(couponUsages),
  aiFraudDetectionLogs: many(aiFraudDetectionLogs),
  rewardTransactions: many(rewardTransactions),
  affiliateReferrals: many(affiliateReferrals),
  reviews: many(productReviews),
}))

export const orderItemsRelations = relations(orderItems, ({ one, many }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
  seller: one(sellerProfiles, {
    fields: [orderItems.sellerId],
    references: [sellerProfiles.id],
  }),
  product: one(products, {
    fields: [orderItems.productId],
    references: [products.id],
  }),
  variant: one(productVariants, {
    fields: [orderItems.variantId],
    references: [productVariants.id],
  }),
  trackingLogs: many(orderTrackingLogs),
  returnItems: many(returnItems),
  sellerPayoutItems: many(sellerPayoutItems),
}))

export const orderTrackingLogsRelations = relations(
  orderTrackingLogs,
  ({ one }) => ({
    order: one(orders, {
      fields: [orderTrackingLogs.orderId],
      references: [orders.id],
    }),
    orderItem: one(orderItems, {
      fields: [orderTrackingLogs.orderItemId],
      references: [orderItems.id],
    }),
  })
)

export const shipmentsRelations = relations(shipments, ({ one }) => ({
  order: one(orders, {
    fields: [shipments.orderId],
    references: [orders.id],
  }),
}))

export type Order = typeof orders.$inferSelect
export type NewOrder = typeof orders.$inferInsert
export type OrderItem = typeof orderItems.$inferSelect
export type NewOrderItem = typeof orderItems.$inferInsert
export type OrderTrackingLog = typeof orderTrackingLogs.$inferSelect
export type NewOrderTrackingLog = typeof orderTrackingLogs.$inferInsert
export type Shipment = typeof shipments.$inferSelect
export type NewShipment = typeof shipments.$inferInsert
