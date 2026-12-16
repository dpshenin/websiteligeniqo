# Website enquiries

Vercel runs `api/enquiry.js` as a Node function at `/api/enquiry`. Keep this file outside the public `.site-build` directory. A plain static server supports the email fallback only.

## Enable email delivery

Set two server-side environment variables in the Vercel environment that should receive real enquiries. Apply the configuration on the next deployment.

- `RESEND_API_KEY` holds a Resend sending key restricted to the verified sending domain.
- `ENQUIRY_FROM` holds the verified sender address, optionally formatted as `Website <address>`.

The recipient is fixed to `info@ligeniqo.com`. The visitor's address is used for Reply-To. Never add keys to client code, source control or static files.

## Check the integration

Run `node --test tests/enquiry.test.mjs` to exercise the handler locally with all provider calls mocked.

`GET /api/enquiry` returns `{"available":true}` when the settings are present and well formed. This check sends no email. The provider verifies credentials and domain permissions when an enquiry is submitted.

`POST /api/enquiry` accepts a JSON object up to 16 KiB. Send `name` (100 characters), `email` (254) and `privacy: true`. Optional strings are `company` (160), `phone` (40), `service` (160) and `message` (4,000). Omit the honeypot field `website` or leave it empty.

An HTTP 200 response with `{"ok":true}` means Resend accepted the message and returned an ID. Check the Resend delivery events for inbox delivery issues. The handler retains no enquiry database and logs no message content.

| HTTP status | Meaning |
| --- | --- |
| 400, 403, 405, 413, 415 | Invalid fields, foreign browser origin, wrong method, excessive size or wrong content type |
| 429 | Rate limit reached. Wait for the number of seconds in `Retry-After` |
| 502, 504 | Delivery could not be confirmed. Retry with the same details to reuse the idempotency key |
| 503 | Missing or invalid settings. Use the email fallback |

Identical messages share a [Resend idempotency key](https://resend.com/docs/dashboard/emails/idempotency-keys) for 24 hours. The five-submission limit per IP per ten minutes is local to each running function instance. For a shared limit across instances, configure a Vercel Firewall rule on POST requests to this route.
