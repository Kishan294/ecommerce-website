import { relations } from "drizzle-orm"
import {
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core"
import { idColumn, timestamps } from "./common"
import { orders } from "./orders"
import { sellerProfiles, users } from "./users"

export const supportTicketStatusEnum = pgEnum("support_ticket_status", [
  "open",
  "in_progress",
  "resolved",
  "closed",
])

export const supportTicketPriorityEnum = pgEnum("support_ticket_priority", [
  "low",
  "medium",
  "high",
  "urgent",
])

export const supportSenderTypeEnum = pgEnum("support_sender_type", [
  "user",
  "agent",
  "ai_bot",
])

export const supportTickets = pgTable("support_tickets", {
  id: idColumn(),
  ticketNumber: text("ticket_number").notNull().unique(),
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  orderId: uuid("order_id").references(() => orders.id, {
    onDelete: "set null",
  }),
  sellerId: uuid("seller_id").references(() => sellerProfiles.id, {
    onDelete: "set null",
  }),
  subject: text("subject").notNull(),
  category: text("category").notNull(), // order, payment, return, delivery, account
  priority: supportTicketPriorityEnum("priority").default("medium").notNull(),
  status: supportTicketStatusEnum("status").default("open").notNull(),
  aiSuggestedResolution: text("ai_suggested_resolution"), // AI Auto-Resolution Bot
  ...timestamps,
})

export const supportMessages = pgTable("support_messages", {
  id: idColumn(),
  ticketId: uuid("ticket_id")
    .references(() => supportTickets.id, { onDelete: "cascade" })
    .notNull(),
  senderType: supportSenderTypeEnum("sender_type").notNull(),
  senderId: uuid("sender_id").references(() => users.id, {
    onDelete: "set null",
  }),
  message: text("message").notNull(),
  attachments: jsonb("attachments").$type<string[]>().default([]).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
})

// Drizzle Relations (SoC)
export const supportTicketsRelations = relations(
  supportTickets,
  ({ one, many }) => ({
    user: one(users, {
      fields: [supportTickets.userId],
      references: [users.id],
    }),
    order: one(orders, {
      fields: [supportTickets.orderId],
      references: [orders.id],
    }),
    seller: one(sellerProfiles, {
      fields: [supportTickets.sellerId],
      references: [sellerProfiles.id],
    }),
    messages: many(supportMessages),
  })
)

export const supportMessagesRelations = relations(
  supportMessages,
  ({ one }) => ({
    ticket: one(supportTickets, {
      fields: [supportMessages.ticketId],
      references: [supportTickets.id],
    }),
    sender: one(users, {
      fields: [supportMessages.senderId],
      references: [users.id],
    }),
  })
)

export type SupportTicket = typeof supportTickets.$inferSelect
export type NewSupportTicket = typeof supportTickets.$inferInsert
export type SupportMessage = typeof supportMessages.$inferSelect
export type NewSupportMessage = typeof supportMessages.$inferInsert
