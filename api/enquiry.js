const { createHash, createHmac } = require("node:crypto");

const RECIPIENT = "info@ligeniqo.com";
const MAX_BYTES = 16 * 1024;
const LIMITS = { name: 100, email: 254, company: 160, phone: 40, service: 160, message: 4000, website: 0 };
const requests = new Map();
const pending = new Map();

function isMailbox(value) {
  const [local, domain, extra] = value.split("@");
  return value.length <= 254 && local.length <= 64 && !!domain && extra === undefined &&
    /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/i.test(local) && !/(^\.|\.\.|\.$)/.test(local) &&
    domain.includes(".") && domain.split(".").every(label => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label));
}

function configuredSender() {
  const sender = process.env.ENQUIRY_FROM?.trim();
  if (!sender || !/^[!-~]+$/.test(process.env.RESEND_API_KEY || "")) return null;
  const named = sender.match(/^[^<>\r\n,]+<([^<>]+)>$/);
  return isMailbox(named ? named[1] : sender) ? sender : null;
}

function sameOrigin(headers) {
  const site = headers["sec-fetch-site"];
  if (site && site !== "same-origin" && site !== "none") return false;
  if (!headers.origin) return true;
  const protocol = headers["x-forwarded-proto"] || "https";
  return headers.origin === `${protocol}://${headers.host}`;
}

function validate(body) {
  if (!body || typeof body !== "object" || Array.isArray(body) || body.privacy !== true) return null;
  if (Object.keys(body).some(key => key !== "privacy" && !Object.hasOwn(LIMITS, key))) return null;

  const data = {};
  for (const [field, limit] of Object.entries(LIMITS)) {
    const value = Object.hasOwn(body, field) ? body[field] : "";
    if (typeof value !== "string" || value.length > limit) return null;
    const singleLine = field !== "message";
    if (singleLine && /[\r\n\t\u2028\u2029]/.test(value)) return null;
    if (/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f-\x9f]/.test(value)) return null;
    data[field] = value.trim().replace(/\r\n?/g, "\n");
  }
  if (!data.name || !isMailbox(data.email)) return null;
  return data;
}

// Per-instance burst protection. Store only keyed IP digests and counters.
function waitSeconds(req, key) {
  const ip = req.headers["x-vercel-forwarded-for"] || req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "unknown";
  const digest = createHmac("sha256", key).update(ip).digest("hex");
  const now = Date.now();
  const previous = requests.get(digest);
  if (previous && previous.until > now) {
    if (previous.count >= 5) return Math.ceil((previous.until - now) / 1000);
    previous.count++;
  } else {
    if (requests.size >= 4096) requests.delete(requests.keys().next().value);
    requests.set(digest, { count: 1, until: now + 10 * 60 * 1000 });
  }
  return 0;
}

function formatEmail(data, from) {
  return JSON.stringify({
    from,
    to: [RECIPIENT],
    reply_to: data.email,
    subject: "New enquiry from the Ligeniqo website",
    text: [
      `Name: ${data.name}`,
      `Email: ${data.email}`,
      data.company && `Company: ${data.company}`,
      data.phone && `Phone: ${data.phone}`,
      data.service && `Service: ${data.service}`,
      data.message && `\nMessage:\n${data.message}`,
    ].filter(Boolean).join("\n"),
  });
}

async function deliver(payload, key, fingerprint) {
  const signal = AbortSignal.timeout(8000);
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      redirect: "error",
      signal,
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        "User-Agent": "ligeniqo-enquiries/1.0",
        "Idempotency-Key": `enquiry/${fingerprint}`,
      },
      body: payload,
    });
    if (!response.ok) {
      await response.body?.cancel();
      return 502;
    }
    const receipt = await response.json();
    return typeof receipt?.id === "string" && receipt.id.trim() ? 200 : 502;
  } catch (error) {
    return signal.aborted || error?.name === "TimeoutError" ? 504 : 502;
  }
}

module.exports = async function enquiry(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  const send = (status, data) => {
    res.statusCode = status;
    res.end(JSON.stringify(data));
  };
  const fail = (status, error) => send(status, { ok: false, error });

  const from = configuredSender();
  if (req.method === "GET") return send(200, { available: Boolean(from) });
  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return fail(405, "method_not_allowed");
  }
  if (!from) return fail(503, "unavailable");
  if (!sameOrigin(req.headers)) return fail(403, "forbidden");
  if (!/^application\/json(?:\s*;|$)/i.test(req.headers["content-type"] || "")) {
    return fail(415, "unsupported_media_type");
  }
  if (Number(req.headers["content-length"]) > MAX_BYTES) return fail(413, "too_large");

  let data;
  try {
    // Vercel lazily parses JSON. Accessing malformed request bodies can throw.
    const body = req.body;
    if (body && Buffer.byteLength(JSON.stringify(body)) > MAX_BYTES) return fail(413, "too_large");
    data = validate(body);
  } catch {
    return fail(400, "invalid_request");
  }
  if (!data) return fail(400, "invalid_request");

  const key = process.env.RESEND_API_KEY;
  const retryAfter = waitSeconds(req, key);
  if (retryAfter) {
    res.setHeader("Retry-After", String(retryAfter));
    return fail(429, "rate_limited");
  }

  // Coalesce overlapping requests here and use the same Resend key across cold starts.
  const payload = formatEmail(data, from);
  const fingerprint = createHash("sha256").update(payload).digest("hex");
  if (!pending.has(fingerprint)) {
    pending.set(fingerprint, deliver(payload, key, fingerprint).finally(() => pending.delete(fingerprint)));
  }
  const status = await pending.get(fingerprint);
  if (status === 200) return send(200, { ok: true });
  return fail(status, status === 504 ? "delivery_timeout" : "delivery_failed");
};
