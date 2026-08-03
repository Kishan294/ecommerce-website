import { relations } from "drizzle-orm"
import {
  boolean,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  uuid,
} from "drizzle-orm/pg-core"
import { adClicks } from "./advertising"
import { productEmbeddings, userBehaviorLogs } from "./ai"
import { productBundleItems } from "./bundles"
import {
  idColumn,
  moneyColumn,
  ratingColumn,
  timestamps,
  tzTimestamp,
} from "./common"
import { orderItems } from "./orders"
import { priceAlerts, productPriceHistory } from "./price_history"
import { flashSaleProducts } from "./promotions"
import { productQna, productReviews } from "./reviews"
import { subscriptions } from "./subscriptions"
import { sellerProfiles, wishlists } from "./users"
import { warehouseBatches } from "./warehouse_batches"

export const productStatusEnum = pgEnum("product_status", [
  "draft",
  "active",
  "out_of_stock",
  "archived",
])

export const inventoryChangeTypeEnum = pgEnum("inventory_change_type", [
  "restock",
  "order_reserve",
  "order_fulfill",
  "return",
  "adjustment",
])

export const categories = pgTable("categories", {
  id: idColumn(),
  parentId: uuid("parent_id"),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description"),
  imageUrl: text("image_url"),
  iconUrl: text("icon_url"),
  createdAt: tzTimestamp("created_at").defaultNow().notNull(),
})

export const brands = pgTable("brands", {
  id: idColumn(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  logoUrl: text("logo_url"),
  description: text("description"),
  isVerified: boolean("is_verified").default(false).notNull(),
  createdAt: tzTimestamp("created_at").defaultNow().notNull(),
})

export const products = pgTable("products", {
  id: idColumn(),
  sellerId: uuid("seller_id").references(() => sellerProfiles.id, {
    onDelete: "set null",
  }),
  brandId: uuid("brand_id").references(() => brands.id, {
    onDelete: "set null",
  }),
  categoryId: uuid("category_id").references(() => categories.id, {
    onDelete: "set null",
  }),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  sku: text("sku").notNull().unique(),
  description: text("description"),
  shortDescription: text("short_description"),
  status: productStatusEnum("status").default("draft").notNull(),
  basePrice: moneyColumn("base_price").notNull(),
  discountPrice: moneyColumn("discount_price"),
  stock: integer("stock").default(0).notNull(),
  specifications: jsonb("specifications")
    .$type<Record<string, string | number>>()
    .default({})
    .notNull(),
  tags: jsonb("tags").$type<string[]>().default([]).notNull(),
  images: jsonb("images").$type<string[]>().default([]).notNull(),
  rating: ratingColumn("rating").default("0.00").notNull(),
  reviewCount: integer("review_count").default(0).notNull(),
  isFeatured: boolean("is_featured").default(false).notNull(),
  isTrending: boolean("is_trending").default(false).notNull(),
  ...timestamps,
})

export const productVariants = pgTable("product_variants", {
  id: idColumn(),
  productId: uuid("product_id")
    .references(() => products.id, { onDelete: "cascade" })
    .notNull(),
  title: text("title").notNull(),
  sku: text("sku").notNull().unique(),
  barcode: text("barcode"),
  attributes: jsonb("attributes")
    .$type<Record<string, string>>()
    .default({})
    .notNull(),
  priceOverride: moneyColumn("price_override"),
  stock: integer("stock").default(0).notNull(),
  images: jsonb("images").$type<string[]>().default([]).notNull(),
  ...timestamps,
})

export const warehouses = pgTable("warehouses", {
  id: idColumn(),
  sellerId: uuid("seller_id").references(() => sellerProfiles.id, {
    onDelete: "cascade",
  }),
  name: text("name").notNull(),
  code: text("code").notNull().unique(),
  city: text("city").notNull(),
  state: text("state").notNull(),
  postalCode: text("postal_code").notNull(),
  createdAt: tzTimestamp("created_at").defaultNow().notNull(),
})

export const inventoryLogs = pgTable("inventory_logs", {
  id: idColumn(),
  variantId: uuid("variant_id")
    .references(() => productVariants.id, { onDelete: "cascade" })
    .notNull(),
  warehouseId: uuid("warehouse_id").references(() => warehouses.id, {
    onDelete: "set null",
  }),
  changeQuantity: integer("change_quantity").notNull(),
  type: inventoryChangeTypeEnum("type").notNull(),
  reason: text("reason"),
  createdAt: tzTimestamp("created_at").defaultNow().notNull(),
})

// Drizzle Relations (SoC)
export const categoriesRelations = relations(categories, ({ one, many }) => ({
  parent: one(categories, {
    fields: [categories.parentId],
    references: [categories.id],
    relationName: "category_parent",
  }),
  subcategories: many(categories, { relationName: "category_parent" }),
  products: many(products),
  userBehaviorLogs: many(userBehaviorLogs),
}))

export const brandsRelations = relations(brands, ({ many }) => ({
  products: many(products),
}))

export const productsRelations = relations(products, ({ one, many }) => ({
  seller: one(sellerProfiles, {
    fields: [products.sellerId],
    references: [sellerProfiles.id],
  }),
  brand: one(brands, {
    fields: [products.brandId],
    references: [brands.id],
  }),
  category: one(categories, {
    fields: [products.categoryId],
    references: [categories.id],
  }),
  variants: many(productVariants),
  orderItems: many(orderItems),
  reviews: many(productReviews),
  embeddings: many(productEmbeddings),
  priceHistory: many(productPriceHistory),
  wishlists: many(wishlists),
  flashSales: many(flashSaleProducts),
  qna: many(productQna),
  subscriptions: many(subscriptions),
  bundleItems: many(productBundleItems),
  userBehaviorLogs: many(userBehaviorLogs),
  priceAlerts: many(priceAlerts),
  adClicks: many(adClicks),
}))

export const productVariantsRelations = relations(
  productVariants,
  ({ one, many }) => ({
    product: one(products, {
      fields: [productVariants.productId],
      references: [products.id],
    }),
    inventoryLogs: many(inventoryLogs),
    batches: many(warehouseBatches),
    orderItems: many(orderItems),
    embeddings: many(productEmbeddings),
    subscriptions: many(subscriptions),
    bundleItems: many(productBundleItems),
    priceHistory: many(productPriceHistory),
    priceAlerts: many(priceAlerts),
  })
)

export const warehousesRelations = relations(warehouses, ({ one, many }) => ({
  seller: one(sellerProfiles, {
    fields: [warehouses.sellerId],
    references: [sellerProfiles.id],
  }),
  inventoryLogs: many(inventoryLogs),
  batches: many(warehouseBatches),
}))

export const inventoryLogsRelations = relations(inventoryLogs, ({ one }) => ({
  variant: one(productVariants, {
    fields: [inventoryLogs.variantId],
    references: [productVariants.id],
  }),
  warehouse: one(warehouses, {
    fields: [inventoryLogs.warehouseId],
    references: [warehouses.id],
  }),
}))

export type Category = typeof categories.$inferSelect
export type NewCategory = typeof categories.$inferInsert
export type Brand = typeof brands.$inferSelect
export type NewBrand = typeof brands.$inferInsert
export type Product = typeof products.$inferSelect
export type NewProduct = typeof products.$inferInsert
export type ProductVariant = typeof productVariants.$inferSelect
export type NewProductVariant = typeof productVariants.$inferInsert
export type Warehouse = typeof warehouses.$inferSelect
export type NewWarehouse = typeof warehouses.$inferInsert
export type InventoryLog = typeof inventoryLogs.$inferSelect
export type NewInventoryLog = typeof inventoryLogs.$inferInsert
