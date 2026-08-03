import { numeric, timestamp, uuid } from "drizzle-orm/pg-core"

/**
 * Reusable ID column definition (UUID primary key with default random generation)
 */
export const idColumn = () => uuid("id").defaultRandom().primaryKey()

/**
 * Reusable Money / Price column definition with 10 digits total, 2 decimal places precision
 */
export const moneyColumn = (name: string) =>
  numeric(name, { precision: 10, scale: 2 })

/**
 * Reusable Rating column definition (0.00 to 5.00)
 */
export const ratingColumn = (name: string) =>
  numeric(name, { precision: 3, scale: 2 })

/**
 * Reusable timestamp columns (created_at & updated_at with auto-update trigger)
 */
export const timestamps = {
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
}

/**
 * Common Address structure snapshot (DRY - shared across user addresses and order snapshots)
 */
export interface AddressDetails {
  label?: string
  street: string
  landmark?: string
  city: string
  state: string
  postalCode: string
  country: string
  phone?: string
  latitude?: number
  longitude?: number
}

/**
 * Common Bank Account Details structure
 */
export interface BankDetails {
  accountNumber: string
  ifscCode: string
  bankName: string
  accountHolderName: string
}
