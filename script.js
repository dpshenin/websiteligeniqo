const siteRootUrl = new URL("./", document.currentScript.src);
const navigationEntry = performance.getEntriesByType("navigation")[0];

if (navigationEntry?.type === "reload") {
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";

  const resetPageToTop = () => {
    if (window.location.hash) {
      history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
    }
    window.scrollTo(0, 0);
  };

  resetPageToTop();
  window.addEventListener("DOMContentLoaded", resetPageToTop, { once: true });
  window.addEventListener("load", () => {
    requestAnimationFrame(() => {
      resetPageToTop();
      window.setTimeout(resetPageToTop, 80);
    });
  }, { once: true });
  window.addEventListener("pageshow", resetPageToTop, { once: true });
}

const industries = {
  manufacturing: {
    image: "assets/industry-manufacturing.png",
    alt: "Manufacturing and Suppliers collage",
    markets: ["Manufacturing Companies", "Wholesale Suppliers", "Industrial Distributers", "Retail Companies"],
  },
  technology: {
    image: "assets/industry-technology.png",
    alt: "Technology and Innovation collage",
    markets: ["Cloud Computing and Cybersecurity", "High Tech Product Manufactures", "Blockchains", "IT Companies", "AI"],
  },
  finance: {
    image: "assets/industry-finance.png",
    alt: "Financial Services collage",
    markets: ["Banks", "Financial Companies", "Fintech"],
  },
  realestate: {
    image: "assets/industry-realestate.png",
    alt: "Construction and Real Estate collage",
    markets: ["Property Developers", "Construction Firms", "Real Estate Agencies", "Architecture and Engineering Companies"],
  },
  startups: {
    image: "assets/industry-startups.png",
    alt: "Startups collage",
    markets: ["Emerging Tech Ventures", "New Market Entrants", "Disruptive Innovators", "Seed and Series A Startups"],
  },
};

const serviceDetail = {
  lead: {
    badge: "Most popular",
    title: "Lead Generation",
    copy: "We build outbound systems that turn the right accounts into qualified meetings. From curated prospect databases and multichannel outreach via LinkedIn, Email, WhatsApp, and cold calling to full CRM integration — every lead enters your pipeline and nothing falls through the cracks.",
    points: ["Curated prospect databases", "Multichannel outreach", "CRM integration"],
    cases: ["Statum Capital — 170+ meetings in 8 months across MENA and South Asia", "Dapio — 120+ meetings, 25% of UK POS vendors covered", "KILDE — 150+ meetings, lead gen system and CRM automation built"],
  },
  demand: {
    badge: "Pipeline awareness",
    title: "Demand Generation",
    copy: "We create demand for your product before prospects even start searching. Content strategy, campaigns, and the right channel mix work together so your audience discovers you, builds trust, and comes to you. Built for long-term growth, not one-off spikes.",
    points: ["Content strategy", "Campaign and channel mix", "Long-term demand"],
    cases: ["Organic Mix — 100+ posts, inbound funnel via personal branding, growing inquiries", "CRM Magnetics — 1,100 messages sent, 117 replies, validated demand for CRM audits", "Kinestex — 13 qualified leads through a new email marketing channel"],
  },
  consulting: {
    badge: "Strategy support",
    title: "Consultancy and Training",
    copy: "We audit your current marketing strategy, find the gaps, and build a clear growth roadmap. Through workshops and hands-on training, we make sure the knowledge stays inside your team. We work on positioning, channel selection, and budget prioritization.",
    points: ["Strategy audit", "Positioning and channel selection", "Workshops and training"],
    cases: ["Platinum Fund — 15 hours of training, team now runs lead gen systems independently", "Smart & Talented — ICP, outreach scripts, and multichannel process built from scratch", "Duck Fund — in-house processes implemented across LinkedIn, Email, WhatsApp, and Cold Calling"],
  },
  automation: {
    badge: "Systems",
    title: "Marketing Automation",
    copy: "We connect your CRM, email platform, ads, and analytics into one system with clear ownership and less manual work. Automated follow-ups, lead scoring, trigger sequences, and dashboards — you see the numbers and manage growth, not routine tasks.",
    points: ["CRM, email, ads and analytics", "Lead scoring and triggers", "Dashboards and reporting"],
    cases: ["KILDE — CRM automation and high-net-worth investor database built", "Duck Fund — lead gen processes optimized and scaled", "CRM Magnetics — outbound campaigns automated: 1,100 messages with zero manual effort"],
  },
  brand: {
    badge: "Identity",
    title: "Brand Development",
    copy: "We shape your positioning, visual identity, and key messaging to set you apart from competitors. From brand strategy to guidelines and digital touchpoints — everything is built so your audience remembers and chooses you.",
    points: ["Positioning and identity", "Brand guidelines", "Digital touchpoints"],
    cases: ["Organic Mix — founder's personal brand built, inbound inquiries growing through content", "KP Pay — Instagram and Facebook launched, 300+ followers in the first month", "Statum Capital — 2 events hosted (online + offline) to strengthen brand presence"],
  },
  influencer: {
    badge: "Coming soon",
    title: "Influencer Marketing",
    copy: "We find the right creators and build partnerships that drive real reach and trust — not just tags. Full cycle: from discovery and negotiations to performance tracking and scaling successful collaborations.",
    points: ["Creator discovery", "Partnership negotiations", "Performance tracking"],
    cases: ["KP Pay — fintech blogger collaborations, audience grown from zero to 300+", "TOTACHI — SMM processes and content partnerships for MENA market entry", "Organic Mix — 100+ pieces of content through agro-niche opinion leaders"],
  },
  paid: {
    badge: "Performance",
    title: "Paid Advertising",
    copy: "We launch and optimize campaigns across Google, Meta, LinkedIn, and other platforms with a focus on conversions and ROI. We test creatives, audiences, and bids so every dollar you invest delivers measurable results.",
    points: ["Google, Meta and LinkedIn", "Creative and audience testing", "Conversion and ROI reporting"],
    cases: ["EYRENE — targeted campaigns, 15+ meetings with Coca-Cola, Pepsi, Henkel", "4 Clubs — email campaign to 1,000 recipients, increased brand exposure", "FinCEN Guidance — campaign to 1,000 legal firms, rapid market validation"],
  },
  website: {
    badge: "Digital experience",
    title: "Website Development",
    copy: "We build websites and landing pages that convert visitors into customers. Smart structure, fast load times, SEO foundation, and integrations with your systems — everything is built for commercial results, not just aesthetics.",
    points: ["Conversion-focused structure", "Fast, SEO-ready builds", "System integrations"],
    cases: ["Immtech — immtech.us platform for immigration services with lead gen integration", "Codevelopment — website + funnel, 50+ potential leads in 6 months", "Saga Houses — sagahouses.com launched for European glamping market entry"],
  },
};

const serviceHighlights = {
  lead: {
    kicker: "Lead generation",
    title: "Where Service Meets Excellence.",
    copy: "Let us help you.",
    image: "/assets/figma-05-image5_912_1604.png",
    alt: "Lead generation illustration",
  },
  demand: {
    kicker: "Demand generation",
    title: "Where Service Meets Excellence.",
    copy: "Let us help you.",
    image: "/assets/figma-14-image14_912_1604.png",
    alt: "Demand generation illustration",
  },
  consultancy: {
    kicker: "Consultancy and training",
    title: "Where Service Meets Excellence.",
    copy: "Let us help you.",
    image: "/assets/hero-site.jpeg",
    alt: "Consultancy and training illustration",
  },
  automation: {
    kicker: "Marketing automation",
    title: "Where Service Meets Excellence.",
    copy: "Let us help you.",
    image: "/assets/services-rup4.png",
    alt: "Marketing automation illustration",
  },
  brand: {
    kicker: "Brand developing",
    title: "Where Service Meets Excellence.",
    copy: "Let us help you.",
    image: "/assets/figma-08-image8_912_1604.png",
    alt: "Brand developing illustration",
  },
  influencer: {
    kicker: "Coming soon",
    title: "Where Service Meets Excellence.",
    copy: "Let us help you.",
    image: "/assets/recommendation-card.svg",
    alt: "Influencer marketing illustration",
  },
};

const caseStudies = {
  statum: {
    index: "01 / 03",
    client: "Statum Capital",
    sector: "Wealthtech & Cybersecurity",
    title: "Statum Capital — Wealthtech & Cybersecurity",
    task: "Statum Capital was entering the UAE and broader Asia markets with a wealthtech and cybersecurity offering — a niche that demands deep trust from wealth advisors and financial institutions. Senior decision-makers in wealth management rarely respond to cold outreach and rely heavily on referrals and personal connections. The company needed both volume and credibility — fast.",
    solution: "We designed a dual-track growth system: high-volume LinkedIn outreach for pipeline, combined with proprietary events for authority and trust-building. Targeted campaigns reached wealth advisors, family offices, and financial institutions across MENA and South Asia. In parallel, we organized two branded events — one online and one offline — to turn cold prospects into warm relationships.",
    result: "Over 170 meetings were booked in 8 months with wealth advisors and institutional contacts. The two events attracted key stakeholders, generated high-value connections, and reinforced Statum Capital's positioning in the region. The company gained a strong foothold in MENA and South Asia with an active pipeline that continues to grow.",
    channels: "LinkedIn outreach · Proprietary online and offline events",
    timeline: "8 months",
    tags: ["170+ qualified meetings", "2 events", "MENA & South Asia"],
    logo: "assets/statum-logo.svg",
    visuals: [
      { src: "assets/cases/statum/performance-dashboard.webp", alt: "Statum Capital lead generation performance dashboard", label: "Campaign dashboard · August 2025" },
      { src: "assets/cases/statum/campaign-performance.webp", alt: "Statum Capital campaign conversion report", label: "Campaign performance breakdown" },
      { src: "assets/cases/statum/qualified-meetings.webp", alt: "Redacted Statum Capital qualified meetings report", label: "Qualified meetings · names shown in source report" },
    ],
  },
  organic: {
    index: "02 / 03",
    client: "Organic Mix",
    sector: "Organic Fertilizers & Agro Consulting",
    title: "Organic Mix — Organic Fertilizers & Agro Consulting",
    task: "Organic Mix wanted to enter the UAE market. In a region where the brand was unknown and the niche was highly specialized, traditional outbound was not the right fit. The founder needed to become a recognized voice in sustainable agriculture, build trust with local distributors and farm operators, and generate inbound interest without a massive ad budget.",
    solution: "We built the founder's personal brand on LinkedIn as the primary growth channel. The content strategy focused on sustainable agriculture, soil health, and organic farming practices relevant to the Gulf region. More than 100 educational posts, behind-the-scenes insights, and market commentaries were published to attract decision-makers and funnel attention toward direct conversations.",
    result: "The strategy turned a cold market into warm inbound flow. Organic Mix went from zero presence in the UAE to a steady stream of inquiries and networking opportunities. The founder became a recognized expert, opening doors to partnerships, consulting engagements, and distribution conversations.",
    channels: "LinkedIn founder content · Educational posts · Market commentary",
    timeline: "Ongoing market-entry program",
    tags: ["100+ content pieces", "LinkedIn", "UAE market"],
    logoText: "Organic Mix",
    visuals: [
      { src: "assets/cases/organic/linkedin-performance.webp", alt: "Organic Mix LinkedIn reach and engagement report", label: "LinkedIn performance · May–June 2026" },
      { src: "assets/cases/organic/top-posts.webp", alt: "Organic Mix top-performing LinkedIn publications", label: "Top-performing publications" },
      { src: "assets/cases/organic/content-library.webp", alt: "Organic Mix LinkedIn content library", label: "Published content library" },
    ],
  },
  kilde: {
    index: "03 / 03",
    client: "KILDE",
    sector: "Regulated Alternative Investment Platform",
    title: "KILDE — Regulated Alternative Investment Platform",
    task: "KILDE needed to build a pipeline of wealthy individual investors and institutional partners across South Asia and Singapore. The regulated private-debt product required reaching family offices, accredited investors, and wealth managers in markets with complex trust barriers. Every touchpoint had to feel personal, credible, and compliant.",
    solution: "We built a full multichannel outbound system across LinkedIn, Email, WhatsApp, and cold calling. A curated database of high-net-worth individuals and institutional contacts was segmented by geography, investment profile, and ticket size. Personalized automated sequences and CRM automation ensured every response was tracked, scored, and followed up on time.",
    result: "Over 150 meetings were booked with qualified private investors and institutional partners. A fully automated lead generation and CRM system was built and handed over, enabling the team to scale outreach independently and continue growing its investor network across the region.",
    channels: "LinkedIn · Email · WhatsApp · Calling · CRM automation",
    timeline: "Always-on pipeline program",
    tags: ["150+ qualified meetings", "HNWIs", "South Asia & Singapore"],
    logoText: "KILDE",
    visuals: [
      { src: "assets/cases/kilde/redacted-prospect-workspace.webp", alt: "Redacted KILDE prospect qualification workspace", label: "Prospect qualification workspace · redacted" },
      { src: "assets/cases/kilde/redacted-prospect-workspace-002.webp", alt: "Redacted KILDE outreach contact workflow", label: "Outreach contact workflow · redacted" },
      { src: "assets/cases/kilde/redacted-prospect-workspace-003.webp", alt: "Redacted KILDE investor outreach database", label: "Investor outreach database · redacted" },
    ],
  },
};

const faqs = [
  {
    question: "Can you work with our internal team?",
    answer: "Yes. We can plug into your marketing, sales, or revenue team, own specific channels or projects, and work through shared goals, workflows, and reporting.",
  },
  {
    question: "How quickly do projects start?",
    answer: "Most projects can start within one to two weeks once the scope is agreed and the required access is ready. Timing depends on the complexity of the work.",
  },
  {
    question: "Do you work on retainers only?",
    answer: "No. We support audits, campaign launches, focused projects, and ongoing retainers. You only pay for the scope and support you need.",
  },
  {
    question: "Who will I communicate with?",
    answer: "You work directly with the strategists and specialists building the work. There are no junior account managers between you and the people making decisions.",
  },
  {
    question: "How do you measure success?",
    answer: "We define success before launch and connect reporting to commercial goals such as qualified opportunities, pipeline, conversion rates, acquisition cost, and revenue.",
  },
  {
    question: "How do you use AI?",
    answer: "We use AI where it saves time: research, personalization, automation, routing, and reporting. People still lead the strategy, review the output, and handle the conversations that matter.",
  },
];

const header = document.querySelector("[data-header]");
const menuToggle = document.querySelector(".menu-toggle");
const serviceCards = document.querySelectorAll(".service-card");
const servicePromoKicker = document.querySelector("[data-service-promo-kicker]");
const servicePromoTitle = document.querySelector("[data-service-promo-title]");
const servicePromoCopy = document.querySelector("[data-service-promo-copy]");
const servicePromoImage = document.querySelector("[data-service-promo-image]");
const industryButtons = document.querySelectorAll("[data-industry]");
const industryList = document.querySelector("[data-industry-list]");
const industryImage = document.querySelector("[data-industry-image]");
const processButtons = document.querySelectorAll("[data-step]");
const processTrack = document.querySelector("[data-process-track]");
const processSlides = document.querySelectorAll(".process-slide");
const faqList = document.querySelector("[data-faq]");
const faqPrev = document.querySelector("[data-faq-prev]");
const faqNext = document.querySelector("[data-faq-next]");
const faqPagination = document.querySelector("[data-faq-pagination]");
const leadgenTabs = document.querySelector("[data-leadgen-tabs]");
const leadgenCalculator = document.querySelector("[data-leadgen-calculator]");
const modal = document.querySelector("[data-modal]");
const serviceModal = document.querySelector("[data-service-modal]");
const homeServiceCards = document.querySelectorAll("[data-service-dialog]");
const caseModal = document.querySelector("[data-case-modal]");
const caseCards = document.querySelectorAll("[data-case]");
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const initCaseCardMotion = () => {
  document.querySelectorAll(".case-flip").forEach((card) => {
    let frame = 0;

    card.addEventListener("pointermove", (event) => {
      if (event.pointerType !== "mouse") return;
      const bounds = card.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width;
      const y = (event.clientY - bounds.top) / bounds.height;
      const tiltX = (0.5 - y) * 5;
      const tiltY = (x - 0.5) * 6;

      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        card.style.setProperty("--pointer-x", `${x * 100}%`);
        card.style.setProperty("--pointer-y", `${y * 100}%`);
        card.style.transform = `perspective(1100px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(-3px)`;
      });
    });

    const resetTilt = () => {
      window.cancelAnimationFrame(frame);
      card.style.transform = "";
    };

    card.addEventListener("pointerleave", resetTilt);
    card.addEventListener("blur", resetTilt);
  });
};

if (finePointer.matches && !reducedMotion.matches) {
  initCaseCardMotion();
}
const form = document.querySelector("#lead-form");
let activeProcessStep = 0;
let processOffset = 0;
let processWheelEndTimer;
let processWheelStartStep = 0;
let processWheelDirection = 1;
let activeFaqIndex = 0;
let lastModalTrigger = null;
let lastServiceModalTrigger = null;
let lastCaseModalTrigger = null;
let lastSearchTrigger = null;

function syncBodyLock() {
  document.body.classList.toggle(
    "is-locked",
    Boolean(document.querySelector(".modal.is-open, .home-service-modal.is-open, .case-modal.is-open, .search-panel.is-open, .site-header.is-open")),
  );
}

function closeServiceModal() {
  if (!serviceModal) return;
  serviceModal.classList.remove("is-open");
  serviceModal.setAttribute("aria-hidden", "true");
  syncBodyLock();
  if (lastServiceModalTrigger && typeof lastServiceModalTrigger.focus === "function") {
    lastServiceModalTrigger.focus();
  }
}

homeServiceCards.forEach((card, index) => {
  card.addEventListener("click", () => {
    const detail = serviceDetail[card.dataset.serviceDialog];
    if (!detail || !serviceModal) return;
    lastServiceModalTrigger = card;
    serviceModal.querySelector("[data-service-modal-index]").textContent = String(index + 1).padStart(2, "0");
    serviceModal.querySelector("[data-service-modal-badge]").textContent = detail.badge;
    serviceModal.querySelector("[data-service-modal-title]").textContent = detail.title;
    serviceModal.querySelector("[data-service-modal-copy]").textContent = detail.copy;
    serviceModal.querySelector("[data-service-modal-points]").innerHTML = detail.points.map((point) => `<span>${point}</span>`).join("");
    serviceModal.querySelector("[data-service-modal-cases]").innerHTML = detail.cases.map((item, caseIndex) => `
      <div class="home-service-modal__case">
        <span>${String(caseIndex + 1).padStart(2, "0")}</span>
        <p>${item}</p>
      </div>
    `).join("");
    serviceModal.classList.add("is-open");
    serviceModal.setAttribute("aria-hidden", "false");
    const panel = serviceModal.querySelector(".home-service-modal__panel");
    if (panel) panel.scrollTop = 0;
    syncBodyLock();
    serviceModal.querySelector(".home-service-modal__close")?.focus();
  });
});

document.querySelectorAll("[data-close-service-modal]").forEach((button) => {
  button.addEventListener("click", closeServiceModal);
});

function closeCaseModal() {
  if (!caseModal) return;
  caseModal.classList.remove("is-open");
  caseModal.setAttribute("aria-hidden", "true");
  syncBodyLock();
  if (lastCaseModalTrigger) {
    lastCaseModalTrigger.classList.remove("is-flipped");
    const detail = caseStudies[lastCaseModalTrigger.dataset.case];
    lastCaseModalTrigger.setAttribute("aria-label", `Open ${detail?.client || "client"} case study`);
  }
  if (lastCaseModalTrigger && typeof lastCaseModalTrigger.focus === "function") {
    lastCaseModalTrigger.focus();
  }
}

caseCards.forEach((card) => {
  card.addEventListener("click", (event) => {
    const detail = caseStudies[card.dataset.case];
    if (!detail || !caseModal) return;
    lastCaseModalTrigger = card;
    caseModal.querySelector("[data-case-modal-index]").textContent = detail.index;
    caseModal.querySelector("[data-case-modal-client]").textContent = detail.client;
    caseModal.querySelector("[data-case-modal-sector]").textContent = detail.sector;
    caseModal.querySelector("[data-case-modal-title]").textContent = detail.title;
    caseModal.querySelector("[data-case-modal-task]").textContent = detail.task;
    caseModal.querySelector("[data-case-modal-solution]").textContent = detail.solution;
    caseModal.querySelector("[data-case-modal-channels]").textContent = detail.channels;
    caseModal.querySelector("[data-case-modal-timeline]").textContent = detail.timeline;
    caseModal.querySelector("[data-case-modal-result]").textContent = detail.result;
    const quote = caseModal.querySelector("[data-case-modal-quote]");
    quote.hidden = !detail.quote;
    quote.textContent = detail.quote || "";
    caseModal.querySelector("[data-case-modal-tags]").innerHTML = detail.tags.map((tag) => `<span>${tag}</span>`).join("");
    const logo = caseModal.querySelector("[data-case-modal-logo]");
    logo.innerHTML = "";
    logo.className = "case-modal__brandmark";
    if (detail.logo) {
      const image = document.createElement("img");
      image.src = detail.logo;
      image.alt = `${detail.client} logo`;
      logo.append(image);
    } else if (detail.logoClass) {
      const mark = document.createElement("span");
      mark.className = `partner-logo ${detail.logoClass}`;
      mark.setAttribute("role", "img");
      mark.setAttribute("aria-label", `${detail.client} logo`);
      logo.append(mark);
    } else if (detail.logoText) {
      logo.textContent = detail.logoText;
      logo.classList.add("case-modal__brandmark--text");
    }
    const gallery = caseModal.querySelector("[data-case-modal-gallery]");
    gallery.innerHTML = "";
    detail.visuals.forEach((visual, index) => {
      const figure = document.createElement("figure");
      figure.className = `case-modal__visual case-modal__visual--${index + 1}`;
      const image = document.createElement("img");
      image.src = visual.src;
      image.alt = visual.alt;
      image.loading = index === 0 ? "eager" : "lazy";
      image.decoding = "async";
      const link = document.createElement("a");
      link.href = visual.src;
      link.target = "_blank";
      link.rel = "noopener";
      link.setAttribute("aria-label", `Open full-size image: ${visual.alt}`);
      link.append(image);
      figure.append(link);
      if (visual.label) {
        const caption = document.createElement("figcaption");
        caption.textContent = visual.label;
        figure.append(caption);
      }
      gallery.append(figure);
    });
    caseModal.classList.add("is-open");
    caseModal.setAttribute("aria-hidden", "false");
    const panel = caseModal.querySelector(".case-modal__panel");
    if (panel) panel.scrollTop = 0;
    syncBodyLock();
    caseModal.querySelector(".case-modal__close")?.focus();
  });
});

document.querySelectorAll("[data-close-case-modal]").forEach((button) => {
  button.addEventListener("click", closeCaseModal);
});

let generatedEnquiryPrefix = "";

function setEnquiryContext(context) {
  if (!modal) return;
  let field = modal.querySelector('input[name="service"]');
  if (!field) {
    field = document.createElement("input");
    field.type = "hidden";
    field.name = "service";
    modal.querySelector("form").append(field);
  }
  field.value = context;
  let note = modal.querySelector("[data-enquiry-context]");
  if (!note) {
    note = document.createElement("p");
    note.dataset.enquiryContext = "";
    modal.querySelector("h2").after(note);
  }
  note.textContent = context ? `Your enquiry: ${context}` : "";
  note.hidden = !context;
  const message = modal.querySelector('[name="message"]');
  const nextPrefix = context ? `I’d like to discuss ${context}.\n\n` : "";
  if (message) {
    if (generatedEnquiryPrefix && message.value.startsWith(generatedEnquiryPrefix)) {
      message.value = nextPrefix + message.value.slice(generatedEnquiryPrefix.length);
    } else if (!message.value.trim() && context) {
      message.value = nextPrefix + "Our goal: ";
    }
  }
  generatedEnquiryPrefix = nextPrefix;
}

function discussContext(context, closeDetail) {
  closeDetail();
  const opener = document.querySelector("[data-open-modal]");
  if (!opener) return;
  const previousContext = opener.getAttribute("data-enquiry");
  opener.dataset.enquiry = context;
  opener.click();
  if (previousContext === null) opener.removeAttribute("data-enquiry");
  else opener.dataset.enquiry = previousContext;
}

document.querySelector("[data-case-modal-talk]")?.addEventListener("click", () => {
  discussContext(`a project similar to ${caseStudies[lastCaseModalTrigger?.dataset.case]?.client || "this case"}`, closeCaseModal);
});

document.querySelector("[data-service-modal-talk]")?.addEventListener("click", () => {
  discussContext(serviceDetail[lastServiceModalTrigger?.dataset.serviceDialog]?.title || "our growth", closeServiceModal);
});

function renderServiceHighlight(key) {
  const highlight = serviceHighlights[key] || serviceHighlights.lead;
  if (servicePromoKicker) servicePromoKicker.textContent = highlight.kicker;
  if (servicePromoTitle) servicePromoTitle.textContent = highlight.title;
  if (servicePromoCopy) servicePromoCopy.textContent = highlight.copy;
  if (servicePromoImage) {
    servicePromoImage.src = highlight.image;
    servicePromoImage.alt = highlight.alt;
  }
}

const searchItems = [
  { title: "Lead Generation", url: "/services/lead-generation/", description: "Outbound, databases, LinkedIn, email, scripts and campaign setup." },
  { title: "Demand Generation", url: "/services/demand-generation/", description: "Content, paid media, email marketing, webinars and community management." },
  { title: "Consultancy and Training", url: "/services/consultancy-and-training/", description: "Market analysis, audits, go-to-market strategy and team training." },
  { title: "Marketing Automation", url: "/services/marketing-automation/", description: "CRM setup, dashboards and omnichannel systems." },
  { title: "Brand Development", url: "/services/brand-developing/", description: "Brandbook, rebranding, SEO, landing pages and websites." },
  { title: "About Ligeniqo", url: "/about/", description: "Company, values, team and achievements." },
  { title: "Influencer Marketing", url: "/services/influencer-marketing-services/", description: "Creator selection, campaign planning and measurement." },
  { title: "Paid Advertising", url: "/services/demand-generation/paid-advertising/", description: "Paid search, social campaigns and conversion tracking." },
  { title: "Website Development", url: "/services/brand-developing/website-development-services/", description: "Responsive websites and landing pages." },
  { title: "Pricing", url: "/pricing/", description: "Service scope, deliverables and pricing factors." },
  { title: "FAQ", url: "/faq/", description: "Common questions about services, pricing and process." },
];

function renderIndustries(key) {
  const industry = industries[key];
  industryList.innerHTML = industry.markets.map((item) => `<span>${item}</span>`).join("");

  if (industryImage.getAttribute("src") === industry.image) {
    industryImage.alt = industry.alt;
    return;
  }

  industryImage.classList.add("is-switching");
  const nextImage = new Image();
  nextImage.onload = () => {
    industryImage.src = industry.image;
    industryImage.alt = industry.alt;
    requestAnimationFrame(() => industryImage.classList.remove("is-switching"));
  };
  nextImage.src = industry.image;
}

function renderStep(index) {
  activeProcessStep = (index + processSlides.length) % processSlides.length;
  processButtons.forEach((button) => {
    const isActive = Number(button.dataset.step) === activeProcessStep;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
  const viewport = processTrack.parentElement;
  const requestedOffset = processSlides[activeProcessStep].offsetLeft;
  const maxOffset = Math.max(0, processTrack.scrollWidth - viewport.clientWidth);
  const safeOffset = Math.min(requestedOffset, maxOffset);
  processOffset = safeOffset;
  processTrack.style.transform = `translateX(-${safeOffset}px)`;
}

function setProcessOffset(nextOffset) {
  const viewport = processTrack.parentElement;
  const maxOffset = Math.max(0, processTrack.scrollWidth - viewport.clientWidth);
  processOffset = Math.max(0, Math.min(nextOffset, maxOffset));
  processTrack.style.transform = `translateX(-${processOffset}px)`;

  let nearestStep = 0;
  if (processOffset >= maxOffset - 1) {
    nearestStep = processSlides.length - 1;
  } else {
    let nearestDistance = Number.POSITIVE_INFINITY;
    processSlides.forEach((slide, index) => {
      const distance = Math.abs(Math.min(slide.offsetLeft, maxOffset) - processOffset);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestStep = index;
      }
    });
  }

  activeProcessStep = nearestStep;
  processButtons.forEach((button) => {
    const isActive = Number(button.dataset.step) === activeProcessStep;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
}

function renderFaqs() {
  faqList.innerHTML = faqs
    .map(
      (faq, index) => `
        <article class="faq-card" data-faq-card data-faq-index="${index}">
          <button class="faq-card__select" type="button" aria-label="Read answer: ${faq.question}" aria-pressed="false">
            <span class="faq-card__topline"><span>FAQ / ${String(index + 1).padStart(2, "0")}</span><span>Ligeniqo</span></span>
            <span class="faq-card__body">
              <span class="faq-card__label">Question</span>
              <strong>${faq.question}</strong>
              <span class="faq-card__rule"></span>
              <span class="faq-card__label">Answer</span>
              <span class="faq-card__answer">${faq.answer}</span>
            </span>
            <span class="faq-card__foot"><span>${String(index + 1).padStart(2, "0")} — ${String(faqs.length).padStart(2, "0")}</span><span data-faq-card-action>Pull to read ↗</span></span>
          </button>
        </article>
      `,
    )
    .join("");

  if (faqPagination) {
    faqPagination.innerHTML = faqs
      .map((faq, index) => `<button type="button" data-faq-dot="${index}" aria-label="Open question ${index + 1}: ${faq.question}">${String(index + 1).padStart(2, "0")}</button>`)
      .join("");
  }

  setFaqCard(0, false);
}

function setFaqCard(index, animate = true) {
  if (!faqList) return;
  const cards = [...faqList.querySelectorAll("[data-faq-card]")];
  const total = cards.length;
  if (!total) return;
  activeFaqIndex = (index + total) % total;

  cards.forEach((card, cardIndex) => {
    let offset = cardIndex - activeFaqIndex;
    if (offset > total / 2) offset -= total;
    if (offset < -total / 2) offset += total;
    const distance = Math.abs(offset);
    card.classList.toggle("is-active", cardIndex === activeFaqIndex);
    card.classList.toggle("is-instant", !animate);
    card.style.setProperty("--faq-x", `${offset * 46}px`);
    card.style.setProperty("--faq-y", `${distance * 17}px`);
    card.style.setProperty("--faq-rotate", `${offset * 2.6}deg`);
    card.style.setProperty("--faq-scale", String(1 - Math.min(distance, 3) * 0.035));
    card.style.zIndex = String(total - distance);
    const select = card.querySelector(".faq-card__select");
    const action = card.querySelector("[data-faq-card-action]");
    select?.setAttribute("aria-pressed", String(cardIndex === activeFaqIndex));
    if (action) action.textContent = cardIndex === activeFaqIndex ? "Now reading" : "Pull to read ↗";
  });

  faqPagination?.querySelectorAll("[data-faq-dot]").forEach((dot, dotIndex) => {
    dot.classList.toggle("is-active", dotIndex === activeFaqIndex);
    dot.setAttribute("aria-current", dotIndex === activeFaqIndex ? "true" : "false");
  });

  if (!animate) requestAnimationFrame(() => cards.forEach((card) => card.classList.remove("is-instant")));
}

function closeNavigation() {
  header?.classList.remove("is-open");
  menuToggle?.setAttribute("aria-expanded", "false");
  menuToggle?.setAttribute("aria-label", "Open navigation");
  syncBodyLock();
}

document.querySelectorAll(".site-nav a").forEach((link) => {
  link.addEventListener("click", closeNavigation);
});

menuToggle?.addEventListener("click", () => {
  const isOpen = header.classList.toggle("is-open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
  syncBodyLock();
});

serviceCards.forEach((card) => {
  card.addEventListener("click", () => {
    serviceCards.forEach((c) => c.classList.remove("is-active"));
    card.classList.add("is-active");
    serviceCards.forEach((item) => item.setAttribute("aria-pressed", String(item === card)));
    renderServiceHighlight(card.dataset.serviceKey);
  });
});

renderServiceHighlight(document.querySelector(".service-card.is-active")?.dataset.serviceKey || "lead");

industryButtons.forEach((button) => {
  button.addEventListener("click", () => {
    industryButtons.forEach((item) => {
      item.classList.remove("is-active");
      item.setAttribute("aria-pressed", "false");
    });
    button.classList.add("is-active");
    button.setAttribute("aria-pressed", "true");
    renderIndustries(button.dataset.industry);
  });
});

processButtons.forEach((button) => {
  button.addEventListener("click", () => {
    renderStep(Number(button.dataset.step));
  });
});

if (processTrack && processSlides.length) {
  const processViewport = processTrack.parentElement;

  processViewport.addEventListener("wheel", (event) => {
    const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    if (!delta) return;

    const maxOffset = Math.max(0, processTrack.scrollWidth - processViewport.clientWidth);
    const isAtStart = processOffset <= 1 && delta < 0;
    const isAtEnd = processOffset >= maxOffset - 1 && delta > 0;
    if (isAtStart || isAtEnd) return;

    event.preventDefault();
    if (!processWheelEndTimer) processWheelStartStep = activeProcessStep;
    processWheelDirection = delta > 0 ? 1 : -1;
    processTrack.classList.add("is-wheel-scrolling");
    setProcessOffset(processOffset + delta * 1.35);

    window.clearTimeout(processWheelEndTimer);
    processWheelEndTimer = window.setTimeout(() => {
      processTrack.classList.remove("is-wheel-scrolling");
      const nextStep = activeProcessStep === processWheelStartStep
        ? Math.max(0, Math.min(processSlides.length - 1, processWheelStartStep + processWheelDirection))
        : activeProcessStep;
      processWheelEndTimer = undefined;
      renderStep(nextStep);
    }, 120);
  }, { passive: false });

  window.addEventListener("resize", () => {
    renderStep(activeProcessStep);
  });
}

if (faqList) {
  faqList.addEventListener("click", (event) => {
    const card = event.target.closest("[data-faq-card]");
    if (!card) return;
    setFaqCard(Number(card.dataset.faqIndex));
  });
}

faqPrev?.addEventListener("click", () => setFaqCard(activeFaqIndex - 1));
faqNext?.addEventListener("click", () => setFaqCard(activeFaqIndex + 1));
faqPagination?.addEventListener("click", (event) => {
  const dot = event.target.closest("[data-faq-dot]");
  if (dot) setFaqCard(Number(dot.dataset.faqDot));
});

if (leadgenTabs) {
  const tabButtons = leadgenTabs.querySelectorAll("[data-leadgen-tab]");
  const tabPanels = leadgenTabs.querySelectorAll("[data-leadgen-panel]");

  const setLeadgenTab = (key) => {
    tabButtons.forEach((button) => button.classList.toggle("is-active", button.dataset.leadgenTab === key));
    tabPanels.forEach((panel) => panel.classList.toggle("is-active", panel.dataset.leadgenPanel === key));
  };

  tabButtons.forEach((button) => {
    button.addEventListener("click", () => setLeadgenTab(button.dataset.leadgenTab));
  });
}

if (leadgenCalculator) {
  const contactsInput = leadgenCalculator.querySelector("[data-calc-contacts]");
  const responseInput = leadgenCalculator.querySelector("[data-calc-response]");
  const demoInput = leadgenCalculator.querySelector("[data-calc-demo]");
  const closeInput = leadgenCalculator.querySelector("[data-calc-close]");
  const dealInput = leadgenCalculator.querySelector("[data-calc-deal]");
  const costInput = leadgenCalculator.querySelector("[data-calc-cost]");
  const responsesOutput = leadgenCalculator.querySelector("[data-calc-responses]");
  const demosOutput = leadgenCalculator.querySelector("[data-calc-demos]");
  const customersOutput = leadgenCalculator.querySelector("[data-calc-customers]");
  const revenueOutput = leadgenCalculator.querySelector("[data-calc-revenue]");
  const roiOutput = leadgenCalculator.querySelector("[data-calc-roi]");
  const contactsDisplay = leadgenCalculator.querySelector('[data-calc-display="contacts"]');
  const responseDisplay = leadgenCalculator.querySelector('[data-calc-display="response"]');
  const demoDisplay = leadgenCalculator.querySelector('[data-calc-display="demo"]');
  const closeDisplay = leadgenCalculator.querySelector('[data-calc-display="close"]');
  const dealDisplay = leadgenCalculator.querySelector('[data-calc-display="deal"]');
  const costDisplay = leadgenCalculator.querySelector('[data-calc-display="cost"]');
  const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

  const readNumber = (input, fallback = 0) => {
    const value = Number.parseFloat(input?.value);
    return Number.isFinite(value) ? value : fallback;
  };

  const formatPercent = (value) => `${Number.isInteger(value) ? value.toFixed(0) : value.toFixed(1).replace(/\.0$/, "")}%`;

  const renderCalculator = () => {
    const contacts = readNumber(contactsInput, 0);
    const responseRate = readNumber(responseInput, 0) / 100;
    const demoRate = readNumber(demoInput, 0) / 100;
    const closeRate = readNumber(closeInput, 0) / 100;
    const dealValue = readNumber(dealInput, 0);
    const monthlyCost = readNumber(costInput, 0);

    const responses = contacts * responseRate;
    const demos = responses * demoRate;
    const customers = demos * closeRate;
    const revenue = customers * dealValue;
    const roi = monthlyCost > 0 ? ((revenue - monthlyCost) / monthlyCost) * 100 : null;

    if (contactsDisplay) contactsDisplay.textContent = Math.round(contacts).toString();
    if (responseDisplay) responseDisplay.textContent = formatPercent(responseRate * 100);
    if (demoDisplay) demoDisplay.textContent = formatPercent(demoRate * 100);
    if (closeDisplay) closeDisplay.textContent = formatPercent(closeRate * 100);
    if (dealDisplay) dealDisplay.textContent = currency.format(dealValue);
    if (costDisplay) costDisplay.textContent = currency.format(monthlyCost);
    if (responsesOutput) responsesOutput.textContent = Math.round(responses).toString();
    if (demosOutput) demosOutput.textContent = demos.toFixed(1).replace(/\.0$/, "");
    if (customersOutput) customersOutput.textContent = customers.toFixed(1).replace(/\.0$/, "");
    if (revenueOutput) revenueOutput.textContent = currency.format(revenue);
    if (roiOutput) roiOutput.textContent = roi === null ? "Not defined" : `${Math.round(roi)}%`;
  };

  [contactsInput, responseInput, demoInput, closeInput, dealInput, costInput].forEach((input) => {
    input?.addEventListener("input", renderCalculator);
  });

  renderCalculator();
}

function initSearchPanel() {
  const searchButtons = document.querySelectorAll(".search-button");
  if (!searchButtons.length) return;

  const panel = document.createElement("div");
  panel.className = "search-panel";
  panel.setAttribute("aria-hidden", "true");
  panel.innerHTML = `
    <div class="search-panel__box" role="dialog" aria-modal="true" aria-label="Site search">
      <div class="search-panel__top">
        <input type="search" placeholder="Search services, pricing, FAQ..." aria-label="Search query" />
        <button class="search-panel__close" type="button" aria-label="Close search">×</button>
      </div>
      <div class="search-panel__results"></div>
    </div>
  `;
  document.body.append(panel);

  const input = panel.querySelector("input");
  const results = panel.querySelector(".search-panel__results");
  const close = () => {
    panel.classList.remove("is-open");
    panel.setAttribute("aria-hidden", "true");
    syncBodyLock();
    if (lastSearchTrigger && typeof lastSearchTrigger.focus === "function") {
      lastSearchTrigger.focus();
    }
  };

  const handleKeydown = (event) => {
    if (event.key === "Escape") close();
  };

  const render = () => {
    const query = input.value.trim().toLowerCase();
    const matches = searchItems.filter((item) => {
      const haystack = `${item.title} ${item.description}`.toLowerCase();
      return !query || haystack.includes(query);
    }).slice(0, 6);
    results.innerHTML = matches.length
      ? matches.map((item) => `<a href="${item.url}">${item.title}<span>${item.description}</span></a>`).join("")
      : `<div class="search-panel__empty">No matches yet. Try “lead”, “CRM”, “pricing” or “FAQ”.</div>`;
  };

  searchButtons.forEach((button) => {
    button.addEventListener("click", () => {
      lastSearchTrigger = button;
      panel.classList.add("is-open");
      panel.setAttribute("aria-hidden", "false");
      render();
      input.focus();
      syncBodyLock();
    });
  });

  input.addEventListener("input", render);
  panel.querySelector(".search-panel__close").addEventListener("click", close);
  panel.addEventListener("click", (event) => {
    if (event.target === panel) close();
  });
  document.addEventListener("keydown", handleKeydown);
}

document.querySelectorAll("[data-open-modal]").forEach((button) => {
  button.addEventListener("click", () => {
    if (!modal) {
      window.location.href = new URL("index.html#contact", siteRootUrl).href;
      return;
    }
    lastModalTrigger = button;
    const context = button.dataset.enquiry || "";
    setEnquiryContext(context);
    closeNavigation();
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    syncBodyLock();
    const firstField = modal.querySelector("input, textarea");
    if (firstField) firstField.focus();
  });
});

document.querySelectorAll("[data-close-modal]").forEach((button) => {
  button.addEventListener("click", () => {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    syncBodyLock();
    if (lastModalTrigger && typeof lastModalTrigger.focus === "function") {
      lastModalTrigger.focus();
    }
  });
});

document.querySelectorAll("#lead-form, [data-inline-form]").forEach((formEl) => {
  const submit = formEl.querySelector('[type="submit"]');
  if (submit && !submit.querySelector("span")) submit.textContent = "Open Email Draft";
  formEl.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!formEl.reportValidity()) return;
    const data = new FormData(formEl);
    const body = [
      "Hello Ligeniqo,", "", "I’d like to discuss our growth.", "",
      ...["name", "email", "company", "phone", "service", "goal", "timing", "message"]
        .filter((key) => data.get(key))
        .map((key) => `${key.charAt(0).toUpperCase() + key.slice(1)}: ${data.get(key)}`),
    ].join("\n");
    const href = `mailto:info@ligeniqo.com?subject=${encodeURIComponent("Growth enquiry — " + (data.get("company") || data.get("name")))}&body=${encodeURIComponent(body)}`;
    let note = formEl.querySelector("[data-form-note]");
    if (!note) {
      note = document.createElement("p");
      note.className = "form-note";
      note.dataset.formNote = "";
      note.setAttribute("aria-live", "polite");
      formEl.append(note);
    }
    note.textContent = "Your enquiry is not sent yet. Send the draft in your email app. If it didn’t open, ";
    const retry = document.createElement("a");
    retry.href = href;
    retry.textContent = "open the email draft again";
    note.append(retry, " or use your webmail below. Your details are still here.");
    formEl.querySelector("[data-form-alternatives]")?.remove();
    const alternatives = document.createElement("div");
    alternatives.className = "form-alternatives";
    alternatives.dataset.formAlternatives = "";
    const subject = "Growth enquiry — " + (data.get("company") || data.get("name"));
    const urls = [
      ["Draft in Gmail", "https://mail.google.com/mail/?" + new URLSearchParams({ view: "cm", fs: "1", to: "info@ligeniqo.com", su: subject, body })],
      ["Draft in Outlook", "https://outlook.live.com/mail/0/deeplink/compose?" + new URLSearchParams({ to: "info@ligeniqo.com", subject, body })],
    ];
    urls.forEach(([label, url]) => {
      const link = document.createElement("a");
      link.href = url;
      link.textContent = label;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      alternatives.append(link);
    });
    note.after(alternatives);
    window.location.href = href;
  });
});

// Keep keyboard navigation within the active dialog.
document.addEventListener("keydown", (event) => {
  if (event.key !== "Tab") return;
  const active = document.querySelector(".modal.is-open, .home-service-modal.is-open, .case-modal.is-open");
  if (!active) return;
  const controls = [...active.querySelectorAll('button, a[href], input, textarea, select, [tabindex="0"]')]
    .filter((element) => !element.disabled && element.getClientRects().length);
  const first = controls[0];
  const last = controls[controls.length - 1];
  if (!first) return;
  if (event.shiftKey && (document.activeElement === first || !active.contains(document.activeElement))) {
    event.preventDefault(); last.focus();
  } else if (!event.shiftKey && (document.activeElement === last || !active.contains(document.activeElement))) {
    event.preventDefault(); first.focus();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (caseModal?.classList.contains("is-open")) {
    closeCaseModal();
  }
  if (serviceModal?.classList.contains("is-open")) {
    closeServiceModal();
  }
  if (modal?.classList.contains("is-open")) {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    syncBodyLock();
    if (lastModalTrigger && typeof lastModalTrigger.focus === "function") {
      lastModalTrigger.focus();
    }
  }
  if (header?.classList.contains("is-open")) {
    header.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
    menuToggle.focus();
    syncBodyLock();
  }
});

initSearchPanel();

if (industryList && industryImage && industryButtons.length) {
  renderIndustries("manufacturing");
}

if (processTrack && processSlides.length && processButtons.length) {
  renderStep(0);
}

if (faqList) {
  renderFaqs();
}

const revealBlocks = document.querySelectorAll("main > section, body > footer");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (revealBlocks.length) {
  revealBlocks.forEach((block) => block.classList.add("page-reveal"));

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealBlocks.forEach((block) => block.classList.add("is-revealed"));
  } else {
    document.documentElement.classList.add("reveal-motion-ready");

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.08,
        rootMargin: "0px 0px -7% 0px",
      },
    );

    revealBlocks.forEach((block) => revealObserver.observe(block));
  }
}

const motionBlocks = document.querySelectorAll(
  ".logo-intro, .hero, .partner-strip, .agency-story, .process, .team-band, .cases-showcase, .faq-deck-section",
);

if (motionBlocks.length) {
  motionBlocks.forEach((block) => block.classList.add("motion-managed"));

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    motionBlocks.forEach((block) => block.classList.add("is-motion-active"));
  } else {
    const motionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle("is-motion-active", entry.isIntersecting);
        });
      },
      { threshold: 0.01, rootMargin: "18% 0px 18% 0px" },
    );

    motionBlocks.forEach((block) => motionObserver.observe(block));
  }
}

/* ── Globe markets section ── */
(function initMarketsGlobe() {
  const el = document.getElementById("globe");
  const tooltip = document.getElementById("globe-tooltip");
  if (!el || typeof Globe === "undefined") return;

  const targetCountries = new Set([
    "United Arab Emirates",
    "United States of America",
    "Singapore",
    "United Kingdom",
    "Portugal",
    "France",
    "Kazakhstan",
    "Russia",
    "Germany",
    "Australia",
  ]);

  const countryNames = {
    "United Arab Emirates": "UAE",
    "United States of America": "United States",
    "Singapore": "Singapore",
    "United Kingdom": "United Kingdom",
    "Portugal": "Portugal",
    "France": "France",
    "Kazakhstan": "Kazakhstan",
    "Russia": "CIS",
    "Germany": "Germany",
    "Australia": "Australia",
  };

  const projects = {
    "United Arab Emirates": "Statum Capital, Oncount, RETAILHUB, CODEVELOPMENT, Nevestate, Organic Mix, InTone",
    "United States of America": "Duck Fund, Immtech, Kinestex, EYRENE, Simple and Clear",
    "Singapore": "KILDE, TOTACHI",
    "United Kingdom": "Dapio, KP Pay",
    "Portugal": "Cryptoindex, Fasqon",
    "France": "Greenlock, Saga Houses",
    "Russia": "TECHNAXIS, Onkostrahovanie",
    "Kazakhstan": "CHOICE",
    "Germany": "Silberpappel",
    "Australia": "Platinum Fund",
  };

  const marketDots = [
    { lat: 25.2048, lng: 55.2708, label: "UAE", projects: 7 },
    { lat: 1.3521, lng: 103.8198, label: "Singapore", projects: 2 },
    { lat: 51.5074, lng: -0.1278, label: "United Kingdom", projects: 2 },
    { lat: 40.7128, lng: -74.006, label: "United States", projects: 5 },
    { lat: 38.7223, lng: -9.1393, label: "Portugal", projects: 2 },
    { lat: 48.8566, lng: 2.3522, label: "France", projects: 2 },
    { lat: 43.222, lng: 76.8512, label: "Kazakhstan", projects: 1 },
    { lat: 55.7558, lng: 37.6173, label: "CIS", projects: 2 },
    { lat: 52.52, lng: 13.405, label: "Germany", projects: 1 },
    { lat: -33.8688, lng: 151.2093, label: "Australia", projects: 1 },
  ];

  const globe = Globe()(el)
    .globeImageUrl("//unpkg.com/three-globe/example/img/earth-night.jpg")
    .bumpImageUrl("//unpkg.com/three-globe/example/img/earth-topology.png")
    .backgroundImageUrl("//unpkg.com/three-globe/example/img/night-sky.png")
    .showGlobe(true)
    .showAtmosphere(true)
    .atmosphereColor("#0b0aa3")
    .atmosphereAltitude(0.18)
    .polygonCapColor((d) => {
      if (targetCountries.has(d.properties.name)) {
        return "rgba(2, 210, 254, 0.25)";
      }
      return "rgba(255, 255, 255, 0.02)";
    })
    .polygonSideColor(() => "rgba(2, 210, 254, 0.08)")
    .polygonStrokeColor((d) => {
      if (targetCountries.has(d.properties.name)) {
        return "rgba(2, 210, 254, 0.6)";
      }
      return "rgba(255, 255, 255, 0.04)";
    })
    .polygonLabel(
      (d) => {
        const name = countryNames[d.properties.name] || d.properties.name;
        const projs = projects[d.properties.name];
        if (!projs) return "";
        return `<div style="font-family:Lato,sans-serif;padding:8px 12px;background:rgba(255,255,255,0.95);border-radius:8px;box-shadow:0 4px 16px rgba(0,0,0,0.12);max-width:260px"><strong style="color:#0b0aa3">${name}</strong><br/><span style="font-size:12px;color:#425466;line-height:1.4">${projs}</span></div>`;
      }
    )
    .onPolygonHover((polygon) => {
      el.style.cursor = polygon && targetCountries.has(polygon?.properties?.name) ? "pointer" : "default";
    })
    .pointAltitude(0.08)
    .pointRadius(0.3)
    .pointColor(() => "#02d2fe")
    .pointsData(marketDots)
    .pointLabel(
      (d) => `<div style="font-family:Lato,sans-serif;padding:6px 10px;background:rgba(255,255,255,0.95);border-radius:6px;font-weight:700;font-size:13px;box-shadow:0 2px 10px rgba(0,0,0,0.12);color:#0b0aa3">${d.label} — ${d.projects} project${d.projects > 1 ? "s" : ""}</div>`
    );

  fetch("https://raw.githubusercontent.com/holtzy/D3-graph-gallery/master/DATA/world.geojson")
    .then((r) => r.json())
    .then((data) => {
      globe.polygonsData(data.features);
    });

  globe.pointOfView({ lat: 25, lng: 40, altitude: 2.0 }, 0);
  globe.controls().autoRotate = true;
  globe.controls().autoRotateSpeed = 0.25;
  globe.controls().enableZoom = false;
  globe.controls().enablePan = false;

  /* Card hover → fly to country */
  const cards = document.querySelectorAll(".market-card");
  const cardCoords = {
    ARE: { lat: 25, lng: 55 },
    USA: { lat: 39, lng: -98 },
    SGP: { lat: 1.35, lng: 103.8 },
    GBR: { lat: 54, lng: -2 },
    PRT: { lat: 39.5, lng: -8 },
    FRA: { lat: 46.5, lng: 2.5 },
    RUS: { lat: 60, lng: 40 },
    KAZ: { lat: 48, lng: 67 },
    DEU: { lat: 51, lng: 10 },
    AUS: { lat: -25, lng: 134 },
  };

  cards.forEach((card) => {
    card.addEventListener("mouseenter", () => {
      const code = card.dataset.country;
      const coords = cardCoords[code];
      if (coords) {
        globe.pointOfView({ lat: coords.lat, lng: coords.lng, altitude: 1.8 }, 700);
      }
    });
    card.addEventListener("mouseleave", () => {
      globe.pointOfView({ lat: 25, lng: 40, altitude: 2.0 }, 900);
    });
  });
})();

// Native FAQ answers remain available when JavaScript is disabled.
const answerGroups = [...document.querySelectorAll("[data-answer-group]")];
const answerFilters = [...document.querySelectorAll("[data-answer-filter]")];
answerFilters.forEach((button) => button.addEventListener("click", () => {
  const key = button.dataset.answerFilter;
  answerFilters.forEach((filter) => filter.setAttribute("aria-pressed", String(filter === button)));
  answerGroups.forEach((group) => { group.hidden = key !== "all" && group.dataset.answerGroup !== key; });
  const count = answerGroups.filter((group) => !group.hidden).reduce((total, group) => total + group.querySelectorAll("details").length, 0);
  document.querySelector("[data-answer-count]").textContent = `${count} questions`;
}));
const toggleAnswers = (open) => answerGroups.filter((group) => !group.hidden).forEach((group) => group.querySelectorAll("details").forEach((answer) => { answer.open = open; }));
document.querySelector("[data-answer-expand]")?.addEventListener("click", () => toggleAnswers(true));
document.querySelector("[data-answer-collapse]")?.addEventListener("click", () => toggleAnswers(false));
