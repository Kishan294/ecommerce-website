import { relations } from "drizzle-orm"
import { boolean, integer, pgTable, text, uuid } from "drizzle-orm/pg-core"
import { idColumn, moneyColumn, timestamps } from "./common"
import { products, productVariants } from "./products"

export const productBundles = pgTable("product_bundles", {
  id: idColumn(),
  title: text("title").notNull(), // e.g. "Gaming Setup Essentials"
  slug: text("slug").notNull().unique(),
  description: text("description"),
  discountPercentage: moneyColumn("discount_percentage")
    .default("10.00")
    .notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  isAiGenerated: boolean("is_ai_generated").default(false).notNull(), // AI Smart Bundles
  ...timestamps,
})

export const productBundleItems = pgTable("product_bundle_items", {
  id: idColumn(),
  bundleId: uuid("bundle_id")
    .references(() => productBundles.id, { onDelete: "cascade" })
    .notNull(),
  productId: uuid("product_id")
    .references(() => products.id, { onDelete: "cascade" })
    .notNull(),
  variantId: uuid("variant_id").references(() => productVariants.id, {
    onDelete: "set null",
  }),
  quantity: integer("quantity").default(1).notNull(),
})

// Drizzle Relations (SoC)
export const productBundlesRelations = relations(
  productBundles,
  ({ many }) => ({
    items: many(productBundleItems),
  })
)

export const productBundleItemsRelations = relations(
  productBundleItems,
  ({ one }) => ({
    bundle: one(productBundles, {
      fields: [productBundleItems.bundleId],
      references: [productBundles.id],
    }),
    product: one(products, {
      fields: [productBundleItems.productId],
      references: [products.id],
    }),
    variant: one(productVariants, {
      fields: [productBundleItems.variantId],
      references: [productVariants.id],
    }),
  })
)

export type ProductBundle = typeof productBundles.$inferSelect
export type NewProductBundle = typeof productBundles.$inferInsert
export type ProductBundleItem = typeof productBundleItems.$inferSelect
export type NewProductBundleItem = typeof productBundleItems.$inferInsert
