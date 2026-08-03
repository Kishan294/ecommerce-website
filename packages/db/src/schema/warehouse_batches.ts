import { relations } from "drizzle-orm"
import { integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core"
import { idColumn } from "./common"
import { productVariants, warehouses } from "./products"

export const warehouseBatches = pgTable("warehouse_batches", {
  id: idColumn(),
  warehouseId: uuid("warehouse_id")
    .references(() => warehouses.id, { onDelete: "cascade" })
    .notNull(),
  variantId: uuid("variant_id")
    .references(() => productVariants.id, { onDelete: "cascade" })
    .notNull(),
  batchNumber: text("batch_number").notNull(),
  quantity: integer("quantity").notNull(),
  reservedQuantity: integer("reserved_quantity").default(0).notNull(),
  expiryDate: timestamp("expiry_date"), // Essential for Groceries, Pharma, Cosmetics
  manufactureDate: timestamp("manufacture_date"),
  receivedAt: timestamp("received_at").defaultNow().notNull(),
})

// Drizzle Relations (SoC)
export const warehouseBatchesRelations = relations(
  warehouseBatches,
  ({ one }) => ({
    warehouse: one(warehouses, {
      fields: [warehouseBatches.warehouseId],
      references: [warehouses.id],
    }),
    variant: one(productVariants, {
      fields: [warehouseBatches.variantId],
      references: [productVariants.id],
    }),
  })
)

export type WarehouseBatch = typeof warehouseBatches.$inferSelect
export type NewWarehouseBatch = typeof warehouseBatches.$inferInsert
