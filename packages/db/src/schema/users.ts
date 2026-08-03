import { relations } from "drizzle-orm"
import {
  boolean,
  doublePrecision,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core"
import type { BankDetails } from "./common"
import { idColumn, moneyColumn, ratingColumn, timestamps } from "./common"

export const userRoleEnum = pgEnum("user_role", [
  "customer",
  "seller",
  "admin",
  "support",
  "delivery_agent",
])

export const sellerVerificationStatusEnum = pgEnum(
  "seller_verification_status",
  ["pending", "verified", "rejected", "suspended"]
)

export const users = pgTable("users", {
  id: idColumn(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  phone: text("phone"),
  role: userRoleEnum("role").default("customer").notNull(),
  avatarUrl: text("avatar_url"),
  isEmailVerified: boolean("is_email_verified").default(false).notNull(),
  isPhoneVerified: boolean("is_phone_verified").default(false).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  ...timestamps,
})

export const sellerProfiles = pgTable("seller_profiles", {
  id: idColumn(),
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull()
    .unique(),
  storeName: text("store_name").notNull(),
  storeSlug: text("store_slug").notNull().unique(),
  description: text("description"),
  logoUrl: text("logo_url"),
  bannerUrl: text("banner_url"),
  gstinTaxId: text("gstin_tax_id"),
  verificationStatus: sellerVerificationStatusEnum("verification_status")
    .default("pending")
    .notNull(),
  commissionRate: moneyColumn("commission_rate").default("10.00").notNull(),
  rating: ratingColumn("rating").default("0.00").notNull(),
  bankDetails: jsonb("bank_details").$type<BankDetails>(),
  ...timestamps,
})

export const addresses = pgTable("addresses", {
  id: idColumn(),
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  label: text("label").default("Home"), // Home, Work, Other
  street: text("street").notNull(),
  landmark: text("landmark"),
  city: text("city").notNull(),
  state: text("state").notNull(),
  postalCode: text("postal_code").notNull(),
  country: text("country").notNull(),
  phone: text("phone"),
  latitude: doublePrecision("latitude"),
  longitude: doublePrecision("longitude"),
  isDefault: boolean("is_default").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
})

export const wishlists = pgTable("wishlists", {
  id: idColumn(),
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  productId: uuid("product_id").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
})

// Drizzle Relations (SoC)
export const usersRelations = relations(users, ({ one, many }) => ({
  sellerProfile: one(sellerProfiles, {
    fields: [users.id],
    references: [sellerProfiles.userId],
  }),
  addresses: many(addresses),
  wishlists: many(wishlists),
}))

export const sellerProfilesRelations = relations(sellerProfiles, ({ one }) => ({
  user: one(users, {
    fields: [sellerProfiles.userId],
    references: [users.id],
  }),
}))

export const addressesRelations = relations(addresses, ({ one }) => ({
  user: one(users, {
    fields: [addresses.userId],
    references: [users.id],
  }),
}))

export const wishlistsRelations = relations(wishlists, ({ one }) => ({
  user: one(users, {
    fields: [wishlists.userId],
    references: [users.id],
  }),
}))

export type User = typeof users.$inferSelect
export type NewUser = typeof users.$inferInsert
export type SellerProfile = typeof sellerProfiles.$inferSelect
export type NewSellerProfile = typeof sellerProfiles.$inferInsert
export type Address = typeof addresses.$inferSelect
export type NewAddress = typeof addresses.$inferInsert
export type Wishlist = typeof wishlists.$inferSelect
export type NewWishlist = typeof wishlists.$inferInsert
