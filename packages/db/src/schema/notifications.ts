import { relations } from "drizzle-orm"
import {
  boolean,
  jsonb,
  pgEnum,
  pgTable,
  text,
  uuid,
} from "drizzle-orm/pg-core"
import { idColumn, tzTimestamp } from "./common"
import { users } from "./users"

export const notificationTypeEnum = pgEnum("notification_type", [
  "order_update",
  "payment_alert",
  "promotional",
  "price_drop",
  "back_in_stock",
  "security_alert",
])

export const notificationChannelEnum = pgEnum("notification_channel", [
  "in_app",
  "push",
  "email",
  "sms",
  "whatsapp",
])

export const notifications = pgTable("notifications", {
  id: idColumn(),
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  title: text("title").notNull(),
  message: text("message").notNull(),
  type: notificationTypeEnum("type").notNull(),
  channel: notificationChannelEnum("channel").default("in_app").notNull(),
  isRead: boolean("is_read").default(false).notNull(),
  deepLink: text("deep_link"), // e.g. /orders/ORD-123 or /products/iphone-15
  metadata: jsonb("metadata").$type<Record<string, unknown>>().default({}),
  readAt: tzTimestamp("read_at"),
  createdAt: tzTimestamp("created_at").defaultNow().notNull(),
})

export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, {
    fields: [notifications.userId],
    references: [users.id],
  }),
}))

export type Notification = typeof notifications.$inferSelect
export type NewNotification = typeof notifications.$inferInsert
