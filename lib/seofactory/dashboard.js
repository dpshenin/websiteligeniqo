'use strict';
const { displayState, summarize, reason, signature, LIMITS } = require('./indexing');
const esc = value => String(value ?? '—').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = n => typeof n === 'number' && Number.isFinite(n) ? new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2}).format(n) : '—';
const time = at => typeof at === 'number' && Number.isFinite(at) ? new Date(at).toISOString().slice(0,16).replace('T',' ')+' UTC' : '—';
const stateNames = {indexed:'В индексе',excluded:'Исключено',unknown:'Неопределённо / ошибка',unchecked:'Не проверено',stale:'Устарело'};
const fields = ['indexed','excluded','unchecked','unknown','stale'];
const nav = (id, extra={}) => '/seofactory?'+new URLSearchParams({project:id,...extra}).toString()+'#details';
const articles=project=>project.entries.filter(x=>x.kind==='article');
function chip(state) { return '<span class="chip '+state+'">'+stateNames[state]+'</span>'; }
function counts(s) {
  return '<div class="counts">'+fields.map(key=>'<div><span class="dot '+key+'"></span><span>'+stateNames[key]+'</span><b>'+fmt(s[key])+'</b></div>').join('')+'</div>';
}
function bar(s) {
  return '<div class="bar" role="img" aria-label="'+esc(fields.map(k=>stateNames[k]+': '+s[k]).join('; '))+'">'+fields.map(key=>'<span class="'+key+'" style="width:'+(s.total?100*s[key]/s.total:0)+'%"></span>').join('')+'</div>';
}
function traffic(m) {
  if (!m) return '<p class="muted">Нет доступных данных Search Analytics</p>';
  return '<div class="traffic">'+[['Клики',fmt(m.clicks)],['Показы',fmt(m.impressions)],['CTR',m.impressions?fmt(m.ctr*100)+'%':'—'],['Позиция',m.impressions?fmt(m.position):'—']].map(([k,v])=>'<div><small>'+k+'</small><strong>'+v+'</strong></div>').join('')+'</div>';
}
function projectCard(p, now) {
  const s=summarize(articles(p),p.records,now);
  const total=s.total;
  const percentage=total?Math.round(100*s.indexed/total):null;
  return '<section class="card"><div class="cardhead"><h2>'+esc(p.name)+'</h2><a href="'+esc(nav(p.id))+'">URL →</a></div>'+
    '<div class="sub">Статьи в инвентаре · '+fmt(total)+' URL</div><div class="hero"><strong>'+fmt(s.indexed)+'</strong><span>из '+fmt(total)+'<br>свежих подтверждений индекса</span><b>'+ (percentage===null?'—':percentage+'%')+'</b></div>'+
    (p.issue?'<p class="warning">'+esc(p.issue)+'</p>':'')+bar(s)+counts(s)+
    '<div class="trafficLabel">Search Analytics · 28 дней</div>'+traffic(p.metrics)+'</section>';
}
function timeline(p) {
  const points=p.snapshots.filter(s=>s.inventory===signature(p.entries)).slice(0,14).reverse();
  if(!points.length)return '<p class="muted">Нет накопленной истории для текущего инвентаря. Первые точки появятся после ручных проверок.</p>';
  const max=Math.max(1,...points.map(s=>s.total));
  const prev=points.length>1?points.at(-2):null, last=points.at(-1);
  const delta=prev?last.indexed-prev.indexed:null;
  return '<div class="trendhead"><strong>'+fmt(last.indexed)+'</strong><span>подтверждено в последней точке</span><b>'+ (delta===null?'Нет базы сравнения':(delta>=0?'+':'')+delta+' к предыдущей точке')+'</b></div>'+
    '<div class="trend">'+points.map(s=>'<div class="trendcol"><div class="track" aria-label="'+esc(time(s.at)+': '+s.indexed+' indexed')+'"><i style="height:'+100*s.indexed/max+'%"></i><span>'+fmt(s.indexed)+'</span></div><small>'+esc(new Date(s.at).toISOString().slice(5,16).replace('T',' '))+'</small></div>').join('')+'</div><p class="muted">Снимки после проверок, UTC. Динамика свежих подтверждений, а не полный отчёт Google; падение может означать устаревание данных. Сравнивается одинаковый инвентарь.</p>';
}
function row(p,item,now) {
  const r=p.records[item.url], s=r?.success, state=displayState(r,now), path=new URL(item.url).pathname;
  return '<tr><td><a class="url" href="'+esc(item.url)+'" target="_blank" rel="noopener noreferrer">'+esc(path)+'</a><small>'+ (item.kind==='lig-201'?'LIG-201 · публичная страница':'Статья')+'</small><a class="history" href="'+esc(nav(p.id,{url:item.url}))+'">История проверок</a></td><td>'+chip(state)+(state==='stale'&&s?'<small>Последний: '+stateNames[s.status]+'</small>':'')+'</td><td>'+esc(reason(s))+(s?'<small>Verdict: '+esc(s.verdict)+' · '+esc(s.coverageState)+'</small>':'')+(r?.attempt?.error?'<small class="warning">Последняя попытка: '+esc(r.attempt.error)+'</small>':'')+'</td><td><small>Google</small>'+esc(s?.googleCanonical)+'<small>Declared</small>'+esc(s?.userCanonical)+'</td><td><small>Robots: '+esc(s?.robotsTxtState)+'</small><small>Indexing: '+esc(s?.indexingState)+'</small><small>Fetch: '+esc(s?.pageFetchState)+'</small></td><td>'+esc(time(s?.checkedAt))+'<small>Google crawl: '+esc(s?.lastCrawlTime)+'</small><small>Попытка: '+esc(time(r?.attempt?.at))+'</small></td></tr>';
}
function historyView(p,url,events) {
  if(!url)return '';
  return '<section class="panel"><div class="cardhead"><h3>История URL</h3><a href="'+esc(nav(p.id))+'">Закрыть</a></div><p class="url">'+esc(url)+'</p>'+
  (events?.length?'<div class="tablewrap"><table><thead><tr><th>Проверка</th><th>Результат</th><th>Причина / canonical</th><th>Robots / Indexing / Fetch</th></tr></thead><tbody>'+events.map(e=>'<tr><td>'+esc(time(e.at))+'</td><td>'+(e.success?chip(e.success.status):esc(e.error))+'</td><td>'+esc(reason(e.success))+'<small>Verdict: '+esc(e.success?.verdict)+' · '+esc(e.success?.coverageState)+'</small><small>Google: '+esc(e.success?.googleCanonical)+'</small><small>Declared: '+esc(e.success?.userCanonical)+'</small></td><td>'+esc(e.success?.robotsTxtState)+'<small>'+esc(e.success?.indexingState)+'</small><small>'+esc(e.success?.pageFetchState)+'</small></td></tr>').join('')+'</tbody></table></div>':'<p class="muted">История отсутствует или недоступна.</p>')+'</section>';
}
function details(p, now, options) {
  const s=summarize(articles(p),p.records,now), cohort=p.entries.filter(x=>x.kind==='lig-201');
  const c=summarize(cohort,p.records,now);
  const status=fields.includes(options.status)?options.status:'all';
  const sorted=articles(p).filter(x=>status==='all'||displayState(p.records[x.url],now)===status).sort((a,b)=> {
    const order={excluded:0,unknown:1,unchecked:2,stale:3,indexed:4};
    return order[displayState(p.records[a.url],now)]-order[displayState(p.records[b.url],now)]||a.url.localeCompare(b.url);
  });
  const pageSize=25, maxPage=Math.max(1,Math.ceil(sorted.length/pageSize));
  const page=Math.max(1,Math.min(maxPage,Number.isInteger(options.page)?options.page:1));
  const table=entries=>'<div class="tablewrap"><table><thead><tr><th>URL</th><th>Статус</th><th>Причина Google</th><th>Canonical</th><th>Доступность</th><th>Проверка</th></tr></thead><tbody>'+entries.map(x=>row(p,x,now)).join('')+'</tbody></table></div>';
  return '<div class="detailgrid"><section class="panel"><h3>Динамика индексации</h3>'+timeline(p)+'</section><section class="panel"><h3>Причины исключений</h3>'+
    (s.reasons.length?s.reasons.map(([r,n])=>'<div class="reason"><span>'+esc(r)+'</span><b>'+n+'</b></div>').join(''):'<p class="muted">Нет подтверждённых свежих исключений.</p>')+
    '<p class="quota">URL Inspection · '+fmt(p.usage)+' / '+LIMITS.siteDay+' вызовов за 24 часа в SEO Factory. Кэш 24 ч. Не включает вызовы других инструментов.</p></section></div>'+
    (cohort.length?'<section class="panel"><div class="cardhead"><h3>LIG-201 · 7 обязательных URL</h3><span>'+ (c.indexed+c.excluded)+' / 7 свежих определённых статусов</span></div>'+bar(c)+counts(c)+table(cohort)+
    '<p class="muted">Не закрывает задачу автоматически. При технических исключениях сопоставить исходный и Google-rendered HTML, редиректы, hreflang; исправить общий источник, выполнить build/check:seo и отдельно проверить production после согласования.</p></section>'+
    '<section class="panel"><h3>Non-brand · примеры запросов для LIG-201</h3>'+
    (p.nonbrand?.length?'<div class="tablewrap"><table><thead><tr><th>Запрос</th><th>Показы</th><th>Клики</th></tr></thead><tbody>'+p.nonbrand.map(r=>'<tr><td>'+esc(r.keys?.[0])+'</td><td>'+fmt(r.impressions)+'</td><td>'+fmt(r.clicks)+'</td></tr>').join('')+'</tbody></table></div>':'<p class="muted">'+(Array.isArray(p.nonbrand)?'В выбранном периоде нет доступных строк.':'Данные пока недоступны.')+'</p>')+
    '<p class="muted">До 10 видимых запросов за период, исключая бренд по шаблону. Не полный объём: скрытые запросы не входят; релевантность проверить вручную. Это трафик, не подтверждение индексации.</p></section>':'')+
    historyView(p,options.url,options.history)+
    '<section class="panel"><div class="cardhead"><h3>Статьи · '+sorted.length+' URL</h3><span>'+esc(time(now))+'</span></div><div class="filters">'+['all',...fields].map(f=>'<a class="'+(f===status?'active':'')+'" href="'+esc(nav(p.id,{status:f}))+'">'+(f==='all'?'Все':stateNames[f])+'</a>').join('')+'</div>'+
    (sorted.length?table(sorted.slice((page-1)*pageSize,page*pageSize)):'<p class="muted">Нет URL с этим статусом.</p>')+
    '<div class="pagination">'+(page>1?'<a href="'+esc(nav(p.id,{status,page:page-1}))+'">← Назад</a>':'')+'<span>Страница '+page+' из '+maxPage+'</span>'+(page<maxPage?'<a href="'+esc(nav(p.id,{status,page:page+1}))+'">Далее →</a>':'')+'</div></section>';
}
function renderDashboard(period, cards, options={}) {
 const now=options.now??Date.now(), p=cards.find(x=>x.id===options.project)||cards[0];
 return `<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>SEO Factory · Ligeniqo</title><style>
 *{box-sizing:border-box}body{margin:0;background:#101312;color:#f3f5f4;font:14px/1.5 system-ui,sans-serif}main{max-width:1440px;margin:auto;padding:clamp(16px,3.5vw,54px)}header{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;border-bottom:1px solid #303a34;padding-bottom:24px;margin-bottom:24px}h1{font-size:clamp(30px,5vw,54px);letter-spacing:-.055em;line-height:1.05;margin:0 0 8px}h2,h3,p{margin:0}h2{font-size:22px}h3{font-size:18px}a{color:#c4f886;text-decoration:none}a:hover{text-decoration:underline}.muted,.sub,small,.quota{color:#a7b5ac}.period{text-align:right;color:#a7b5ac;white-space:nowrap}.cards,.detailgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}.card,.panel{background:#191f1b;border:1px solid #39423d;border-radius:16px;padding:22px;margin-bottom:16px;min-width:0}.cardhead,.trendhead{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}.cardhead span{color:#a7b5ac}.hero{display:flex;gap:14px;align-items:center;margin:20px 0 15px}.hero strong{font-size:54px;letter-spacing:-.06em;line-height:.95;color:#c4f886}.hero span{color:#a7b5ac}.hero b{font-size:26px;margin-left:auto}.bar{height:10px;display:flex;border-radius:10px;overflow:hidden;background:#343c35;margin:10px 0 14px}.bar span{height:100%}.indexed{--state:#c4f886}.excluded{--state:#f0ac70}.unchecked{--state:#6b7770}.unknown{--state:#c8a7ed}.stale{--state:#d5d079}.bar span,.dot{background:var(--state)}.dot{width:8px;height:8px;border-radius:50%;display:inline-block;flex:0 0 8px}.counts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px 20px}.counts div{display:flex;align-items:center;gap:7px}.counts span:nth-child(2){color:#b8c4bd;font-size:12px}.counts b{margin-left:auto;font-variant-numeric:tabular-nums}.trafficLabel{border-top:1px solid #39423d;padding-top:16px;margin:18px 0 8px;color:#a7b5ac}.traffic{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}.traffic strong{display:block;font-size:20px;overflow-wrap:anywhere}.tabs,.filters,.pagination{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.tabs{margin:12px 0 16px;border-bottom:1px solid #39423d}.tabs a{padding:10px 16px;color:#a7b5ac;border-bottom:2px solid transparent}.tabs .active{color:#c4f886;border-color:#c4f886}.filters{margin:12px 0}.filters a{padding:6px 10px;border:1px solid #39423d;border-radius:20px;color:#a7b5ac}.filters .active{background:#c4f886;color:#101312}.reason{display:flex;justify-content:space-between;gap:12px;padding:10px 0;border-bottom:1px solid #303a34}.reason b{color:#f0ac70}.quota{margin-top:16px;font-size:12px}.trendhead{margin:12px 0;justify-content:flex-start}.trendhead strong{font-size:32px;color:#c4f886}.trendhead b{margin-left:auto;font-size:12px;color:#a7b5ac}.trend{display:flex;align-items:flex-end;gap:8px;min-height:118px;overflow:auto;padding:10px 0}.trendcol{min-width:34px;flex:1;text-align:center}.track{height:90px;background:#111713;border-radius:6px;position:relative;display:flex;align-items:flex-end;overflow:hidden}.track i{width:100%;background:#91c66b;display:block}.track span{position:absolute;text-align:center;width:100%;color:#fff;font-weight:700;text-shadow:0 1px 2px #000}.trendcol small{font-size:9px;display:block;margin-top:4px}.tablewrap{overflow-x:auto;margin-top:12px}table{border-collapse:collapse;width:100%;min-width:960px;text-align:left}th,td{padding:12px 10px;border-bottom:1px solid #303a34;vertical-align:top;max-width:240px;overflow-wrap:anywhere;font-size:12px}th{color:#a7b5ac;font-weight:600;background:#121814}td small{display:block;margin-top:4px;font-size:11px}.url{overflow-wrap:anywhere}.history{font-size:11px;display:block;margin-top:8px;color:#a7b5ac}.chip{white-space:normal;color:var(--state);border:1px solid var(--state);border-radius:6px;display:inline-block;padding:3px 6px;font-size:11px;line-height:1.3}.pagination{margin-top:12px;justify-content:flex-end}.warning{color:#f0ac70;font-size:12px;margin:8px 0}.demo{background:#3b361f;color:#f5df9b;padding:12px 16px;border-radius:10px;margin-bottom:16px}.panel>.muted{margin-top:12px}footer{font-size:12px;color:#a7b5ac;margin-top:12px}@media(max-width:800px){.cards,.detailgrid{grid-template-columns:1fr}header{align-items:flex-start;flex-direction:column}.period{text-align:left;white-space:normal}.card,.panel{padding:16px}.hero strong{font-size:44px}.traffic strong{font-size:16px}.counts{gap:7px}}
 </style></head><body><main>${options.demo?'<div class="demo">DEMO · синтетические результаты проверок и трафика, не реальные данные Google.</div>':''}<header><div><h1>SEO Factory</h1><p class="muted">Google Search Console / Индексация статей</p></div><div class="period">Search Analytics · ${esc(period.startDate)} — ${esc(period.endDate)}<br>Pacific Time · только финальные данные</div></header><div class="cards">${cards.map(c=>projectCard(c,now)).join('')}</div><div id="details" class="tabs">${cards.map(c=>'<a class="'+(c.id===p.id?'active':'')+'" href="'+esc(nav(c.id))+'">'+esc(c.name)+'</a>').join('')}</div>${details(p,now,options)}<footer>URL Inspection — сохранённое состояние индекса Google, не live test. Инвентарь URL не равен числу проиндексированных страниц. Данные обновляются только оператором; автоматическое расписание отсутствует.</footer></main></body></html>`;
}
module.exports={renderDashboard,esc};
