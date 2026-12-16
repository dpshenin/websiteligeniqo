'use strict';
const { projects, inventory, configuredInventory } = require('../lib/seofactory/indexing');
const { ConvexStore } = require('../lib/seofactory/store');
const { reportingPeriod, metrics } = require('../lib/seofactory/google');
const { authenticated, headers, validHash } = require('../lib/seofactory/auth');
const { renderDashboard } = require('../lib/seofactory/dashboard');

function getQuery(req) { return new URL(req.url || '/', 'https://internal.invalid').searchParams; }

function createHandler({ env=process.env, makeStore=()=>new ConvexStore(env), loadMetrics=metrics, clock=Date.now }={}) {
 return async function handler(req,res) {
  headers(res);
  if(req.method!=='GET'&&req.method!=='HEAD'){res.setHeader('Allow','GET, HEAD');res.statusCode=405;return res.end();}
  if(!env.SEO_FACTORY_USERNAME||!validHash(env.SEO_FACTORY_PASSWORD_SHA256)){res.statusCode=503;return res.end('Вход ещё не настроен.');}
  if(!authenticated(req.headers.authorization,env.SEO_FACTORY_USERNAME,env.SEO_FACTORY_PASSWORD_SHA256)){
    res.setHeader('WWW-Authenticate','Basic realm="Ligeniqo SEO Factory", charset="UTF-8"');
    res.statusCode=401;return res.end('Для входа нужен логин и пароль.');
  }
  res.setHeader('Content-Type','text/html; charset=utf-8');
  if(req.method==='HEAD')return res.end();
  const now=clock(), period=reportingPeriod(new Date(now)), query=getQuery(req);
  let store; try { store=makeStore(); } catch {}
  const cards=await Promise.all(projects.map(async project=>{
    const property=env[project.propertyKey], entries=inventory[project.id];
    const card={...project,entries,records:Object.create(null),snapshots:[],usage:null};
    let valid=false;
    try { card.entries=configuredInventory(project,property); valid=true; }
    catch { card.issue='Инвентарь или свойство Search Console не настроены. Индексация не подтверждена.'; }
    if(valid && store) {
      try { [card.records,card.snapshots,card.usage]=await Promise.all([store.latest(property,entries),store.snapshots(property),store.usage(property)]); }
      catch { card.issue='Хранилище недоступно: сохранённые результаты не загружены.'; }
    } else if(valid) card.issue='Хранилище не подключено: фактические проверки недоступны.';
    if(property && env.SEO_FACTORY_GSC_SERVICE_ACCOUNT){
      const [traffic,nonbrand]=await Promise.allSettled([
        loadMetrics(property,period,undefined,env.SEO_FACTORY_GSC_SERVICE_ACCOUNT),
        project.id==='partizado'&&valid?loadMetrics(property,period,entries.filter(x=>x.kind==='lig-201').map(x=>x.url),env.SEO_FACTORY_GSC_SERVICE_ACCOUNT):Promise.resolve(null),
      ]);
      if(traffic.status==='fulfilled')card.metrics=traffic.value;
      if(nonbrand.status==='fulfilled')card.nonbrand=nonbrand.value;
    }
    return card;
  }));
  const selected=cards.find(c=>c.id===query.get('project'))||cards[0];
  const url=selected.entries.find(item=>item.url===query.get('url'))?.url;
  let history;
  if(url && store && env[selected.propertyKey]){
    try { configuredInventory(projects.find(x=>x.id===selected.id),env[selected.propertyKey]); history=await store.history(env[selected.propertyKey],url); } catch {}
  }
  return res.end(renderDashboard(period,cards,{now,project:selected.id,url,history,status:query.get('status'),page:Number(query.get('page')||1)}));
 };
}
module.exports=createHandler();
module.exports.createHandler=createHandler;
