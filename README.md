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

## Static build and search discovery

Run `npm run build` to prepare canonical URLs, JSON-LD, permanent client case pages,
`robots.txt`, `sitemap.xml`, and `llms.txt`, then copy the public site into
`.site-build/`. Vercel uses this explicit output directory rather than inferring
`public/`. Drafts, conference pages, backups, and source tooling are excluded from
the built site. Serve `.site-build/` to inspect the actual release output.

The canonical origin is `https://ligeniqo.com` (without `www`). The case pages use
the existing `caseStudies` text in `script.js`; edit that source and rebuild to
keep the modal and permanent pages aligned. No additional result claims are added.

For an isolated snapshot of the live site, run
`node scripts/prepare-seo.mjs /absolute/path/to/snapshot`. Only the pages present
in that snapshot, plus the three generated cases, enter its sitemap.

Before publishing, verify the target project's domain list: the current local
Vercel link resolves to `ligeniqo.vercel.app`, and did **not** include `ligeniqo.com`
on 2026-10-16. Publishing to that linked project alone does not update the public
domain. Do not publish unrelated local design changes as part of a discovery-only
release; use the isolated live-site overlay and the verified production project.

## Notes

- Brand colors and typography follow the Ligeniqo visual system.
- Temporary working files are ignored via `.gitignore`.
