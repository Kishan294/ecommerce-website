import { relations } from "drizzle-orm"
import {
  boolean,
  doublePrecision,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core"
import { idColumn, ratingColumn, timestamps } from "./common"
import { shipments } from "./orders"
import { users } from "./users"

export const deliveryAssignmentStatusEnum = pgEnum(
  "delivery_assignment_status",
  [
    "assigned",
    "accepted",
    "picked_up",
    "out_for_delivery",
    "delivered",
    "failed_attempt",
  ]
)

export const deliveryAgents = pgTable("delivery_agents", {
  id: idColumn(),
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull()
    .unique(),
  agencyName: text("agency_name").default("Internal Fleet").notNull(),
  vehicleType: text("vehicle_type").notNull(), // bike, van, truck, EV
  vehicleNumber: text("vehicle_number").notNull(),
  licenseNumber: text("license_number").notNull(),
  currentLatitude: doublePrecision("current_latitude"),
  currentLongitude: doublePrecision("current_longitude"),
  isAvailable: boolean("is_available").default(true).notNull(),
  rating: ratingColumn("rating").default("5.00").notNull(),
  ...timestamps,
})

export const deliveryAssignments = pgTable("delivery_assignments", {
  id: idColumn(),
  shipmentId: uuid("shipment_id")
    .references(() => shipments.id, { onDelete: "cascade" })
    .notNull(),
  deliveryAgentId: uuid("delivery_agent_id")
    .references(() => deliveryAgents.id, { onDelete: "cascade" })
    .notNull(),
  status: deliveryAssignmentStatusEnum("status").default("assigned").notNull(),
  deliveryOtp: text("delivery_otp"), // Secure last-mile delivery OTP verification
  proofOfDeliveryUrl: text("proof_of_delivery_url"), // Photo of delivered package
  failedReason: text("failed_reason"),
  assignedAt: timestamp("assigned_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),
})

// Drizzle Relations (SoC)
export const deliveryAgentsRelations = relations(
  deliveryAgents,
  ({ one, many }) => ({
    user: one(users, {
      fields: [deliveryAgents.userId],
      references: [users.id],
    }),
    assignments: many(deliveryAssignments),
  })
)

export const deliveryAssignmentsRelations = relations(
  deliveryAssignments,
  ({ one }) => ({
    shipment: one(shipments, {
      fields: [deliveryAssignments.shipmentId],
      references: [shipments.id],
    }),
    agent: one(deliveryAgents, {
      fields: [deliveryAssignments.deliveryAgentId],
      references: [deliveryAgents.id],
    }),
  })
)

export type DeliveryAgent = typeof deliveryAgents.$inferSelect
export type NewDeliveryAgent = typeof deliveryAgents.$inferInsert
export type DeliveryAssignment = typeof deliveryAssignments.$inferSelect
export type NewDeliveryAssignment = typeof deliveryAssignments.$inferInsert
