# YBX Labs website: agent guide

## What this is

The website of YBX Labs, an engineering practice with four services and four products of its own. It is written for a business leader deciding whether to bring YBX a project, so every page starts from the side of the person who runs the software and only then explains the engineering.

Three ideas hold the site together. Keep them when you change it.

1. **Say it plainly, then show the work.** The home page says what YBX builds, offers one action ("Discuss a project"), and then shows one real product, Sayso, from both sides at once: the renter's phone at the signing step and an enlarged detail of the record staff open at the counter. The two pictures are placed so the signature sits on one line in both. Captions tell the story; the "Trace the signature" switch only lights the connection, so nothing depends on pressing it.
2. **Business first, engineering second.** A service page reads in a fixed order: the situation, the problem, what the team gets, the decision, its limits, the signs the people running it watch for, and the handover. A product page leads with the situation it answers and names who each part is for.
3. **Real pictures and examples are never confused.** Product pictures are real screens, credited, with demo data named. Engineering examples are set in type under the label "Illustrative example". The site has no invented clients, numbers, prices or endorsements.

The look is graphite type on a pale stone ground, one typeface (Host Grotesk), and one accent, a deep burgundy, kept for actions and the current place in the navigation. Product pictures keep their own colors. Navigation is conventional, scrolling is native, and nothing moves until a visitor asks it to. Pages are pre-rendered and readable with scripts off. The company's name and mark identify the firm in the header, footer and icons; no part of the design is built on them.

## Editing the site

| Area | Source and conventions |
| --- | --- |
| Home | `content/home.ts`, `app/pages/index.vue`, `app/components/home/SaysoPortrait.vue`. Sections in order, with the fragment each answers to: introduction (`#arrival`), the Sayso portrait (`#work`), four situations (`#build`), four products (`#products`, and each product's slug), the conversation (`#start`). The introduction has exactly one link. |
| Sayso portrait | The two pictures and where each signature sits come from `content/images/sayso/` (see Pictures below). The alignment is arithmetic on those measurements in `SaysoPortrait.vue`; do not nudge it by hand. The switch is a checkbox styled with `:has()`: no script. On screens under 60rem two close crops are stacked. |
| Services | `content/services.ts`, `service-types.ts`, `app/pages/services/[slug].vue`. AI and ML, Web3 and Blockchain, Architecture Planning and Engineering, Open Source: these four only. Each has `situation` (one sentence, in the client's words), `fit`, then `problem`, `outcome`, `decision`, `limits`, `watch` (signs and what each means) and `handover`. Say what a decision does not do as plainly as what it does. |
| Products | `content/products.ts`, `product-types.ts`, `app/pages/products/[slug].vue`. FlavorGPT and Sayso link to their public sites; FlavorAI and FlavorAI API offer a brief with that interest preselected. A section may carry a real `screen`; an `exhibit` is either real pictures (`stills`, `workspace`) or a labeled example (`trace`, `request`). State only what the product's own site or the screenshots show, including its limits. |
| Article frame | `ArticleSheet.vue` (head, optional picture, rows, closing, next page) and `ArticleRow.vue` (a numbered, named part). Service and product pages use nothing else for layout. `ServiceFigure.vue` and `ProductExhibit.vue` draw the illustrative examples. |
| About, Careers and Contact | `content/pages/`, `content/careers.ts`, `content/role-bodies.ts`. Roles have an application form. The merchant office and phone are shown on Contact only. |
| Project brief and forms | `/start?interest=<slug>`, `app/components/brief/`, `app/components/forms/`, `app/composables/useInquiry.ts`. Preserve source, validation, errors, retry, receipt and reference. |
| Policies | `content/legal/` and `LegalPage.vue`. Preserve policy wording; it is not marketing copy. |
| Payments | Keep gateway logic, query handling, default currency, callback and Turnstile behavior intact. Visual changes belong in `app/layouts/payment.vue`, which restyles the pages through the class `payment-page` on the body. The layout sets that class before the first paint; without it the pay button shows in its older blue for a moment, most visibly in Safari. See [PAYMENT_SETUP.md](PAYMENT_SETUP.md). |
| Navigation and layout | `app/components/site/` and `layouts/default.vue`. The header stays in view; the footer lists every service, product and company page. Native links and a `<details>` phone menu. |
| Style | `app/assets/css/main.css` holds the tokens (`--ground`, `--ink`, `--muted`, `--line`, `--accent` and so on) and the shared classes (`.wrap`, `.eyebrow`, `.display-title`, `.section-title`, `.lead`, `.btn`, `.text-link`, form classes). Components use the tokens, never a literal color, and the accent only for something a visitor can act on. |
| Discovery | `content/index.ts` supplies `listPages()`, the sitemap and `llms.txt`; `usePageSeo` controls titles, canonicals, indexing and share cards. Keep retired paths redirecting and inbound home fragments resolving to their original subject. |

Use the typed catalog through `#content`. Long descriptions and policies are loaded from `content/bodies.ts`. Keep each content file's `provenance` note accurate. Global positioning: no prices, no currency amounts and no local-market details in copy; US spelling. Write enough for a decision to be understood, and no more: there is no one-screen limit and no word quota.

### Pictures

Masters live in `content/images/` and every one is listed with its origin in `content/images/sources.json`. Use `<Pic name="flavorgpt/chat" alt="..." sizes="..." />`; build-time modules encode responsive AVIF/WebP and collect the inline icons the app uses.

- **Sayso stills.** `npm run sayso-captures` retakes the four pictures from the product film on Sayso's public home page (it needs Chrome; set `CHROME_PATH` to use an installed one) and rewrites `content/images/sayso/geometry.json`: the crops the image module cuts (`sayso/record-detail`, `sayso/signing-close`) and where the signature sits in each picture. The film's people and shop are Sayso's demo data; wherever a still appears, the credit line says so. Restart the dev server after a retake.
- **Crops.** A crop becomes a picture named `<master>-<crop>`. FlavorGPT's are listed in `modules/images.ts`; a folder's `geometry.json` can supply its own.
- **Share images and icons.** `npm run share-images` redraws `public/og/` (one 1200 × 630 JPEG per public page), the payment backdrop and the site icons, in the site's typeface from `scripts/fonts/`. Run it after changing a title, a situation, the page list or the palette, and commit the results.

No picture is evidence of usage counts or service levels, and none is recreated or retouched: a crop, a mask around a handset and a mark laid over a picture are the only changes made.

## Running and checking

Node 22.22.3 or newer supported LTS; `npm ci`, then `npm run dev`. Nuxt 4 / Vue / Nitro prerender the public site. Cloudflare Workers serves the API, redirects, payment shells and error pages. A Node build with local intake is available for browser tests.

- `npm run content:audit`: regenerate [the source register](docs/content-audit.md).
- `npm run check`: lint, type-check, unit tests (catalog, content sources, intake and server) and verify the source register.
- `npm run test:e2e`: production-like build and Playwright, on a desktop and a phone. `tests/e2e/editorial.spec.ts` runs with scripts off and checks what a visitor must be able to read and do without them: one action in the introduction, the Sayso outcome from two pictures and their captions with the switch untouched, both signatures on one line, the switch from the keyboard, and the reading order of every service and product page. The other specs cover page discovery, keyboard and phone navigation, forms with a signed mock webhook, payment routes, widths from 320 to 1920 px and accessibility.
- `npm run preview`, then `npm run smoke -- http://localhost:8787`: local Workers runtime. `npm run deploy -- --dry-run` validates the deployment bundle without uploading it.
- Look at the result in a browser, on a desktop and a phone: the typography, the reading order and how the two Sayso pictures sit together. Check from 320 px up, with reduced motion and with the keyboard only. The browser tests run in Chrome; the portrait relies on `:has()`, container units and `svh`, so after changing it look at it in Safari (WebKit) and Firefox too. `html[data-app-ready]` is for interactive tests, not for gating content.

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

One command does everything: it checks the account, runs lint, types and unit tests, builds, deploys, applies the database schema and runs the smoke test against the deployed address. For a few seconds after a deployment some requests are still answered by the build before; the smoke test waits until the new build answers several times in a row, so a failure it reports belongs to the new build. It prints the address, and how to see logs and roll back. Neither command touches a domain, and changes to the production Worker require a separate release decision.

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
