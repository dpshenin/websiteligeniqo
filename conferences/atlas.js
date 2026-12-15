(() => {
  'use strict';
  const dataNode = document.getElementById('atlas-data');
  if (!dataNode) return;
  const {events, cities} = JSON.parse(dataNode.textContent);
  const $ = id => document.getElementById(id);
  const region = $('atlas-region'), month = $('atlas-month'), search = $('atlas-search');
  const markers = $('atlas-markers'), tooltip = $('atlas-tooltip');
  let selectedCity = 'singapore', cityFilter = null, selectedDate = null, visibleEvents = [];
  const date = value => new Date(`${value}T12:00:00Z`);
  const fmt = new Intl.DateTimeFormat('en-GB', {day:'numeric', month:'short', timeZone:'UTC'});
  const range = event => event.start === event.end ? fmt.format(date(event.start)) : `${fmt.format(date(event.start))} – ${fmt.format(date(event.end))}`;
  const escape = text => String(text).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const cityEvents = key => visibleEvents.filter(event => event.city === key);
  // Displace crowded European / Gulf / Australian markers, retaining leader lines to their true locations.
  const offsets = {dublin:[-32,-22],london:[-10,27],brussels:[34,-9],dubai:[22,-12],'abu-dhabi':[-15,26],riyadh:[-34,-10],sydney:[-15,22],'gold-coast':[20,-8]};
  function selectCity(key, showTooltip = false) {
    if (!cities[key] || !cityEvents(key).length) return;
    selectedCity = key;
    const city = cities[key], list = cityEvents(key);
    $('atlas-city-name').textContent = `${city.name}, ${city.country}`;
    $('atlas-city-events').innerHTML = list.map(event => `<article><p>${escape(range(event))} · ${escape(event.topic)}</p><h4><a href="${escape(event.url)}" target="_blank" rel="noopener noreferrer">${escape(event.name)} ↗</a></h4><span>${escape(event.note)}</span></article>`).join('');
    markers.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.city === key)));
    if (showTooltip) {
      const button = markers.querySelector(`[data-city="${key}"]`);
      const x = parseFloat(button.style.left), y = parseFloat(button.style.top);
      tooltip.innerHTML = `<strong>${escape(city.name)}</strong>` + list.map(event=>`<span>${escape(range(event))} · ${escape(event.name)}</span>`).join('');
      tooltip.style.left = `${Math.min(73, Math.max(1, x - 10))}%`;
      tooltip.style.top = y > 48 ? 'auto' : `${Math.min(65, y + 7)}%`;
      tooltip.style.bottom = y > 48 ? `${Math.max(3, 100-y+7)}%` : 'auto';
      tooltip.hidden = false;
    }
  }
  function renderMap() {
    tooltip.hidden = true;
    markers.replaceChildren();
    const keys = [...new Set(visibleEvents.map(event => event.city))];
    const ns = 'http://www.w3.org/2000/svg';
    const leaders = document.createElementNS(ns, 'svg');
    leaders.setAttribute('viewBox', '0 0 1000 440'); leaders.setAttribute('class', 'atlas-leaders');leaders.setAttribute('aria-hidden','true');
    markers.append(leaders);
    keys.forEach(key => {
      const city = cities[key], dx = offsets[key]?.[0] || 0, dy = offsets[key]?.[1] || 0;
      const x = (city.lon+180)/360*1000, y = (85-city.lat)/145*440;
      if (dx || dy) {
        const line = document.createElementNS(ns,'line');
        Object.entries({x1:x,y1:y,x2:x+dx,y2:y+dy}).forEach(([k,v])=>line.setAttribute(k,v));leaders.append(line);
      }
      const button = document.createElement('button');button.type='button';button.className='atlas-pin';button.dataset.city=key;
      button.style.left=`${(x+dx)/10}%`;button.style.top=`${(y+dy)/4.4}%`;
      const count = cityEvents(key).length;
      button.setAttribute('aria-label',`${city.name}, ${city.country}: ${count} ${count===1?'event':'events'}`);
      button.setAttribute('aria-pressed',String(key===selectedCity));
      button.innerHTML=`<span class="atlas-pin-dot" aria-hidden="true">${count>1?count:''}</span><span class="atlas-pin-label" aria-hidden="true">${escape(city.name)}</span>`;
      button.addEventListener('pointerenter',()=>selectCity(key,true));
      button.addEventListener('focus',()=>selectCity(key,true));
      button.addEventListener('pointerleave',()=>{tooltip.hidden=true;});
      button.addEventListener('blur',()=>{tooltip.hidden=true;});
      button.addEventListener('click',()=>selectCity(key,true));
      markers.append(button);
    });
    if (!keys.includes(selectedCity)) selectedCity=keys[0] || null;
    $('atlas-city').hidden=!keys.length;
    if (selectedCity) selectCity(selectedCity);
  }
  function filteredBase() {
    const query=search.value.trim().toLocaleLowerCase();
    return events.filter(event=>{
      const city=cities[event.city];
      const monthMatch=month.value==='all'||event.start.slice(5,7)===month.value||event.end.slice(5,7)===month.value;
      return (region.value==='all'||city.region===region.value)&&monthMatch&&(!cityFilter||event.city===cityFilter)&&(!query||`${event.name} ${city.name} ${city.country} ${city.region} ${event.topic}`.toLocaleLowerCase().includes(query));
    });
  }
  function renderMonths(base) {
    const container=$('atlas-month-grids');container.replaceChildren();
    [10,11].forEach(index=>{
      if (month.value!=='all'&&Number(month.value)!==index+1) return;
      const box=document.createElement('div');box.className='atlas-month';
      const label=new Intl.DateTimeFormat('en',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(Date.UTC(2026,index,1)));
      const heading=document.createElement('h4');heading.textContent=label;box.append(heading);
      const grid=document.createElement('div');grid.className='atlas-days';
      ['M','T','W','T','F','S','S'].forEach((text,i)=>{const el=document.createElement('abbr');el.textContent=text;el.title=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'][i];grid.append(el);});
      const first=(new Date(Date.UTC(2026,index,1)).getUTCDay()+6)%7;
      for(let i=0;i<first;i++)grid.append(document.createElement('span'));
      const days=new Date(Date.UTC(2026,index+1,0)).getUTCDate();
      for(let day=1;day<=days;day++) {
        const iso=`2026-${String(index+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
        const count=base.filter(event=>event.start<=iso&&event.end>=iso).length;
        const button=document.createElement('button');button.type='button';button.textContent=day;
        button.disabled=!count;button.classList.toggle('has-events',!!count);button.setAttribute('aria-pressed',String(selectedDate===iso));
        button.setAttribute('aria-label',`${day} ${label}: ${count} ${count===1?'event':'events'}${selectedDate===iso?', selected':''}`);
        button.addEventListener('click',()=>{selectedDate=selectedDate===iso?null:iso;render();const replacement=[...container.querySelectorAll('button')].find(el=>el.getAttribute('aria-label')?.startsWith(`${day} ${label}:`));replacement?.focus({preventScroll:true});});grid.append(button);
      }
      box.append(grid);container.append(box);
    });
    $('atlas-clear-date').hidden=!selectedDate;
  }
  function render() {
    const base=filteredBase();
    visibleEvents=base.filter(event=>!selectedDate||(event.start<=selectedDate&&event.end>=selectedDate));
    const ids=new Set(visibleEvents.map(event=>event.id));
    document.querySelectorAll('[data-event]').forEach(row=>{row.hidden=!ids.has(row.dataset.event);});
    const count=visibleEvents.length, cityCount=new Set(visibleEvents.map(event=>event.city)).size;
    $('atlas-count').textContent=`${count} ${count===1?'event':'events'} · ${cityCount} ${cityCount===1?'city':'cities'} · through 31 Dec 2026`;
    $('atlas-empty').hidden=!!count;$('atlas-download').disabled=!count;
    $('atlas-selection').hidden=!selectedDate&&!cityFilter;
    $('atlas-selection').textContent=[cityFilter?cities[cityFilter].name:'',selectedDate?`Running on ${fmt.format(date(selectedDate))}`:''].filter(Boolean).join(' · ');
    renderMap();renderMonths(base);
  }
  [region,month].forEach(control=>control.addEventListener('change',()=>{selectedDate=null;cityFilter=null;render();}));
  search.addEventListener('input',()=>{selectedDate=null;cityFilter=null;render();});
  $('atlas-reset').addEventListener('click',()=>{region.value='all';month.value='all';search.value='';cityFilter=null;selectedDate=null;selectedCity='singapore';render();});
  $('atlas-clear-date').addEventListener('click',()=>{selectedDate=null;render();});
  $('atlas-city-filter').addEventListener('click',()=>{cityFilter=selectedCity;selectedDate=null;render();$('atlas-event-list').scrollIntoView({behavior:motion(),block:'start'});});
  function motion(){return window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth';}
  document.querySelectorAll('.event-locate').forEach(button=>button.addEventListener('click',()=>{
    selectCity(button.dataset.city,true);
    $('atlas-markers').querySelector(`[data-city="${button.dataset.city}"]`)?.focus({preventScroll:true});
    $('atlas-markers').scrollIntoView({behavior:motion(),block:'center'});
  }));
  document.addEventListener('keydown',event=>{if(event.key==='Escape')tooltip.hidden=true;});
  // RFC 5545: all-day events, exclusive end dates, escaped text and UTF-8 line folding.
  function icsText(text){return text.replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');}
  function fold(line) {
    const encoder=new TextEncoder();let out='',current='',size=0;
    for(const char of line){const n=encoder.encode(char).length;if(size+n>73){out+=current+'\r\n';current=' ';size=1;}current+=char;size+=n;}
    return out+current;
  }
  function downloadCalendar(selection,filename) {
    if(!selection.length)return;
    const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Ligeniqo//Conference Atlas 2026//EN','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:Fintech conferences — Ligeniqo'];
    selection.forEach(event=>{
      const end=date(event.end);end.setUTCDate(end.getUTCDate()+1);
      const city=cities[event.city];
      lines.push('BEGIN:VEVENT',`UID:${event.id}-2026@conf.ligeniqo.com`,'DTSTAMP:20261101T120000Z',`DTSTART;VALUE=DATE:${event.start.replace(/-/g,'')}`,`DTEND;VALUE=DATE:${end.toISOString().slice(0,10).replace(/-/g,'')}`,`SUMMARY:${icsText(event.name)}`,`LOCATION:${icsText(`${event.venue}, ${city.name}, ${city.country}`)}`,`DESCRIPTION:${icsText(event.note+'\nOfficial details: '+event.url+'\nDates checked 1 November 2026. Confirm with organizer.')}`,`URL:${event.url}`,'TRANSP:TRANSPARENT','END:VEVENT');
    });lines.push('END:VCALENDAR');
    const url=URL.createObjectURL(new Blob([lines.map(fold).join('\r\n')+'\r\n'],{type:'text/calendar;charset=utf-8'}));
    const link=document.createElement('a');link.href=url;link.download=filename;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  $('atlas-download').addEventListener('click',()=>downloadCalendar(visibleEvents,'ligeniqo-fintech-calendar-2026.ics'));
  document.querySelectorAll('.event-save').forEach(button=>button.addEventListener('click',()=>downloadCalendar(events.filter(event=>event.id===button.dataset.save),`${button.dataset.save}-2026.ics`)));
  render();
})();
