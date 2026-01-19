import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  zones: defineTable({
    name: v.string(),
    coordinates: v.object({
      lat: v.number(),
      lng: v.number(),
    }),
    population: v.number(),
    area: v.number(), // in square kilometers
  }),

  wasteCollectionLogs: defineTable({
    zoneId: v.id("zones"),
    collectionDate: v.number(),
    scheduledTime: v.number(),
    actualTime: v.optional(v.number()),
    wasteVolume: v.number(), // in tons
    wasteType: v.union(
      v.literal("organic"),
      v.literal("recyclable"),
      v.literal("hazardous"),
      v.literal("general")
    ),
    status: v.union(
      v.literal("completed"),
      v.literal("missed"),
      v.literal("delayed"),
      v.literal("partial")
    ),
    efficiency: v.number(), // percentage
    notes: v.optional(v.string()),
  })
    .index("by_zone", ["zoneId"])
    .index("by_date", ["collectionDate"])
    .index("by_zone_and_date", ["zoneId", "collectionDate"]),

  pickupSchedules: defineTable({
    zoneId: v.id("zones"),
    scheduledDate: v.number(),
    frequency: v.union(
      v.literal("daily"),
      v.literal("weekly"),
      v.literal("biweekly")
    ),
    vehicleId: v.string(),
    routeOptimized: v.boolean(),
  })
    .index("by_zone", ["zoneId"])
    .index("by_date", ["scheduledDate"]),

  analytics: defineTable({
    zoneId: v.id("zones"),
    period: v.string(), // "2024-01", "2024-01-15", etc.
    periodType: v.union(
      v.literal("daily"),
      v.literal("weekly"),
      v.literal("monthly")
    ),
    totalWasteCollected: v.number(),
    recyclingRate: v.number(),
    efficiencyScore: v.number(),
    missedPickups: v.number(),
    delayedPickups: v.number(),
    avgResponseTime: v.number(),
  })
    .index("by_zone_and_period", ["zoneId", "period"])
    .index("by_period", ["period"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
