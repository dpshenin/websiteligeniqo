import { httpRouter } from "convex/server";
import { env, httpAction } from "./_generated/server";
import { internal } from "./_generated/api";

const http=httpRouter();
const headers={"Content-Type":"application/json; charset=utf-8","Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff","X-Robots-Tag":"noindex, nofollow"};
const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers});
const sha256=async(value:string)=>{
  const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest),byte=>byte.toString(16).padStart(2,"0")).join("");
};
function equalHash(a:string,b:string) {
  if(a.length!==64||b.length!==64)return false;
  let result=0;for(let i=0;i<64;i++)result|=a.charCodeAt(i)^b.charCodeAt(i);return result===0;
}
function inProperty(raw:unknown,property:string) {
  if(typeof raw!=="string"||raw.length>2048)return false;
  try {
    const url=new URL(raw);
    if(url.protocol!=="https:"||url.username||url.password||url.port||url.hash||url.search)return false;
    if(property.startsWith("sc-domain:")){
      const domain=property.slice(10).toLowerCase();
      return domain!==""&&(url.hostname===domain||url.hostname.endsWith("."+domain));
    }
    const prefix=new URL(property);
    return prefix.protocol==="https:"&&!prefix.username&&!prefix.password&&!prefix.search&&!prefix.hash&&
      prefix.pathname.endsWith("/")&&url.origin===prefix.origin&&url.pathname.startsWith(prefix.pathname);
  }catch{return false;}
}
const rpc=httpAction(async(ctx,request)=>{
  const expected=env.SEO_FACTORY_CONVEX_TOKEN_SHA256||"";
  const allowed=[env.SEO_FACTORY_AUTOMO_PROPERTY,env.SEO_FACTORY_PARTIZADO_PROPERTY].filter(Boolean);
  if(!/^[a-f0-9]{64}$/.test(expected)||!allowed.length)return json({error:"storage-not-configured"},503);
  const match=/^Bearer ([A-Za-z0-9_-]{32,256})$/.exec(request.headers.get("Authorization")||"");
  if(!match||!equalHash(await sha256(match[1]),expected))return json({error:"unauthorized"},401);
  const size=Number(request.headers.get("Content-Length")||0);
  if(size>524288)return json({error:"request-too-large"},413);
  let body;
  try {
    const raw=await request.text();
    if(raw.length>524288)return json({error:"request-too-large"},413);
    body=JSON.parse(raw);
  }catch{return json({error:"invalid-json"},400);}
  if(!body||typeof body!=="object"||Array.isArray(body)||typeof body.property!=="string"||!allowed.includes(body.property))return json({error:"invalid-property"},400);
  const {property,lease,url,op}=body;
  if((op==="record"||op==="history")&&!inProperty(url,property))return json({error:"invalid-url"},400);
  if(op==="latest"&&(!Array.isArray(body.urls)||body.urls.length>100||!body.urls.every((u:unknown)=>inProperty(u,property))))return json({error:"invalid-urls"},400);
  try {
    // Only these explicit server-only functions can be reached. No public Convex queries/mutations.
    switch(op){
      case "lock": return json({result:await ctx.runMutation(internal.inspection.lock,{property,lease})});
      case "unlock": return json({result:await ctx.runMutation(internal.inspection.unlock,{property,lease})});
      case "reserve": return json({result:await ctx.runMutation(internal.inspection.reserve,{property,lease,id:body.id})});
      case "cooldown": return json({result:await ctx.runMutation(internal.inspection.cooldown,{property,lease,ms:body.ms,appWide:body.appWide})});
      case "latest": return json({result:await ctx.runQuery(internal.inspection.latest,{property,urls:body.urls})});
      case "record": return json({result:await ctx.runMutation(internal.inspection.record,{property,lease,url,event:body.event})});
      case "history": return json({result:await ctx.runQuery(internal.inspection.history,{property,url})});
      case "snapshot": return json({result:await ctx.runMutation(internal.inspection.snapshot,{property,lease,value:body.value})});
      case "snapshots": return json({result:await ctx.runQuery(internal.inspection.snapshots,{property})});
      case "usage": return json({result:await ctx.runQuery(internal.inspection.usage,{property})});
      default: return json({error:"unknown-operation"},400);
    }
  }catch{return json({error:"storage-operation-failed"},503);}
});
http.route({path:"/seofactory/store",method:"POST",handler:rpc});
export default http;
