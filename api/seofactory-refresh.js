'use strict';
const {projects,configuredInventory,runBatch} = require('../lib/seofactory/indexing');
const {ConvexStore} = require('../lib/seofactory/store');
const {accessToken} = require('../lib/seofactory/google');
const {workerAuthenticated,headers,validHash} = require('../lib/seofactory/auth');
// Separate bearer-authenticated POST. No ambient browser credentials, no arbitrary URL input,
// no cron, no index-submission endpoint. Keep the worker token distinct from the dashboard password.
function createHandler({env=process.env,makeStore=()=>new ConvexStore(env),token=()=>accessToken(env.SEO_FACTORY_GSC_SERVICE_ACCOUNT),inspectUrl}={}) {
 return async function handler(req,res){
  headers(res);
  if(req.method!=='POST'){res.setHeader('Allow','POST');res.statusCode=405;return res.end();}
  if(!validHash(env.SEO_FACTORY_REFRESH_TOKEN_SHA256)){res.statusCode=503;return res.end('Inspection worker not configured');}
  if(!workerAuthenticated(req.headers.authorization,env.SEO_FACTORY_REFRESH_TOKEN_SHA256)){res.statusCode=401;return res.end('Unauthorized');}
  const id=new URL(req.url||'/','https://internal.invalid').searchParams.get('project');
  const project=projects.find(p=>p.id===id);
  if(!project){res.statusCode=400;return res.end('Select project=automo or project=partizado');}
  const property=env[project.propertyKey];
  let entries,store;
  try { entries=configuredInventory(project,property); store=makeStore(); if(!env.SEO_FACTORY_GSC_SERVICE_ACCOUNT)throw new Error(); }
  catch { res.statusCode=503;return res.end('Property, inventory, Google credential or storage not configured'); }
  try {
    const result=await runBatch({store,project,property,entries,accessToken:token,inspectUrl});
    res.setHeader('Content-Type','application/json; charset=utf-8');
    res.statusCode=result.status==='busy'?409:['local-quota','google-quota','cooldown'].includes(result.status)?429:
      ['google-forbidden','google-unavailable','lease-lost'].includes(result.status)?503:200;
    return res.end(JSON.stringify(result));
  } catch { res.statusCode=503;return res.end('Inspection unavailable; no result assumed. Retry later.'); }
 };
}
module.exports=createHandler();
module.exports.createHandler=createHandler;
