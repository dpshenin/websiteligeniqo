'use strict';
const {createHash,timingSafeEqual} = require('node:crypto');
const digest = value=>createHash('sha256').update(value).digest();
const validHash = value=>/^[a-f0-9]{64}$/i.test(value||'');
function authenticated(header, username, passwordHash) {
  if (!username || !validHash(passwordHash)) return false;
  const match=/^Basic ([A-Za-z0-9+/]+={0,2})$/i.exec(header||'');
  if(!match) return false;
  const credentials=Buffer.from(match[1],'base64').toString('utf8'), sep=credentials.indexOf(':');
  if(sep<0) return false;
  const a=timingSafeEqual(digest(credentials.slice(0,sep)),digest(username));
  const b=timingSafeEqual(digest(credentials.slice(sep+1)),Buffer.from(passwordHash,'hex'));
  return a&&b;
}
function workerAuthenticated(header, secretHash) {
  if(!validHash(secretHash)) return false;
  const match=/^Bearer ([A-Za-z0-9_-]{32,256})$/.exec(header||'');
  return Boolean(match && timingSafeEqual(digest(match[1]),Buffer.from(secretHash,'hex')));
}
function headers(res) {
  res.setHeader('Cache-Control','private, no-store');
  res.setHeader('X-Robots-Tag','noindex, nofollow');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Referrer-Policy','no-referrer');
  res.setHeader('X-Frame-Options','DENY');
  res.setHeader('Content-Security-Policy',"default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'");
  res.setHeader('Content-Type','text/plain; charset=utf-8');
}
module.exports={authenticated,workerAuthenticated,headers,validHash};
