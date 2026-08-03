import { relations } from "drizzle-orm"
import { boolean, pgTable, timestamp, uuid } from "drizzle-orm/pg-core"
import { idColumn, moneyColumn } from "./common"
import { products, productVariants } from "./products"
import { users } from "./users"

export const productPriceHistory = pgTable("product_price_history", {
  id: idColumn(),
  productId: uuid("product_id")
    .references(() => products.id, { onDelete: "cascade" })
    .notNull(),
  variantId: uuid("variant_id").references(() => productVariants.id, {
    onDelete: "cascade",
  }),
  price: moneyColumn("price").notNull(),
  recordedAt: timestamp("recorded_at").defaultNow().notNull(),
})

export const priceAlerts = pgTable("price_alerts", {
  id: idColumn(),
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  productId: uuid("product_id")
    .references(() => products.id, { onDelete: "cascade" })
    .notNull(),
  variantId: uuid("variant_id").references(() => productVariants.id, {
    onDelete: "cascade",
  }),
  targetPrice: moneyColumn("target_price").notNull(),
  isTriggered: boolean("is_triggered").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
})

// Drizzle Relations (SoC)
export const productPriceHistoryRelations = relations(
  productPriceHistory,
  ({ one }) => ({
    product: one(products, {
      fields: [productPriceHistory.productId],
      references: [products.id],
    }),
    variant: one(productVariants, {
      fields: [productPriceHistory.variantId],
      references: [productVariants.id],
    }),
  })
)

export const priceAlertsRelations = relations(priceAlerts, ({ one }) => ({
  user: one(users, {
    fields: [priceAlerts.userId],
    references: [users.id],
  }),
  product: one(products, {
    fields: [priceAlerts.productId],
    references: [products.id],
  }),
  variant: one(productVariants, {
    fields: [priceAlerts.variantId],
    references: [productVariants.id],
  }),
}))

export type ProductPriceHistory = typeof productPriceHistory.$inferSelect
export type NewProductPriceHistory = typeof productPriceHistory.$inferInsert
export type PriceAlert = typeof priceAlerts.$inferSelect
export type NewPriceAlert = typeof priceAlerts.$inferInsert
