import { relations } from "drizzle-orm"
import {
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core"
import { idColumn } from "./common"
import { users } from "./users"

export const auditLogs = pgTable("audit_logs", {
  id: idColumn(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
  action: text("action").notNull(), // CREATE_PRODUCT, CANCEL_ORDER, UPDATE_SELLER
  entityType: text("entity_type").notNull(), // products, orders, seller_profiles
  entityId: text("entity_id").notNull(),
  oldValues: jsonb("old_values").$type<Record<string, unknown>>(),
  newValues: jsonb("new_values").$type<Record<string, unknown>>(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
})

export const searchSynonyms = pgTable("search_synonyms", {
  id: idColumn(),
  term: text("term").notNull().unique(), // e.g. "mobile"
  synonyms: jsonb("synonyms").$type<string[]>().notNull(), // ["phone", "smartphone", "cellphone"]
  createdAt: timestamp("created_at").defaultNow().notNull(),
})

export const popularSearches = pgTable("popular_searches", {
  id: idColumn(),
  query: text("query").notNull().unique(),
  searchCount: integer("search_count").default(1).notNull(),
  lastSearchedAt: timestamp("last_searched_at").defaultNow().notNull(),
})

export const auditLogsRelations = relations(auditLogs, ({ one }) => ({
  user: one(users, {
    fields: [auditLogs.userId],
    references: [users.id],
  }),
}))

export type AuditLog = typeof auditLogs.$inferSelect
export type NewAuditLog = typeof auditLogs.$inferInsert
export type SearchSynonym = typeof searchSynonyms.$inferSelect
export type NewSearchSynonym = typeof searchSynonyms.$inferInsert
export type PopularSearch = typeof popularSearches.$inferSelect
export type NewPopularSearch = typeof popularSearches.$inferInsert
