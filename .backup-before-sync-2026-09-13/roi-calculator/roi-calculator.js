const METRIC_CONFIG = {
  monthly: {
    label: "Average monthly revenue per customer, $",
    revenueTitle: "Potential monthly revenue",
    roiTitle: "Projected monthly ROI",
    summaryValueLabel: "of value",
  },
  year: {
    label: "First-year revenue per customer, $",
    revenueTitle: "Potential first-year revenue",
    roiTitle: "Projected first-year ROI",
    summaryValueLabel: "for the year",
  },
  ltv: {
    label: "Customer LTV, $",
    revenueTitle: "Potential LTV revenue",
    roiTitle: "Projected ROI by LTV",
    summaryValueLabel: "of value",
  },
};

const DEFAULT_STATE = {
  budget: 5000,
  meetings: 15,
  conversion: 20,
  metric: "ltv",
  value: 7000,
  targetCac: null,
};

const money0 = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const money2 = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

const integer = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 0,
});

const decimal1 = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 1,
});

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function isFiniteNumber(value) {
  return Number.isFinite(value) && !Number.isNaN(value);
}

function normalizeMetric(metric) {
  return Object.prototype.hasOwnProperty.call(METRIC_CONFIG, metric) ? metric : DEFAULT_STATE.metric;
}

export function parseRoiStateFromSearch(search) {
  const params = new URLSearchParams(search || "");
  const parsed = { ...DEFAULT_STATE };

  const readNumber = (key, min, max, fallback) => {
    const raw = params.get(key);
    if (raw === null || raw === "") return fallback;
    const value = Number(raw);
    if (!isFiniteNumber(value)) return fallback;
    return clamp(value, min, max);
  };

  parsed.budget = readNumber("budget", 1000, 50000, DEFAULT_STATE.budget);
  parsed.meetings = readNumber("meetings", 1, 100, DEFAULT_STATE.meetings);
  parsed.conversion = readNumber("conversion", 1, 70, DEFAULT_STATE.conversion);
  parsed.metric = normalizeMetric(params.get("metric") || DEFAULT_STATE.metric);
  parsed.value = readNumber("value", 500, 100000, DEFAULT_STATE.value);

  const target = params.get("targetCac");
  if (target !== null && target !== "") {
    const targetValue = Number(target);
    if (isFiniteNumber(targetValue) && targetValue >= 0) {
      parsed.targetCac = clamp(targetValue, 0, 1000000);
    }
  }

  return parsed;
}

export function computeRoiResults(state) {
  const budget = isFiniteNumber(state.budget) ? Math.max(0, state.budget) : 0;
  const meetings = isFiniteNumber(state.meetings) ? Math.max(0, state.meetings) : 0;
  const conversionPercent = isFiniteNumber(state.conversion) ? Math.max(0, state.conversion) : 0;
  const metric = normalizeMetric(state.metric);
  const value = isFiniteNumber(state.value) ? Math.max(0, state.value) : 0;
  const targetCac = isFiniteNumber(state.targetCac) && state.targetCac !== null ? Math.max(0, state.targetCac) : null;
  const conversionRate = conversionPercent / 100;

  const expectedCustomers = meetings * conversionRate;
  const generatedValue = expectedCustomers * value;
  const costPerQualifiedMeeting = meetings > 0 ? budget / meetings : null;
  const projectedCac = expectedCustomers > 0 ? budget / expectedCustomers : null;
  const projectedProfit = budget > 0 ? generatedValue - budget : null;
  const projectedRoi = budget > 0 ? ((generatedValue - budget) / budget) * 100 : null;
  const canShowCustomers = expectedCustomers > 0 || meetings > 0 || conversionPercent > 0;
  const customerCountText = canShowCustomers ? formatDecimal(expectedCustomers) : "0";

  let cacStatus = null;
  if (targetCac !== null && projectedCac !== null) {
    const band = targetCac * 0.05;
    if (projectedCac < targetCac - band) {
      cacStatus = { tone: "positive", text: "Below target CAC" };
    } else if (Math.abs(projectedCac - targetCac) <= band) {
      cacStatus = { tone: "neutral", text: "Within target CAC" };
    } else {
      cacStatus = { tone: "warning", text: "Above target CAC" };
    }
  } else if (targetCac !== null && projectedCac === null) {
    cacStatus = { tone: "neutral", text: "Not enough data" };
  }

  return {
    budget,
    meetings,
    conversionPercent,
    metric,
    value,
    targetCac,
    expectedCustomers,
    generatedValue,
    costPerQualifiedMeeting,
    projectedCac,
    projectedProfit,
    projectedRoi,
    customerCountText,
    cacStatus,
    metricConfig: METRIC_CONFIG[metric],
    insufficient: {
      cpm: meetings <= 0 ? true : false,
      cac: projectedCac === null,
      roi: projectedRoi === null,
    },
  };
}

function formatDecimal(value) {
  if (!isFiniteNumber(value)) return "Not enough data";
  return decimal1.format(value);
}

function formatCurrencyMaybe(value, digits = 0) {
  if (!isFiniteNumber(value)) return "Not enough data";
  return digits === 0 ? money0.format(value) : money2.format(value);
}

function formatPercentMaybe(value) {
  if (!isFiniteNumber(value)) return "Not enough data";
  return `${integer.format(value)}%`;
}

function buildQueryFromState(state) {
  const params = new URLSearchParams();
  params.set("budget", String(Math.round(state.budget)));
  params.set("meetings", String(Math.round(state.meetings)));
  params.set("conversion", String(Math.round(state.conversion)));
  params.set("value", String(Math.round(state.value)));
  params.set("metric", state.metric);
  if (state.targetCac !== null && isFiniteNumber(state.targetCac)) {
    params.set("targetCac", String(Math.round(state.targetCac)));
  }
  return `?${params.toString()}`;
}

function updateUrlState(state) {
  const nextUrl = `${window.location.pathname}${buildQueryFromState(state)}${window.location.hash || ""}`;
  window.history.replaceState({}, "", nextUrl);
}

function trackRoiEvent(action, detail = {}) {
  const payload = {
    event: "roi_calculator",
    action,
    ...detail,
  };
  if (window.dataLayer && typeof window.dataLayer.push === "function") {
    window.dataLayer.push(payload);
  }
  if (typeof window.gtag === "function") {
    window.gtag("event", action, detail);
  }
}

function getInputValue(input) {
  if (!input) return null;
  if (input.value === "") return null;
  const value = Number(input.value);
  return isFiniteNumber(value) ? value : null;
}

function setInputValue(input, value) {
  if (!input) return;
  input.value = String(Math.round(value));
}

function attachTooltipBehavior(trigger) {
  const panel = document.getElementById(trigger.getAttribute("aria-controls"));
  if (!panel) return;

  const setOpen = (open) => {
    trigger.setAttribute("aria-expanded", String(open));
    panel.hidden = !open;
    panel.classList.toggle("is-open", open);
  };

  const close = () => setOpen(false);

  trigger.addEventListener("click", (event) => {
    event.preventDefault();
    const open = trigger.getAttribute("aria-expanded") === "true";
    setOpen(!open);
  });

  trigger.addEventListener("blur", () => {
    if (!trigger.matches(":hover")) close();
  });

  trigger.addEventListener("mouseenter", () => setOpen(true));
  trigger.addEventListener("mouseleave", () => {
    if (document.activeElement !== trigger) close();
  });
}

export function initRoiCalculator(root = document.querySelector("[data-roi-calculator]")) {
  if (!root) return;

  const budgetRange = root.querySelector("[data-roi-budget]");
  const budgetInput = root.querySelector("[data-roi-budget-input]");
  const meetingsRange = root.querySelector("[data-roi-meetings]");
  const meetingsInput = root.querySelector("[data-roi-meetings-input]");
  const conversionRange = root.querySelector("[data-roi-conversion]");
  const conversionInput = root.querySelector("[data-roi-conversion-input]");
  const metricSelect = root.querySelector("[data-roi-metric]");
  const valueLabel = root.querySelector("[data-roi-value-label]");
  const valueRange = root.querySelector("[data-roi-value]");
  const valueInput = root.querySelector("[data-roi-value-input]");
  const targetInput = root.querySelector("[data-roi-target-cac]");
  const targetStatus = root.querySelector("[data-roi-cac-status]");
  const metricTooltipTrigger = root.querySelector('[data-roi-tooltip-trigger="metric"]');
  const targetTooltipTrigger = root.querySelector('[data-roi-tooltip-trigger="target"]');
  const shareButton = root.querySelector("[data-roi-share]");
  const ctaButtons = root.querySelectorAll("[data-open-modal], a.btn");

  const displayBudget = root.querySelector('[data-roi-display="budget"]');
  const displayMeetings = root.querySelector('[data-roi-display="meetings"]');
  const displayConversion = root.querySelector('[data-roi-display="conversion"]');
  const displayValue = root.querySelector('[data-roi-display="value"]');

  const titleRevenue = root.querySelector('[data-roi-card-title="revenue"]');
  const titleRoi = root.querySelector('[data-roi-card-title="roi"]');
  const copyRevenue = root.querySelector('[data-roi-card-copy="revenue"]');
  const copyRoi = root.querySelector('[data-roi-card-copy="roi"]');

  const outputs = {
    customers: root.querySelector('[data-roi-value-output="customers"]'),
    revenue: root.querySelector('[data-roi-value-output="revenue"]'),
    cpm: root.querySelector('[data-roi-value-output="cpm"]'),
    cac: root.querySelector('[data-roi-value-output="cac"]'),
    roi: root.querySelector('[data-roi-value-output="roi"]'),
  };

  const summary = {
    budget: root.querySelector('[data-roi-summary-value="budget"]'),
    meetings: root.querySelector('[data-roi-summary-value="meetings"]'),
    customers: root.querySelector('[data-roi-summary-value="customers"]'),
    value: root.querySelector('[data-roi-summary-value="value"]'),
    roi: root.querySelector('[data-roi-summary-value="roi"]'),
  };

  const tipButtons = root.querySelectorAll("[data-roi-tip-trigger], [data-roi-tooltip-trigger]");
  const tooltipButtons = Array.from(tipButtons);
  tooltipButtons.forEach((trigger) => attachTooltipBehavior(trigger));

  const initialState = parseRoiStateFromSearch(window.location.search);
  let state = { ...DEFAULT_STATE, ...initialState };
  let interactionTracked = false;

  const allNumberInputs = [budgetRange, budgetInput, meetingsRange, meetingsInput, conversionRange, conversionInput, valueRange, valueInput, targetInput];

  function syncMetricLabel(metric) {
    const config = METRIC_CONFIG[metric];
    if (valueLabel) valueLabel.textContent = config.label;
    if (titleRevenue) titleRevenue.textContent = config.revenueTitle;
    if (titleRoi) titleRoi.textContent = config.roiTitle;
    if (copyRevenue) copyRevenue.textContent = "Combined value of projected customers";
    if (copyRoi) copyRoi.textContent = "Projected budget payback at the selected assumptions";
  }

  function markUpdated(element) {
    if (!element) return;
    element.classList.remove("is-updated");
    void element.offsetWidth;
    element.classList.add("is-updated");
  }

  function readCurrentState() {
    return {
      budget: getInputValue(budgetInput) ?? state.budget,
      meetings: getInputValue(meetingsInput) ?? state.meetings,
      conversion: getInputValue(conversionInput) ?? state.conversion,
      metric: metricSelect?.value || state.metric,
      value: getInputValue(valueInput) ?? state.value,
      targetCac: getInputValue(targetInput),
    };
  }

  function writeCurrentState(nextState) {
    state = {
      budget: clamp(nextState.budget, 1000, 50000),
      meetings: clamp(nextState.meetings, 1, 100),
      conversion: clamp(nextState.conversion, 1, 70),
      metric: normalizeMetric(nextState.metric),
      value: clamp(nextState.value, 500, 100000),
      targetCac: nextState.targetCac === null ? null : clamp(nextState.targetCac, 0, 1000000),
    };

    if (budgetRange) budgetRange.value = String(Math.round(state.budget));
    if (budgetInput) budgetInput.value = String(Math.round(state.budget));
    if (meetingsRange) meetingsRange.value = String(Math.round(state.meetings));
    if (meetingsInput) meetingsInput.value = String(Math.round(state.meetings));
    if (conversionRange) conversionRange.value = String(Math.round(state.conversion));
    if (conversionInput) conversionInput.value = String(Math.round(state.conversion));
    if (metricSelect) metricSelect.value = state.metric;
    if (valueRange) valueRange.value = String(Math.round(state.value));
    if (valueInput) valueInput.value = String(Math.round(state.value));
    if (targetInput) targetInput.value = state.targetCac === null ? "" : String(Math.round(state.targetCac));

    syncMetricLabel(state.metric);
  }

  function updateAriaAndDisplays(results) {
    const metric = results.metric;
    const config = results.metricConfig;

    if (displayBudget) displayBudget.textContent = money0.format(results.budget);
    if (displayMeetings) displayMeetings.textContent = integer.format(results.meetings);
    if (displayConversion) displayConversion.textContent = `${integer.format(results.conversionPercent)}%`;
    if (displayValue) displayValue.textContent = money0.format(results.value);

    if (budgetRange) budgetRange.setAttribute("aria-valuetext", money0.format(results.budget));
    if (meetingsRange) meetingsRange.setAttribute("aria-valuetext", `${integer.format(results.meetings)} meetings`);
    if (conversionRange) conversionRange.setAttribute("aria-valuetext", `${integer.format(results.conversionPercent)}%`);
    if (valueRange) valueRange.setAttribute("aria-valuetext", money0.format(results.value));

    if (outputs.customers) outputs.customers.textContent = formatDecimal(results.expectedCustomers);
    if (outputs.revenue) outputs.revenue.textContent = formatCurrencyMaybe(results.generatedValue, 0);
    if (outputs.cpm) outputs.cpm.textContent = results.costPerQualifiedMeeting === null ? "Not enough data" : money2.format(results.costPerQualifiedMeeting);
    if (outputs.cac) outputs.cac.textContent = results.projectedCac === null ? "Not enough data" : money2.format(results.projectedCac);
    if (outputs.roi) outputs.roi.textContent = results.projectedRoi === null ? "Not enough data" : `${integer.format(results.projectedRoi)}%`;

    if (summary.budget) summary.budget.textContent = money0.format(results.budget);
    if (summary.meetings) summary.meetings.textContent = `${formatDecimal(results.meetings)} meetings`;
    if (summary.customers) summary.customers.textContent = `${results.expectedCustomers > 0 ? formatDecimal(results.expectedCustomers) : "0"} customers`;
    if (summary.value) summary.value.textContent = `${formatCurrencyMaybe(results.generatedValue, 0)} ${config.summaryValueLabel}`;
    if (summary.roi) summary.roi.textContent = results.projectedRoi === null ? "Not enough data" : `${integer.format(results.projectedRoi)}% ROI`;

    if (targetStatus) {
      if (results.cacStatus) {
        targetStatus.textContent = results.cacStatus.text;
        targetStatus.dataset.tone = results.cacStatus.tone;
      } else {
        targetStatus.textContent = results.targetCac === null
          ? "Compare the result with your target CAC"
          : results.projectedCac === null
            ? "Not enough data"
            : "Compare the result with your target CAC";
        targetStatus.dataset.tone = "neutral";
      }
    }
  }

  function commitState(nextPartialState, options = {}) {
    const nextState = {
      ...readCurrentState(),
      ...nextPartialState,
    };

    if (options.source === "metric") {
      trackRoiEvent("metric_selected", { metric: nextState.metric });
    }
    if (!interactionTracked) {
      trackRoiEvent("calculator_started", { metric: nextState.metric });
      interactionTracked = true;
    }
    trackRoiEvent("input_changed", { field: options.source || "input" });

    writeCurrentState(nextState);
    const results = computeRoiResults(state);
    updateAriaAndDisplays(results);
    updateUrlState(state);
    [displayBudget, displayMeetings, displayConversion, displayValue, outputs.customers, outputs.revenue, outputs.cpm, outputs.cac, outputs.roi, summary.budget, summary.meetings, summary.customers, summary.value, summary.roi].forEach(markUpdated);
  }

  function sanitizeNumberInput(input, min, max, fallback) {
    const value = getInputValue(input);
    if (value === null) {
      input.value = String(fallback);
      return fallback;
    }
    const clamped = clamp(value, min, max);
    input.value = String(Math.round(clamped));
    return clamped;
  }

  function syncPair(range, input, min, max, fallback, key, source) {
    const updateFromRange = () => {
      const nextValue = clamp(Number(range.value), min, max);
      input.value = String(Math.round(nextValue));
      commitState({ [key]: nextValue }, { source });
    };

    const updateFromInput = () => {
      const nextValue = sanitizeNumberInput(input, min, max, fallback);
      range.value = String(Math.round(nextValue));
      commitState({ [key]: nextValue }, { source });
    };

    range.addEventListener("input", updateFromRange);
    input.addEventListener("input", () => {
      if (input.value === "") return;
      const raw = Number(input.value);
      if (!isFiniteNumber(raw)) return;
      if (raw < min || raw > max) {
        input.setAttribute("aria-invalid", "true");
      } else {
        input.removeAttribute("aria-invalid");
      }
      range.value = String(clamp(raw, min, max));
      commitState({ [key]: clamp(raw, min, max) }, { source });
    });
    input.addEventListener("blur", updateFromInput);
    input.addEventListener("change", updateFromInput);
  }

  syncPair(budgetRange, budgetInput, 1000, 50000, DEFAULT_STATE.budget, "budget", "budget");
  syncPair(meetingsRange, meetingsInput, 1, 100, DEFAULT_STATE.meetings, "meetings", "meetings");
  syncPair(conversionRange, conversionInput, 1, 70, DEFAULT_STATE.conversion, "conversion", "conversion");
  syncPair(valueRange, valueInput, 500, 100000, DEFAULT_STATE.value, "value", "value");

  metricSelect.addEventListener("change", () => {
    const metric = normalizeMetric(metricSelect.value);
    metricSelect.value = metric;
    commitState({ metric }, { source: "metric" });
  });

  if (targetInput) {
    targetInput.addEventListener("input", () => {
      const nextTarget = getInputValue(targetInput);
      const safeTarget = nextTarget === null ? null : clamp(nextTarget, 0, 1000000);
      commitState({ targetCac: safeTarget }, { source: "targetCac" });
    });
    targetInput.addEventListener("blur", () => {
      const nextTarget = getInputValue(targetInput);
      if (nextTarget === null) {
        targetInput.value = "";
        commitState({ targetCac: null }, { source: "targetCac" });
        return;
      }
      const safeTarget = clamp(nextTarget, 0, 1000000);
      targetInput.value = String(Math.round(safeTarget));
      commitState({ targetCac: safeTarget }, { source: "targetCac" });
    });
  }

  if (shareButton) {
    shareButton.addEventListener("click", async () => {
      const shareUrl = `${window.location.origin}${window.location.pathname}${buildQueryFromState(state)}`;
      try {
        await navigator.clipboard.writeText(shareUrl);
        shareButton.textContent = "Link copied";
      } catch {
        window.prompt("Copy this calculation link", shareUrl);
      }
      trackRoiEvent("calculation_shared", { metric: state.metric });
      window.setTimeout(() => {
        shareButton.textContent = "Copy link";
      }, 1800);
    });
  }

  ctaButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const label = button.tagName === "A" ? "funnel_cta" : "booking_cta";
      trackRoiEvent("cta_clicked", { label });
    });
  });

  document.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (target.closest("[data-roi-tip-trigger], [data-roi-tooltip-trigger]")) return;
    root.querySelectorAll(".roi-info-button[aria-expanded='true'], .roi-tooltip-button[aria-expanded='true']").forEach((button) => {
      const panel = document.getElementById(button.getAttribute("aria-controls"));
      button.setAttribute("aria-expanded", "false");
      if (panel) panel.hidden = true;
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    root.querySelectorAll(".roi-info-button[aria-expanded='true'], .roi-tooltip-button[aria-expanded='true']").forEach((button) => {
      const panel = document.getElementById(button.getAttribute("aria-controls"));
      button.setAttribute("aria-expanded", "false");
      if (panel) panel.hidden = true;
    });
  });

  const results = computeRoiResults(state);
  writeCurrentState(state);
  updateAriaAndDisplays(results);
  updateUrlState(state);
}

if (typeof document !== "undefined") {
  initRoiCalculator();
}

export { METRIC_CONFIG, DEFAULT_STATE, formatDecimal, formatCurrencyMaybe, formatPercentMaybe };
