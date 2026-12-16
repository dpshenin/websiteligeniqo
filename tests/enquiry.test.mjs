import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import enquiry from "../api/enquiry.js";

const valid = { name: "Alex", email: "alex+work@example.org", privacy: true };
let address = 0;

beforeEach(t => {
  // Always intercept network access, even if the developer has live environment variables.
  t.mock.method(globalThis, "fetch", async () => Response.json({ id: "mock-receipt" }));
  for (const [name, value] of Object.entries({
    RESEND_API_KEY: "unit-test-only",
    ENQUIRY_FROM: "Website <forms@example.org>",
  })) {
    const previous = process.env[name];
    process.env[name] = value;
    t.after(() => {
      if (previous === undefined) delete process.env[name];
      else process.env[name] = previous;
    });
  }
});

async function request({ method = "POST", headers = {}, body = valid, malformed = false } = {}) {
  const req = {
    method,
    headers: {
      host: "example.org",
      origin: "https://example.org",
      "sec-fetch-site": "same-origin",
      "content-type": "application/json; charset=utf-8",
      "x-vercel-forwarded-for": `192.0.2.${++address}`,
      ...headers,
    },
    get body() {
      if (malformed) throw new SyntaxError("Malformed JSON");
      return body;
    },
  };
  const res = {
    headers: {},
    setHeader(name, value) { this.headers[name] = value; },
    end(value) { this.data = JSON.parse(value); },
  };
  await enquiry(req, res);
  assert.equal(res.headers["Cache-Control"], "no-store");
  assert.match(res.headers["Content-Type"], /^application\/json/);
  return res;
}

function expectError(response, status, code) {
  assert.equal(response.statusCode, status);
  assert.deepEqual(response.data, { ok: false, error: code });
}

test("GET reports availability only and missing settings disable submissions", async () => {
  assert.deepEqual((await request({ method: "GET" })).data, { available: true });
  process.env.ENQUIRY_FROM = "forms@example.org";
  assert.deepEqual((await request({ method: "GET" })).data, { available: true });
  process.env.ENQUIRY_FROM = "bad address";
  assert.deepEqual((await request({ method: "GET" })).data, { available: false });
  expectError(await request(), 503, "unavailable");
  process.env.ENQUIRY_FROM = "forms@example.org";
  delete process.env.RESEND_API_KEY;
  assert.deepEqual((await request({ method: "GET" })).data, { available: false });
  expectError(await request(), 503, "unavailable");
  assert.equal(fetch.mock.callCount(), 0);
});

test("rejects foreign origins, unsupported methods and non-JSON requests", async () => {
  const method = await request({ method: "PUT" });
  expectError(method, 405, "method_not_allowed");
  assert.equal(method.headers.Allow, "GET, POST");
  expectError(await request({ headers: { origin: "https://elsewhere.example" } }), 403, "forbidden");
  expectError(await request({ headers: { "sec-fetch-site": "cross-site" } }), 403, "forbidden");
  expectError(await request({ headers: { "content-type": "text/plain" } }), 415, "unsupported_media_type");
  assert.equal(fetch.mock.callCount(), 0);
});

test("enforces body and field limits, consent, honeypot and scalar fields", async () => {
  expectError(await request({ malformed: true }), 400, "invalid_request");
  expectError(await request({ headers: { "content-length": "16385" }, malformed: true }), 413, "too_large");
  expectError(await request({ body: { ...valid, message: "x".repeat(16500) } }), 413, "too_large");
  for (const body of [
    null, [], "{}", {}, { ...valid, privacy: "true" }, { ...valid, privacy: false },
    { ...valid, name: "   " }, { ...valid, website: "bot" }, { ...valid, phone: 123 },
    { ...valid, to: ["elsewhere@example.org"] }, { ...valid, company: "one\ntwo" },
    { ...valid, service: ["one"] }, { ...valid, message: "bad\0text" },
    { ...valid, email: "bad@localhost" }, { ...valid, email: "a..b@example.org" },
    { ...valid, email: "a@example.org\r\nBcc: other@example.org" },
    ...Object.entries({ name: 100, email: 254, phone: 40, service: 160, company: 160, message: 4000 })
      .map(([field, size]) => ({ ...valid, [field]: "a".repeat(size + 1) })),
  ]) {
    expectError(await request({ body }), 400, "invalid_request");
  }
  assert.equal(fetch.mock.callCount(), 0);
});

test("sends a plain text enquiry to the fixed recipient and returns no private data", async () => {
  const body = {
    ...valid, name: " Анна ", company: "Example", phone: "+49 123", service: "GTM review",
    website: "", message: "Hello\r\n<message>",
  };
  const response = await request({ body });
  assert.equal(response.statusCode, 200);
  assert.deepEqual(response.data, { ok: true });
  assert.equal(fetch.mock.callCount(), 1);
  const [url, options] = fetch.mock.calls[0].arguments;
  assert.equal(url, "https://api.resend.com/emails");
  assert.equal(options.method, "POST");
  assert.equal(options.redirect, "error");
  assert.ok(options.signal instanceof AbortSignal);
  assert.equal(options.headers.Authorization, "Bearer unit-test-only");
  const email = JSON.parse(options.body);
  assert.equal(email.from, "Website <forms@example.org>");
  assert.deepEqual(email.to, ["info@ligeniqo.com"]);
  assert.equal(email.reply_to, valid.email);
  assert.equal(email.html, undefined);
  assert.equal(email.text, [
    "Name: Анна", `Email: ${valid.email}`, "Company: Example", "Phone: +49 123",
    "Service: GTM review", "", "Message:", "Hello", "<message>",
  ].join("\n"));
});

test("coalesces concurrent submissions and uses stable provider keys for retries", async () => {
  const results = await Promise.all([request(), request()]);
  assert.ok(results.every(response => response.statusCode === 200));
  assert.equal(fetch.mock.callCount(), 1);
  await request({ body: { ...valid, website: "", company: "" } });
  await request({ body: { ...valid, message: "Different project" } });
  const keys = fetch.mock.calls.map(call => call.arguments[1].headers["Idempotency-Key"]);
  assert.match(keys[0], /^enquiry\/[a-f0-9]{64}$/);
  assert.equal(keys[0], keys[1]);
  assert.notEqual(keys[0], keys[2]);
});

test("provider failures, empty receipts and timeouts cannot produce a success response", async () => {
  for (const failure of [
    () => Response.json({ id: "ignored" }, { status: 403 }),
    () => Response.json({}),
    () => Response.json({ id: " " }),
    () => new Response("Unexpected upstream body"),
    () => { throw new Error("Internal transport error"); },
  ]) {
    fetch.mock.mockImplementation(failure);
    expectError(await request(), 502, "delivery_failed");
  }
  fetch.mock.mockImplementation(() => { throw new DOMException("Timed out", "TimeoutError"); });
  expectError(await request(), 504, "delivery_timeout");
  assert.equal(fetch.mock.callCount(), 6);
});

test("per-client rate limit expires and does not block unrelated clients", async t => {
  const start = Date.now();
  const clock = t.mock.method(Date, "now", () => start);
  const headers = { "x-vercel-forwarded-for": "203.0.113.1" };
  for (let i = 0; i < 5; i++) assert.equal((await request({ headers })).statusCode, 200);
  const limited = await request({ headers });
  expectError(limited, 429, "rate_limited");
  assert.equal(limited.headers["Retry-After"], "600");
  assert.equal(fetch.mock.callCount(), 5);
  assert.equal((await request()).statusCode, 200);
  clock.mock.mockImplementation(() => start + 600000);
  assert.equal((await request({ headers })).statusCode, 200);
});
