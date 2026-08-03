import { relations } from "drizzle-orm"
import {
  boolean,
  integer,
  pgEnum,
  pgTable,
  text,
  uuid,
} from "drizzle-orm/pg-core"
import { idColumn, moneyColumn, tzTimestamp } from "./common"
import { orders } from "./orders"
import { products } from "./products"
import { users } from "./users"

export const discountTypeEnum = pgEnum("discount_type", [
  "percentage",
  "flat",
  "free_shipping",
])

export const coupons = pgTable("coupons", {
  id: idColumn(),
  code: text("code").notNull().unique(),
  title: text("title").notNull(),
  description: text("description"),
  discountType: discountTypeEnum("discount_type").notNull(),
  discountValue: moneyColumn("discount_value").notNull(),
  minOrderAmount: moneyColumn("min_order_amount").default("0.00").notNull(),
  maxDiscountAmount: moneyColumn("max_discount_amount"),
  totalUsageLimit: integer("total_usage_limit"),
  perUserLimit: integer("per_user_limit").default(1).notNull(),
  usedCount: integer("used_count").default(0).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  startDate: tzTimestamp("start_date"),
  endDate: tzTimestamp("end_date"),
  createdAt: tzTimestamp("created_at").defaultNow().notNull(),
})

export const couponUsages = pgTable("coupon_usages", {
  id: idColumn(),
  couponId: uuid("coupon_id")
    .references(() => coupons.id, { onDelete: "cascade" })
    .notNull(),
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  orderId: uuid("order_id")
    .references(() => orders.id, { onDelete: "cascade" })
    .notNull(),
  discountApplied: moneyColumn("discount_applied").notNull(),
  usedAt: tzTimestamp("used_at").defaultNow().notNull(),
})

export const flashSales = pgTable("flash_sales", {
  id: idColumn(),
  title: text("title").notNull(),
  bannerUrl: text("banner_url"),
  startTime: tzTimestamp("start_time").notNull(),
  endTime: tzTimestamp("end_time").notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: tzTimestamp("created_at").defaultNow().notNull(),
})

export const flashSaleProducts = pgTable("flash_sale_products", {
  id: idColumn(),
  flashSaleId: uuid("flash_sale_id")
    .references(() => flashSales.id, { onDelete: "cascade" })
    .notNull(),
  productId: uuid("product_id")
    .references(() => products.id, { onDelete: "cascade" })
    .notNull(),
  discountPrice: moneyColumn("discount_price").notNull(),
  saleStock: integer("sale_stock").notNull(),
  soldCount: integer("sold_count").default(0).notNull(),
})

// Drizzle Relations (SoC)
export const couponsRelations = relations(coupons, ({ many }) => ({
  usages: many(couponUsages),
}))

export const couponUsagesRelations = relations(couponUsages, ({ one }) => ({
  coupon: one(coupons, {
    fields: [couponUsages.couponId],
    references: [coupons.id],
  }),
  user: one(users, {
    fields: [couponUsages.userId],
    references: [users.id],
  }),
  order: one(orders, {
    fields: [couponUsages.orderId],
    references: [orders.id],
  }),
}))

export const flashSalesRelations = relations(flashSales, ({ many }) => ({
  products: many(flashSaleProducts),
}))

export const flashSaleProductsRelations = relations(
  flashSaleProducts,
  ({ one }) => ({
    flashSale: one(flashSales, {
      fields: [flashSaleProducts.flashSaleId],
      references: [flashSales.id],
    }),
    product: one(products, {
      fields: [flashSaleProducts.productId],
      references: [products.id],
    }),
  })
)

export type Coupon = typeof coupons.$inferSelect
export type NewCoupon = typeof coupons.$inferInsert
export type CouponUsage = typeof couponUsages.$inferSelect
export type NewCouponUsage = typeof couponUsages.$inferInsert
export type FlashSale = typeof flashSales.$inferSelect
export type NewFlashSale = typeof flashSales.$inferInsert
export type FlashSaleProduct = typeof flashSaleProducts.$inferSelect
export type NewFlashSaleProduct = typeof flashSaleProducts.$inferInsert
