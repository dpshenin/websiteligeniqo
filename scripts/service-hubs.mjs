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
  .replace('href="/#services"', 'href="/services/"');
const footer = pick(/<footer id="site-footer">[\s\S]*?<\/footer>/);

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
    calendar: true,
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
  ['Agentic marketing', '/services/agentic-marketing/', 'From isolated tools to autonomous agent systems: closed loops, human-in-the-loop control, Git-style saves and one marketing memory.'],
  ['Ligeniqo AI Lab', 'https://ailab.ligeniqo.com/', 'An AI lab for business: we turn ideas into spin-off products, internal tools and new services your team can run.'],
  ['Conference representation', 'https://conf.ligeniqo.com/', 'We research attendees and book meetings before the event, represent your company on site and follow up with every contact.'],
  ['US commercial real estate', '/services/us-real-estate/', 'Find opportunities through construction permits, property sales and financing records.'],
  ['GTM Workspace', '/services/gtm-workspace/', 'Give your AI tools approved company context and set up one workflow your team can run and review.'],
  ['Copywriting', '/services/copywriting/', 'Write the website, outreach and sales copy that explains your offer in your buyers’ words.'],
];

const link = ({ href, name, summary }) => `
            <a href="${esc(href)}">
              <h3>${esc(name)}</h3>${summary ? `<p>${esc(summary)}</p>` : ''}
              <svg aria-hidden="true"><use href="#diagonal"/></svg>
            </a>`;

function page({ title, description, crumbs, heading, lede, body, calendar = false, active = '/services/', action = 'Discuss a project', contact = '/#contact' }) {
  const trail = crumbs.map(([name, href]) => href ? `<a href="${href}">${esc(name)}</a>` : `<span aria-current="page">${esc(name)}</span>`).join('<span aria-hidden="true">/</span>');
  const navigation = header.replace(`href="${active}"`, `href="${active}" aria-current="page"`);
  const button = `<a class="button" href="${contact}">${esc(action)} <svg aria-hidden="true"><use href="#diagonal"/></svg></a>`;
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
  <link rel="stylesheet" href="/assets/home/hub.css" />${calendar ? `
  <link rel="stylesheet" href="/assets/motion/growth.css" />
  <script defer src="/assets/vendor/gsap/gsap.min.js"></script>
  <script defer src="/assets/vendor/gsap/ScrollTrigger.min.js"></script>
  <script defer src="/assets/motion/growth.js"></script>` : ''}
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
  ${navigation}

  <main id="main">
    <section class="hub-intro">
      <div class="wrap">
        <nav class="crumbs" aria-label="Breadcrumb">${trail}</nav>
        <h1>${esc(heading)}</h1>
        <p>${esc(lede)}</p>
        ${button}
      </div>
    </section>${calendar ? '\n' + fs.readFileSync(new URL('./lead-calendar.html', import.meta.url), 'utf8') : ''}
${body}
    <section class="hub-cta">
      <div class="wrap">
        <h2>Tell us who you want to reach.</h2>
        <p>Share your market and what you need help with. We’ll reply within one business day with a suggested scope.</p>
        ${button}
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
          <h3><img class="client-mark" src="${esc(cases[key].mark)}" alt="" width="40" height="40" />${esc(cases[key].client)} <svg aria-hidden="true"><use href="#diagonal"/></svg></h3>
          <p>${esc(cases[key].summary)}</p>
        </a>`).join('')}
      </div>
    </section>`;
}

const write = (dir, html) => {
  const folder = path.join(root, 'services', dir);
  fs.mkdirSync(folder, { recursive: true });
  fs.writeFileSync(path.join(folder, 'index.html'), html);
};

for (const [dir, hub] of Object.entries(hubs)) {
  const groups = hub.groups.map(([name, slugs]) => `
    <section class="wrap split hub-group">
      <div class="section-head"><h2>${esc(name)}</h2></div>
      <div class="service-list">${slugs.map(slug => link(subService(dir, slug, hub.overrides?.[slug]))).join('')}
      </div>
    </section>`).join('');
  const crumbs = [['Services', '/services/'], ...(hub.parent ? [hub.parent] : []), [hub.title]];
  write(dir, page({ title: hub.title, description: hub.lede, crumbs, heading: hub.heading, lede: hub.lede, calendar: hub.calendar, body: groups + caseList(hub.cases) }));
}

// Influencer marketing has no sub-services, so it gets a single page in the
// same layout instead of a hub.
const influencer = {
  title: 'Influencer marketing',
  heading: 'Reach your buyers through voices they already trust.',
  lede: 'We find creators and communities your buyers follow, agree on the content with them and track the reach, traffic and enquiries from each publication.',
  steps: [
    ['Audience and creator fit', 'We describe your buyers, then check which creators, newsletters and communities they actually follow. You approve the shortlist before we contact anyone.'],
    ['Briefs and coordination', 'We agree the message, formats, platforms and publishing dates with each creator, review drafts and keep the schedule on track.'],
    ['Measurement', 'Each creator gets tracked links and codes. You see reach, engagement, traffic and the enquiries each publication brings in.'],
  ],
  related: [
    ['Demand generation', '/services/demand-generation/', 'Turn buyer questions into posts, newsletters and webinars.'],
    ['Social media marketing', '/services/demand-generation/social-media-marketing-services/', 'Plan and run your company and founder channels.'],
    ['Paid advertising', '/services/demand-generation/paid-advertising/', 'Promote the best creator content to the audiences that responded.'],
  ],
};
function factorBlock({ title, lede, steps, value, image, collage = false }) {
  const copy = `
      <div class="section-head">
        <h2>${esc(title)}</h2>
        ${lede ? `<p>${esc(lede)}</p>` : ''}
        ${image && !collage ? `<img src="${esc(image)}" width="668" height="571" alt="" />` : ''}
      </div>
      <div>${steps.map(([name, text]) => `
        <h3>${esc(name)}</h3>
        <p>${esc(text)}</p>`).join('')}
        ${value ? `<p class="detail-value">${esc(value)}</p>` : ''}
      </div>`;
  if (collage && image) {
    return `
    <section class="agentic-panel hub-group">
      <div class="agentic-panel__art"><img src="${esc(image)}" alt="" loading="lazy" /></div>
      <div class="agentic-panel__copy quote-factors">${copy}
      </div>
    </section>`;
  }
  return `
    <section class="wrap split quote-factors hub-group">${copy}
    </section>`;
}

function standalone(slug, service, image, action) {
  const gallery = service.gallery?.length ? `
    <section class="agentic-gallery" aria-label="${esc(service.title)} visuals">
      <div class="wrap agentic-gallery__grid">${service.gallery.map(([src, caption]) => `
        <figure>
          <img src="${esc(src)}" alt="" loading="lazy" />
          <figcaption>${esc(caption)}</figcaption>
        </figure>`).join('')}
      </div>
    </section>` : '';
  const blocks = [
    factorBlock({ title: 'What we do', steps: service.steps, image: service.gallery ? undefined : image }),
    ...(service.sections || []).map(factorBlock),
  ].join('');
  write(slug, page({
    title: service.title,
    description: service.lede,
    crumbs: [['Services', '/services/'], [service.title]],
    heading: service.heading,
    lede: service.lede,
    action,
    body: `${gallery}${blocks}
    <section class="wrap split hub-group">
      <div class="section-head"><h2>Works well with</h2></div>
      <div class="service-list">${service.related.map(([name, href, summary]) => link({ href, name, summary })).join('')}
      </div>
    </section>`,
  }));
}

standalone('influencer-marketing-services', influencer, '/assets/home/art/megaphone.jpg', 'Discuss a campaign');

const aiLab = {
  title: 'Ligeniqo AI Lab',
  heading: 'An AI lab for your business.',
  lede: 'We find where AI can create value in your company, then build spin-off products, internal tools and new services your team can run and grow.',
  steps: [
    ['Find the opportunities', 'We review your operations, customer journeys and data. Together we pick a shortlist of AI use cases: spin-offs, internal projects or new services with a clear owner and outcome.'],
    ['Build and test', 'We prototype the workflow, connect the tools and data you already use, and run a limited pilot with your team. You see what works before you commit to a full build.'],
    ['Launch and hand over', 'We ship the product or service, document how it runs and train your team. You keep the asset; we stay on for the next experiment if you want.'],
  ],
  related: [
    ['Agentic marketing', '/services/agentic-marketing/', 'Build the agent swarm, marketing memory and versioned loops your team can control.'],
    ['GTM Workspace', '/services/gtm-workspace/', 'Give your AI tools approved company context and one workflow your team can run.'],
    ['CRM and automation', '/services/marketing-automation/', 'Route replies, log conversations and schedule follow-up in your CRM.'],
  ],
};
standalone('ai-lab', aiLab, '/assets/home/art/tech.jpg', 'Discuss a lab project');

const agentic = {
  title: 'Agentic marketing',
  heading: 'The end of familiar marketing.',
  lede: 'Agentic marketing moves you from isolated tools to autonomous systems: closed agent loops, human control of goals, versioned experiments and one marketing memory for the company.',
  steps: [
    ['From tools to systems', 'Marketing evolved from manual work to Zapier-style automation and AI assistants. Assistants alone are not a closed system. Agentic marketing adds AI agents and continuous chains that can run full marketing tasks end to end.'],
    ['Human-in-the-loop control', 'Your CMO sets goals and reviews outcomes. Specialised agents cover paid, SEO, content and CRM. People join for analysis and the decisions that change direction.'],
    ['Versioned experiments', 'Like Git and game saves: checkpoints before each hypothesis, rollback when a test fails, then continue with a corrected scenario—without losing budget or context.'],
    ['Shared marketing memory', 'Agents read one company dataset that joins analytics, CRM and ad accounts. That memory holds goals, context and launch history so performance, brand and growth can run in parallel.'],
    ['Agent-to-agent handoffs', 'As buyers use their own AI agents, product and campaign information must be clear to people and to machines. We structure content and data for both.'],
  ],
  sections: [
    {
      title: 'How marketing systems evolved',
      lede: 'Four steps from hand-run work to full agent autonomy—and why the last step needs saves.',
      collage: true,
      image: '/assets/home/art/agentic/project-start.webp',
      steps: [
        ['1. Manual work', 'People analyse data, decide and execute every action by hand.'],
        ['2. Automation', 'Tools like Zapier speed up processes, but the logic stays rigid and human-designed.'],
        ['3. AI assistants', 'GPT and Gemini help with generation. The system is still not a closed loop.'],
        ['4. AI agents (now)', 'Closed chains that can run every stage turnkey, without constant human involvement—and with real budget and CRM risk if something goes wrong.'],
      ],
      value: 'High autonomy plus large budgets makes lost context and late errors unacceptable. That is why we add versioning before agents go live.',
    },
    {
      title: 'Versioning for marketing agents',
      lede: 'When AI agents manage data and ad spend, one mistake is expensive and often shows up late. Versioning brings Git-style control and game-style saves into marketing.',
      collage: true,
      image: '/assets/home/art/agentic/sla-agreement.webp',
      steps: [
        ['Record every state and action', 'Continuously log agent prompts, tool results, actions and the context they used—so you always know what ran and why.'],
        ['Set checkpoints', 'At key moments—new hypotheses, a HADI cycle, or before a live test—create a fixed save of the marketing state.'],
        ['Run the hypothesis', 'Start the chain from that saved context and test it in real conditions, not in a vacuum.'],
        ['Roll back when needed', 'If a content cluster fails or ad attribution breaks, restore the last checkpoint instead of rebuilding the process by hand.'],
        ['Continue on a new branch', 'From the save, continue on an alternative scenario with cleaned context—without carrying old errors forward.'],
      ],
      value: 'No lost context, less wasted time and media spend, and safe parallel experiments inside one marketing memory.',
    },
    {
      title: 'Where rollbacks pay off',
      lede: 'Typical scenarios where a checkpoint saves budget and context.',
      collage: true,
      image: '/assets/home/art/agentic/briefing.webp',
      steps: [
        ['Paid media', 'Attribution anomalies or a cluster hypothesis that fails. Instant rollback instead of holding a failed brief in someone’s head; the agent keeps the detail and starts a new layer.'],
        ['Content and YouTube', 'Complex retention graphs and many variables. Isolate covers, structure and other parameters through save points before the next test.'],
        ['CRM funnels', 'Conversion shifts when a new product or promo launches. Restore the funnel to the state before the failed campaign using the agent’s history.'],
      ],
    },
    {
      title: 'How the team is structured',
      lede: 'A swarm of specialised agents under CMO control, with checkpoints and launch history for each agent.',
      collage: true,
      image: '/assets/home/art/agentic/your-team.webp',
      steps: [
        ['CMO as goal controller', 'Sets objectives and validates results. Does not micromanage every tool click.'],
        ['Specialised agents', 'Paid, SEO, content, CRM and related lanes run as agents with their own save points and launch histories.'],
        ['Three decision layers', 'Layer 1: raw analytics, ads and CRM data, loaded when decisions are made. Layer 2: agent state, sessions, hypotheses and saves. Layer 3: human-in-the-loop review of anomalies and outcomes before the next cycle.'],
        ['One marketing memory', 'Business goals, successful and failed tests, control points and the recorded reasoning of each run. Failed tests stay as valuable as wins.'],
        ['Three strategies from one dataset', 'Performance, brand and growth share the same saved states—different metrics, one memory.'],
      ],
      value: 'We can map this architecture to your product, tools and risk points—including Chronica-style versioning where ad spend is highest.',
    },
  ],
  related: [
    ['Ligeniqo AI Lab', 'https://ailab.ligeniqo.com/', 'Spin off products, internal tools and new services from the same AI capability.'],
    ['GTM Workspace', '/services/gtm-workspace/', 'Approved company context and one workflow your team can run and review.'],
    ['CRM and automation', '/services/marketing-automation/', 'Keep replies, ownership and follow-up inside your CRM.'],
  ],
};
standalone('agentic-marketing', agentic, null, 'Discuss agentic marketing');

const core = ['lead-generation', 'demand-generation', 'marketing-automation', 'influencer-marketing-services', 'consultancy-and-training', 'brand-developing'];
const coreInfo = dir => hubs[dir] || influencer;
const overview = `
    <section class="wrap split hub-group">
      <div class="section-head"><h2>Core services</h2><p>Each service can run on its own or as part of one campaign.</p></div>
      <div class="service-list">${core.map(dir => link({ href: `/services/${dir}/`, name: coreInfo(dir).title, summary: coreInfo(dir).lede })).join('')}
      </div>
    </section>
    <section class="wrap split hub-group">
      <div class="section-head"><h2>Specialised services</h2><p>Focused programmes for a specific market, event or channel.</p></div>
      <div class="service-list">${specialised.map(([name, href, summary]) => link({ href, name, summary })).join('')}
      </div>
    </section>${caseList(Object.keys(caseSlugs))}`;
write('.', page({
  title: 'Services',
  description: 'Lead generation, demand generation, CRM automation, influencer marketing, consulting, brand development and conference representation for B2B teams.',
  crumbs: [['Home', '/'], ['Services']],
  heading: 'B2B sales and marketing services',
  lede: 'Choose a single project or ask us to run an ongoing campaign with your team.',
  body: overview,
}));
console.log(`Service hubs generated: ${Object.keys(hubs).length + 4}`);

const scopes = {
  'lead-generation': [
    'Target market and buyer profile',
    'Prospect research and segmentation',
    'Outreach messages and campaign management',
    'Lead qualification, CRM routing and reporting',
  ],
  'demand-generation': [
    'Positioning and content strategy',
    'Campaign and channel planning',
    'Content production and distribution',
    'Performance reviews and campaign adjustments',
  ],
  'consultancy-and-training': [
    'Review of your marketing and sales processes',
    'Market and competitor analysis',
    'Channel and budget recommendations',
    'Workshops and team training',
  ],
  'marketing-automation': [
    'CRM and workflow review',
    'Lead routing and follow-up',
    'Tool integrations and reporting dashboards',
    'Implementation and team handover',
  ],
};

const pricing = page({
  title: 'Pricing',
  active: '/pricing/',
  description: 'See what affects the cost of B2B outreach, content, training and CRM automation. Request a quote for a single project or an ongoing campaign.',
  crumbs: [['Home', '/'], ['Pricing']],
  heading: 'How we price your project',
  lede: 'We quote each project individually. Choose a single service or combine several in an ongoing campaign. We agree on the work, timeline and price before you commit.',
  action: 'Request a quote',
  contact: '/?quote=project#contact',
  body: `
    <section class="wrap split quote-factors">
      <div class="section-head">
        <h2>What affects the price?</h2>
        <img src="/assets/home/art/growth.jpg" width="668" height="571" alt="" />
      </div>
      <div>
        <h3>Markets and buyers</h3>
        <p>Which countries, languages and buyer groups do you want to reach? A new market may require extra research.</p>
        <h3>Volume and channels</h3>
        <p>How many companies should we contact? The number of campaigns, channels and pieces of content shapes the workload.</p>
        <h3>Who runs the campaign</h3>
        <p>We can advise your team, share the work or manage the campaign. We also account for CRM setup and reporting.</p>
      </div>
    </section>
    <section class="services" aria-labelledby="scope-title">
      <div class="wrap split">
        <div class="section-head">
          <h2 id="scope-title">What a quote can include</h2>
          <p>Choose a service to request a quote. You can also add brand, media or website work.</p>
          <a class="text-link" href="/services/">Explore all services <svg aria-hidden="true"><use href="#arrow"/></svg></a>
        </div>
        <div class="service-list">${Object.entries(scopes).map(([dir, items]) => {
          const name = hubs[dir].title;
          return `
          <a href="/?quote=${encodeURIComponent(name)}#contact">
            <h3>${esc(name)}</h3>
            <ul class="quote-items">${items.map(item => `<li>${esc(item)}</li>`).join('')}</ul>
            <span class="text-link">Request a quote</span>
            <svg aria-hidden="true"><use href="#diagonal"/></svg>
          </a>`;
        }).join('')}
        </div>
      </div>
    </section>`,
});
fs.mkdirSync(path.join(root, 'pricing'), { recursive: true });
fs.writeFileSync(path.join(root, 'pricing/index.html'), pricing);
