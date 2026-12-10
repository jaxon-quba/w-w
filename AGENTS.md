# YBX Labs website: agent guide

## What this is

An editorial site for an enterprise engineering team. Visitors can read the entire service scope, follow an engineering example and see what they would operate after handover. The identity belongs in the masthead, footer and legal context; the design is about the work.

The home page opens with a real FlavorGPT workspace crop. Its disclosure shows the administrator's corresponding model catalog. Services come before products. Keep native scrolling, an ordinary navigation bar and usable links with scripts disabled. The site does not use a graphics runtime.

## Editing the site

| Area | Source and conventions |
| --- | --- |
| Home | `content/home.ts`, `app/pages/index.vue`, `WorkspaceFigure.vue`. Keep the annotation and screenshot together on narrow screens. |
| Services | `content/services.ts`, `service-types.ts` and `app/pages/services/[slug].vue`. AI and ML, Web3 and Blockchain, Architecture Planning and Engineering, Open Source. Explain fit, technical choices, scope and handover. Label illustrative scenarios; never present them as engagements. |
| Products | `content/products.ts`, `product-types.ts` and `app/pages/products/[slug].vue`. FlavorGPT and Sayso link to their public sites; FlavorAI and FlavorAI API offer a brief with that interest preselected. Use only evidenced product capabilities. |
| About, Careers and Contact | `content/pages/`, `content/careers.ts`, `content/role-bodies.ts`. Roles have an application form. The merchant office and phone are shown on Contact. |
| Project brief and forms | `/start?interest=<slug>`, `app/components/brief/`, `app/components/forms/`, `app/composables/useInquiry.ts`. Preserve source, validation, errors, retry, receipt and reference. |
| Policies | `content/legal/` and `LegalPage.vue`. Preserve policy wording; it is not marketing copy. |
| Payments | Keep gateway logic, query handling, default currency, callback and Turnstile behavior intact. Visual changes belong in `app/layouts/payment.vue`. See [PAYMENT_SETUP.md](PAYMENT_SETUP.md). |
| Navigation and layout | `app/components/site/`, `layouts/default.vue` and `ArticleSheet.vue`. Native links and mobile menu; newsprint serif titles, readable sans body, paper and blue annotations in `app/assets/css/main.css`. Do not hide essential article text in disclosures. |
| Discovery | `content/index.ts` supplies `listPages()`, sitemap and `llms.txt`; `usePageSeo` controls titles, canonicals, indexing and share cards. Keep retired paths redirecting and inbound home fragments resolving to their original subject. |

Use the typed catalog through `#content`. Long descriptions and policies are loaded from `content/bodies.ts`. Keep each content file's provenance accurate. Do not invent clients, endorsements, metrics or prices. Explain with enough prose to make a decision understandable: there is no one-screen limit or word budget.

Use `<Pic name="flavorgpt/chat" alt="..." sizes="..." />` for screenshots. Add the original to `content/images/` and its source to `sources.json`. Build-time modules encode responsive AVIF/WebP and collect the inline icons the app uses. Use `npm run share-images` after changing share art or the public page list; commit the generated JPEGs and payment backdrop. No screenshot is evidence of current usage counts or service levels.

## Running and checking

Node 22.22.3 or newer supported LTS; `npm ci`, then `npm run dev`. Nuxt 4 / Vue / Nitro prerender the public site. Cloudflare Workers serves the API, redirects, payment shells and error pages. A Node build with local intake is available for browser tests.

- `npm run content:audit`: regenerate [the source register](docs/content-audit.md).
- `npm run check`: lint, type-check, unit tests (catalog, content sources, intake and server) and verify the source register.
- `npm run test:e2e`: production-like build and Playwright, including page discovery, keyboard and phone navigation, native annotations, forms with a signed mock webhook, payment routes, responsive overflow and accessibility.
- `npm run preview`, then `npm run smoke -- http://localhost:8787`: local Workers runtime. `npm run deploy -- --dry-run` validates the deployment bundle without uploading it.
- Assess the actual typography, reading order and screenshot crop in a browser. Check from 320 px up, with reduced motion and keyboard only. `html[data-app-ready]` is for interactive tests, not for gating content.

Deep-link queries need care: a prerendered page hydrates without its original query. Use `loadedUrl()` or watch the route for `interest` and attribution. On Workers use manual redirect handling for the webhook; `fetch` with `redirect: 'error'` is not supported there. Do not commit a D1 ID to the shared Wrangler file: `npm run deploy` resolves the correct binding for its target.

## Inquiries

Every form posts to `POST /api/inquiries`. The shape is defined once, in `shared/inquiry.ts` (zod), and used by the browser and the server.

```
type      project | contact | product | career | callback
contact   { name, email, company?, phone? }
details   { services?, product?, stage?, engagement?, timeline?, message?, role?, links? }
source    { page, referrer?, utm? }          added by useInquiry()
```

The site's three forms send: the brief (`project`, with `details.services` holding the slugs chosen and `details.message`), the contact form (`contact`) and a job application (`career`, with `details.role` and `details.links`). The other fields and types stay in the contract for the backend's own use.

What the server does, in order: size limit, rate limit (5 a minute per visitor), validation, bot traps (a hidden field; a form sent within 0.8 s of appearing), Turnstile, then delivery to up to three places at once:

| Place | Switched on by | Notes |
| --- | --- | --- |
| D1 database | the `DB` binding (automatic on Cloudflare) | Table `inquiries`. The Worker creates it on first use. |
| Email to the team | `RESEND_API_KEY` | Reply-to is the visitor. |
| Backend webhook | `BACKEND_WEBHOOK_URL` | Signed when `BACKEND_WEBHOOK_SECRET` is set. |

An inquiry is **accepted when at least one of them succeeds**; the visitor then sees a reference like `YBX-7F3K2Q`. If none does, the answer is `503 unavailable` and the form offers direct contact. Every inquiry is logged as one JSON line (`inquiry.received`) with the outcome of each place.

### The webhook, for the backend team

```
POST {BACKEND_WEBHOOK_URL}
Content-Type: application/json
X-YBX-Event: inquiry.created
X-YBX-Id: YBX-7F3K2Q
X-YBX-Signature: sha256=<HMAC-SHA256 of the raw body, keyed with BACKEND_WEBHOOK_SECRET, in hex>

{
  "id": "YBX-7F3K2Q",
  "type": "project",
  "createdAt": "2026-12-09T22:30:00.000Z",
  "contact": { "name": "Asha Verma", "email": "asha@example.com", "company": "Northwind", "phone": "+1 ..." },
  "details": { "services": ["web3", "flavorai"], "message": "..." },
  "source": { "page": "/services/web3", "referrer": "https://...", "utm": { "source": "newsletter" } }
}
```

Answer with any 2xx within 8 seconds. Redirects are not followed. Check the signature against the raw body before parsing it:

```js
import { createHmac, timingSafeEqual } from 'node:crypto'

function isFromTheWebsite(rawBody, signatureHeader, secret) {
  const expected = `sha256=${createHmac('sha256', secret).update(rawBody).digest('hex')}`
  return signatureHeader?.length === expected.length
    && timingSafeEqual(Buffer.from(signatureHeader), Buffer.from(expected))
}
```

Delivery is tried once and not repeated. An inquiry whose webhook failed is still in D1 with `"webhook":"failed"` in its `delivery` column, which is the list to replay. `id` is unique per inquiry. `tests/e2e/support/mock-backend.mjs` is a working receiver.

### Reading stored inquiries

```
npx wrangler d1 list                      # find the database (Wrangler names it after the Worker, e.g. ybxlabs-website-db)
npx wrangler d1 execute <database> --remote --command \
  "SELECT id, type, created_at, name, email, delivery FROM inquiries ORDER BY created_at DESC LIMIT 20"
```

`delivery` records whether the email and the webhook went out. To replace D1 with your own system, set the webhook and treat D1 as the safety net.

### Changing the contract

Edit `shared/inquiry.ts`. Add a column only if you need to query by it (`migrations/` and `INQUIRY_SCHEMA` in `server/utils/inquiry/store.ts` must stay identical; a unit test checks). Everything else already travels in the `details` JSON.

## Settings

Server-side settings are listed with explanations in **`.dev.vars.example`**; build-time settings in **`.env.example`**. Nothing is required: with no settings the site runs and stores inquiries in D1.

| Setting | For |
| --- | --- |
| `RESEND_API_KEY`, `CONTACT_EMAIL_TO`, `CONTACT_EMAIL_FROM` | Email to the team. The sending domain must be verified with Resend first: `ybxlabs.com` publishes strict mail rules (SPF `-all`, DMARC `quarantine`), so mail from an unverified sender is rejected or lands in spam. |
| `BACKEND_WEBHOOK_URL`, `BACKEND_WEBHOOK_SECRET` | The backend webhook. |
| `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | The security check on forms and payments. Set both. |
| `HEALTH_TOKEN` | Lets `/api/health` list features on production (header `x-health-token`). |
| `RAZORPAY_*`, `PHONEPE_*`, `ZOHO_*` | Payments. See `PAYMENT_SETUP.md`. |
| `NUXT_SITE_ENV` (build) | `production`, `staging` or `development`. Only production is indexable. Anything not explicitly production is staging. |
| `NUXT_SITE_URL` (build) | The public address, for canonical links, the sitemap and share images. Leave it unset: the deploy commands build production for `https://ybxlabs.com` and staging for its own `workers.dev` address. |

Every server-side name also works with a `NUXT_` prefix. On Cloudflare, set them on the Worker:

```
npx wrangler secret put RESEND_API_KEY --name ybxlabs-website-staging
npx wrangler secret bulk .dev.vars --name ybxlabs-website-staging     # all at once, from a file
```

`GET /api/health` says which features are on (never a value). Two details worth knowing:

- `server/boot/env-names.ts` copies plain names (`PHONEPE_CLIENT_ID` ...) to the `NUXT_` names Nuxt reads at run time. Add a line there when you add a setting that is read through `useRuntimeConfig()`.
- Pages are built before the Worker's settings exist. A page that has no Turnstile site key asks `/api/public-config` for it before its first security check (`ensurePublicConfig()`), so the key can be set at build time or on the Worker.

## Deploying

Everything runs on Cloudflare. Staging and production are two separate Workers, each with its own database and its own settings. Nothing is shared between them.

| | Staging | Production |
| --- | --- | --- |
| Command | `npm run deploy` | `npm run deploy:production` |
| Worker | `ybxlabs-website-staging` | `ybxlabs-website` |
| Address | `https://ybxlabs-website-staging.<account>.workers.dev` | its `workers.dev` address, and `https://ybxlabs.com` once the domain is attached |
| D1 database, created on the first deploy | `ybxlabs-website-staging-db` | `ybxlabs-website-db` |
| Search engines | asked to stay out | may index |
| Pages are built for | its own `workers.dev` address | `https://ybxlabs.com` |

One command does everything: it checks the account, runs lint, types and unit tests, builds, deploys, applies the database schema and runs the smoke test against the deployed address. It prints the address, and how to see logs and roll back. Neither command touches a domain, and changes to the production Worker require a separate release decision.

**Signing in.** A person at a terminal runs `npx wrangler login` once. CI and agents set `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` instead. The token needs three permissions on the account: Workers Scripts Edit, D1 Edit and Account Settings Read. Keep the token out of the repository and out of chat.

**From GitHub.** Actions, "Deploy to Cloudflare", Run workflow, choose staging or production. It needs the repository secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`, and it never attaches a domain.

**The "Deploy to Cloudflare" button** in `README.md`. Cloudflare copies the repository and builds it with `npm run build`. That build is a staging build (not indexable) until the build variable `NUXT_SITE_ENV=production` is set in the Worker's build settings.

**Rolling back the code:** `npx wrangler rollback --name <worker>`, or pick an earlier version in the Cloudflare dashboard. **Logs:** `npx wrangler tail --name <worker>`, or Workers Logs in the dashboard (logs and traces are on in `wrangler.jsonc`).

### Staging

The existing review environment is [ybxlabs-website-staging.us-cf.workers.dev](https://ybxlabs-website-staging.us-cf.workers.dev), bound to `ybxlabs-website-staging-db`. Check its health endpoint for current feature availability. A stored staging brief verifies intake; it is not a test of an unconfigured email, webhook or payment gateway. Production and DNS are separate from staging.

### Going live (once, and only on the owner's word)

A Worker can only take a domain from a zone in its own Cloudflare account, so the production Worker is deployed in the account that holds the `ybxlabs.com` zone.

Before the day:

1. Sign in to that account. A token for going live needs the three account permissions above and, on the `ybxlabs.com` zone, Workers Routes Edit and DNS Edit.
2. `npm run deploy:production`. Then give the production Worker its settings (see Settings): `npx wrangler secret bulk <file> --name ybxlabs-website`. At least `HEALTH_TOKEN`, the Turnstile pair, and the payment keys the old site uses.
3. Check the Worker on its `workers.dev` address: `npm run smoke -- <address> --expect=production --token=<HEALTH_TOKEN>`. Send one real inquiry and read it back (see Inquiries). Make one small real payment through each gateway in use. Add the `workers.dev` host to the Turnstile widget while testing.
4. Save the DNS records: Cloudflare dashboard, the `ybxlabs.com` zone, DNS, Records, Import and Export, Export (API: `GET /zones/{zone_id}/dns_records/export`). Keep the file outside the repository. Write down the records named `ybxlabs.com` and `www` (type, content, proxied or not): they are the way back.
5. Note the mail records, to compare afterwards: `dig +short MX ybxlabs.com`, `dig +short TXT ybxlabs.com`, `dig +short TXT _dmarc.ybxlabs.com`.

On the day:

6. `npm run deploy:production -- --domain=ybxlabs.com --dns-backup=<the exported file>`. It deploys, smoke tests the Worker on `workers.dev`, and only if that passed attaches the domain. Cloudflare then replaces the domain's DNS record (the one pointing at Vercel) with one pointing at the Worker, without asking, and issues the certificate. The command waits for the domain and smoke tests it. Records of other names (`sayso`, `mail`, the mail records) are not touched. The command refuses to run without the saved records.
7. Send `www` to the root: in the zone, Rules, Redirect Rules, Create rule, the template "Redirect from WWW to Root" (`https://www.*` to `https://${1}`, 301, keep the query string). The `www` DNS record must stay proxied for the rule to apply.
8. Check: `npm run smoke -- https://ybxlabs.com --expect=production --token=<HEALTH_TOKEN>`; `curl -sI https://www.ybxlabs.com/about-us` answers 301 to `https://ybxlabs.com/about-us`; the mail records are the same as in step 5; the payment gateways' allowed domains and return addresses; the Apple Pay file at `/.well-known/apple-developer-merchantid-domain-association`; the Turnstile widget lists `ybxlabs.com`. Then submit `https://ybxlabs.com/sitemap.xml` to the search engines.
9. Leave the Vercel project as it is for a week: it is the way back. After that, remove the domain from it, and change the `www` record to the placeholder `AAAA 100::` (proxied).

From then on `npm run deploy:production` (without `--domain`) updates the live site: a domain stays attached until someone removes it.

### Going back

- **A bad release, the domain is fine:** `npx wrangler rollback --name ybxlabs-website`. This changes the code only.
- **Return the domain to the previous site:** (1) Workers and Pages, `ybxlabs-website`, Settings, Domains and Routes, remove `ybxlabs.com`. This also removes the DNS record Cloudflare made. By API: `GET /accounts/{account_id}/workers/domains?hostname=ybxlabs.com`, then `DELETE /accounts/{account_id}/workers/domains/{id}`. (2) Create the `ybxlabs.com` record again exactly as it is in the saved file (type, content, proxied). (3) Switch off the `www` redirect rule. This works for as long as the Vercel project still has the domain.
