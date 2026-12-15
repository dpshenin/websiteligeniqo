const { createHash, sign, timingSafeEqual } = require('node:crypto');

const projects = [
  { name: 'AUTOMO', propertyKey: 'SEO_FACTORY_AUTOMO_PROPERTY' },
  { name: 'Partizado', propertyKey: 'SEO_FACTORY_PARTIZADO_PROPERTY' },
];
const tokenEndpoint = 'https://oauth2.googleapis.com/token';
const number = new Intl.NumberFormat('ru-RU');
const decimal = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 });

function authenticated(header, username, passwordHash) {
  const match = /^Basic ([A-Za-z0-9+/]+={0,2})$/i.exec(header ?? '');
  if (!match) return false;
  const credentials = Buffer.from(match[1], 'base64').toString('utf8');
  const separator = credentials.indexOf(':');
  if (separator < 0) return false;
  const digest = value => createHash('sha256').update(value).digest();
  const validUsername = timingSafeEqual(digest(credentials.slice(0, separator)), digest(username));
  const validPassword = timingSafeEqual(digest(credentials.slice(separator + 1)), Buffer.from(passwordHash, 'hex'));
  return validUsername && validPassword;
}

function reportingPeriod(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en', {
    timeZone: 'America/Los_Angeles', year: 'numeric', month: 'numeric', day: 'numeric',
  }).formatToParts(now);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, Number(value)]));
  const end = new Date(Date.UTC(values.year, values.month - 1, values.day - 4));
  const start = new Date(end);
  start.setUTCDate(start.getUTCDate() - 27);
  return { startDate: start.toISOString().slice(0, 10), endDate: end.toISOString().slice(0, 10) };
}

async function googleRequest(url, headers, body) {
  const response = await fetch(url, { method: 'POST', headers, body, signal: AbortSignal.timeout(6000) });
  if (!response.ok) throw new Error('Search Console request failed');
  return response.json();
}

async function getAccessToken(config) {
  const { client_email, private_key } = JSON.parse(config);
  const issuedAt = Math.floor(Date.now() / 1000);
  const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url');
  const claims = encode({
    iss: client_email, scope: 'https://www.googleapis.com/auth/webmasters.readonly',
    aud: tokenEndpoint, iat: issuedAt, exp: issuedAt + 600,
  });
  const unsigned = encode({ alg: 'RS256', typ: 'JWT' }) + '.' + claims;
  const signature = sign('RSA-SHA256', Buffer.from(unsigned), private_key).toString('base64url');
  const body = new URLSearchParams({
    grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
    assertion: unsigned + '.' + signature,
  });
  const { access_token } = await googleRequest(tokenEndpoint, {
    'Content-Type': 'application/x-www-form-urlencoded',
  }, body);
  if (!access_token) throw new Error('Search Console token missing');
  return access_token;
}

async function getMetrics(property, token, period) {
  const url = 'https://www.googleapis.com/webmasters/v3/sites/' +
    encodeURIComponent(property) + '/searchAnalytics/query';
  const { rows } = await googleRequest(url, {
    Authorization: 'Bearer ' + token, 'Content-Type': 'application/json',
  }, JSON.stringify({ ...period, type: 'web', dataState: 'final', aggregationType: 'byProperty' }));
  return rows?.[0];
}

async function loadCards(period) {
  const config = process.env.SEO_FACTORY_GSC_SERVICE_ACCOUNT;
  const configured = projects.some(project => process.env[project.propertyKey]);
  const token = config && configured ? await getAccessToken(config).catch(() => null) : null;

  return Promise.all(projects.map(async ({ name, propertyKey }) => {
    const property = process.env[propertyKey];
    if (!config || !property) return { name, message: 'Источник ещё не подключён.' };
    try {
      if (!token) throw new Error('Search Console authorization failed');
      const metrics = await getMetrics(property, token, period);
      return metrics ? { name, metrics } : { name, message: 'За этот период данных нет.' };
    } catch {
      return { name, message: 'Данные временно недоступны. Проверьте подключение Search Console.' };
    }
  }));
}

function renderCard({ name, metrics, message }) {
  const details = metrics ? [
    ['Клики', number.format(metrics.clicks)],
    ['Показы', number.format(metrics.impressions)],
    ['CTR', metrics.impressions ? decimal.format(metrics.ctr * 100) + '%' : '—'],
    ['Средняя позиция', metrics.impressions ? decimal.format(metrics.position) : '—'],
  ].map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('') : '';
  return `<section><h2>${name}</h2>${metrics ? `<dl>${details}</dl>` : `<p>${message}</p>`}</section>`;
}

function renderDashboard({ startDate, endDate }, cards) {
  return `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>SEO Factory · Ligeniqo</title>
<style>
  * { box-sizing: border-box }
  body { margin: 0; background: #101312; color: #f3f5f4; font: 16px/1.5 system-ui, sans-serif }
  main { max-width: 1040px; margin: auto; padding: clamp(24px, 6vw, 72px) }
  header { border-bottom: 1px solid #39423d; padding-bottom: 24px; margin-bottom: 28px }
  h1 { font-size: clamp(36px, 7vw, 64px); letter-spacing: -.06em; line-height: 1; margin: 0 0 16px }
  h2 { margin: 0 0 16px; color: #c4f886 }
  p, dt { color: #bac6bf; margin: 0 }
  .cards, dl { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 290px), 1fr)); gap: 16px }
  section { border: 1px solid #39423d; background: #191f1b; border-radius: 16px; padding: 24px }
  dl { grid-template-columns: repeat(2, minmax(0, 1fr)); margin: 0 }
  dd { margin: 4px 0 0; font-size: clamp(20px, 4vw, 32px); font-weight: 650; overflow-wrap: anywhere }
</style>
</head>
<body><main>
<header>
<h1>SEO Factory</h1>
<p>Google Search Console · Веб-поиск · ${startDate} — ${endDate} (Pacific Time)</p>
<p>28 дней с отступом в три дня для обработки данных Google.</p>
</header>
<div class="cards">${cards.map(renderCard).join('')}</div>
</main></body></html>`;
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'");
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    res.statusCode = 405;
    return res.end();
  }
  const username = process.env.SEO_FACTORY_USERNAME;
  const passwordHash = process.env.SEO_FACTORY_PASSWORD_SHA256;
  if (!username || !/^[a-f0-9]{64}$/i.test(passwordHash ?? '')) {
    res.statusCode = 503;
    return res.end('Вход ещё не настроен.');
  }
  if (!authenticated(req.headers.authorization, username, passwordHash)) {
    res.setHeader('WWW-Authenticate', 'Basic realm="Ligeniqo SEO Factory", charset="UTF-8"');
    res.statusCode = 401;
    return res.end('Для входа нужен логин и пароль.');
  }
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  if (req.method === 'HEAD') return res.end();
  const period = reportingPeriod();
  return res.end(renderDashboard(period, await loadCards(period)));
};
