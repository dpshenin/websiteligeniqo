import { convexTest } from "convex-test";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import schema from "../convex/schema";
import { internal } from "../convex/_generated/api";
const modules = import.meta.glob("../convex/**/*.*s");
const a="sc-domain:automo.biz", b="sc-domain:partizado.com", url="https://automo.biz/blog/test";
const lease="lease-a", now=Date.parse("2026-12-15T00:00:00.000Z");
const success={checkedAt:now,status:"indexed" as const,verdict:"PASS",coverageState:"Submitted and indexed",
 googleCanonical:url,userCanonical:url,canonicalMismatch:false,robotsTxtState:"ALLOWED",indexingState:"INDEXING_ALLOWED",
 pageFetchState:"SUCCESSFUL",lastCrawlTime:"2026-12-15T00:00:00Z",crawledAs:"MOBILE"};
const snapshot={at:now,inventory:"fixture",total:1,indexed:1,excluded:0,unknown:0,unchecked:0,stale:0,coverage:1,reasons:[]};
const day=86400000,minute=60000;
beforeEach(()=>{vi.useFakeTimers();vi.setSystemTime(now);});
afterEach(()=>{vi.useRealTimers();vi.unstubAllEnvs();});
describe("Convex SEO Factory storage",()=>{
 test("lease serializes concurrent workers and expired owner cannot mutate or unlock replacement",async()=>{
  const t=convexTest(schema,modules);
  const values=await Promise.all([
   t.mutation(internal.inspection.lock,{property:a,lease}),
   t.mutation(internal.inspection.lock,{property:a,lease:"other"}),
  ]);
  expect(values.filter(Boolean)).toHaveLength(1);
  expect(await t.mutation(internal.inspection.lock,{property:b,lease:"b"})).toBe(true);
  vi.setSystemTime(now+90001);
  expect(await t.mutation(internal.inspection.lock,{property:a,lease:"replacement"})).toBe(true);
  expect(await t.mutation(internal.inspection.reserve,{property:a,lease,id:"stale-id"})).toBe("lease-lost");
  expect(await t.mutation(internal.inspection.unlock,{property:a,lease})).toBe(false);
  expect(await t.mutation(internal.inspection.record,{property:a,lease,url,event:{at:now,error:"stale"}})).toBe(false);
  expect(await t.mutation(internal.inspection.reserve,{property:a,lease:"replacement",id:"new-id"})).toBe("ok");
 });
 test("rolling minute limits shared transactionally; duplicate reservation fails closed",async()=>{
  const t=convexTest(schema,modules);
  await t.mutation(internal.inspection.lock,{property:a,lease});
  await t.mutation(internal.inspection.lock,{property:b,lease:"b"});
  await t.run(async ctx=>{
   await ctx.db.insert("seoQuota",{key:"shared",cooldownUntil:0,reservations:[
    ...Array.from({length:59},(_,i)=>({id:"a-"+i,property:a,at:now-1000})),
    ...Array.from({length:60},(_,i)=>({id:"b-"+i,property:b,at:now-1000})),
   ]});
  });
  expect(await t.mutation(internal.inspection.reserve,{property:a,lease,id:"last"})).toBe("ok");
  expect(await t.mutation(internal.inspection.reserve,{property:a,lease,id:"last"})).toBe("local-quota");
  expect(await t.mutation(internal.inspection.reserve,{property:b,lease:"b",id:"next"})).toBe("local-quota");
  expect(await t.query(internal.inspection.usage,{property:a})).toBe(60);
  vi.setSystemTime(now+minute+1);
  expect(await t.mutation(internal.inspection.reserve,{property:a,lease,id:"minute-again"})).toBe("ok");
  // Usage is rolling day, not just the latest minute.
  expect(await t.query(internal.inspection.usage,{property:a})).toBe(61);
 });
 test("limits at rolling 24h site and global boundary, old reservations pruned",async()=>{
  const t=convexTest(schema,modules);
  await t.mutation(internal.inspection.lock,{property:a,lease});
  await t.mutation(internal.inspection.lock,{property:b,lease:"b"});
  await t.run(async ctx=>{
   await ctx.db.insert("seoQuota",{key:"shared",cooldownUntil:0,reservations:[
    ...Array.from({length:1000},(_,i)=>({id:"a-"+i,property:a,at:now-day+5000})),
    ...Array.from({length:1000},(_,i)=>({id:"b-"+i,property:b,at:now-day+5000})),
   ]});
  });
  expect(await t.mutation(internal.inspection.reserve,{property:a,lease,id:"blocked"})).toBe("local-quota");
  expect(await t.mutation(internal.inspection.reserve,{property:b,lease:"b",id:"blocked-b"})).toBe("local-quota");
  vi.setSystemTime(now+6000);
  expect(await t.mutation(internal.inspection.reserve,{property:a,lease,id:"new-day"})).toBe("ok");
  expect(await t.query(internal.inspection.usage,{property:a})).toBe(1);
  expect(await t.query(internal.inspection.usage,{property:b})).toBe(0);
 });
 test("quota error cooldown applies to both properties and retains longer existing cooldown",async()=>{
  const t=convexTest(schema,modules);
  await t.mutation(internal.inspection.lock,{property:a,lease});
  await t.mutation(internal.inspection.lock,{property:b,lease:"b"});
  expect(await t.mutation(internal.inspection.cooldown,{property:a,lease,ms:day,appWide:true})).toBe(true);
  expect(await t.mutation(internal.inspection.cooldown,{property:a,lease,ms:minute,appWide:true})).toBe(true);
  expect(await t.mutation(internal.inspection.reserve,{property:b,lease:"b",id:"blocked"})).toBe("cooldown");
  vi.setSystemTime(now+minute+1);
  expect(await t.mutation(internal.inspection.reserve,{property:a,lease,id:"still-blocked"})).toBe("cooldown");
 });
 test("failed reinspection preserves verified result; 90 history and snapshots retained",async()=>{
  const t=convexTest(schema,modules);
  await t.mutation(internal.inspection.lock,{property:a,lease});
  expect(await t.mutation(internal.inspection.record,{property:a,lease,url,event:{at:now,success}})).toBe(true);
  for(let i=1;i<=92;i++){
   await t.mutation(internal.inspection.record,{property:a,lease,url,event:{at:now+i,error:"Google HTTP 503"}});
   await t.mutation(internal.inspection.snapshot,{property:a,lease,value:{...snapshot,at:now+i}});
  }
  const records=await t.query(internal.inspection.latest,{property:a,urls:[url,"https://automo.biz/blog/never"]});
  expect(records[0]?.success).toEqual(success);expect(records[0]?.attempt.error).toBe("Google HTTP 503");
  expect(records[1]).toBeNull();
  expect((await t.query(internal.inspection.history,{property:a,url}))).toHaveLength(90);
  expect((await t.query(internal.inspection.snapshots,{property:a}))).toHaveLength(90);
  expect(await t.query(internal.inspection.history,{property:b,url})).toEqual([]);
 });
 test("HTTP route denies unauthorized and foreign-property requests before data access",async()=>{
  const t=convexTest(schema,modules),token="a".repeat(43);
  const raw=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(token));
  vi.stubEnv("SEO_FACTORY_CONVEX_TOKEN_SHA256",Array.from(new Uint8Array(raw),x=>x.toString(16).padStart(2,"0")).join(""));
  vi.stubEnv("SEO_FACTORY_AUTOMO_PROPERTY",a);vi.stubEnv("SEO_FACTORY_PARTIZADO_PROPERTY",b);
  const rpc=(body:object,value:string)=>t.fetch("/seofactory/store",{method:"POST",headers:{Authorization:"Bearer "+value,"Content-Type":"application/json"},body:JSON.stringify(body)});
  expect((await rpc({op:"lock",property:a,lease},"b".repeat(43))).status).toBe(401);
  expect((await rpc({op:"lock",property:"sc-domain:other.biz",lease},token)).status).toBe(400);
  expect((await rpc({op:"history",property:a,url:"https://evil.biz/"},token)).status).toBe(400);
  const response=await rpc({op:"lock",property:a,lease},token);
  expect(response.status).toBe(200);expect(await response.json()).toEqual({result:true});
  const reserved=await rpc({op:"reserve",property:a,lease,id:"http-reservation"},token);
  expect(await reserved.json()).toEqual({result:"ok"});
  const recorded=await rpc({op:"record",property:a,lease,url,event:{at:now,success}},token);
  expect(await recorded.json()).toEqual({result:true});
  const latest=await rpc({op:"latest",property:a,urls:[url]},token);
  expect(await latest.json()).toEqual({result:[{attempt:{at:now},success}]});
  expect(response.headers.get("cache-control")).toBe("private, no-store");
 });
});
