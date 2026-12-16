'use strict';
const {projects,inventory,normalize,summarize,signature,DAY}=require('../lib/seofactory/indexing');
const {renderDashboard}=require('../lib/seofactory/dashboard');
const {reportingPeriod}=require('../lib/seofactory/google');
const now=Date.parse('2026-12-15T20:00:00Z');
const reasons=['Crawled - currently not indexed','Discovered - currently not indexed','Excluded by noindex tag','Duplicate, Google chose different canonical than user'];
function mockCard(p,i){
 const entries=inventory[p.id],records={};
 const articles=entries.filter(x=>x.kind==='article');
 function one(item,j,cohort=false){
  const n=cohort?j:j%10;
  if(!cohort&&n===9)return;
  const verdict=n<5?'PASS':n===8?'VERDICT_UNSPECIFIED':'NEUTRAL';
  const canonical=verdict==='PASS'?item.url:n===7?'https://'+p.host+'/':null;
  const checked=now-(n===8&&!cohort?DAY+1000:3*3600000);
  records[item.url]={attempt:{at:checked},success:normalize({inspectionResult:{indexStatusResult:{
   verdict,coverageState:verdict==='PASS'?'Submitted and indexed':reasons[n%4],googleCanonical:canonical,userCanonical:item.url,
   robotsTxtState:'ALLOWED',indexingState:n===6?'BLOCKED_BY_META_TAG':'INDEXING_ALLOWED',
   pageFetchState:'SUCCESSFUL',lastCrawlTime:'2026-12-13T10:35:00Z',
  }}},checked,item.url)};
 }
 articles.forEach((x,j)=>one(x,j)); entries.filter(x=>x.kind==='lig-201').forEach((x,j)=>one(x,j,true));
 const s=summarize(articles,records,now);
 const snapshots=Array.from({length:7},(_,i)=>({...s,at:now-i*4*3600000,indexed:Math.max(0,s.indexed-i*3),unchecked:s.unchecked+i*3,inventory:signature(entries)}));
 return {...p,entries,records,snapshots,usage:articles.length,metrics:{clicks:158+i*84,impressions:9500+i*12000,ctr:.016,position:22.4+i*4},
 nonbrand:i?[{keys:['tennis lesson scheduling software'],impressions:42,clicks:2},{keys:['tennis lesson pack tracking'],impressions:19,clicks:1}]:null};
}
const cards=projects.map(mockCard);
const period=reportingPeriod(new Date(now));
const render=options=>renderDashboard(period,cards,{demo:true,now,project:'partizado',...options});
if(process.argv.includes('--standalone')){
 // Offline review uses the production renderer for every tab, filter, page and URL history.
 // Only mock observations are embedded. Real dashboard never ships this script/data.
 const state={},histories={};
 function save(query,options){
  const html=render(options);
  state[new URLSearchParams(query).toString()]='<div id="details"'+html.split('<div id="details"')[1].split('</main>')[0];
 }
 const {displayState}=require('../lib/seofactory/indexing');
 for(const card of cards){
  save({project:card.id},{project:card.id});
  for(const status of ['all','indexed','excluded','unknown','unchecked','stale']){
   const count=card.entries.filter(x=>x.kind==='article'&&(status==='all'||displayState(card.records[x.url],now)===status)).length;
   for(let page=1;page<=Math.max(1,Math.ceil(count/25));page++){
    save({project:card.id,status,page:String(page)},{project:card.id,status,page});
    if(page===1)save({project:card.id,status},{project:card.id,status,page});
   }
  }
  for(const item of card.entries){
   const r=card.records[item.url], history=r?.success?[{at:r.success.checkedAt,success:r.success}]:[];
   if(history.length)history.push({at:r.success.checkedAt-DAY,success:{...r.success,checkedAt:r.success.checkedAt-DAY}});
   const html=render({project:card.id,url:item.url,history});
   const mark='<section class="panel"><div class="cardhead"><h3>История URL';
   histories[new URLSearchParams({project:card.id,url:item.url}).toString()]=mark+html.split(mark)[1].split('</section>')[0]+'</section>';
  }
 }
 const script='<script>const views='+JSON.stringify(state).replace(/</g,'\\u003c')+';const histories='+JSON.stringify(histories).replace(/</g,'\\u003c')+';document.addEventListener("click",e=>{const a=e.target.closest("a");if(!a)return;const href=a.getAttribute("href");if(!href||!href.startsWith("/seofactory?"))return;e.preventDefault();const u=new URL(href,"https://preview.invalid");const key=u.searchParams.toString();const container=document.getElementById("preview-details");if(histories[key]){document.getElementById("preview-history")?.remove();const h=document.createElement("div");h.id="preview-history";h.innerHTML=histories[key];container.prepend(h);h.scrollIntoView();}else if(views[key]){container.innerHTML=views[key];document.getElementById("details")?.scrollIntoView();}});</script>';
 process.stdout.write(render({}).replace('<div id="details"','<div id="preview-details"><div id="details"').replace('</main>','</div></main>').replace('</body>',script+'</body>'));
}else process.stdout.write(render({project:process.argv[2]||'partizado'}));
