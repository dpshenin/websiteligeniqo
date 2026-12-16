# SEO Factory — URL Inspection
Draft, based on PR #1 head c5e44b410b3b72149b1ef5ada2b0e656bb0552ad.
Acceptance: https://linear.app/ligeniqo/issue/LIG-201/partizado-seo-podtverdit-indeksaciyu-publichnyh-stranic-v-google

## What the dashboard measures

- Source for index status: Google URL Inspection API (indexed version only).
- Source for clicks, impressions, CTR and position: separate Search Analytics API, final web data for a 28-day period. No search traffic or sitemap discovery is counted as an inspection.
- Denominator: exact URLs in the explicit article inventory, not Google's full property coverage. Each language URL counts once. Landing pages are not articles: the seven LIG-201 URLs have their own table and counts.
- Fresh confirmation: a successful inspection at most 24 hours ago with Google's PASS verdict and no different Google canonical. A NEUTRAL/FAIL verdict or distinct Google-selected canonical is shown as excluded / not independently confirmed. A different canonical is a conservative application interpretation; the raw verdict and Google coverage reason remain visible. PARTIAL / unspecified / missing values are not positives. Never-inspected, transport/API errors and expired results are distinct from confirmed exclusions. On failure show the last verified result with its own timestamp; when expired it becomes stale rather than a fresh confirmation. Missing canonicals are shown as unknown (not guessed).
- Capture verdict, coverageState, both canonical fields, last crawl, fetch, robots and noindex state; all are Google indexed-version observations, not a live HTML test.
- Trend: previous versus current observed fresh index count, same inventory signature, 14 recent displayed batch snapshots; changes in checked coverage and age can change this count without a real Google reindex. No historical status is invented. Keep up to 90 attempts per URL and 90 project snapshots; data persists in Redis across cold starts. No history before installation.
- The non-brand section displays up to ten visible Search Analytics queries for the exact seven LIG-201 URLs, excluding a brand regex; it is not a comprehensive query total, not the first-ever impressions, and relevance requires review. Canonical/redirect changes may require correcting the cohort's page filter after checking the original URLs. Anonymous queries are unavailable.

## Inventory and new articles

`lib/seofactory/inventory.json` is a reviewable initial candidate list from public sitemap discovery on 2026-12-15: AUTOMO 51 article URL variants (17 articles in three languages), Partizado 71 article URL variants + 7 LIG-201 pages. Not proof of publication, canonical correctness, crawlability, completeness or indexing. Discovery may normalize trailing slashes; the three original LIG-201 language-home addresses keep their documented slash; confirm the other exact canonical URLs with the CMS/live sitemap before inspection. Do not silently replace the historical LIG-201 targets if they redirect: retain their checks and record the replacement separately in the task.

For each content release, export current published canonical URL lists (JSON array of URL strings, from the authoritative CMS/sitemap; do not export drafts, category pages, private pages, listings, or query URLs). Use:
```sh
node scripts/seofactory-inventory.js automo /path/to/published-automo.json
node scripts/seofactory-inventory.js partizado /path/to/published-partizado.json
git diff -- lib/seofactory/inventory.json
```
Review before commit. The command only updates the requested project's article list and preserves the fixed seven-page LIG-201 cohort. Invalid hosts, URLs and duplicate variants fail closed, non-article locations are ignored; removed articles leave the active denominator while retained history remains in storage. No runtime crawler, automatic monitor or schedule was created.

## Preview setup (do not configure production yet)

Existing server-only env vars: `SEO_FACTORY_USERNAME`, `SEO_FACTORY_PASSWORD_SHA256`,
`SEO_FACTORY_GSC_SERVICE_ACCOUNT`, `SEO_FACTORY_AUTOMO_PROPERTY`,
`SEO_FACTORY_PARTIZADO_PROPERTY`. Google Search Console property IDs must exactly
match configured access (for example `sc-domain:automo.biz`, `sc-domain:partizado.com`
or `https://partizado.com/` if that is the actual URL-prefix property).
An exact narrower property that does not cover the manifest is rejected.

New server-only preview env vars:

| Variable | Purpose |
| --- | --- |
| SEO_FACTORY_REDIS_URL | HTTPS REST URL of a dedicated Upstash Redis-compatible database |
| SEO_FACTORY_REDIS_TOKEN | Redis REST write credential, server-side only |
| SEO_FACTORY_STORAGE_NAMESPACE | Unique lowercase namespace, e.g. preview; do not use prod data |
| SEO_FACTORY_REFRESH_TOKEN_SHA256 | SHA-256 hex of a separate randomly generated 32+ character base64url token |

Use a durable, non-evicting Redis database supporting EVAL, TIME, sorted sets, hash and lists. Isolate preview and production credentials/database. Shared quota namespace must be the same for every instance using the same shared budget. Do not reset it during active calls; a namespace change or independent external tool bypasses our counters. Limit access to the database (dedicated credential, no secrets in repository, frontend, logs or URL parameters). Use HTTPS and Vercel preview protection; direct Basic auth dashboard also fails closed. Use a unique 32+ character random Basic password and rate-limit/edge-protect the private dashboard for defense in depth. The refresh token must be different from the dashboard password (store only its hash in Vercel). The service account has the `webmasters.readonly` OAuth scope; enable GSC API and grant the minimum property access that supports read-only inspection. Verify access to both properties in preview before a release; don't elevate over 403 without confirming permissions. No credentials were added or rotated by the patch.

Operator command (after preview configuration and explicit approval to perform live checks):
```sh
# Load token from secret manager or protected shell environment, not shell history.
curl --fail-with-body -sS -X POST \
  -H "Authorization: Bearer ${SEO_FACTORY_REFRESH_TOKEN}" \
  "https://<preview-host>/api/seofactory-refresh?project=partizado"
# Same with project=automo.
```
If Vercel deployment protection is enabled, use the owner's authorized preview
session/approved preview bypass separately. Never enable unauthenticated public writes.
No scheduling configured. Reinvoke manually until due=0; stop on 429/503 and
investigate connection or wait for limits. The worker accepts only a known project;
the list of possible inspection URLs is server-side. It never submits a request
to index a page.

## Quotas, failures, cache

Google documents per-property limits of 2,000 requests/day and 600/minute,
and per-Google-project limits of 10,000,000/day and 15,000/minute. This patch
sets deliberately lower budgets, shared across cold starts and concurrent
requests: **1,000 rolling 24h and 60 rolling min per property**, **2,000 rolling
24h and 120 rolling min across the two projects in the configured namespace**.
Atomically reserve quota in Redis before each outgoing inspection, including
failed/uncertain requests. One renewable-by-reinvocation lease per property
(90 seconds, longer than the 60s maximum invocation), max 5 attempts per
invocation, 6s Google timeout, bounded Redis timeouts, no in-process retry.
If Redis is inaccessible, fail closed before spending quota. A Google 429 or
403 stops the batch and sets a property cooldown (429 also pauses the
shared namespace conservatively because the quota may be project-wide; at least 1h, up to 24h; honors
bounded Retry-After when provided). Google 401/5xx stop the batch and pause the property for 1h, no immediate
retry of the failed URL; other failures retry no sooner than 1h on manual runs.
External clients consume Google's quota outside these local counters; consult
Google Cloud quotas before increasing traffic. The dashboard shows app usage,
not authoritative Google usage. Successful observations are reused for 24h;
never-inspected URLs and LIG-201 are prioritized. Traffic and access token
have a best-effort in-memory TTL cache; index results, history and quota
are durable. Redis failure is explicitly shown; the UI never treats missing
data as deindexation.

## Preserve LIG-201 acceptance

| Original criterion | Patch behavior / required manual follow-up |
| --- | --- |
| Inspect /en/, /es/, /ru/ and four thematic URLs | Seven fixed historical targets displayed separately and prioritized. Confirm exact four URLs with live CMS. |
| Actual index status, exclusion reason and Google canonical per URL | Captured from URL Inspection, shown alongside declared canonical and raw verdict. |
| No unexpected noindex or crawl blocks | Index-version robots, indexing and fetch states shown. Verify current live response/headers separately when needed. |
| Compare source and Google-rendered HTML, redirects, hreflang | Manual diagnosis with GSC UI / browser; API cannot return live-rendered HTML. Do not mark resolved automatically. |
| Change common source; build/check:seo; production verification | Remains an explicit manual follow-up/approval gate. No Partizado source changes, merge or deploy here. |
| Initial relevant non-brand impressions/clicks | Separate query table; confirm relevance manually; record first evidence separately. |
| Completion | All seven have independently documented Google statuses and unexpected technical exclusions fixed or documented; no guarantee of indexing/positions. No automatic ticket transition, indexing request, or schedule. |

## Test / preview

```sh
node --test tests/seofactory.test.js
node scripts/seofactory-preview.js --standalone > /tmp/seofactory-preview.html
```
Fixture uses synthetic Google results, clearly marked DEMO; URLs are the
published candidate list. Real credentials, storage and property access must
be verified in a protected preview with a small authorized batch before launch.
No actual Google inspection, datastore provisioning, merge or production deploy
performed.

Official API docs:
- https://developers.google.com/webmaster-tools/v1/urlInspection.index/inspect
- https://developers.google.com/webmaster-tools/v1/urlInspection.index/UrlInspectionResult
- https://developers.google.com/webmaster-tools/limits
- https://developers.google.com/webmaster-tools/v1/searchanalytics/query
