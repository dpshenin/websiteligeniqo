'use strict';
// Owner-supplied CMS/sitemap export. No network or external package required.
const fs=require('node:fs');
const path=require('node:path');
const file=path.resolve(__dirname,'../lib/seofactory/inventory.json');
const {projects,configuredInventory,inventory}=require('../lib/seofactory/indexing');
const [id,source]=process.argv.slice(2),project=projects.find(x=>x.id===id);
if(!project||!source)throw new Error('Usage: node scripts/seofactory-inventory.js automo|partizado published-urls.json');
const urls=JSON.parse(fs.readFileSync(source,'utf8'));
if(!Array.isArray(urls)||!urls.length||urls.some(x=>typeof x!=='string'))throw new Error('Expected a nonempty array of URL strings');
const seen=new Set(), articles=[];
for(const raw of urls){
 const u=new URL(raw);
 if(u.protocol!=='https:'||u.hostname!==project.host||u.username||u.password||u.port||u.hash||u.search)throw new Error('Invalid URL: expected HTTPS and the selected host, no query/fragment/credentials');
 if(!/^\/(?:[a-z]{2}\/)?blog\/[^/]+\/?$/.test(u.pathname)||/\/blog\/(category|tag|page)\/?$/.test(u.pathname))continue;
 if(seen.has(raw))throw new Error('Duplicate article URL');
 seen.add(raw);articles.push({url:raw,kind:'article'});
}
if(!articles.length)throw new Error('No articles found; refusing to erase inventory');
inventory[id]=[...inventory[id].filter(x=>x.kind==='lig-201'),...articles.sort((a,b)=>a.url.localeCompare(b.url))];
configuredInventory(project,'sc-domain:'+project.host);
inventory.source='Owner-published URL export: '+new Date().toISOString();
fs.writeFileSync(file,JSON.stringify(inventory,null,2)+'\n');
process.stdout.write('Updated '+id+': '+articles.length+' article URLs. Review git diff before commit.\n');
