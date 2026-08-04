import { relations } from "drizzle-orm"
import {
  boolean,
  integer,
  jsonb,
  pgTable,
  text,
  uuid,
} from "drizzle-orm/pg-core"
import { idColumn, ratingColumn, timestamps, tzTimestamp } from "./common"
import { orders } from "./orders"
import { products } from "./products"
import { users } from "./users"

export const productReviews = pgTable("product_reviews", {
  id: idColumn(),
  productId: uuid("product_id")
    .references(() => products.id, { onDelete: "cascade" })
    .notNull(),
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  orderId: uuid("order_id").references(() => orders.id, {
    onDelete: "set null",
  }),
  rating: integer("rating").notNull(), // 1 to 5 stars
  title: text("title"),
  comment: text("comment"),
  images: jsonb("images").$type<string[]>().default([]).notNull(),
  isVerifiedPurchase: boolean("is_verified_purchase").default(false).notNull(),
  helpfulCount: integer("helpful_count").default(0).notNull(),
  // AI Feature: Sentiment Score (-1.00 to +1.00) & Moderation Status
  sentimentScore: ratingColumn("sentiment_score"),
  aiModerationStatus: text("ai_moderation_status")
    .default("approved")
    .notNull(),
  ...timestamps,
})

export const reviewHelpfulVotes = pgTable("review_helpful_votes", {
  id: idColumn(),
  reviewId: uuid("review_id")
    .references(() => productReviews.id, { onDelete: "cascade" })
    .notNull(),
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  isHelpful: boolean("is_helpful").default(true).notNull(),
  createdAt: tzTimestamp("created_at").defaultNow().notNull(),
})

export const productQna = pgTable("product_qna", {
  id: idColumn(),
  productId: uuid("product_id")
    .references(() => products.id, { onDelete: "cascade" })
    .notNull(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
  question: text("question").notNull(),
  answer: text("answer"),
  answeredByUserId: uuid("answered_by_user_id").references(() => users.id, {
    onDelete: "set null",
  }),
  isAnswered: boolean("is_answered").default(false).notNull(),
  helpfulCount: integer("helpful_count").default(0).notNull(),
  createdAt: tzTimestamp("created_at").defaultNow().notNull(),
})

// Drizzle Relations (SoC)
export const productReviewsRelations = relations(
  productReviews,
  ({ one, many }) => ({
    product: one(products, {
      fields: [productReviews.productId],
      references: [products.id],
    }),
    user: one(users, {
      fields: [productReviews.userId],
      references: [users.id],
    }),
    order: one(orders, {
      fields: [productReviews.orderId],
      references: [orders.id],
    }),
    helpfulVotes: many(reviewHelpfulVotes),
  })
)

export const reviewHelpfulVotesRelations = relations(
  reviewHelpfulVotes,
  ({ one }) => ({
    review: one(productReviews, {
      fields: [reviewHelpfulVotes.reviewId],
      references: [productReviews.id],
    }),
    user: one(users, {
      fields: [reviewHelpfulVotes.userId],
      references: [users.id],
    }),
  })
)

export const productQnaRelations = relations(productQna, ({ one }) => ({
  product: one(products, {
    fields: [productQna.productId],
    references: [products.id],
  }),
  user: one(users, {
    fields: [productQna.userId],
    references: [users.id],
    relationName: "product_qna_user",
  }),
  answeredBy: one(users, {
    fields: [productQna.answeredByUserId],
    references: [users.id],
    relationName: "product_qna_answered_by_user",
  }),
}))

export type ProductReview = typeof productReviews.$inferSelect
export type NewProductReview = typeof productReviews.$inferInsert
export type ReviewHelpfulVote = typeof reviewHelpfulVotes.$inferSelect
export type NewReviewHelpfulVote = typeof reviewHelpfulVotes.$inferInsert
export type ProductQna = typeof productQna.$inferSelect
export type NewProductQna = typeof productQna.$inferInsert
