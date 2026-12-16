# SEO Factory — URL Inspection
Draft, based on PR #1 head c5e44b410b3b72149b1ef5ada2b0e656bb0552ad.
Acceptance: https://linear.app/ligeniqo/issue/LIG-201/partizado-seo-podtverdit-indeksaciyu-publichnyh-stranic-v-google

## What the dashboard measures

- Source for index status: Google URL Inspection API (indexed version only).
- Source for clicks, impressions, CTR and position: separate Search Analytics API, final web data for a 28-day period. No search traffic or sitemap discovery is counted as an inspection.
- Denominator: exact URLs in the explicit article inventory, not Google's full property coverage. Each language URL counts once. Landing pages are not articles: the seven LIG-201 URLs have their own table and counts.
- Fresh confirmation: a successful inspection at most 24 hours ago with Google's PASS verdict and no different Google canonical. A NEUTRAL/FAIL verdict or distinct Google-selected canonical is shown as excluded / not independently confirmed. A different canonical is a conservative application interpretation; the raw verdict and Google coverage reason remain visible. PARTIAL / unspecified / missing values are not positives. Never-inspected, transport/API errors and expired results are distinct from confirmed exclusions. On failure show the last verified result with its own timestamp; when expired it becomes stale rather than a fresh confirmation. Missing canonicals are shown as unknown (not guessed).
- Capture verdict, coverageState, both canonical fields, last crawl, fetch, robots and noindex state; all are Google indexed-version observations, not a live HTML test.
- Trend: previous versus current observed fresh index count, same inventory signature, 14 recent displayed batch snapshots; changes in checked coverage and age can change this count without a real Google reindex. No historical status is invented. Keep up to 90 attempts per URL and 90 project snapshots; data persists in Convex across cold starts. No history before installation.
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
| SEO_FACTORY_CONVEX_SITE_URL | HTTPS HTTP-action origin of the dedicated SEO Factory Convex deployment, e.g. https://your-dev-deployment.convex.site |
| SEO_FACTORY_CONVEX_TOKEN | Dedicated server-to-server random 32+ character base64url token; not a Convex admin/deploy key |
| SEO_FACTORY_REFRESH_TOKEN_SHA256 | SHA-256 hex of a separate randomly generated 32+ character base64url token |

### Dedicated Convex backend

The database lives in `backend/seo-factory/convex/`, not in the existing Partizado application. Create a **separate SEO Factory project and dev deployment** in the owner’s Convex account; never run the backend against the existing Partizado deployment. Install and configure from the isolated directory:

```sh
cd backend/seo-factory
npm ci
# Link ONLY to the new SEO Factory development project; do not deploy production.
npx convex dev
```

Set these variables in the **new Convex dev deployment**, not in client JavaScript:

| Variable | Value |
| --- | --- |
| SEO_FACTORY_CONVEX_TOKEN_SHA256 | Lowercase SHA-256 hex of the dedicated server-to-server token |
| SEO_FACTORY_AUTOMO_PROPERTY | Exact allowed AUTOMO property, matching Vercel Preview |
| SEO_FACTORY_PARTIZADO_PROPERTY | Exact allowed Partizado property, matching Vercel Preview |

Generate the token locally with a secure random generator (for example `openssl rand -hex 32`) and store the raw token in the Vercel Preview secret environment only. Put its hash in Convex. Do not pass a Convex admin/deploy key to the Vercel runtime, paste tokens into chat/logs, or expose anything via a public environment variable. The only database RPC is a scoped, bearer-authenticated POST HTTP action; all queries/mutations are internal, the property allowlist is deployment-side, URL scope is checked, and invalid credentials or storage failures fail closed.

All Vercel instances in the same budget must use the same dedicated Convex deployment. The budget is shared in a bounded transactional Quota document; concurrent transactions serialize and preserve site/app limits. Do not switch deployments during checks or reuse a production database in Preview. Separate dev and future production deployments have independent budgets; when they inspect the same Google properties, account for both and external clients when planning limits. Database tables: seoLatest, seoHistory, seoSnapshots, seoControls, seoQuota. The current draft previously had a Redis adapter only; no deployed Redis data or migration was observed.

Use HTTPS and Vercel preview protection; direct Basic auth dashboard also fails closed. Use a unique 32+ character random Basic password and rate-limit/edge-protect the private dashboard. The refresh token must be different from the dashboard password and the storage token (store only its hash in Vercel). The Google service account has the `webmasters.readonly` OAuth scope; enable GSC API and grant the minimum property access that supports read-only inspection. Verify access to both properties in Preview before release; don't elevate over 403 without confirming permissions. No cloud credentials were configured by this patch.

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
24h and 120 rolling min across the two projects in the configured Convex deployment**.
Atomically reserve quota via a Convex mutation before each outgoing inspection, including
failed/uncertain requests. One renewable-by-reinvocation lease per property
(90 seconds, longer than the 60s maximum invocation), max 5 attempts per
invocation, 6s Google timeout, bounded Convex RPC timeouts, no in-process retry.
If Convex is inaccessible, fail closed before spending quota. A Google 429 or
403 stops the batch and sets a property cooldown (429 also pauses the
shared deployment conservatively because the quota may be project-wide; at least 1h, up to 24h; honors
bounded Retry-After when provided). Google 401/5xx stop the batch and pause the property for 1h, no immediate
retry of the failed URL; other failures retry no sooner than 1h on manual runs.
External clients consume Google's quota outside these local counters; consult
Google Cloud quotas before increasing traffic. The dashboard shows app usage,
not authoritative Google usage. Successful observations are reused for 24h;
never-inspected URLs and LIG-201 are prioritized. Traffic and access token
have a best-effort in-memory TTL cache; index results, history and quota
are durable. Convex failure is explicitly shown; the UI never treats missing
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
No actual Google inspection, cloud datastore provisioning, merge or production deploy
performed. Local tests use the in-memory Convex test engine, not a cloud deployment.

Backend checks: `cd backend/seo-factory && npm ci && npm run typecheck && npm test`.
Convex deployment/codegen must be verified against the separate development project before enabling the real Preview worker.

Official API docs:
- https://developers.google.com/webmaster-tools/v1/urlInspection.index/inspect
- https://developers.google.com/webmaster-tools/v1/urlInspection.index/UrlInspectionResult
- https://developers.google.com/webmaster-tools/limits
- https://developers.google.com/webmaster-tools/v1/searchanalytics/query

Convex references:
- https://docs.convex.dev/functions/http-actions
- https://docs.convex.dev/cli/local-deployments
