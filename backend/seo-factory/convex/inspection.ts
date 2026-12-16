import { v } from "convex/values";
import { internalMutation, internalQuery, type MutationCtx, type QueryCtx } from "./_generated/server";
import { event, reserveResult, savedRecord, snapshotValue } from "./validators";

const DAY = 86400000, MINUTE = 60000, LEASE = 90000, HISTORY = 90;
const SITE_DAY = 1000, SITE_MINUTE = 60, APP_DAY = 2000, APP_MINUTE = 120;
const propertyArg = { property: v.string() };
const leaseArg = { ...propertyArg, lease: v.string() };
function control(ctx: QueryCtx | MutationCtx, property: string) {
  return ctx.db.query("seoControls").withIndex("by_property",q=>q.eq("property",property)).unique();
}
function quota(ctx: QueryCtx | MutationCtx) {
  return ctx.db.query("seoQuota").withIndex("by_key",q=>q.eq("key","shared")).unique();
}
async function owns(ctx: MutationCtx,property:string,lease:string,now:number) {
  const row=await control(ctx,property);
  return row && row.lease===lease && row.leaseUntil>now ? row : null;
}
function validIdentity(id:string) { if (!/^[A-Za-z0-9_-]{1,128}$/.test(id)) throw new Error("invalid-id"); }
function validTime(at:number) { if(!Number.isFinite(at)||at<0)throw new Error("invalid-time"); }
function validProperty(property:string) { if(!property||property.length>512)throw new Error("invalid-property"); }
function validUrl(url:string) { if(!url||url.length>2048)throw new Error("invalid-url"); }

export const lock = internalMutation({
  args:leaseArg,returns:v.boolean(),
  handler:async(ctx,{property,lease})=>{
    validIdentity(lease);validProperty(property);const now=Date.now();
    const row=await control(ctx,property);
    if(row?.lease && row.leaseUntil>now)return false;
    if(row)await ctx.db.patch(row._id,{lease,leaseUntil:now+LEASE});
    else await ctx.db.insert("seoControls",{property,lease,leaseUntil:now+LEASE,cooldownUntil:0});
    return true;
  },
});
export const unlock = internalMutation({
  args:leaseArg,returns:v.boolean(),
  handler:async(ctx,{property,lease})=>{
    const row=await control(ctx,property);
    // A stale worker must never remove a newer owner's lease.
    if(!row||row.lease!==lease)return false;
    await ctx.db.patch(row._id,{lease:undefined,leaseUntil:0});return true;
  },
});
export const reserve = internalMutation({
  args:{...leaseArg,id:v.string()},returns:reserveResult,
  handler:async(ctx,{property,lease,id})=>{
    validIdentity(id);const now=Date.now();
    const owner=await owns(ctx,property,lease,now);
    if(!owner)return "lease-lost" as const;
    const shared=await quota(ctx);
    if(owner.cooldownUntil>now||(shared?.cooldownUntil??0)>now)return "cooldown" as const;
    const active=(shared?.reservations??[]).filter(r=>r.at>now-DAY);
    const site=active.filter(r=>r.property===property);
    // Fail closed for an ambiguous retry of the same reservation. Charge before the external call.
    if(active.some(r=>r.id===id)||site.length>=SITE_DAY||active.length>=APP_DAY||
      site.filter(r=>r.at>now-MINUTE).length>=SITE_MINUTE||
      active.filter(r=>r.at>now-MINUTE).length>=APP_MINUTE)return "local-quota" as const;
    const reservations=[...active,{id,property,at:now}];
    if(shared)await ctx.db.patch(shared._id,{reservations});
    else await ctx.db.insert("seoQuota",{key:"shared",reservations,cooldownUntil:0});
    return "ok" as const;
  },
});
export const cooldown = internalMutation({
  args:{...leaseArg,ms:v.number(),appWide:v.boolean()},returns:v.boolean(),
  handler:async(ctx,{property,lease,ms,appWide})=>{
    if(!Number.isFinite(ms)||ms<=0||ms>DAY)throw new Error("invalid-cooldown");
    const now=Date.now(),owner=await owns(ctx,property,lease,now);
    if(!owner)return false;
    const until=now+ms;
    await ctx.db.patch(owner._id,{cooldownUntil:Math.max(owner.cooldownUntil,until)});
    if(appWide){
      const shared=await quota(ctx);
      if(shared)await ctx.db.patch(shared._id,{cooldownUntil:Math.max(shared.cooldownUntil,until)});
      else await ctx.db.insert("seoQuota",{key:"shared",reservations:[],cooldownUntil:until});
    }
    return true;
  },
});
export const latest = internalQuery({
  args:{...propertyArg,urls:v.array(v.string())},returns:v.array(v.union(savedRecord,v.null())),
  handler:async(ctx,{property,urls})=>{
    if(urls.length>100)throw new Error("too-many-urls");
    return Promise.all(urls.map(async url=>{
      validUrl(url);
      const row=await ctx.db.query("seoLatest").withIndex("by_property_and_url",q=>q.eq("property",property).eq("url",url)).unique();
      return row?.record??null;
    }));
  },
});
export const record = internalMutation({
  args:{...leaseArg,url:v.string(),event},returns:v.boolean(),
  handler:async(ctx,{property,lease,url,event:entry})=>{
    validUrl(url);validTime(entry.at);
    if(!await owns(ctx,property,lease,Date.now()))return false;
    const previous=await ctx.db.query("seoLatest").withIndex("by_property_and_url",q=>q.eq("property",property).eq("url",url)).unique();
    const record={
      attempt:"error" in entry?{at:entry.at,error:entry.error}:{at:entry.at},
      ...("success" in entry?{success:entry.success}:previous?.record.success?{success:previous.record.success}:{}),
    };
    if(previous)await ctx.db.patch(previous._id,{record});
    else await ctx.db.insert("seoLatest",{property,url,record});
    await ctx.db.insert("seoHistory",{property,url,event:entry});
    const rows=await ctx.db.query("seoHistory").withIndex("by_property_and_url",q=>q.eq("property",property).eq("url",url)).order("desc").take(HISTORY+1);
    for(const r of rows.slice(HISTORY))await ctx.db.delete(r._id);
    return true;
  },
});
export const history = internalQuery({
  args:{...propertyArg,url:v.string()},returns:v.array(event),
  handler:async(ctx,{property,url})=>{
    validUrl(url);
    const rows=await ctx.db.query("seoHistory").withIndex("by_property_and_url",q=>q.eq("property",property).eq("url",url)).order("desc").take(HISTORY);
    return rows.map(r=>r.event);
  },
});
export const snapshot = internalMutation({
  args:{...leaseArg,value:snapshotValue},returns:v.boolean(),
  handler:async(ctx,{property,lease,value})=>{
    validTime(value.at);
    if(!await owns(ctx,property,lease,Date.now()))return false;
    if(value.reasons.length>2000||value.reasons.some(r=>r.length!==2||typeof r[0]!=="string"||typeof r[1]!=="number"))throw new Error("invalid-snapshot");
    await ctx.db.insert("seoSnapshots",{property,value});
    const rows=await ctx.db.query("seoSnapshots").withIndex("by_property",q=>q.eq("property",property)).order("desc").take(HISTORY+1);
    for(const r of rows.slice(HISTORY))await ctx.db.delete(r._id);
    return true;
  },
});
export const snapshots = internalQuery({
  args:propertyArg,returns:v.array(snapshotValue),
  handler:async(ctx,{property})=>{
    const rows=await ctx.db.query("seoSnapshots").withIndex("by_property",q=>q.eq("property",property)).order("desc").take(HISTORY);
    return rows.map(r=>r.value);
  },
});
export const usage = internalQuery({
  args:propertyArg,returns:v.number(),
  handler:async(ctx,{property})=>{
    const now=Date.now(),shared=await quota(ctx);
    return (shared?.reservations??[]).filter(r=>r.property===property&&r.at>now-DAY).length;
  },
});
