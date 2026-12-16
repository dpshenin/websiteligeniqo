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

Run `npm run build` and serve `.site-build/` as the root of a local HTTP server,
for example with `python3 -m http.server 3000 --directory .site-build`.
A static server can open email drafts. Automatic delivery uses the Node function
in `api/enquiry.js`. See [Enquiry setup and tests](docs/enquiries.md).

## Homepage illustrations

The eight original JPEGs live in `assets/home/art/`. The SVG cutouts in
`assets/home/collages.js` and `assets/home/sectors.js` use the originals' pixel
coordinates. If you recrop a JPEG, update its paths and HTML dimensions too.
The images remain visible without JavaScript.

Each illustration plays once on entry. Select another industry or click the
illustration to replay it. The first screen's motion control covers the
illustrations and globe and saves the choice locally. The system setting for
reduced motion takes precedence. Run `node --test tests/*.test.mjs` to check
the release files, image dimensions and industry tabs.

## Static build and search discovery

Run `npm run build` to prepare canonical URLs, JSON-LD, permanent client case pages,
`robots.txt`, `sitemap.xml`, and `llms.txt`, then copy the public site into
`.site-build/`. Vercel uses this explicit output directory rather than inferring
`public/`. Drafts, conference pages, backups, and source tooling are excluded from
the built site. Serve `.site-build/` to inspect the actual release output.

The canonical origin is `https://ligeniqo.com` (without `www`). The case pages use
the campaign data in `scripts/case-studies.mjs`. Edit that source and rebuild. Keep the
homepage excerpts consistent with the figures, dates and definitions there.
Only aggregate reports approved for publication belong in the static build.

For an isolated snapshot of the live site, run
`node scripts/prepare-seo.mjs /absolute/path/to/snapshot`. Only the pages present
in that snapshot, plus the four generated cases, enter its sitemap.

Verify domain ownership and the active deployment before publishing. On 2026-12-16
the linked Vercel project had a verified `ligeniqo.vercel.app` domain. Its
`ligeniqo.com` entry was pending verification and had no active alias in this
team. Publishing to this project alone does not confirm a change to the live site.

## Notes

- The homepage and cases use locally hosted Lato. Its license is in `assets/fonts/OFL.txt`.
- The homepage globe uses public-domain land boundaries from [Natural Earth](https://www.naturalearthdata.com/).
- Temporary working files are ignored via `.gitignore`.
