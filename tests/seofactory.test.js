'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {projects,configuredInventory,inProperty,normalize,displayState,summarize,due,signature,runBatch,inspect,DAY,RETRY,BATCH,inventory}=require('../lib/seofactory/indexing');
const {ConvexStore}=require('../lib/seofactory/store');
const {renderDashboard}=require('../lib/seofactory/dashboard');
const {analyticsBody}=require('../lib/seofactory/google');
const dashboard=require('../api/seofactory'),worker=require('../api/seofactory-refresh');
const p=projects[1],property='sc-domain:partizado.com';
const entries=configuredInventory(p,property),t=Date.parse('2026-12-15T17:00:00Z');
const url=entries[0].url;
const response=(verdict, googleCanonical=url,extra={})=>({inspectionResult:{indexStatusResult:{verdict,googleCanonical,coverageState:'Coverage',robotsTxtState:'ALLOWED',indexingState:'INDEXING_ALLOWED',pageFetchState:'SUCCESSFUL',...extra}}});
const digest=s=>createHash('sha256').update(s).digest('hex');
const res=()=>({headers:{},statusCode:200,setHeader(k,v){this.headers[k]=v;},end(body){this.body=body;}});
const env={SEO_FACTORY_USERNAME:'owner',SEO_FACTORY_PASSWORD_SHA256:digest('pass'),SEO_FACTORY_REFRESH_TOKEN_SHA256:digest('x'.repeat(32)),SEO_FACTORY_GSC_SERVICE_ACCOUNT:'fake',SEO_FACTORY_PARTIZADO_PROPERTY:property,SEO_FACTORY_AUTOMO_PROPERTY:'sc-domain:automo.biz'};
const basic='Basic '+Buffer.from('owner:pass').toString('base64'), bearer='Bearer '+'x'.repeat(32);
class MemoryStore {
 constructor(){this.records={};this.events=[];this.points=[];this.locked=false;this.reservations=0;this.limit=Infinity;}
 async lock(){if(this.locked)return false;this.locked=true;return true;}
 async unlock(){this.locked=false;}
 async latest(){return this.records;}
 async snapshots(){return this.points;}
 async usage(){return this.reservations;}
 async history(_,url){return this.events.filter(e=>e.url===url).map(e=>e.event);}
 async reserve(){return this.reservations++<this.limit?'ok':'local-quota';}
 async record(_,__,url,event){this.events.push({url,event});this.records[url]={attempt:{at:event.at,error:event.error},success:event.success||this.records[url]?.success};}
 async snapshot(_,__,point){this.points.push(point);}
 async cooldown(_,__,ms){this.cooldownMs=ms;}
}
const run=(store,opts={})=>runBatch({store,project:p,property,entries,accessToken:async()=> 'token',inspectUrl:async(_,u)=>normalize(response('PASS',u),t,u),now:()=>t,...opts});

test('property scope checks exact https host and path, seven legacy targets are separate',()=>{
 assert.equal(entries.filter(x=>x.kind==='lig-201').length,7);
 assert.equal(entries.filter(x=>x.kind==='article').length,71);
 assert.equal(configuredInventory(projects[0],'https://automo.biz/').length,51);
 assert.equal(inProperty('https://partizado.com.evil/en/',property),false);
 assert.equal(inProperty('https://partizado.com/en','https://partizado.com/en/'),false);
 assert.equal(inProperty('https://partizado.com/en/a','https://partizado.com/en/'),true);
 assert.equal(inProperty('https://partizado.com/en/?key=x',property),false);
 assert.throws(()=>configuredInventory(p,'https://partizado.com/en/'));
});
test('verdict not sitemap, crawl success or indexing allowed determines actual status',()=>{
 assert.equal(normalize(response('PASS'),t,url).status,'indexed');
 assert.equal(normalize(response('NEUTRAL',undefined,{indexingState:'INDEXING_ALLOWED'}),t,url).status,'excluded');
 assert.equal(normalize(response('FAIL'),t,url).status,'excluded');
 assert.equal(normalize(response('PARTIAL'),t,url).status,'unknown');
 assert.equal(normalize(response('VERDICT_UNSPECIFIED'),t,url).status,'unknown');
 assert.equal(normalize(response('PASS','https://partizado.com/en'),t,url).status,'excluded');
 assert.throws(()=>normalize({inspectionResult:{sitemap:['x']}},t,url));
});
test('stale, failure and unchecked are distinct, previous success retained',()=>{
 const success=normalize(response('PASS'),t,url);
 assert.equal(displayState(undefined,t),'unchecked');
 assert.equal(displayState({attempt:{error:'503'}},t),'unknown');
 assert.equal(displayState({success,attempt:{error:'503'}},t+1),'indexed');
 assert.equal(displayState({success},t+DAY),'stale');
 const s=summarize(entries,{[url]:{success}},t);
 assert.equal(s.indexed,1);assert.equal(s.unchecked,entries.length-1);
});
test('cache prevents repeated calls; never-seen LIG-201 takes priority; max batch',async()=>{
 const store=new MemoryStore(),a=await run(store),b=await run(store);
 assert.equal(a.inspected,BATCH);assert.equal(b.inspected,BATCH);
 assert.equal(store.events.slice(0,7).every(e=>entries.find(x=>x.url===e.url).kind==='lig-201'),true);
 assert.equal(new Set(store.events.map(e=>e.url)).size,10);
 assert.equal(store.points.length,2); assert.equal(store.points[0].inventory,signature(entries));
});
test('local quota prevents calls beyond reservation and concurrent batch is rejected',async()=>{
 const s=new MemoryStore();s.limit=1;
 assert.equal((await run(s)).status,'local-quota');assert.equal(s.events.length,1);
 s.locked=true;assert.equal((await run(s)).status,'busy');assert.equal(s.events.length,1);
});
test('429 halts batch, stores failure, cooldown and no indexed result fabrication',async()=>{
 const s=new MemoryStore();
 const ex=Object.assign(new Error('secret'),{status:429,retryMs:RETRY});
 const result=await run(s,{inspectUrl:async()=>{throw ex;}});
 assert.equal(result.status,'google-quota');assert.equal(result.errors,1);
 assert.equal(s.cooldownMs,RETRY);assert.equal(s.events.length,1);
 assert.equal(s.events[0].event.error,'Google HTTP 429');assert.equal(displayState(s.records[s.events[0].url],t),'unknown');
});
test('stale indexed record survives recheck failure; unknown cannot inflate count',async()=>{
 const s=new MemoryStore();
 for(const e of entries)s.records[e.url]={success:normalize(response('PASS',e.url),t-DAY-1,e.url),attempt:{at:t-DAY-1}};
 await run(s,{inspectUrl:async()=>{throw Object.assign(new Error('unavailable'),{status:503});}});
 const first=s.events[0].url;
 assert.equal(s.records[first].success.status,'indexed');
 assert.equal(displayState(s.records[first],t),'stale');
 assert.equal(summarize(entries,s.records,t).indexed,0);
});
test('inspection uses correct endpoint and read-only bearer header; handles HTTP errors',async()=>{
 await inspect(property,url,'fake',async(u,opts)=>{
  assert.equal(u,'https://searchconsole.googleapis.com/v1/urlInspection/index:inspect');
  assert.deepEqual(JSON.parse(opts.body),{inspectionUrl:url,siteUrl:property,languageCode:'en-US'});
  assert.equal(opts.headers.Authorization,'Bearer fake');assert.equal(opts.redirect,'error');
  return {ok:true,json:async()=>response('PASS')};
 });
 await assert.rejects(()=>inspect(property,url,'fake',async()=>({ok:false,status:429,headers:{get:()=> '30'}})),e=>e.status===429&&e.retryMs===RETRY);
});
test('Convex adapter uses scoped HTTPS RPC and fails closed on invalid replies',async()=>{
 const commands=[],token='x'.repeat(43);
 const s=new ConvexStore({SEO_FACTORY_CONVEX_SITE_URL:'https://seo-factory-123.convex.site/',SEO_FACTORY_CONVEX_TOKEN:token},async(u,opts)=>{
  assert.equal(u,'https://seo-factory-123.convex.site/seofactory/store');assert.equal(opts.redirect,'error');
  assert.equal(opts.headers.Authorization,'Bearer '+token);
  commands.push(JSON.parse(opts.body));return {ok:true,json:async()=>({result:commands.length===1?true:commands.length===2?'ok':[null]})};
 });
 assert.equal(await s.lock(property,'lease'),true);assert.equal(await s.reserve(property,'lease','uuid'),'ok');
 assert.deepEqual(commands.slice(0,2),[{op:'lock',property,lease:'lease'},{op:'reserve',property,lease:'lease',id:'uuid'}]);
 assert.deepEqual(Object.keys(await s.latest(property,[{url}])),[]);
 assert.deepEqual(commands[2],{op:'latest',property,urls:[url]});
 assert.throws(()=>new ConvexStore({SEO_FACTORY_CONVEX_SITE_URL:'https://evil.example',SEO_FACTORY_CONVEX_TOKEN:token}));
 const fail=new ConvexStore({SEO_FACTORY_CONVEX_SITE_URL:'https://seo-factory-123.convex.site',SEO_FACTORY_CONVEX_TOKEN:token},async()=>({ok:false}));
 await assert.rejects(()=>fail.reserve(property,'lease','uuid'),/storage-unavailable/);
});
test('dashboard authenticates before any store or Google call; HEAD never fetches; read has no inspection',async()=>{
 let calls=0;const handler=dashboard.createHandler({env,makeStore:()=>{calls++;return new MemoryStore();},loadMetrics:async()=>null,clock:()=>t});
 for(const authorization of [undefined,'Basic '+Buffer.from('owner:no').toString('base64')]){
  const r=res();await handler({method:'GET',url:'/seofactory',headers:{authorization}},r);assert.equal(r.statusCode,401);assert.equal(calls,0);assert.equal(r.headers['Cache-Control'],'private, no-store');
 }
 const h=res();await handler({method:'HEAD',headers:{authorization:basic}},h);assert.equal(calls,0);
 const r=res();await handler({method:'GET',url:'/api/seofactory?project=partizado',headers:{authorization:basic}},r);
 assert.equal(r.statusCode,200);assert.equal(calls,1);assert.match(r.body,/LIG-201 · 7 обязательных URL/);
 const bad=res();await handler({method:'POST',headers:{authorization:basic}},bad);assert.equal(bad.statusCode,405);
});
test('worker is POST-only, rejects ambient Basic auth and unconfigured property; no arbitrary URL',async()=>{
 let calls=0;
 const store=new MemoryStore(),handler=worker.createHandler({env,makeStore:()=>{calls++;return store;},token:async()=> 'token',inspectUrl:async(_,u)=>normalize(response('PASS',u),Date.now(),u)});
 for(const [method,authorization,expected] of [['GET',bearer,405],['POST',basic,401],['POST',undefined,401]]){
  const r=res();await handler({method,url:'/api/seofactory-refresh?project=partizado',headers:{authorization}},r);assert.equal(r.statusCode,expected);
 }
 assert.equal(calls,0);
 const bad=res();await handler({method:'POST',url:'/api/seofactory-refresh?project=https://evil.test',headers:{authorization:bearer}},bad);assert.equal(bad.statusCode,400);
 const ok=res();await handler({method:'POST',url:'/api/seofactory-refresh?project=partizado&url=https://evil.test',headers:{authorization:bearer}},ok);assert.equal(ok.statusCode,200);
 assert.equal(store.events.every(e=>e.url.startsWith('https://partizado.com/')),true);
});
test('render escapes Google-origin fields and keeps source metrics separate; nonbrand query targets explicit cohort',()=>{
 const cards=projects.map(project=>({...project,entries:inventory[project.id],records:{},snapshots:[],usage:0}));
 cards[1].records[url]={success:normalize(response('FAIL',url,{coverageState:'<script>x</script>'}),t,url)};
 const html=renderDashboard({startDate:'2026-11-14',endDate:'2026-12-11'},cards,{project:'partizado',now:t});
 assert.doesNotMatch(html,/<script>x<\/script>/);assert.match(html,/&lt;script&gt;x&lt;\/script&gt;/);
 const b=analyticsBody({startDate:'2026-11-14',endDate:'2026-12-11'},entries.filter(x=>x.kind==='lig-201').map(x=>x.url));
 assert.equal(b.aggregationType,'auto');assert.equal(b.dimensionFilterGroups[0].filters[1].operator,'excludingRegex');
 assert.equal(new RegExp(b.dimensionFilterGroups[0].filters[0].expression).test(url),true);
 assert.equal(new RegExp(b.dimensionFilterGroups[0].filters[0].expression).test('https://partizadoXcom/en/'),false);
});
