import fs from 'node:fs';
import path from 'node:path';
import cases from './case-studies.mjs';

// Section pages share the homepage header, footer and styles, so the source of
// truth for both is index.html. Sub-service names and summaries come from the
// sub-service pages themselves.
const root = path.resolve(process.argv[2] || '.');
const esc = value => String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const caseSlugs = { statum: 'statum-capital', organic: 'organic-mix', kilde: 'kilde', retailhub: 'retailhub' };

if (!fs.existsSync(path.join(root, 'services'))) {
  console.log('No services directory, skipping service hubs');
  process.exit(0);
}
const home = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const pick = pattern => {
  const match = home.match(pattern);
  if (!match) throw new Error(`Homepage is missing ${pattern}`);
  return match[0].replace(/(<a\b[^>]*?\shref=")#(?!top")/g, '$1/#');
};
const symbols = pick(/<svg class="symbols"[\s\S]*?<\/svg>/);
const header = pick(/<header id="top">[\s\S]*?<\/header>/)
  .replace('<a href="/#services">Services</a>', '<a href="/services/" aria-current="page">Services</a>');
const footer = pick(/<footer>[\s\S]*?<\/footer>/);

function subService(dir, slug, override = {}) {
  const file = path.join(root, 'services', dir, slug, 'index.html');
  if (!fs.existsSync(file)) throw new Error(`Missing sub-service ${dir}/${slug}`);
  const html = fs.readFileSync(file, 'utf8');
  const text = pattern => html.match(pattern)?.[1].replace(/<[^>]+>/g, '').trim();
  return {
    href: `/services/${dir}/${slug}/`,
    name: override.name || text(/<h1[^>]*>([\s\S]*?)<\/h1>/),
    summary: override.summary || text(/class="service-subtitle">([\s\S]*?)<\/p>/),
  };
}

const hubs = {
  'lead-generation': {
    title: 'Lead generation',
    heading: 'Meetings with the buyers you choose.',
    lede: 'We agree a buyer profile with your sales team, build the contact list, reach buyers on LinkedIn, email, WhatsApp and phone, and book meetings on your calendar.',
    groups: [
      ['Research and preparation', ['database-collecting-services', 'customer-development-management', 'abm-marketing', 'sequence-preparation-service', 'call-script-development-management', 'linkedin-optimization']],
      ['Outreach channels', ['cold-linkedin-outreach', 'cold-email-outreach-services', 'cold-calling-solutions', 'cold-whatsapp-engagement', 'cold-facebook-engagement']],
      ['Running the pipeline', ['campaign-launching-management', 'leads-nurturing-services', 'business-development-management']],
    ],
    cases: ['statum', 'retailhub'],
  },
  'demand-generation': {
    title: 'Demand generation',
    heading: 'Give buyers a reason to contact you.',
    lede: 'We turn the questions your buyers ask into posts, newsletters, webinars and ads, then track which topics lead to enquiries.',
    groups: [
      ['Content and community', ['social-media-marketing-services', 'community-management', 'webinars-support-service']],
      ['Email', ['email-marketing', 'newsletters-service']],
      ['Paid media', ['paid-advertising']],
    ],
    overrides: { 'paid-advertising': { name: 'Paid Advertising', summary: 'Test creative, audiences and bids on Google, LinkedIn or Meta. Compare spend and cost per conversion.' } },
    cases: ['organic'],
  },
  'demand-generation/paid-advertising': {
    title: 'Paid advertising',
    parent: ['Demand generation', '/services/demand-generation/'],
    heading: 'Paid media tied to the next sales step.',
    lede: 'We test creative, audiences and bids on Google, LinkedIn and Meta, then compare what you spend with the cost of each enquiry.',
    groups: [['Channels', ['google-ads-management-services', 'paid-social-media-advertising-services', 'ppc-management-services']]],
    cases: [],
  },
  'marketing-automation': {
    title: 'CRM and automation',
    heading: 'Every reply reaches the right person.',
    lede: 'We set up your CRM so each reply is logged, assigned to a sales rep and followed up on time. Your team sees the numbers in one dashboard.',
    groups: [['What we set up', ['customer-relationship-management-crm-setup', 'omnichannel-system-development-services', 'dashboard-creation-services']]],
    cases: ['kilde'],
  },
  'consultancy-and-training': {
    title: 'Consulting and training',
    heading: 'A plan your team can run.',
    lede: 'We review your market, competitors and current outreach. Then we train your team on the buyer profile, scripts and tests to run next.',
    groups: [
      ['Strategy and research', ['go-to-market-strategy-management', 'market-analysis', 'competitor-analysis-services', 'audit-services', 'customer-journey-mapping']],
      ['Team training', ['consultancy-and-training-lead-generation', 'consultancy-and-training-demand-generation', 'training-services-in-demand-generation', 'hiring-and-recruitment-services']],
    ],
    cases: [],
  },
  'brand-developing': {
    title: 'Brand development',
    heading: 'Explain your product the same way everywhere.',
    lede: 'We define your message and visual identity, then apply them to your website, landing pages and search.',
    groups: [
      ['Brand', ['brand-development', 'rebranding', 'brandbook-and-guidelines-development']],
      ['Website', ['website-development-services', 'landing-pages-design-services']],
      ['Search', ['seo-search-engine-optimization', 'seo-website-audit-service', 'sem-service']],
    ],
    overrides: { 'website-development-services': { name: 'Website Development', summary: 'Build a campaign landing page or website and connect its enquiries to your sales tools.' } },
    cases: ['retailhub'],
  },
};

const specialised = [
  ['Conference representation', 'https://conf.ligeniqo.com/', 'We research attendees and book meetings before the event, represent your company on site and follow up with every contact.'],
  ['US commercial real estate', '/services/us-real-estate/', 'Find opportunities through construction permits, property sales and financing records.'],
  ['GTM Workspace', '/services/gtm-workspace/', 'Give your AI tools approved company context and set up one workflow your team can run and review.'],
  ['Creator partnerships', '/services/influencer-marketing-services/', 'Identify creators your buyers follow, agree on the content and track the response to each publication.'],
  ['Copywriting', '/services/copywriting/', 'Write the website, outreach and sales copy that explains your offer in your buyers’ words.'],
];

const link = ({ href, name, summary }) => `
            <a href="${esc(href)}">
              <h3>${esc(name)}</h3>${summary ? `<p>${esc(summary)}</p>` : ''}
              <svg aria-hidden="true"><use href="#diagonal"/></svg>
            </a>`;

function page({ title, description, crumbs, heading, lede, body }) {
  const trail = crumbs.map(([name, href]) => href ? `<a href="${href}">${esc(name)}</a>` : `<span aria-current="page">${esc(name)}</span>`).join('<span aria-hidden="true">/</span>');
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(title)} | Ligeniqo</title>
  <meta name="description" content="${esc(description)}" />
  <meta name="theme-color" content="#0b1959" />
  <link rel="icon" href="/assets/logo-mark-blue.svg" type="image/svg+xml" />
  <link rel="preload" href="/assets/fonts/lato-900.woff2" as="font" type="font/woff2" crossorigin />
  <link rel="stylesheet" href="/assets/fonts/lato.css" />
  <link rel="stylesheet" href="/assets/home/home.css" />
  <link rel="stylesheet" href="/assets/home/hub.css" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Ligeniqo" />
  <meta property="og:title" content="${esc(title)} | Ligeniqo" />
  <meta property="og:description" content="${esc(description)}" />
  <meta name="twitter:card" content="summary" />
  <script defer src="/assets/home/menu.js"></script>
</head>
<body>
  ${symbols}
  <a class="skip" href="#main">Skip to content</a>
  ${header}

  <main id="main">
    <section class="hub-intro">
      <div class="wrap">
        <nav class="crumbs" aria-label="Breadcrumb">${trail}</nav>
        <h1>${esc(heading)}</h1>
        <p>${esc(lede)}</p>
        <a class="button" href="/#contact">Discuss a project <svg aria-hidden="true"><use href="#diagonal"/></svg></a>
      </div>
    </section>
${body}
    <section class="hub-cta">
      <div class="wrap">
        <h2>Tell us who you want to reach.</h2>
        <p>Share your market and what you need help with. We’ll reply within one business day with a suggested scope.</p>
        <a class="button" href="/#contact">Discuss a project <svg aria-hidden="true"><use href="#diagonal"/></svg></a>
      </div>
    </section>
  </main>

  ${footer}
</body>
</html>
`;
}

function caseList(keys) {
  if (!keys.length) return '';
  return `
    <section class="wrap hub-cases" aria-labelledby="hub-cases-title">
      <h2 id="hub-cases-title">Client work</h2>
      <div class="more-work">${keys.map(key => `
        <a href="/cases/${caseSlugs[key]}/">
          <h3>${esc(cases[key].client)} <svg aria-hidden="true"><use href="#diagonal"/></svg></h3>
          <p>${esc(cases[key].summary)}</p>
        </a>`).join('')}
      </div>
    </section>`;
}

const write = (dir, html) => fs.writeFileSync(path.join(root, 'services', dir, 'index.html'), html);

for (const [dir, hub] of Object.entries(hubs)) {
  const groups = hub.groups.map(([name, slugs]) => `
    <section class="wrap split hub-group">
      <div class="section-head"><h2>${esc(name)}</h2></div>
      <div class="service-list">${slugs.map(slug => link(subService(dir, slug, hub.overrides?.[slug]))).join('')}
      </div>
    </section>`).join('');
  const crumbs = [['Services', '/services/'], ...(hub.parent ? [hub.parent] : []), [hub.title]];
  write(dir, page({ title: hub.title, description: hub.lede, crumbs, heading: hub.heading, lede: hub.lede, body: groups + caseList(hub.cases) }));
}

const core = ['lead-generation', 'demand-generation', 'marketing-automation', 'consultancy-and-training', 'brand-developing'];
const overview = `
    <section class="wrap split hub-group">
      <div class="section-head"><h2>Core services</h2><p>Each service can run on its own or as part of one campaign.</p></div>
      <div class="service-list">${core.map(dir => link({ href: `/services/${dir}/`, name: hubs[dir].title, summary: hubs[dir].lede })).join('')}
      </div>
    </section>
    <section class="wrap split hub-group">
      <div class="section-head"><h2>Specialised services</h2><p>Focused programmes for a specific market, event or channel.</p></div>
      <div class="service-list">${specialised.map(([name, href, summary]) => link({ href, name, summary })).join('')}
      </div>
    </section>${caseList(Object.keys(caseSlugs))}`;
write('.', page({
  title: 'Services',
  description: 'Lead generation, demand generation, CRM automation, consulting, brand development and conference representation for B2B teams.',
  crumbs: [['Home', '/'], ['Services']],
  heading: 'B2B sales and marketing services',
  lede: 'Choose a single project or ask us to run an ongoing campaign with your team.',
  body: overview,
}));
console.log(`Service hubs generated: ${Object.keys(hubs).length + 1}`);
