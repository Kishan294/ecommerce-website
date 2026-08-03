import { relations } from "drizzle-orm"
import {
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  uuid,
} from "drizzle-orm/pg-core"
import {
  idColumn,
  moneyColumn,
  ratingColumn,
  timestamps,
  tzTimestamp,
} from "./common"
import { categories, products, productVariants } from "./products"
import { orders } from "./orders"
import { users } from "./users"

export const aiChatSenderEnum = pgEnum("ai_chat_sender", [
  "user",
  "assistant",
  "system",
])

export const userEventTypeEnum = pgEnum("user_event_type", [
  "view",
  "click",
  "search",
  "add_to_cart",
  "wishlist",
  "purchase",
  "share",
  "ai_ask",
])

// AI Vector Embeddings for Semantic & Visual Search (RAG / Visual Similarity)
export const productEmbeddings = pgTable("product_embeddings", {
  id: idColumn(),
  productId: uuid("product_id")
    .references(() => products.id, { onDelete: "cascade" })
    .notNull(),
  variantId: uuid("variant_id").references(() => productVariants.id, {
    onDelete: "cascade",
  }),
  embeddingModel: text("embedding_model").notNull(), // e.g. gemini-embedding-001, text-embedding-3-small
  embedding: jsonb("embedding").$type<number[]>().notNull(), // Vector array (1536 / 768 float values)
  contentChunk: text("content_chunk").notNull(),
  updatedAt: tzTimestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
})

// Conversational AI Shopping Assistant (Flipkart AI / Amazon Rufus style)
export const aiChatSessions = pgTable("ai_chat_sessions", {
  id: idColumn(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }),
  sessionId: text("session_id"), // Guest chat session
  title: text("title").default("New Shopping Chat"),
  context: jsonb("context").$type<Record<string, unknown>>().default({}),
  ...timestamps,
})

export const aiChatMessages = pgTable("ai_chat_messages", {
  id: idColumn(),
  sessionId: uuid("session_id")
    .references(() => aiChatSessions.id, { onDelete: "cascade" })
    .notNull(),
  sender: aiChatSenderEnum("sender").notNull(),
  content: text("content").notNull(),
  recommendedProductIds: jsonb("recommended_product_ids")
    .$type<string[]>()
    .default([]),
  tokenCount: integer("token_count"),
  createdAt: tzTimestamp("created_at").defaultNow().notNull(),
})

// User Behavior & Interaction Logs (Personalized AI Recommendation Engine)
export const userBehaviorLogs = pgTable("user_behavior_logs", {
  id: idColumn(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
  sessionId: text("session_id"),
  productId: uuid("product_id").references(() => products.id, {
    onDelete: "set null",
  }),
  categoryId: uuid("category_id").references(() => categories.id, {
    onDelete: "set null",
  }),
  eventType: userEventTypeEnum("event_type").notNull(),
  searchQuery: text("search_query"),
  dwellTimeSeconds: integer("dwell_time_seconds"),
  metadata: jsonb("metadata").$type<Record<string, unknown>>().default({}),
  createdAt: tzTimestamp("created_at").defaultNow().notNull(),
})

// AI Fraud Detection & Order Risk Assessment
export const aiFraudDetectionLogs = pgTable("ai_fraud_detection_logs", {
  id: idColumn(),
  orderId: uuid("order_id")
    .references(() => orders.id, { onDelete: "cascade" })
    .notNull(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
  riskScore: ratingColumn("risk_score").notNull(), // 0.00 to 100.00
  riskLevel: text("risk_level").notNull(), // low, medium, high, critical
  riskFactors: jsonb("risk_factors").$type<string[]>().default([]).notNull(),
  decision: text("decision").notNull(), // approve, flag_review, block
  createdAt: tzTimestamp("created_at").defaultNow().notNull(),
})

// AI Dynamic Pricing Logs
export const aiDynamicPricingLogs = pgTable("ai_dynamic_pricing_logs", {
  id: idColumn(),
  productId: uuid("product_id")
    .references(() => products.id, { onDelete: "cascade" })
    .notNull(),
  oldPrice: moneyColumn("old_price").notNull(),
  newPrice: moneyColumn("new_price").notNull(),
  reason: text("reason").notNull(), // demand_surge, competitor_match, inventory_clearance
  algorithmVersion: text("algorithm_version").default("v1.0"),
  createdAt: tzTimestamp("created_at").defaultNow().notNull(),
})

// Drizzle Relations (SoC)
export const productEmbeddingsRelations = relations(
  productEmbeddings,
  ({ one }) => ({
    product: one(products, {
      fields: [productEmbeddings.productId],
      references: [products.id],
    }),
    variant: one(productVariants, {
      fields: [productEmbeddings.variantId],
      references: [productVariants.id],
    }),
  })
)

export const aiChatSessionsRelations = relations(
  aiChatSessions,
  ({ one, many }) => ({
    user: one(users, {
      fields: [aiChatSessions.userId],
      references: [users.id],
    }),
    messages: many(aiChatMessages),
  })
)

export const aiChatMessagesRelations = relations(aiChatMessages, ({ one }) => ({
  session: one(aiChatSessions, {
    fields: [aiChatMessages.sessionId],
    references: [aiChatSessions.id],
  }),
}))

export const userBehaviorLogsRelations = relations(
  userBehaviorLogs,
  ({ one }) => ({
    user: one(users, {
      fields: [userBehaviorLogs.userId],
      references: [users.id],
    }),
    product: one(products, {
      fields: [userBehaviorLogs.productId],
      references: [products.id],
    }),
    category: one(categories, {
      fields: [userBehaviorLogs.categoryId],
      references: [categories.id],
    }),
  })
)

export const aiFraudDetectionLogsRelations = relations(
  aiFraudDetectionLogs,
  ({ one }) => ({
    order: one(orders, {
      fields: [aiFraudDetectionLogs.orderId],
      references: [orders.id],
    }),
    user: one(users, {
      fields: [aiFraudDetectionLogs.userId],
      references: [users.id],
    }),
  })
)

export const aiDynamicPricingLogsRelations = relations(
  aiDynamicPricingLogs,
  ({ one }) => ({
    product: one(products, {
      fields: [aiDynamicPricingLogs.productId],
      references: [products.id],
    }),
  })
)

export type ProductEmbedding = typeof productEmbeddings.$inferSelect
export type NewProductEmbedding = typeof productEmbeddings.$inferInsert
export type AiChatSession = typeof aiChatSessions.$inferSelect
export type NewAiChatSession = typeof aiChatSessions.$inferInsert
export type AiChatMessage = typeof aiChatMessages.$inferSelect
export type NewAiChatMessage = typeof aiChatMessages.$inferInsert
export type UserBehaviorLog = typeof userBehaviorLogs.$inferSelect
export type NewUserBehaviorLog = typeof userBehaviorLogs.$inferInsert
export type AiFraudDetectionLog = typeof aiFraudDetectionLogs.$inferSelect
export type NewAiFraudDetectionLog = typeof aiFraudDetectionLogs.$inferInsert
export type AiDynamicPricingLog = typeof aiDynamicPricingLogs.$inferSelect
export type NewAiDynamicPricingLog = typeof aiDynamicPricingLogs.$inferInsert
