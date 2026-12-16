'use strict';
const { sign } = require('node:crypto');
const { hash } = require('./indexing');
const tokenEndpoint = 'https://oauth2.googleapis.com/token';
let tokenCache;
const metricCache = new Map();
async function googleRequest(url, headers, body, request = fetch) {
  const response = await request(url, { method: 'POST', headers, body, redirect: 'error', signal: AbortSignal.timeout(6000) });
  if (!response.ok) throw new Error('Search Console request failed');
  return response.json();
}
async function accessToken(config = process.env.SEO_FACTORY_GSC_SERVICE_ACCOUNT, request = fetch) {
  if (!config) throw new Error('Search Console not configured');
  const id = hash(config);
  if (tokenCache?.id === id && tokenCache.expires > Date.now()) return tokenCache.token;
  const { client_email, private_key } = JSON.parse(config);
  const issuedAt = Math.floor(Date.now() / 1000);
  const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url');
  const claims = encode({ iss: client_email, scope: 'https://www.googleapis.com/auth/webmasters.readonly',
    aud: tokenEndpoint, iat: issuedAt, exp: issuedAt + 600 });
  const unsigned = encode({ alg: 'RS256', typ: 'JWT' }) + '.' + claims;
  const signature = sign('RSA-SHA256', Buffer.from(unsigned), private_key).toString('base64url');
  const { access_token, expires_in } = await googleRequest(tokenEndpoint, {
    'Content-Type': 'application/x-www-form-urlencoded',
  }, new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion:unsigned+'.'+signature}), request);
  if (!access_token) throw new Error('Search Console token missing');
  tokenCache = { id, token: access_token, expires: Date.now() + Math.max(0, Math.min(Number(expires_in)||0,3600)-60)*1000 };
  return access_token;
}
function reportingPeriod(now = new Date()) {
  const values = Object.fromEntries(new Intl.DateTimeFormat('en', { timeZone:'America/Los_Angeles',year:'numeric',month:'numeric',day:'numeric' })
    .formatToParts(now).map(({type,value})=>[type,Number(value)]));
  const end=new Date(Date.UTC(values.year,values.month-1,values.day-4)), start=new Date(end);
  start.setUTCDate(start.getUTCDate()-27);
  return {startDate:start.toISOString().slice(0,10),endDate:end.toISOString().slice(0,10)};
}
function escapeRegex(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
function analyticsBody(period, ligUrls) {
  const base = {...period,type:'web',dataState:'final'};
  if (!ligUrls) return {...base,aggregationType:'byProperty'};
  return {...base, aggregationType:'byPage', dimensions:['query'], rowLimit:10, dimensionFilterGroups:[{groupType:'and',filters:[
    {dimension:'page',operator:'includingRegex',expression:'^(?:'+ligUrls.map(escapeRegex).join('|')+')$'},
    {dimension:'query',operator:'excludingRegex',expression:'(?i)partizado|partizad[oa]|партизадо'},
  ]}]};
}
async function metrics(property, period, ligUrls, config = process.env.SEO_FACTORY_GSC_SERVICE_ACCOUNT) {
  const body = analyticsBody(period, ligUrls);
  const key = hash(JSON.stringify([property,body,config]));
  const cached = metricCache.get(key);
  if(cached && cached.until > Date.now()) return cached.value;
  const token = await accessToken(config);
  const api = 'https://www.googleapis.com/webmasters/v3/sites/'+encodeURIComponent(property)+'/searchAnalytics/query';
  const result = await googleRequest(api,{Authorization:'Bearer '+token,'Content-Type':'application/json'},JSON.stringify(body));
  const value = ligUrls ? (result.rows || []) : result.rows?.[0] || null;
  if(metricCache.size>=20) metricCache.clear();
  metricCache.set(key,{until:Date.now()+3600000,value});
  return value;
}
module.exports={accessToken,reportingPeriod,analyticsBody,metrics,googleRequest};
