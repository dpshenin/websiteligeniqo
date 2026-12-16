import { v } from "convex/values";

const nullableString = v.union(v.string(), v.null());
export const observation = v.object({
  checkedAt: v.number(),
  status: v.union(v.literal("indexed"), v.literal("excluded"), v.literal("unknown")),
  verdict: nullableString, coverageState: nullableString,
  googleCanonical: nullableString, userCanonical: nullableString, canonicalMismatch: v.boolean(),
  robotsTxtState: nullableString, indexingState: nullableString, pageFetchState: nullableString,
  lastCrawlTime: nullableString, crawledAs: nullableString,
});
export const attempt = v.object({ at: v.number(), error: v.optional(v.string()) });
export const event = v.union(
  v.object({ at: v.number(), success: observation }),
  v.object({ at: v.number(), error: v.string() }),
);
export const savedRecord = v.object({ attempt, success: v.optional(observation) });
export const snapshotValue = v.object({
  at: v.number(), inventory: v.string(), total: v.number(),
  indexed: v.number(), excluded: v.number(), unknown: v.number(),
  unchecked: v.number(), stale: v.number(), coverage: v.union(v.number(), v.null()),
  reasons: v.array(v.array(v.union(v.string(),v.number()))),
});
export const reservation = v.object({ id: v.string(), property: v.string(), at: v.number() });
export const reserveResult = v.union(v.literal("ok"),v.literal("lease-lost"),v.literal("cooldown"),v.literal("local-quota"));
