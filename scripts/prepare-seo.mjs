import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

// Works on the source tree or on an isolated snapshot of the published site.
const root = path.resolve(process.argv[2] || '.');
const origin = 'https://ligeniqo.com';
const esc = value => String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const text = value => value.replace(/<[^>]*>/g, '').replaceAll('&amp;', '&').replaceAll('&quot;', '"').trim();
const write = (file, data) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, data); };
const script = fs.readFileSync(path.join(root, 'script.js'), 'utf8');
const literal = script.match(/const caseStudies = (\{[\s\S]*?\n\});/);
if (!literal) throw new Error('Cannot find published case study data');
const cases = vm.runInNewContext(`(${literal[1]})`, Object.create(null), { timeout: 1000 });
const slugs = { statum: 'statum-capital', organic: 'organic-mix', kilde: 'kilde' };
const caseLinks = Object.entries(cases).map(([key, item]) => `<a href="/cases/${slugs[key]}/">${esc(item.client)} case study ↗</a>`).join(' · ');
for (const [key, item] of Object.entries(cases)) {
  const body = `<!doctype html>
<html lang="en"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${esc(item.client)} case study | Ligeniqo</title>
<meta name="description" content="${esc(item.task.split('. ')[0] + '.')}" />
<link rel="stylesheet" href="/styles.css" /><link rel="icon" href="/assets/logo-mark-blue.svg" type="image/svg+xml" /></head>
<body class="information-page">
<header class="site-header"><a class="brand" href="/" aria-label="Ligeniqo home"><img src="/assets/logo-ligeniqo-blue.svg" width="1929" height="605" alt="Ligeniqo" /></a><nav aria-label="Main navigation"><a href="/">Home</a> · <a href="/services/">Services</a> · <a href="/#contact">Contact</a></nav></header>
<main><section class="services-hero"><div class="services-hero__content"><p class="eyebrow">Ligeniqo client case study</p><h1>${esc(item.title)}</h1><p>${esc(item.sector)}</p></div></section>
<section class="section service-detail"><aside class="service-sidebar" aria-label="Case studies"><h2>Client cases</h2>${caseLinks.replaceAll(' · ', '')}</aside>
<article class="service-content"><h2>Challenge</h2><p>${esc(item.task)}</p><h2>Approach</h2><p>${esc(item.solution)}</p><h2>Result</h2><p>${esc(item.result)}</p><p><a class="btn btn--outline" href="/#contact">Discuss a similar project ↗</a></p></article></section></main>
<footer class="footer"><p>Ligeniqo — B2B marketing and growth systems.</p><p><a href="mailto:info@ligeniqo.com">info@ligeniqo.com</a></p><nav aria-label="Related services"><a href="/services/lead-generation/">Lead generation</a> · <a href="/services/demand-generation/">Demand generation</a> · <a href="/services/marketing-automation/">Marketing automation</a></nav></footer></body></html>\n`;
  write(path.join(root, 'cases', slugs[key], 'index.html'), body);
}

let home = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const sectionLink = (id, markup, marker) => {
  if (home.includes(marker)) return;
  const section = new RegExp(`(<section\\b[^>]*\\bid="${id}"[\\s\\S]*?)(</section>)`);
  if (!section.test(home)) throw new Error(`Missing ${id} section`);
  home = home.replace(section, `$1\n${markup}\n$2`);
};
sectionLink('cases', `<nav data-seo-case-links aria-label="Read complete case studies">${caseLinks}</nav>`, 'data-seo-case-links');
if (!/href=["'](?:\/)?services\/(?:index\.html)?["']/.test(home)) {
  sectionLink('services', '<a class="btn btn--outline" data-seo-service-link href="/services/">Explore all services ↗</a>', 'data-seo-service-link');
}
write(path.join(root, 'index.html'), home);

const files = [path.join(root, 'index.html')];
function collect(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) collect(file);
    else if (entry.name === 'index.html') files.push(file);
  }
}
for (const dir of ['about', 'faq', 'pricing', 'privacy', 'services', 'cases', 'industries', 'products']) collect(path.join(root, dir));
const pages = files.map(file => {
  const relative = path.relative(root, file).replaceAll(path.sep, '/');
  const route = '/' + relative.replace(/index\.html$/, '');
  const html = fs.readFileSync(file, 'utf8');
  return { file, route, html, title: text(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || 'Ligeniqo') };
});
const names = new Map(pages.map(page => [page.route, page.title.replace(/\s*\|\s*Ligeniqo$/, '')]));
// Legacy .html URLs remain usable but point at the same canonical directory URL.
const aliases = { 'services.html': '/services/', 'services/lead-generation.html': '/services/lead-generation/', 'services/demand-generation.html': '/services/demand-generation/', 'services/consultancy-and-training.html': '/services/consultancy-and-training/', 'services/marketing-automation.html': '/services/marketing-automation/', 'services/brand-developing.html': '/services/brand-developing/', 'services/influencer-marketing.html': '/services/influencer-marketing-services/' };
const aliasPages = Object.entries(aliases).filter(([file]) => fs.existsSync(path.join(root, file))).map(([file, route]) => {
  const html = fs.readFileSync(path.join(root, file), 'utf8');
  return { file: path.join(root, file), route, html, title: text(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || 'Ligeniqo') };
});
const org = { '@type': 'Organization', '@id': origin + '/#organization', name: 'Ligeniqo', url: origin + '/', email: 'info@ligeniqo.com', description: 'B2B marketing agency combining strategy, lead generation, content, and CRM automation.', logo: { '@type': 'ImageObject', url: origin + '/assets/logo-ligeniqo-blue.svg' } };
for (const page of [...pages, ...aliasPages]) {
  let html = page.html.replaceAll('https://www.ligeniqo.com', origin);
  html = html.replace(/\s*<link\b[^>]*\brel=["']canonical["'][^>]*>/gi, '')
    .replace(/\s*<script\b[^>]*id="ligeniqo-seo"[^>]*>[\s\S]*?<\/script>/g, '');
  const url = origin + page.route;
  let tags = `\n  <link rel="canonical" href="${url}" />`;
  if (!/<meta\b[^>]*property=["']og:url["']/i.test(html)) tags += `\n  <meta property="og:url" content="${url}" />`;
  if (!/<meta\b[^>]*property=["']og:title["']/i.test(html)) tags += `\n  <meta property="og:title" content="${esc(page.title)}" />`;
  const graph = [org, { '@type': 'WebSite', '@id': origin + '/#website', url: origin + '/', name: 'Ligeniqo', publisher: { '@id': org['@id'] } }, { '@type': 'WebPage', '@id': url + '#page', url, name: page.title, isPartOf: { '@id': origin + '/#website' }, inLanguage: 'en' }];
  if (page.route.startsWith('/cases/')) {
    graph.push({ '@type': 'Article', '@id': url + '#article', headline: page.title, author: { '@id': org['@id'] }, publisher: { '@id': org['@id'] }, mainEntityOfPage: { '@id': url + '#page' }, inLanguage: 'en' });
    graph[2].mainEntity = { '@id': url + '#article' };
  }
  if (page.route !== '/') {
    const crumbs = [{ '@type': 'ListItem', position: 1, name: 'Home', item: origin + '/' }];
    const segments = page.route.split('/').filter(Boolean);
    for (let i = 0; i < segments.length; i++) {
      const route = '/' + segments.slice(0, i + 1).join('/') + '/';
      if (names.has(route)) crumbs.push({ '@type': 'ListItem', position: crumbs.length + 1, name: names.get(route), item: origin + route });
    }
    graph.push({ '@type': 'BreadcrumbList', '@id': url + '#breadcrumbs', itemListElement: crumbs });
    graph[2].breadcrumb = { '@id': url + '#breadcrumbs' };
  }
  if (page.route.startsWith('/services/') && page.route !== '/services/') {
    graph.push({ '@type': 'Service', '@id': url + '#service', name: text(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1] || page.title), url, provider: { '@id': org['@id'] } });
    graph[2].mainEntity = { '@id': url + '#service' };
  }
  tags += '\n  <script id="ligeniqo-seo" type="application/ld+json">' + JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c') + '</script>\n';
  html = html.replace('</head>', tags + '</head>');
  write(page.file, html);
}
const urls = pages.map(page => origin + page.route).sort();
const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls.map(url => `  <url><loc>${url}</loc></url>`).join('\n') + '\n</urlset>\n';
const robots = `# Public pages may be crawled, including by AI search agents.\nUser-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`;
const llms = '# Ligeniqo\n\n> Ligeniqo is a B2B marketing agency combining strategy, outbound, content, and CRM automation to build qualified pipeline.\n\nContact: info@ligeniqo.com. The pages below are the primary sources for service scope and published client cases. Client results describe individual engagements, not guaranteed future outcomes.\n\n## Main pages\n\n' + pages.filter(p => !p.route.startsWith('/services/') && !p.route.startsWith('/cases/')).map(p => `- [${p.title}](${origin}${p.route})`).join('\n') + '\n\n## Services\n\n' + pages.filter(p => p.route.startsWith('/services/')).map(p => `- [${p.title}](${origin}${p.route})`).join('\n') + '\n\n## Client cases\n\n' + pages.filter(p => p.route.startsWith('/cases/')).map(p => `- [${p.title}](${origin}${p.route})`).join('\n') + '\n\n## Discovery\n\n- [Sitemap](' + origin + '/sitemap.xml)\n';
for (const [name, data] of Object.entries({ 'sitemap.xml': sitemap, 'robots.txt': robots, 'llms.txt': llms })) {
  write(path.join(root, name), data);
  if (fs.existsSync(path.join(root, 'public'))) write(path.join(root, 'public', name), data);
}
console.log(`SEO prepared for ${pages.length} pages in ${root}`);
