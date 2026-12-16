'use strict';
const { createHash, randomUUID } = require('node:crypto');
const inventory = require('./inventory.json');
const DAY = 86_400_000;
const TTL = DAY;
const RETRY = 60 * 60_000;
const BATCH = 5;
const LIMITS = { siteDay: 1000, siteMinute: 60, appDay: 2000, appMinute: 120 };
const hash = value => createHash('sha256').update(value).digest('hex');
const projects = [
  { id: 'automo', name: 'AUTOMO', host: 'automo.biz', propertyKey: 'SEO_FACTORY_AUTOMO_PROPERTY' },
  { id: 'partizado', name: 'Partizado', host: 'partizado.com', propertyKey: 'SEO_FACTORY_PARTIZADO_PROPERTY' },
];

function inProperty(raw, property) {
  try {
    const url = new URL(raw);
    if (url.protocol !== 'https:' || url.username || url.password || url.hash || url.port || url.search) return false;
    if (property.startsWith('sc-domain:')) {
      const domain = property.slice(10).toLowerCase();
      return domain && (url.hostname === domain || url.hostname.endsWith('.' + domain));
    }
    const prefix = new URL(property);
    return prefix.protocol === 'https:' && !prefix.username && !prefix.password && !prefix.search &&
      !prefix.hash && prefix.pathname.endsWith('/') && url.origin === prefix.origin &&
      url.pathname.startsWith(prefix.pathname);
  } catch { return false; }
}

function configuredInventory(project, property) {
  const entries = inventory[project.id];
  if (!property) throw new Error('property-not-configured');
  // Fail closed on an incomplete/wrong property, duplicates, or accidental non-public routes.
  if (!Array.isArray(entries) || !entries.length || entries.length > 2000) throw new Error('inventory-invalid');
  const seen = new Set();
  for (const item of entries) {
    const url = new URL(item.url);
    const article = /^\/(?:[a-z]{2}\/)?blog\/[^/]+\/?$/.test(url.pathname) &&
      !/\/blog\/(category|tag|page)\/?$/.test(url.pathname);
    const allowed = item.kind === 'article' ? article : project.id === 'partizado' && item.kind === 'lig-201' &&
      /^\/(?:en|es|ru)(?:\/(?:tennis-lesson-scheduling|tennis-lesson-packages|agenda-clases-tenis|paquetes-clases-tenis))?\/?$/.test(url.pathname);
    if (url.hostname !== project.host || !inProperty(item.url, property) || !allowed || seen.has(item.url)) {
      throw new Error('inventory-invalid-or-outside-property');
    }
    seen.add(item.url);
  }
  if (project.id === 'partizado' && entries.filter(x => x.kind === 'lig-201').length !== 7) throw new Error('lig-201-incomplete');
  return entries;
}

function text(value) { return typeof value === 'string' ? value.slice(0, 2048) : null; }
function normalize(raw, at, url) {
  const v = raw?.inspectionResult?.indexStatusResult;
  if (!v || typeof v.verdict !== 'string') throw new Error('invalid-google-response');
  // PASS is Google's indexed verdict. PARTIAL is not a definitive positive verdict.
  // If Google selected a different canonical, the inspected URL itself isn't confirmed.
  const canonical = text(v.googleCanonical);
  const differentCanonical = Boolean(canonical && canonical !== url);
  const status = v.verdict === 'PASS' ? (differentCanonical ? 'excluded' : 'indexed') :
    ['FAIL', 'NEUTRAL'].includes(v.verdict) ? 'excluded' : 'unknown';
  return {
    checkedAt: at, status, verdict: text(v.verdict), coverageState: text(v.coverageState),
    googleCanonical: canonical, userCanonical: text(v.userCanonical), canonicalMismatch: differentCanonical,
    robotsTxtState: text(v.robotsTxtState), indexingState: text(v.indexingState),
    pageFetchState: text(v.pageFetchState), lastCrawlTime: text(v.lastCrawlTime),
    crawledAs: text(v.crawledAs),
  };
}

function reason(success) {
  if (!success) return 'Нет результата';
  if (success.canonicalMismatch) return 'Google выбрал другой canonical';
  return success.coverageState || success.verdict || 'Причина не указана';
}

function displayState(record, now) {
  if (!record?.success) return record?.attempt?.error ? 'unknown' : 'unchecked';
  if (now - record.success.checkedAt >= TTL) return 'stale';
  return record.success.status;
}

function summarize(entries, records, now) {
  const totals = { total: entries.length, indexed: 0, excluded: 0, unknown: 0, unchecked: 0, stale: 0 };
  const reasons = new Map();
  for (const { url } of entries) {
    const rec = records[url];
    const state = displayState(rec, now);
    totals[state]++;
    if (state === 'excluded') {
      const r = reason(rec.success); reasons.set(r, (reasons.get(r) || 0) + 1);
    }
  }
  return { ...totals, reasons: [...reasons].sort((a, b) => b[1] - a[1]), coverage: totals.total ? (totals.total - totals.unchecked - totals.unknown - totals.stale) / totals.total : null };
}

function due(entries, records, now) {
  return entries.filter(({ url }) => {
    const r = records[url];
    return (!r?.attempt?.error || now - r.attempt.at >= RETRY) && (!r?.success || now - r.success.checkedAt >= TTL);
  }).sort((a, b) => {
    const ra = records[a.url], rb = records[b.url];
    // New URLs before rechecks; prioritize original LIG-201 cohort among never-inspected URLs.
    const tier = (item, record) => record?.success ? 2 : item.kind === 'lig-201' ? 0 : 1;
    return tier(a, ra) - tier(b, rb) || (ra?.attempt?.at || 0) - (rb?.attempt?.at || 0) || a.url.localeCompare(b.url);
  });
}

function signature(entries) { return hash(JSON.stringify(entries.map(({ url, kind }) => [url, kind]).sort())); }

async function inspect(property, url, token, request = fetch) {
  const res = await request('https://searchconsole.googleapis.com/v1/urlInspection/index:inspect', {
    method: 'POST', redirect: 'error', signal: AbortSignal.timeout(6000),
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify({ inspectionUrl: url, siteUrl: property, languageCode: 'en-US' }),
  });
  if (!res.ok) {
    const error = new Error('google-http-' + res.status);
    error.status = res.status;
    // Honor a bounded Retry-After; quota errors default to a full day.
    const retryAfter = res.headers?.get('retry-after');
    const retryMs = retryAfter && /^\d+$/.test(retryAfter) ? Number(retryAfter) * 1000 : Date.parse(retryAfter) - Date.now();
    error.retryMs = Number.isFinite(retryMs) ? Math.min(DAY, Math.max(RETRY, retryMs)) : DAY;
    throw error;
  }
  return normalize(await res.json(), Date.now(), url);
}

async function runBatch({ store, project, property, entries, accessToken, inspectUrl = inspect, now = Date.now }) {
  const lease = randomUUID();
  if (!await store.lock(property, lease)) return { status: 'busy', inspected: 0 };
  let inspected = 0, errors = 0, stop = 'complete';
  try {
    const records = await store.latest(property, entries);
    const candidates = due(entries, records, now()).slice(0, BATCH);
    if (candidates.length) {
      // Token exchange is deferred until work is due. It doesn't consume Inspection quota.
      const token = await accessToken();
      const start = now();
      for (const item of candidates) {
        if (now() - start > 35_000) { stop = 'time-budget'; break; }
        const reservation = await store.reserve(property, lease, randomUUID());
        if (reservation !== 'ok') { stop = reservation; break; }
        let success, error;
        try { success = await inspectUrl(property, item.url, token); }
        catch (e) { error = e; }
        const at = now();
        const event = success ? { at, success } : { at, error: error?.status ? 'Google HTTP ' + error.status : 'Inspection unavailable' };
        // Do not treat transport/auth failures as a deindexation or overwrite last valid result.
        await store.record(property, lease, item.url, event);
        if (success) inspected++; else {
          errors++;
          if (error?.status === 429 || error?.status === 403) {
            await store.cooldown(property, lease, error.retryMs || DAY, error.status === 429);
            stop = error.status === 429 ? 'google-quota' : 'google-forbidden';
            break;
          }
          if (error?.status === 401 || error?.status >= 500) {
            await store.cooldown(property, lease, RETRY);
            stop = 'google-unavailable'; break;
          }
        }
      }
    }
    const current = await store.latest(property, entries);
    // Snapshots are observation cohorts, not historical Google-wide index census.
    const at = now();
    const articles = entries.filter(x => x.kind === 'article');
    if (inspected || errors) {
      await store.snapshot(property, lease, { at, inventory: signature(entries), ...summarize(articles, current, at) });
    }
    return { status: stop, project: project.id, inspected, errors, due: due(entries, current, at).length };
  } finally { await store.unlock(property, lease); }
}

module.exports = { projects, inventory, configuredInventory, inProperty, normalize, displayState, summarize,
  due, reason, signature, hash, inspect, runBatch, DAY, TTL, RETRY, BATCH, LIMITS };
