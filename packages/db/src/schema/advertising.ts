import { relations } from "drizzle-orm"
import {
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core"
import { idColumn, moneyColumn, timestamps } from "./common"
import { orders } from "./orders"
import { products } from "./products"
import { sellerProfiles, users } from "./users"

export const adCampaignTypeEnum = pgEnum("ad_campaign_type", [
  "sponsored_product",
  "sponsored_brand",
  "banner_ad",
])

export const adCampaignStatusEnum = pgEnum("ad_campaign_status", [
  "draft",
  "active",
  "paused",
  "completed",
  "budget_exhausted",
])

export const adCampaigns = pgTable("ad_campaigns", {
  id: idColumn(),
  sellerId: uuid("seller_id")
    .references(() => sellerProfiles.id, { onDelete: "cascade" })
    .notNull(),
  name: text("name").notNull(),
  type: adCampaignTypeEnum("type").notNull(),
  dailyBudget: moneyColumn("daily_budget").notNull(),
  bidAmount: moneyColumn("bid_amount").notNull(), // Cost Per Click (CPC) bid
  spentAmount: moneyColumn("spent_amount").default("0.00").notNull(),
  status: adCampaignStatusEnum("status").default("draft").notNull(),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date"),
  ...timestamps,
})

export const adClicks = pgTable("ad_clicks", {
  id: idColumn(),
  campaignId: uuid("campaign_id")
    .references(() => adCampaigns.id, { onDelete: "cascade" })
    .notNull(),
  productId: uuid("product_id").references(() => products.id, {
    onDelete: "set null",
  }),
  userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
  cpcCharged: moneyColumn("cpc_charged").notNull(),
  convertedOrderId: uuid("converted_order_id").references(() => orders.id, {
    onDelete: "set null",
  }),
  clickedAt: timestamp("clicked_at").defaultNow().notNull(),
})

// Drizzle Relations (SoC)
export const adCampaignsRelations = relations(adCampaigns, ({ one, many }) => ({
  seller: one(sellerProfiles, {
    fields: [adCampaigns.sellerId],
    references: [sellerProfiles.id],
  }),
  clicks: many(adClicks),
}))

export const adClicksRelations = relations(adClicks, ({ one }) => ({
  campaign: one(adCampaigns, {
    fields: [adClicks.campaignId],
    references: [adCampaigns.id],
  }),
  product: one(products, {
    fields: [adClicks.productId],
    references: [products.id],
  }),
  user: one(users, {
    fields: [adClicks.userId],
    references: [users.id],
  }),
  convertedOrder: one(orders, {
    fields: [adClicks.convertedOrderId],
    references: [orders.id],
  }),
}))

export type AdCampaign = typeof adCampaigns.$inferSelect
export type NewAdCampaign = typeof adCampaigns.$inferInsert
export type AdClick = typeof adClicks.$inferSelect
export type NewAdClick = typeof adClicks.$inferInsert
