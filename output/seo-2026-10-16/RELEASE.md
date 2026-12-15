# Ligeniqo AI search discovery — 2026-10-16

Status: prepared and locally verified; not published to ligeniqo.com.

## Changes
- Canonical and Open Graph URLs use https://ligeniqo.com (without www).
- Organization, WebSite, WebPage, Service, Article and BreadcrumbList JSON-LD.
- Regenerated sitemap and wildcard-allow robots.txt, with the canonical sitemap URL.
- llms.txt index of existing pages, service pages and client cases.
- Static Statum Capital, Organic Mix and KILDE case pages, using existing published case text.
- Ordinary HTML links to complete case pages and the service catalogue.
- Explicit static build output to avoid accidentally publishing only public/ files.

## Validation
- Source build: 59 canonical pages return HTTP 200, with one canonical and valid JSON-LD each.
- robots.txt, sitemap.xml and llms.txt return HTTP 200 with appropriate text/XML types.
- Internal page links and fragment targets: no missing targets in source or live-site overlay.
- Live-site overlay: 55 canonical pages; body content preserved on all 52 existing pages except the two new link blocks on the home page.
- New case page inspected in Chrome at desktop size and 390px width: no horizontal overflow, no broken images.
- JavaScript syntax checks passed for the SEO and build scripts.

## Publication blocker
CLI and connector both resolve the account dpshenin-8780s-projects. The linked project ligeniqo (prj_fKZ5L9szApo0ESRGKshRQL9vQvLo) has only ligeniqo.vercel.app attached, and ligeniqo.com is not accessible in that account. No production deployment or domain reassignment was made.
Browser sign-in through dpshenin@ligeniqo.com and 2FA succeeded. The browser confirms the same single team and no matching ligeniqo.com domain. The public ligeniqo.com HTML differs from ligeniqo.vercel.app (stylesheet v89 versus v93). Identify the exact project serving ligeniqo.com and apply the release overlay to its existing release source, preserving assets and routing.

## Release files
release-overlay/ contains the isolated patch against the current published HTML; release-overlay.zip contains those HTML files and discovery files (not a complete standalone site or asset bundle). live-before/ is the pre-change public HTML snapshot. local-http-validation.json and validation-*.json hold verification results.

## Separate domain issue
https://www.ligeniqo.com fails TLS hostname validation. The working canonical origin is https://ligeniqo.com. The www certificate and redirect must be corrected in the actual domain-owning project once access is available.
