'use strict';
const { hash, LIMITS } = require('./indexing');
const HISTORY = 90;
// Use Redis server time and one atomic reservation for both rolling windows at both levels.
// Charge before sending, including failed calls; never refund calls whose outcome is unknown.
const RESERVE = `
if redis.call('GET',KEYS[1]) ~= ARGV[1] then return 'lease-lost' end
if redis.call('EXISTS',KEYS[2]) == 1 or redis.call('EXISTS',KEYS[5]) == 1 then return 'cooldown' end
local time=redis.call('TIME')
local now=time[1]*1000+math.floor(time[2]/1000)
for i=3,4 do
  redis.call('ZREMRANGEBYSCORE',KEYS[i],'-inf',now-86400000)
  local d=tonumber(ARGV[2+(i-3)*2])
  local m=tonumber(ARGV[3+(i-3)*2])
  if redis.call('ZCARD',KEYS[i]) >= d or redis.call('ZCOUNT',KEYS[i],now-60000,'+inf') >= m then return 'local-quota' end
end
for i=3,4 do
  redis.call('ZADD',KEYS[i],now,ARGV[6])
  redis.call('PEXPIRE',KEYS[i],86401000)
end
return 'ok'
`;
const RECORD = `
if redis.call('GET',KEYS[1]) ~= ARGV[1] then return 0 end
local event=cjson.decode(ARGV[3])
local prior=redis.call('HGET',KEYS[2],ARGV[2])
local rec={}
if prior then rec=cjson.decode(prior) end
rec.attempt={at=event.at,error=event.error}
if event.success then rec.success=event.success end
redis.call('HSET',KEYS[2],ARGV[2],cjson.encode(rec))
redis.call('LPUSH',KEYS[3],ARGV[3])
redis.call('LTRIM',KEYS[3],0,tonumber(ARGV[4])-1)
return 1
`;
const APPEND = `
if redis.call('GET',KEYS[1]) ~= ARGV[1] then return 0 end
redis.call('LPUSH',KEYS[2],ARGV[2]); redis.call('LTRIM',KEYS[2],0,tonumber(ARGV[3])-1)
return 1
`;
const COOLDOWN = `
if redis.call('GET',KEYS[1]) ~= ARGV[1] then return 0 end
redis.call('SET',KEYS[2],'1','PX',ARGV[2]);
if ARGV[3] == 'true' then
  local previous=redis.call('PTTL',KEYS[3]);
  if previous < tonumber(ARGV[2]) then redis.call('SET',KEYS[3],'1','PX',ARGV[2]) end
end
return 1
`;
const UNLOCK = "if redis.call('GET',KEYS[1]) == ARGV[1] then return redis.call('DEL',KEYS[1]) end return 0";
class RedisStore {
  constructor(env = process.env, request = fetch) {
    const url = new URL(env.SEO_FACTORY_REDIS_URL || 'invalid:');
    if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash || url.pathname !== '/' ||
      !env.SEO_FACTORY_REDIS_TOKEN || !/^[a-z0-9_-]{1,40}$/.test(env.SEO_FACTORY_STORAGE_NAMESPACE || '')) {
      throw new Error('storage-not-configured');
    }
    this.base = url.origin; this.token = env.SEO_FACTORY_REDIS_TOKEN;
    this.prefix = 'seofactory:v1:' + env.SEO_FACTORY_STORAGE_NAMESPACE + ':';
    this.request = request;
  }
  key(property, suffix) { return this.prefix + hash(property) + ':' + suffix; }
  async cmd(...command) {
    const r = await this.request(this.base, {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(3000),
      headers: { Authorization: 'Bearer ' + this.token, 'Content-Type': 'application/json' }, body: JSON.stringify(command),
    });
    if (!r.ok) throw new Error('storage-unavailable');
    const data = await r.json();
    if (data.error || !Object.hasOwn(data, 'result')) throw new Error('storage-command-failed');
    return data.result;
  }
  eval(script, keys, args) { return this.cmd('EVAL', script, keys.length, ...keys, ...args.map(String)); }
  lock(p, lease) { return this.cmd('SET', this.key(p,'lock'), lease, 'NX', 'PX', 90_000).then(r => r === 'OK'); }
  unlock(p, lease) { return this.eval(UNLOCK, [this.key(p,'lock')], [lease]); }
  reserve(p, lease, id) {
    return this.eval(RESERVE, [this.key(p,'lock'), this.key(p,'cooldown'), this.key(p,'quota'), this.prefix+'app-quota',this.prefix+'app-cooldown'],
      [lease, LIMITS.siteDay, LIMITS.siteMinute, LIMITS.appDay, LIMITS.appMinute, id]);
  }
  async latest(p, entries) {
    // Read only current manifest URLs, not removed URLs; chunk Redis HMGET by 100.
    const rows = Object.create(null);
    for (let i=0; i<entries.length; i+=100) {
      const slice = entries.slice(i,i+100);
      const result = await this.cmd('HMGET', this.key(p,'latest'), ...slice.map(x=>x.url));
      if (!Array.isArray(result) || result.length !== slice.length) throw new Error('storage-invalid');
      slice.forEach((item,j) => { if (result[j] != null) rows[item.url] = JSON.parse(result[j]); });
    }
    return rows;
  }
  async record(p, lease, url, event) {
    if (await this.eval(RECORD, [this.key(p,'lock'),this.key(p,'latest'),this.key(p,'history:'+hash(url))],
      [lease,url,JSON.stringify(event),HISTORY]) !== 1) throw new Error('lease-lost');
  }
  async cooldown(p, lease, ms, appWide=false) {
    if (await this.eval(COOLDOWN,[this.key(p,'lock'),this.key(p,'cooldown'),this.prefix+'app-cooldown'],[lease,ms,appWide]) !== 1) throw new Error('lease-lost');
  }
  async snapshot(p, lease, value) {
    if (await this.eval(APPEND,[this.key(p,'lock'),this.key(p,'snapshots')],[lease,JSON.stringify(value),HISTORY]) !== 1) throw new Error('lease-lost');
  }
  async history(p,url) { return (await this.cmd('LRANGE', this.key(p,'history:'+hash(url)),0,HISTORY-1)).map(JSON.parse); }
  async snapshots(p) { return (await this.cmd('LRANGE',this.key(p,'snapshots'),0,HISTORY-1)).map(JSON.parse); }
  async usage(p) {
    const now=Date.now();
    return this.cmd('ZCOUNT',this.key(p,'quota'),now-86400000,'+inf');
  }
}
module.exports = { RedisStore, RESERVE, RECORD, APPEND, COOLDOWN, UNLOCK };
