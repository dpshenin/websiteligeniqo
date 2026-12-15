import test from "node:test";
import assert from "node:assert/strict";
import { computeRoiResults, parseRoiStateFromSearch, DEFAULT_STATE } from "../roi-calculator/roi-calculator.js";

test("default calculation is correct", () => {
  const results = computeRoiResults({
    budget: 5000,
    meetings: 15,
    conversion: 20,
    metric: "ltv",
    value: 7000,
    targetCac: null,
  });

  assert.equal(results.expectedCustomers, 3);
  assert.equal(results.generatedValue, 21000);
  assert.equal(results.costPerQualifiedMeeting, 333.3333333333333);
  assert.equal(results.projectedCac, 1666.6666666666667);
  assert.equal(results.projectedRoi, 320);
});

test("zero meetings returns insufficient CAC data", () => {
  const results = computeRoiResults({
    budget: 5000,
    meetings: 0,
    conversion: 20,
    metric: "ltv",
    value: 7000,
    targetCac: null,
  });

  assert.equal(results.expectedCustomers, 0);
  assert.equal(results.costPerQualifiedMeeting, null);
  assert.equal(results.projectedCac, null);
  assert.equal(results.projectedRoi, -100);
});

test("zero conversion returns zero customers and insufficient CAC", () => {
  const results = computeRoiResults({
    budget: 5000,
    meetings: 15,
    conversion: 0,
    metric: "ltv",
    value: 7000,
    targetCac: null,
  });

  assert.equal(results.expectedCustomers, 0);
  assert.equal(results.projectedCac, null);
  assert.equal(results.projectedRoi, -100);
});

test("decimal customer results are preserved", () => {
  const results = computeRoiResults({
    budget: 5000,
    meetings: 7,
    conversion: 15,
    metric: "monthly",
    value: 5000,
    targetCac: null,
  });

  assert.equal(results.expectedCustomers, 1.05);
});

test("metric selector falls back safely and honors valid values", () => {
  const fallback = parseRoiStateFromSearch("?metric=unknown&budget=5000");
  const valid = parseRoiStateFromSearch("?metric=year&budget=5000");

  assert.equal(fallback.metric, DEFAULT_STATE.metric);
  assert.equal(valid.metric, "year");
});

test("invalid numeric query values are ignored safely", () => {
  const parsed = parseRoiStateFromSearch("?budget=abc&meetings=-2&conversion=999&value=&targetCac=foo");

  assert.equal(parsed.budget, DEFAULT_STATE.budget);
  assert.equal(parsed.meetings, 1);
  assert.equal(parsed.conversion, 70);
  assert.equal(parsed.value, DEFAULT_STATE.value);
  assert.equal(parsed.targetCac, null);
});

test("query parameters load the default example", () => {
  const parsed = parseRoiStateFromSearch("?budget=5000&meetings=15&conversion=20&value=7000&metric=ltv");

  assert.deepEqual(parsed, {
    budget: 5000,
    meetings: 15,
    conversion: 20,
    metric: "ltv",
    value: 7000,
    targetCac: null,
  });
});
