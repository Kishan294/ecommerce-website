import { relations } from "drizzle-orm"
import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core"
import { idColumn, moneyColumn, timestamps } from "./common"
import { orders } from "./orders"
import { sellerProfiles, users } from "./users"

export const invoices = pgTable("invoices", {
  id: idColumn(),
  invoiceNumber: text("invoice_number").notNull().unique(), // e.g. INV-2026-98124
  orderId: uuid("order_id")
    .references(() => orders.id, { onDelete: "cascade" })
    .notNull(),
  sellerId: uuid("seller_id").references(() => sellerProfiles.id, {
    onDelete: "set null",
  }),
  userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
  sellerGstin: text("seller_gstin"),
  buyerGstin: text("buyer_gstin"),
  taxableAmount: moneyColumn("taxable_amount").notNull(),
  cgstAmount: moneyColumn("cgst_amount").default("0.00").notNull(),
  sgstAmount: moneyColumn("sgst_amount").default("0.00").notNull(),
  igstAmount: moneyColumn("igst_amount").default("0.00").notNull(),
  totalTax: moneyColumn("total_tax").notNull(),
  totalAmount: moneyColumn("total_amount").notNull(),
  invoicePdfUrl: text("invoice_pdf_url"),
  ewayBillNumber: text("eway_bill_number"),
  issuedAt: timestamp("issued_at").defaultNow().notNull(),
  ...timestamps,
})

// Drizzle Relations (SoC)
export const invoicesRelations = relations(invoices, ({ one }) => ({
  order: one(orders, {
    fields: [invoices.orderId],
    references: [orders.id],
  }),
  seller: one(sellerProfiles, {
    fields: [invoices.sellerId],
    references: [sellerProfiles.id],
  }),
  user: one(users, {
    fields: [invoices.userId],
    references: [users.id],
  }),
}))

export type Invoice = typeof invoices.$inferSelect
export type NewInvoice = typeof invoices.$inferInsert
