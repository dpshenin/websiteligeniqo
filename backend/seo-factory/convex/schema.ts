import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { event, reservation, savedRecord, snapshotValue } from "./validators";

export default defineSchema({
  seoLatest: defineTable({ property: v.string(), url: v.string(), record: savedRecord })
    .index("by_property_and_url", ["property","url"]),
  seoHistory: defineTable({ property: v.string(), url: v.string(), event })
    .index("by_property_and_url", ["property","url"]),
  seoSnapshots: defineTable({ property: v.string(), value: snapshotValue })
    .index("by_property", ["property"]),
  seoControls: defineTable({
    property: v.string(), lease: v.optional(v.string()), leaseUntil: v.number(), cooldownUntil: v.number(),
  }).index("by_property", ["property"]),
  // One bounded document is deliberate: two low-volume sites share one transactional
  // budget. At most 2,000 entries, no unbounded table scan or cleanup dependency.
  seoQuota: defineTable({ key: v.literal("shared"), reservations: v.array(reservation), cooldownUntil: v.number() })
    .index("by_key", ["key"]),
});
