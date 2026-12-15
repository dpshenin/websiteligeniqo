# Ligeniqo — Conference representation

Updated 2026-11-01. Standalone English landing page in the Ligeniqo visual system.

## Deployment

- Published fallback: https://ligeniqo-conferences.vercel.app/
- Requested canonical domain: https://conf.ligeniqo.com/
- Project: ligeniqo-conferences / prj_JbdfwVHq68B7TrKQ9QZ0SWnQMoXP
- Team: dpshenin-8780s-projects / team_bS6pMRDo5orhdNxvu8fRIENG
- Latest release: dpl_6dDZX4AToj6JBYh88SLQzxyvwFpK
- Production CLI target verified before deployment.

## Domain connection

conf.ligeniqo.com was added to the existing project. After the user signed in to Cloudflare, two records were added without changing unrelated zone records:

| Type | Name | Value |
| --- | --- | --- |
| CNAME, DNS only | conf | 7d40374ad2f1fc99.vercel-dns-017.com |
| TXT | _vercel | vc-domain-verify=conf.ligeniqo.com,b0032522b0baa19fd224 |

Vercel domain verification returned verified:true, and configuration returned misconfigured:false. The production deployment is assigned to conf.ligeniqo.com. Public Google DNS and Cloudflare DNS resolve the new CNAME. HTTPS returned 200 through Vercel IP 64.29.17.65 with normal certificate validation, and the response contained the new collage hero and all 11 image references. The local browser/OS resolver still caches a negative lookup from before the record existed. Cloudflare record receipt: ../output/conferences-2026-11-01/dns-records.jpg.

## Visual assets

11 illustrations generated with built-in ImageGen: ten transparent editorial collages distributed across the landing sections, plus a panoramic conference growth engine based on the user's second reference. The final visual direction uses ivory paper, photographic/engraved cutouts, people, gears, contact-card conveyors, cyan/cobalt/violet loops, and hand-drawn directional motifs. Headlines remain HTML text.

- Web assets: assets/collages/*.webp (11 files, approximately 1.9 MB total).
- Generated originals: ../output/conferences-2026-11-01/original-collages/.
- Full prompt sets: ../output/conferences-2026-11-01/visual-prompts.json and engine-prompt.json.
- Original PNGs and the internal review page are excluded from deployment via .vercelignore.
- Live fallback was re-opened after deployment: new hero and all 11 collage references confirmed.
- Current UI inspection confirmed no horizontal page overflow at 480px, 780px, and 1470px. Original pre-collage version was also inspected at 390px.

All 17 public checks passed: page, stylesheet, script, discovery files, and 11 WebP illustrations. Receipt: ../output/conferences-2026-11-01/conf-domain-verification.json.

## Content

Company representation on behalf of a client, support alongside its own team, preparation and outreach, on-site networking and qualification, CRM handoff, and follow-up. Three service modes, a before/during/after interactive workflow, deliverables, a scoped Statum Capital example, leadership, eight FAQs, and an event brief.

The Statum result describes a combined eight-month outreach and event program; it is not a result from one conference. Event access, travel, availability, commercial authority, scope, and fees are agreed individually.

## Form behavior

The brief validates required name/company/event fields, includes the selected support mode and goals, and creates Gmail, Outlook, and mailto draft links to info@ligeniqo.com. It does not send or store enquiries. Visitors review and send their own draft.

## Verification

- JavaScript syntax; unique IDs; internal anchors; local asset paths; valid JSON-LD and sitemap.
- Published root opened and inspected in the browser.
- Desktop, 390px and 768px widths inspected; no horizontal page overflow at 390px or 768px.
- Tab switching and ArrowRight navigation verified.
- Native FAQ disclosure opens.
- Brief text verified in the encoded Gmail draft URL, including the representation support mode.
- Existing leadership images loaded after scrolling.
- Desktop preview: ../output/conferences-2026-11-01/landing-desktop.jpg

## Local preview / deploy

Serve this directory with a static HTTP server. Confirm the linked project with vercel project inspect --non-interactive before deploying from this directory. Use vercel deploy --prod --yes --non-interactive, then open the public root and verify the exact live output.

## Modern visual revision — 2026-11-01

At the user’s request, all 11 illustrations were regenerated with built-in ImageGen, preserving collage layering, people, cyan/cobalt/violet ribbons, and the before/during/after narrative. Sepia paper and antique objects were replaced with fresh white/cool-gray surfaces, modern conference architecture, laptops, smartphones, digital contact cards, wireless microphones, video calls, tablets, and current travel items. The hero background is pure white; supporting cards use a cool pale-gray surface.

Current image names end in -modern.webp. They total approximately 1.4 MB. Previous generated originals remain archived, while unused old web images are excluded from deployment. Full prompt set: ../output/conferences-2026-11-01/modern-visual-prompts.json. Generation receipts: modern-visual-receipts.json. Source PNGs: modern-originals/. Browser check: 11 modern images referenced; hero background rgb(255,255,255); document width equals viewport at 1470px. Internal links, local image paths, unique IDs and JSON-LD checks passed.

Modern release published to conf.ligeniqo.com: dpl_3draRv9sBvMoeUu79qwpKu1bycdb. Public fallback browser confirms all 11 modern image references and pure-white hero background. HTTPS check receipts: ../output/conferences-2026-11-01/modern-public-verification.json.

## Business team portraits — 2026-11-01

Both source portraits were edited with built-in ImageGen to show navy business jackets with white shirts/blouse, a shared cool light-gray background and a 4:5 crop. Source photographs remain unchanged. Web assets: assets/leadership-dmitrii-business.webp and assets/leadership-anastasia-business.webp. Original generated PNGs and prompts: ../output/conferences-2026-11-01/business-portraits/. Release: dpl_6dDZX4AToj6JBYh88SLQzxyvwFpK. Both assets and the root returned HTTPS 200 on conf.ligeniqo.com; the live fallback team section was inspected with both images fully loaded. Receipt: business-portrait-public-check.json. Screenshot: business-team-published.jpg.
