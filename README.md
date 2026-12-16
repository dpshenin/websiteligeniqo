# Ligeniqo Website

Static marketing website for Ligeniqo, built as a custom code rewrite of the original WordPress site.

## What is included

- Home page
- About page
- Services overview
- Lead generation proposal page
- Supporting service subpages

## Stack

- HTML
- CSS
- JavaScript

## Local use

Open `index.html` in a browser or serve the project with any static file server.

## Notes

- Brand colors and typography follow the Ligeniqo visual system.
- Temporary working files are ignored via `.gitignore`.

## SEO Factory

The private dashboard is served at `/seofactory` by a Vercel Node.js function.
The browser prompts for a username and password over HTTPS. Both the rewrite
and direct function URL require authentication. A plain static server only
serves the marketing site.

Set these server-side environment variables in the intended Vercel environment:

| Variable | Value |
| --- | --- |
| `SEO_FACTORY_USERNAME` | Owner's login, without a colon |
| `SEO_FACTORY_PASSWORD_SHA256` | Hex SHA-256 of a unique random password with at least 32 characters, hashed without a trailing newline |
| `SEO_FACTORY_GSC_SERVICE_ACCOUNT` | Service account JSON containing `client_email` and `private_key` |
| `SEO_FACTORY_AUTOMO_PROPERTY` | Exact Search Console property identifier for AUTOMO |
| `SEO_FACTORY_PARTIZADO_PROPERTY` | Exact Search Console property identifier for Partizado |

Enable the Search Console API in the service account's Google Cloud project
and give the service account read access to both properties. Use the exact
property ID, including `sc-domain:` for a Domain property or the trailing slash
for a URL-prefix property where applicable. Keep secrets in Vercel environment
settings. Rotate the dashboard password by changing its hash and redeploying.

The dashboard queries final Google web-search property totals for 28 days,
ending four Pacific calendar days before today. Missing data or a failed
connection is displayed on the relevant project card.

### URL Inspection (draft patch; manual operation only)

Index statistics are separate from the Search Analytics traffic cards. The
dashboard only reads saved inspection results; opening or reloading it never
calls the URL Inspection API. See [SEO Factory indexing runbook](docs/seofactory-indexing.md)
for configuration of the dedicated Convex backend, supported inventory update workflow, LIG-201 acceptance
criteria, quota and caching semantics, limitations, and preview tests.

Do not merge or deploy this patch before the preview is approved. No cron or
automatic indexing submission is included.
