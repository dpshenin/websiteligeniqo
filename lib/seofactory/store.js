'use strict';

// The public site never receives the Convex credential. This is a scoped,
// server-to-server HTTPS endpoint, not a Convex dashboard/admin deploy key.
class ConvexStore {
  constructor(env = process.env, request = fetch) {
    const url = new URL(env.SEO_FACTORY_CONVEX_SITE_URL || 'invalid:');
    const token = env.SEO_FACTORY_CONVEX_TOKEN || '';
    if (url.protocol !== 'https:' || !/^[a-z0-9-]+\.convex\.site$/.test(url.hostname) ||
      url.username || url.password || url.port || url.search || url.hash || url.pathname !== '/' ||
      !/^[A-Za-z0-9_-]{32,256}$/.test(token)) throw new Error('storage-not-configured');
    this.endpoint = url.origin + '/seofactory/store';
    this.token = token; this.request = request;
  }
  async call(op, property, args = {}) {
    const response = await this.request(this.endpoint, {
      method:'POST',redirect:'error',signal:AbortSignal.timeout(5000),
      headers:{Authorization:'Bearer '+this.token,'Content-Type':'application/json'},
      body:JSON.stringify({op,property,...args}),
    });
    if(!response.ok)throw new Error('storage-unavailable');
    const data=await response.json();
    if(!data || data.error || !Object.hasOwn(data,'result'))throw new Error('storage-command-failed');
    return data.result;
  }
  async lock(property,lease) {
    const result=await this.call('lock',property,{lease}); if(typeof result!=='boolean')throw new Error('storage-invalid');
    return result;
  }
  unlock(property,lease) { return this.call('unlock',property,{lease}); }
  async reserve(property,lease,id) {
    const result=await this.call('reserve',property,{lease,id});
    if(!['ok','lease-lost','cooldown','local-quota'].includes(result))throw new Error('storage-invalid');
    return result;
  }
  async latest(property,entries) {
    const rows=Object.create(null);
    // Large inventories are split into a bounded set of indexed lookups.
    for(let i=0;i<entries.length;i+=100){
      const batch=entries.slice(i,i+100);
      const values=await this.call('latest',property,{urls:batch.map(x=>x.url)});
      if(!Array.isArray(values)||values.length!==batch.length)throw new Error('storage-invalid');
      batch.forEach((item,j)=>{if(values[j]!==null)rows[item.url]=values[j];});
    }
    return rows;
  }
  async record(property,lease,url,event) {
    if(await this.call('record',property,{lease,url,event})!==true)throw new Error('lease-lost');
  }
  async cooldown(property,lease,ms,appWide=false) {
    if(await this.call('cooldown',property,{lease,ms,appWide})!==true)throw new Error('lease-lost');
  }
  async snapshot(property,lease,value) {
    if(await this.call('snapshot',property,{lease,value})!==true)throw new Error('lease-lost');
  }
  async history(property,url){
    const result=await this.call('history',property,{url});
    if(!Array.isArray(result))throw new Error('storage-invalid');return result;
  }
  async snapshots(property){
    const result=await this.call('snapshots',property);
    if(!Array.isArray(result))throw new Error('storage-invalid');return result;
  }
  async usage(property){
    const result=await this.call('usage',property);
    if(!Number.isInteger(result)||result<0)throw new Error('storage-invalid');return result;
  }
}
module.exports={ConvexStore};
