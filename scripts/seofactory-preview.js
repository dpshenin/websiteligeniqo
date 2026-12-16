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
process.stdout.write(renderDashboard(reportingPeriod(new Date(now)),cards,{demo:true,now,project:process.argv[2]||'partizado'}));
