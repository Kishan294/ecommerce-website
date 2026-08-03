import { relations } from "drizzle-orm"
import {
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core"
import type { AddressDetails } from "./common"
import { idColumn, moneyColumn, timestamps } from "./common"
import { products, productVariants } from "./products"
import { users } from "./users"

export const subscriptionFrequencyEnum = pgEnum("subscription_frequency", [
  "weekly",
  "biweekly",
  "monthly",
  "bimonthly",
  "quarterly",
])

export const subscriptionStatusEnum = pgEnum("subscription_status", [
  "active",
  "paused",
  "cancelled",
])

export const subscriptions = pgTable("subscriptions", {
  id: idColumn(),
  subscriptionNumber: text("subscription_number").notNull().unique(),
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  productId: uuid("product_id")
    .references(() => products.id, { onDelete: "cascade" })
    .notNull(),
  variantId: uuid("variant_id").references(() => productVariants.id, {
    onDelete: "set null",
  }),
  quantity: integer("quantity").default(1).notNull(),
  frequency: subscriptionFrequencyEnum("frequency").notNull(),
  status: subscriptionStatusEnum("status").default("active").notNull(),
  discountPercentage: moneyColumn("discount_percentage")
    .default("5.00")
    .notNull(),
  shippingAddress: jsonb("shipping_address").$type<AddressDetails>(),
  nextDeliveryDate: timestamp("next_delivery_date").notNull(),
  lastOrderDate: timestamp("last_order_date"),
  ...timestamps,
})

// Drizzle Relations (SoC)
export const subscriptionsRelations = relations(subscriptions, ({ one }) => ({
  user: one(users, {
    fields: [subscriptions.userId],
    references: [users.id],
  }),
  product: one(products, {
    fields: [subscriptions.productId],
    references: [products.id],
  }),
  variant: one(productVariants, {
    fields: [subscriptions.variantId],
    references: [productVariants.id],
  }),
}))

export type Subscription = typeof subscriptions.$inferSelect
export type NewSubscription = typeof subscriptions.$inferInsert
