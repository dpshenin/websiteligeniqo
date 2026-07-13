function syncSiteFooter() {
  const footer = document.querySelector("footer.footer");
  const scriptTag = [...document.scripts].find((script) => script.src.endsWith("/script.js"));

  if (!footer || !scriptTag) return;

  const scriptPath = scriptTag.getAttribute("src") || "";
  const depth = (scriptPath.match(/\.\.\//g) || []).length;
  const root = "../".repeat(depth);

  footer.innerHTML = `
    <div class="footer__grid">
      <div class="footer__brand">
        <img class="footer__logo" src="${root}assets/logo-footer.svg" alt="Ligeniqo" />
        <p>Growth systems for teams that need clearer positioning, stronger demand, and better commercial execution.</p>
      </div>
      <div class="footer__col">
        <h3>Services</h3>
        <a href="${root}services/lead-generation/index.html">GTM Engineering</a>
        <a href="${root}services/copywriting/index.html">Copywriting</a>
        <a href="${root}services/influencer-marketing-services/index.html">Creator &amp; Influencer Marketing</a>
      </div>
      <div class="footer__col">
        <h3>Company</h3>
        <a href="${root}about/index.html">About us</a>
        <a href="${root}pricing/index.html">Pricing</a>
        <a href="${root}faq/index.html">FAQ</a>
        <a href="${root}roi-calculator/index.html?budget=5000&amp;meetings=15&amp;conversion=20&amp;value=7000&amp;metric=ltv">ROI Calculator</a>
      </div>
      <div class="footer__col">
        <h3>Call Us</h3>
        <a href="mailto:info@ligeniqo.com">info@ligeniqo.com</a>
        <a href="tel:+19294565579">+ 1 929 456 55 79</a>
        <button class="btn btn--primary" type="button" data-open-modal>Book a Call</button>
      </div>
    </div>
    <div class="footer__bottom" id="privacy">
      <span>2024 Ligeniqo, All Rights Reserved</span>
      <a href="#privacy">Privacy Policy</a>
    </div>
    <div class="footer__strip"></div>`;
}

syncSiteFooter();

const industries = {
  manufacturing: {
    image: "assets/industry-manufacturing.png",
    alt: "B2B services and suppliers collage",
    markets: ["Professional Services", "B2B Suppliers", "Industrial Distributors", "Commercial Service Providers"],
  },
  technology: {
    image: "assets/industry-technology.png",
    alt: "Technology and Innovation collage",
    markets: ["B2B SaaS", "Cloud and Cybersecurity", "AI Companies", "Technology Platforms", "New Market Entrants"],
  },
  finance: {
    image: "assets/industry-finance.png",
    alt: "Fintech and wealth technology collage",
    markets: ["Fintech", "Wealth Technology", "Financial Services", "Investment Platforms"],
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
    copy: "Strategically attracting your ideal customer using LinkedIn, Email, WhatsApp, Facebook and other channels. LeadGen includes curated databases, automated campaigns, and CRM integrations for seamless lead management.",
    points: ["Curated databases", "Automated outbound campaigns", "CRM-connected lead management"],
  },
  demand: {
    badge: "Pipeline awareness",
    title: "Demand Generation",
    copy: "A set of marketing strategies designed to create awareness, interest, and demand through content marketing, SEO, paid media, and audience engagement.",
    points: ["Content and SEO", "Paid advertising", "Awareness-to-demand strategy"],
  },
  consulting: {
    badge: "Strategy support",
    title: "Consultancy and Training",
    copy: "Empowering businesses with knowledge, strategy, and operating systems needed to navigate challenges, grow sustainably, and compete more efficiently.",
    points: ["Market and competitor analysis", "Go-to-market planning", "Team training"],
  },
  automation: {
    badge: "Systems",
    title: "Marketing Automation",
    copy: "Using software platforms to build omnichannel systems, automate repetitive workflows, set up dashboards, and track customer behavior.",
    points: ["CRM setup", "Dashboards", "Omnichannel workflows"],
  },
  brand: {
    badge: "Identity",
    title: "Brand Developing",
    copy: "Creating and nurturing a brand identity, from brandbook to PR, to establish a strong and distinctive presence in the specified market.",
    points: ["Brandbook and guidelines", "Rebranding", "Landing pages"],
  },
  influencer: {
    badge: "Market entry",
    title: "Creator & Influencer Marketing",
    copy: "A creator-led growth system for entering new markets with local relevance, trusted distribution, and measurable conversion goals.",
    points: ["Creator qualification", "Localized campaigns", "Measurement and amplification"],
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
    kicker: "Creator & influencer marketing",
    title: "Where Service Meets Excellence.",
    copy: "Let us help you.",
    image: "/assets/recommendation-card.svg",
    alt: "Creator and influencer marketing illustration",
  },
};

const faqCategories = [
  {
    id: "faq-choosing",
    label: "Choosing a Growth System",
    items: [
      { question: "Which Ligeniqo Growth System should we choose?", answer: "Start with the constraint currently limiting growth. GTM Engineering is designed for qualified pipeline, Copywriting for positioning and demand, and Creator & Influencer Marketing for entering new markets through trusted local distribution. When several constraints are connected, we can combine the relevant services into one Connected Growth Program." },
      { question: "Can we start with one service?", answer: "Yes. Each Growth System can operate independently. We normally recommend starting with the most important commercial constraint and expanding only when another capability becomes necessary." },
      { question: "Can the Growth Systems work together?", answer: "Yes. Positioning, creator-led demand, outbound, qualification, and reporting can be coordinated under one operating model with shared commercial metrics and ownership." },
      { question: "How do you recommend the right starting point?", answer: "We review your market, offer, audience, current acquisition process, available resources, and commercial goal. We then recommend the smallest practical system that can test the most important growth hypothesis." },
      { question: "What is a Connected Growth Program?", answer: "A Connected Growth Program combines the relevant Ligeniqo systems under one commercial goal. For example, a company may need clearer positioning, trusted market-entry distribution, and outbound execution to work together rather than through separate vendors." },
    ],
  },
  {
    id: "faq-engagement",
    label: "Engagement & Delivery",
    items: [
      { question: "What happens before a project starts?", answer: "We begin with a discovery and strategy session. Together, we define the main growth constraint, target audience, commercial goal, existing resources, responsibilities, deliverables, timeline, and measurement model." },
      { question: "What does a typical engagement include?", answer: "The scope depends on the selected Growth System. An engagement may include research, positioning, data preparation, content, creator sourcing, outreach infrastructure, campaign execution, qualification, CRM workflows, and reporting. The exact deliverables are documented before work begins." },
      { question: "Who will work on our project?", answer: "The delivery team is assembled around the required market, channel, and commercial problem. Strategy, execution, and reporting remain close to the specialists responsible for the work." },
      { question: "How do we communicate during the engagement?", answer: "Every engagement has defined owners, an agreed communication rhythm, a shared workspace, and structured reporting. The exact process depends on the scope and the client’s internal workflow." },
      { question: "Can you work with our internal team?", answer: "Yes. Ligeniqo can work alongside internal marketing, sales, operations, product, and leadership teams. Responsibilities and approval processes are agreed before execution begins." },
    ],
  },
  {
    id: "faq-pricing",
    label: "Pricing & Contracts",
    items: [
      { question: "How are your services priced?", answer: "Pricing depends on the selected Growth System, scope, market complexity, channel mix, data requirements, and level of execution ownership. We scope the work before it starts so the deliverables and commercial terms are clear." },
      { question: "Do you work on retainers or fixed scopes?", answer: "We use the commercial structure that best matches the work. Some engagements are defined as a fixed diagnostic or launch scope, while ongoing execution is usually scoped as a managed partnership." },
      { question: "What is included in the price?", answer: "The price covers the deliverables, workflow, reporting, and responsibility defined in the proposal. Any dependencies, client-side inputs, or external media costs are identified during scoping." },
      { question: "Do you require long-term contracts?", answer: "Not by default. The contract length depends on the selected system and the type of work being delivered. We agree the minimum practical commitment needed to complete the scope responsibly." },
    ],
  },
  {
    id: "faq-results",
    label: "Results & Measurement",
    items: [
      { question: "What results can you guarantee?", answer: "We do not guarantee revenue, meetings, or other business outcomes. We do define the system, execute the work, and measure the outputs and conversion signals that are under shared control." },
      { question: "How do you measure performance?", answer: "Measurement depends on the Growth System and the commercial objective. Common metrics include qualified meetings, opportunities created, pipeline influenced, registrations, activated users, and content-assisted demand signals." },
      { question: "How soon should we expect to see signal?", answer: "The timing depends on the market, channel, and offer maturity. Some systems produce early process signals quickly, while commercial outcomes require enough volume for meaningful measurement." },
    ],
  },
  {
    id: "faq-markets",
    label: "Markets & Capabilities",
    items: [
      { question: "Which markets can you support?", answer: "Ligeniqo works with international B2B teams and adapts the approach by market context, audience behavior, language, and buying environment. We confirm scope during discovery." },
      { question: "Which channels do you work across?", answer: "Depending on the selected Growth System, we can work across outbound, content, creator-led distribution, paid amplification, CRM workflows, and related commercial touchpoints." },
      { question: "Can you support multi-market or multilingual work?", answer: "Yes. Multi-market and multilingual work is possible when the strategy, assets, and reporting model are agreed in advance." },
    ],
  },
  {
    id: "faq-working",
    label: "Working With Ligeniqo",
    items: [
      { question: "What is the first next step?", answer: "The best first step is the Growth System recommendation flow or a strategy call. We use that conversation to identify the main growth constraint and suggest the smallest practical system." },
      { question: "Do you replace our team or work alongside it?", answer: "Usually we work alongside internal teams. In some cases we own a specific system end-to-end, but responsibilities are always agreed before delivery starts." },
      { question: "What do you need from us to begin?", answer: "We usually need the commercial objective, target market, current offer, existing tools, and any constraints on timing, approvals, or internal ownership." },
    ],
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
const processPrev = document.querySelector("[data-process-prev]");
const processNext = document.querySelector("[data-process-next]");
const faqList = document.querySelector("[data-faq]");
const faqGroups = document.querySelector("[data-faq-groups]");
const faqTabs = document.querySelector("[data-faq-tabs]");
const faqCount = document.querySelector("[data-faq-count]");
const faqResults = document.querySelector("[data-faq-results]");
const faqExpandAll = document.querySelector("[data-faq-expand-all]");
const faqCollapseAll = document.querySelector("[data-faq-collapse-all]");
const leadgenTabs = document.querySelector("[data-leadgen-tabs]");
const leadgenCalculator = document.querySelector("[data-leadgen-calculator]");
const modal = document.querySelector("[data-modal]");
const form = document.querySelector("#lead-form");
let activeProcessStep = 0;
let processAutoTimer = null;
const processIsInfinite = Boolean(processTrack?.dataset.processInfinite !== undefined);
let lastModalTrigger = null;
let lastSearchTrigger = null;

function syncBodyLock() {
  document.body.classList.toggle(
    "is-locked",
    Boolean(document.querySelector(".modal.is-open, .search-panel.is-open, .site-header.is-open")),
  );
}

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
  { title: "Copywriting", url: "/services/copywriting/", description: "Positioning, founder-led writing, sales copy, and content systems." },
  { title: "Creator & Influencer Marketing", url: "/services/influencer-marketing-services/", description: "Creator-led market entry, local relevance, and international demand." },
  { title: "Consultancy and Training", url: "/services/consultancy-and-training/", description: "Market analysis, audits, go-to-market strategy and team training." },
  { title: "Marketing Automation", url: "/services/marketing-automation/", description: "CRM setup, dashboards and omnichannel systems." },
  { title: "Brand Developing", url: "/services/brand-developing/", description: "Brandbook, rebranding, SEO, landing pages and websites." },
  { title: "Growth Systems", url: "/services/", description: "GTM Engineering, Copywriting, Creator & Influencer Marketing, and Connected Growth Program." },
  { title: "About Ligeniqo", url: "/about/", description: "Company, values, team and achievements." },
  { title: "Pricing", url: "/#pricing", description: "Flexible pricing by scope and growth goals." },
  { title: "FAQ", url: "faq/index.html", description: "Common questions about services and process." },
];

function trackGrowthEvent(name, detail = {}) {
  if (!name) return;
  const payload = { event: name, ...detail };
  if (Array.isArray(window.dataLayer)) window.dataLayer.push(payload);
  if (typeof window.gtag === "function") window.gtag("event", name, detail);
}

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
  if (processIsInfinite) return;
  activeProcessStep = (index + processSlides.length) % processSlides.length;
  processButtons.forEach((button) => {
    button.classList.toggle("is-active", Number(button.dataset.step) === activeProcessStep);
  });
  if (processTrack && processSlides[activeProcessStep]) {
    processTrack.style.transform = `translateX(-${processSlides[activeProcessStep].offsetLeft}px)`;
  }
}

function stopProcessAutoRotate() {
  if (!processAutoTimer) return;
  clearInterval(processAutoTimer);
  processAutoTimer = null;
}

function startProcessAutoRotate() {
  if (processIsInfinite) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  stopProcessAutoRotate();
  processAutoTimer = window.setInterval(() => {
    renderStep(activeProcessStep + 1);
  }, 3600);
}

function restartProcessAutoRotate() {
  stopProcessAutoRotate();
  startProcessAutoRotate();
}

function renderFaqs() {
  if (!faqGroups || !faqTabs) return;

  const visualByQuestion = {
    "Which Ligeniqo Growth System should we choose?": [
      ["Constraint", "What is slowing growth?"],
      ["System", "Pick the smallest useful intervention"],
      ["Signal", "Measure whether the constraint moves"],
    ],
    "How do you recommend the right starting point?": [
      ["01", "Market + offer"],
      ["02", "Audience + resources"],
      ["03", "Growth hypothesis"],
      ["04", "Practical starting system"],
    ],
    "Can we start with one service?": [
      ["Start", "Choose one constraint"],
      ["Test", "Run the first system"],
      ["Expand", "Add only when needed"],
    ],
    "Can the Growth Systems work together?": [
      ["Position", "Clarify the story"],
      ["Distribute", "Reach the right market"],
      ["Convert", "Qualify and report"],
    ],
    "What happens before a project starts?": [
      ["Discover", "Find the constraint"],
      ["Define", "Agree scope and owners"],
      ["Design", "Set timeline and metrics"],
      ["Launch", "Start the first cycle"],
    ],
    "What does a typical engagement include?": [
      ["Research", "Inputs and context"],
      ["Build", "Assets and infrastructure"],
      ["Run", "Campaign or workflow"],
      ["Learn", "Reporting and next move"],
    ],
    "How do we communicate during the engagement?": [
      ["Owners", "Clear responsibility"],
      ["Rhythm", "Agreed check-ins"],
      ["Workspace", "Shared visibility"],
      ["Report", "Structured decisions"],
    ],
    "How are your services priced?": [
      ["Scope", "System and complexity"],
      ["Deliver", "Work and ownership"],
      ["Agree", "Clear proposal"],
    ],
    "How do you measure performance?": [
      ["Activity", "What shipped?"],
      ["Signal", "What changed?"],
      ["Conversion", "What progressed?"],
      ["Decision", "What do we do next?"],
    ],
    "What is the first next step?": [
      ["Talk", "Share the context"],
      ["Diagnose", "Identify the constraint"],
      ["Recommend", "Choose a starting system"],
    ],
  };

  const renderAnswer = (faq) => {
    const steps = visualByQuestion[faq.question];
    if (!steps) return `<p>${faq.answer}</p>`;
    return `
      <p class="faq-answer__summary">${faq.answer}</p>
      <div class="faq-diagram" aria-label="Visual explanation">
        ${steps.map(([label, text], index) => `
          <div class="faq-diagram__step">
            <span class="faq-diagram__index">${label}</span>
            <strong>${text}</strong>
          </div>
          ${index < steps.length - 1 ? '<span class="faq-diagram__connector" aria-hidden="true">→</span>' : ''}
        `).join("")}
      </div>
    `;
  };

  const totalQuestions = faqCategories.reduce((sum, category) => sum + category.items.length, 0);
  if (faqCount) faqCount.textContent = `${totalQuestions} questions`;

  const tabButtons = [
    { id: "all", label: "All" },
    ...faqCategories.map((category) => ({ id: category.id, label: category.label })),
  ];

  faqTabs.innerHTML = tabButtons
    .map((tab, index) => `
      <button class="faq-tab ${index === 0 ? "is-active" : ""}" type="button" data-faq-tab="${tab.id}" aria-pressed="${index === 0 ? "true" : "false"}">${tab.label}</button>
    `)
    .join("");

  faqGroups.innerHTML = faqCategories
    .map((category, categoryIndex) => `
      <section class="faq-group ${categoryIndex === 0 ? "is-visible" : ""}" id="${category.id}" data-faq-group="${category.id}">
        <div class="faq-group__heading">
          <h3>${category.label}</h3>
          <span>${category.items.length} questions</span>
        </div>
        <div class="faq-list">
          ${category.items
            .map(
              (faq, index) => `
                <article class="faq-item ${categoryIndex === 0 && index === 0 ? "is-open" : ""}">
                  <button class="faq-question" type="button" aria-expanded="${categoryIndex === 0 && index === 0 ? "true" : "false"}">
                    <span>${faq.question}</span>
                    <span aria-hidden="true">${categoryIndex === 0 && index === 0 ? "−" : "+"}</span>
                  </button>
                  <div class="faq-answer">${renderAnswer(faq)}</div>
                </article>
              `,
            )
            .join("")}
        </div>
      </section>
    `)
    .join("");

  if (faqResults) faqResults.textContent = "Showing all categories";

  faqTabs.addEventListener("click", (event) => {
    const tab = event.target.closest("[data-faq-tab]");
    if (!tab) return;
    const activeId = tab.dataset.faqTab;
    const showAll = activeId === "all";

    faqTabs.querySelectorAll("[data-faq-tab]").forEach((button) => {
      const pressed = button === tab;
      button.classList.toggle("is-active", pressed);
      button.setAttribute("aria-pressed", String(pressed));
    });

    faqGroups.querySelectorAll("[data-faq-group]").forEach((group) => {
      const visible = showAll || group.dataset.faqGroup === activeId;
      group.classList.toggle("is-visible", visible);
    });

    if (faqResults) {
      faqResults.textContent = showAll
        ? "Showing all categories"
        : `Showing ${tab.textContent?.trim() || "selected category"}`;
    }
  });

  faqGroups.addEventListener("click", (event) => {
    const question = event.target.closest(".faq-question");
    if (!question) return;
    const item = question.closest(".faq-item");
    const isOpen = item.classList.toggle("is-open");
    question.setAttribute("aria-expanded", String(isOpen));
    question.querySelector("[aria-hidden='true']").textContent = isOpen ? "−" : "+";
  });

  const setAllOpen = (open) => {
    faqGroups.querySelectorAll(".faq-item").forEach((item) => {
      item.classList.toggle("is-open", open);
      const button = item.querySelector(".faq-question");
      const marker = item.querySelector("[aria-hidden='true']");
      if (button) button.setAttribute("aria-expanded", String(open));
      if (marker) marker.textContent = open ? "−" : "+";
    });
  };

  faqExpandAll?.addEventListener("click", () => setAllOpen(true));
  faqCollapseAll?.addEventListener("click", () => setAllOpen(false));
}

menuToggle.addEventListener("click", () => {
  const isOpen = header.classList.toggle("is-open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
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
    industryButtons.forEach((item) => item.classList.remove("is-active"));
    button.classList.add("is-active");
    renderIndustries(button.dataset.industry);
  });
});

processButtons.forEach((button) => {
  button.addEventListener("click", () => {
    renderStep(Number(button.dataset.step));
    restartProcessAutoRotate();
  });
});

if (processPrev && processNext) {
  processPrev.addEventListener("click", () => {
    if (processIsInfinite) return;
    renderStep(activeProcessStep - 1);
    restartProcessAutoRotate();
  });

  processNext.addEventListener("click", () => {
    if (processIsInfinite) return;
    renderStep(activeProcessStep + 1);
    restartProcessAutoRotate();
  });

  window.addEventListener("resize", () => {
    renderStep(activeProcessStep);
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopProcessAutoRotate();
    } else {
      startProcessAutoRotate();
    }
  });
}

if (faqList) {
  faqList.addEventListener("click", (event) => {
    const question = event.target.closest(".faq-question");
    if (!question) return;
    const item = question.closest(".faq-item");
    const wasOpen = item.classList.contains("is-open");
    document.querySelectorAll(".faq-item").forEach((faq) => {
      faq.classList.remove("is-open");
      const marker = faq.querySelector(".faq-question span:last-child");
      if (marker) marker.textContent = "+";
    });
    if (!wasOpen) {
      item.classList.add("is-open");
      const marker = question.querySelector("span:last-child");
      if (marker) marker.textContent = "−";
    }
  });
}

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
    const roi = monthlyCost > 0 ? ((revenue - monthlyCost) / monthlyCost) * 100 : 0;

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
    if (roiOutput) roiOutput.textContent = `${Math.round(roi)}%`;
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

function openLeadModal(trigger = null) {
  if (!modal) return;
  lastModalTrigger = trigger;
  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
  syncBodyLock();
  const firstField = modal.querySelector("input, textarea, button");
  if (firstField) firstField.focus();
}

function closeLeadModal() {
  if (!modal) return;
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
  syncBodyLock();
  if (lastModalTrigger && typeof lastModalTrigger.focus === "function") {
    lastModalTrigger.focus();
  }
}

function initGrowthDiagnostic() {
  const diagnostic = document.querySelector("[data-growth-diagnostic]");
  const result = document.querySelector("[data-growth-diagnostic-result]");
  if (!diagnostic || !result) return;

  const recommendations = {
    pipeline: {
      title: "GTM Engineering recommended",
      label: "GTM Engineering",
      url: "/services/lead-generation/",
      reason: "Your answers point to pipeline quality, outbound infrastructure, and conversion reporting as the first constraint to solve.",
    },
    demand: {
      title: "Copywriting recommended",
      label: "Copywriting",
      url: "/services/copywriting/",
      reason: "Your answers point to positioning, authority, and a reusable commercial narrative as the work that should come before more outreach.",
    },
    audience: {
      title: "Creator & Influencer Marketing recommended",
      label: "Creator & Influencer Marketing",
      url: "/services/influencer-marketing-services/",
      reason: "Your answers point to local relevance, trusted distribution, and market-entry demand as the highest-leverage constraint.",
    },
    connected: {
      title: "Connected Growth Program recommended",
      label: "Connected Growth Program",
      url: "#contact",
      reason: "Your answers suggest that positioning, creator-led demand, and outbound execution need to operate under shared metrics and ownership.",
    },
  };

  const score = (values) => {
    const scores = { pipeline: 0, demand: 0, audience: 0, connected: 0 };
    ["constraint", "goal"].forEach((key) => {
      const value = values.get(key);
      if (scores[value] !== undefined) scores[value] += key === "constraint" ? 3 : 2;
    });

    const company = values.get("company");
    if (["fintech", "marketplace", "consumer"].includes(company)) scores.audience += 1;
    if (["saas", "services"].includes(company)) scores.pipeline += 1;
    if (["saas", "services", "other"].includes(company)) scores.demand += 1;

    const stage = values.get("stage");
    if (["none", "inconsistent"].includes(stage)) scores.pipeline += 1;
    if (stage === "experiments") scores.demand += 1;
    if (stage === "scale") scores.connected += 1;

    return Object.entries(scores).sort((a, b) => b[1] - a[1])[0][0];
  };

  diagnostic.addEventListener(
    "change",
    () => trackGrowthEvent("diagnostic_started"),
    { once: true },
  );

  diagnostic.addEventListener("submit", (event) => {
    event.preventDefault();
    const values = new FormData(diagnostic);
    const key = score(values);
    const nextStep = values.get("nextStep");
    const recommendation = recommendations[key] || recommendations.pipeline;
    const primaryAction = nextStep === "call" || key === "connected"
      ? `<button class="btn btn--primary" type="button" data-result-open-modal>Book a strategy call</button>`
      : `<a class="btn btn--primary" href="${recommendation.url}">Explore ${recommendation.label}</a>`;
    const secondaryAction = key === "connected"
      ? `<a class="growth-text-link" href="#growth-bottleneck">Compare growth systems <span aria-hidden="true">↗</span></a>`
      : nextStep === "show"
        ? `<button class="growth-text-link" type="button" data-result-open-modal>Talk to our team <span aria-hidden="true">↗</span></button>`
        : `<a class="growth-text-link" href="${recommendation.url}">View the service page <span aria-hidden="true">↗</span></a>`;

    result.hidden = false;
    result.innerHTML = `
      <h3>${recommendation.title}</h3>
      <p>${recommendation.reason}</p>
      <p>This recommendation is a starting point for the commercial conversation, not a complete business assessment.</p>
      <div class="growth-diagnostic__actions">${primaryAction}${secondaryAction}</div>
    `;
    result.querySelectorAll("[data-result-open-modal]").forEach((button) => {
      button.addEventListener("click", () => {
        trackGrowthEvent("recommendation_cta_click", { recommended_system: recommendation.label, action: "book_call" });
        openLeadModal(button);
      });
    });
    result.scrollIntoView({ block: "nearest", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    trackGrowthEvent("diagnostic_completed", { recommended_system: recommendation.label });
  });
}

document.addEventListener("click", (event) => {
  const tracked = event.target.closest("[data-growth-track]");
  if (!tracked) return;
  trackGrowthEvent(tracked.dataset.growthTrack, {
    label: tracked.textContent.trim().replace(/\s+/g, " "),
    growth_system: tracked.dataset.growthSystem || undefined,
  });
});

document.querySelectorAll("[data-open-modal]").forEach((button) => {
  button.addEventListener("click", () => {
    openLeadModal(button);
  });
});

document.querySelectorAll("[data-close-modal]").forEach((button) => {
  button.addEventListener("click", () => {
    closeLeadModal();
  });
});

document.querySelectorAll("form").forEach((formEl) => {
  formEl.addEventListener("submit", (event) => {
    if (formEl.matches("[data-growth-diagnostic]")) return;
    let note = formEl.querySelector("[data-form-note]");
    event.preventDefault();
    if (!note) {
      note = document.createElement("p");
      note.className = "form-note";
      note.dataset.formNote = "";
      formEl.append(note);
    }
    note.textContent = "Thanks. We will get back to you shortly.";
    formEl.reset();
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (modal?.classList.contains("is-open")) {
    closeLeadModal();
  }
  if (header?.classList.contains("is-open")) {
    header.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.focus();
    syncBodyLock();
  }
});

initSearchPanel();
initGrowthDiagnostic();

if (industryList && industryImage && industryButtons.length) {
  renderIndustries("finance");
}

if (processTrack && processSlides.length) {
  if (!processIsInfinite) renderStep(0);
  startProcessAutoRotate();
}

if (faqList) {
  renderFaqs();
}

(function initGtmPage() {
  const calculator = document.querySelector("[data-gtm-calculator]");
  const faq = document.querySelector("[data-gtm-faq]");

  if (faq) {
    faq.addEventListener("click", (event) => {
      const button = event.target.closest("button[aria-controls]");
      if (!button) return;
      const panel = document.getElementById(button.getAttribute("aria-controls"));
      const isOpen = button.getAttribute("aria-expanded") === "true";

      faq.querySelectorAll("button[aria-controls]").forEach((item) => {
        const itemPanel = document.getElementById(item.getAttribute("aria-controls"));
        item.setAttribute("aria-expanded", "false");
        if (itemPanel) itemPanel.hidden = true;
      });

      button.setAttribute("aria-expanded", String(!isOpen));
      if (panel) panel.hidden = isOpen;
    });
  }

  if (!calculator) return;

  const presets = {
    conservative: {
      contacts: 1500,
      positiveRate: 2.2,
      meetingRate: 18,
      closeRate: 14,
      dealValue: 12000,
      investment: 8500,
    },
    base: {
      contacts: 2000,
      positiveRate: 3,
      meetingRate: 22,
      closeRate: 20,
      dealValue: 15000,
      investment: 9000,
    },
    strong: {
      contacts: 3000,
      positiveRate: 4.2,
      meetingRate: 28,
      closeRate: 24,
      dealValue: 22000,
      investment: 12000,
    },
  };

  const inputs = Object.fromEntries(
    Array.from(calculator.querySelectorAll("[data-gtm-input]")).map((input) => [input.dataset.gtmInput, input]),
  );
  const displays = Object.fromEntries(
    Array.from(calculator.querySelectorAll("[data-gtm-display]")).map((item) => [item.dataset.gtmDisplay, item]),
  );
  const outputs = Object.fromEntries(
    Array.from(calculator.querySelectorAll("[data-gtm-output]")).map((item) => [item.dataset.gtmOutput, item]),
  );
  const formula = calculator.querySelector("[data-gtm-formula]");
  const context = calculator.querySelector("[data-gtm-context]");
  const presetButtons = calculator.querySelectorAll("[data-gtm-preset]");
  const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
  const number = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });

  const read = (key) => {
    const input = inputs[key];
    const value = Number.parseFloat(input?.value);
    return Number.isFinite(value) && value >= 0 ? value : 0;
  };

  const renderPercent = (value) => `${Number.isInteger(value) ? value.toFixed(0) : value.toFixed(1).replace(/\.0$/, "")}%`;

  const setDisplay = (key, value) => {
    if (displays[key]) displays[key].textContent = value;
  };

  const setOutput = (key, value) => {
    if (outputs[key]) outputs[key].textContent = value;
  };

  const render = () => {
    const contacts = read("contacts");
    const positiveRate = read("positiveRate");
    const meetingRate = read("meetingRate");
    const closeRate = read("closeRate");
    const dealValue = read("dealValue");
    const investment = read("investment");

    const positiveResponses = contacts * (positiveRate / 100);
    const qualifiedMeetings = positiveResponses * (meetingRate / 100);
    const customers = qualifiedMeetings * (closeRate / 100);
    const pipelineValue = qualifiedMeetings * dealValue;
    const closedRevenue = customers * dealValue;
    const breakevenCustomers = dealValue > 0 ? investment / dealValue : 0;
    const projectedReturn = investment > 0 ? ((closedRevenue - investment) / investment) * 100 : 0;
    const monthsCovered = investment > 0 ? dealValue / investment : 0;

    setDisplay("contacts", number.format(contacts));
    setDisplay("positiveRate", renderPercent(positiveRate));
    setDisplay("meetingRate", renderPercent(meetingRate));
    setDisplay("closeRate", renderPercent(closeRate));
    setDisplay("dealValue", currency.format(dealValue));
    setDisplay("investment", currency.format(investment));

    setOutput("positiveResponses", number.format(positiveResponses));
    setOutput("qualifiedMeetings", number.format(qualifiedMeetings));
    setOutput("customers", number.format(customers));
    setOutput("pipeline", currency.format(pipelineValue));
    setOutput("closedRevenue", currency.format(closedRevenue));
    setOutput("breakeven", number.format(breakevenCustomers));
    setOutput("return", `${Math.round(projectedReturn)}%`);

    if (formula) {
      formula.textContent = `${number.format(contacts)} contacts × ${renderPercent(positiveRate)} positive response rate × ${renderPercent(meetingRate)} meeting rate × ${renderPercent(closeRate)} close rate × ${currency.format(dealValue)} average deal value`;
    }

    if (context) {
      context.textContent = `At these assumptions, one closed customer covers approximately ${number.format(monthsCovered)} months of GTM investment.`;
    }
  };

  presetButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const preset = presets[button.dataset.gtmPreset];
      if (!preset) return;
      Object.entries(preset).forEach(([key, value]) => {
        if (inputs[key]) inputs[key].value = value;
      });
      presetButtons.forEach((item) => item.classList.toggle("is-active", item === button));
      render();
    });
  });

  Object.values(inputs).forEach((input) => input.addEventListener("input", render));
  render();
})();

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
