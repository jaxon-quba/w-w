# AGENTS.md

A guide to this repository for AI agents and for people. It says what the site is made of, where things go, how to change it safely, and how to deploy it. Read sections 1 to 3 before touching anything.

## 1. What this is

The website of YBX Labs (`ybxlabs.com`): a marketing site for four products (FlavorAI, FlavorAI API, FlavorGPT, Sayso) and seven services, with a project brief, a contact form, job applications and the company's payment pages.

- **Framework:** Nuxt 4 (Vue 3, Nitro), Tailwind CSS 4, TypeScript. No CMS: content is typed files in `content/`.
- **Hosting:** Cloudflare Workers, for staging and production alike (`npm run deploy`, section 10). Nothing else: a build started on Vercel, where the previous site is hosted, stops with a message saying so. The browser tests run a plain Node build of the same code.
- **How it is served:** every page is rendered to HTML at build time and served as a static file. A small server (the Worker) runs only the API routes (`/api/*`), the redirects, the payment pages' shell and the 404 page.
- **The idea behind the design:** "Convergence". Scattered colored threads meet at the YBX mark and leave as one teal line. That line runs down every page, through every section, and ends beside the call to action.

### Rules that keep it working

1. **Content lives in `content/`.** Pages and components never contain copy about the company, a product or a service. They read it through `#content` (`content/index.ts`).
2. **Nothing is invented.** No placeholder clients, logos, certifications, numbers or quotes, not even marked as samples. Proof on the site is something a visitor can check: `content/proof.ts` lists products that are public and running, and each item says only what its own public page says and links to it. A client story is added only when the client has agreed to be named.
3. **Do not change payment logic.** `app/pages/payment/**`, `app/pages/pay.vue`, `server/api/payment/**`, `server/utils/{env,razorpay,turnstile,zoho-payments}.ts`, `app/composables/useTurnstile*.ts`, `app/utils/payment-checkout-backdrop.ts` and the logic in `app/components/TurnstileChallengeModal.vue` are carried over from the previous site. One line differs: the payment form opens in USD (`selectedCurrency` in `app/pages/payment/index.vue`). Their look is changed only from `app/layouts/payment.vue` (rules prefixed `body.payment-page`), which also hides the quick-amount chips.
4. **The legal texts are word for word.** Edit `content/legal/*.ts` only when the company changes a policy.
5. **Every color comes from the surface.** A section sets `data-theme="ink"` or `data-theme="paper"`; everything inside uses the semantic colors (`bg-bg`, `text-fg`, `text-muted`, `border-rule`, `text-accent`). Teal is reserved for the line and the smallest accents. Buttons are the inverse of the surface.
6. **Motion never hides content.** Everything is visible without scripts and with reduced motion. See section 6.
7. **The site speaks to a global audience.** It publishes no prices: work is quoted per engagement, and products link to their own sites for plans. It carries no local-market details: the registered office and its phone number appear once, in small print on the Contact page (payment providers require them), and nowhere else. Visible copy uses US spelling. Unit tests and browser tests fail on a price, a local detail or British spelling.
8. **Run `npm run check` before you finish**, and the browser tests when you changed anything a visitor can see (section 11).

## 2. Commands

Node 22.22 or newer (`.nvmrc`). Install with `npm ci`.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server at `http://localhost:3000`. Inquiries are written to `.data/inquiries.jsonl`. |
| `npm run check` | Lint, type checks, unit tests and the content audit check. Run before every commit. |
| `npm run test:e2e` | Builds the site and runs the browser tests on a desktop and a phone, with accessibility checks. |
| `npm run preview` | Builds for Cloudflare and runs it in the local Workers runtime (`http://localhost:8787`), with a local D1 database. Reads `.dev.vars`. |
| `npm run deploy` | Deploys to the **staging** Worker. See section 9. |
| `npm run deploy:production` | Deploys the **production** Worker. Does not touch the domain; going live is a third command (section 10). |
| `npm run deploy -- --dry-run` | Builds and lets Wrangler validate everything. Uploads nothing, needs no account. |
| `npm run smoke -- <address>` | Checks a running copy of the site (pages, redirects, API, robots, features). |
| `npm run og` | Redraws the share images in `public/og/`. Run after adding a page or changing a title. |
| `npm run content:audit` | Rewrites `docs/content-audit.md` (where content comes from, proof and its sources, pictures). |
| `npm run build` | Builds for Cloudflare Workers (a staging build unless `NUXT_SITE_ENV=production`). The deploy commands run it for you. |

The scripts set environment variables the Unix way (`NAME=value command`). On Windows use WSL.

## 3. Map of the code

```
content/                 Everything a visitor reads. Typed data, no logic.
  index.ts               The only door: listProducts(), findService(), listPages(), navigation() ...
  types.ts               The shape of every kind of content.
  site.ts                Company facts: name, contact address, social links, and the registered office.
  products.ts            The four products.      services.ts   The seven services.
  careers.ts             Roles (summary).         role-bodies.ts  Their full descriptions.
  pages/                 Copy for the home, about, engagement models and trust pages.
  legal/                 The three policies, word for word.
  scenes.ts              Data for the interactive product scenes.
  proof.ts               Proof a visitor can check: live products with their sources, and client stories.
  bodies.ts              Long texts, loaded only by the pages that show them.
  images/                Picture masters (+ sources.json: where each one comes from).

app/
  pages/                 One file per address. Product, service and role pages are `[slug].vue`.
  layouts/default.vue    Header, footer, the line, overlays. layouts/payment.vue: the payment pages.
  components/            Named by file name, whatever the folder (`<Btn>`, `<PageHero>`, `<SiteHeader>`).
    site/                Header, footer, phone menu, phone action bar, command palette, exit prompt.
    hero/                The home page hero.       home/     The home page's sections.
    scenes/              The four interactive product scenes.
    brief/  forms/       The project brief, the contact form, the job application.
    spine/               The line (SpineLine) and a section's label on it (SpineLabel).
  composables/           useBrief, useInquiry, usePageSeo, useOverlay, useUi, usePublicConfig ...
  plugins/               motion.client.ts (reveals, smooth scrolling), directives.ts (v-magnetic).
  utils/                 threads.ts (the hero's threads), thread-scene*.ts (WebGL), logo.ts.
  workers/               thread-scene.worker.ts: draws the hero off the main thread.
  assets/css/main.css    Design tokens, type scale, shared component classes, motion.

server/
  api/inquiries.post.ts  The one intake for every form.     api/health.get.ts   What is switched on.
  api/public-config.get.ts  Public settings set after the build (the Turnstile site key).
  api/payment/           Payment routes. Do not change.
  utils/inquiry/         settings, store (D1), deliver (email, webhook), guard (rate limit, Turnstile), reference.
  routes/                sitemap.xml, robots.txt, llms.txt, .well-known/security.txt (built from content).
  boot/env-names.ts      Accepts settings under their plain names on every host. Loaded first.

shared/                  Code used by both browser and server: inquiry.ts (the contract), inline.ts, brief.ts, text.ts.
modules/                 Build-time modules: icons.ts, images.ts, cloudflare-headers.ts.
scripts/                 deploy.mjs, smoke.mjs, og.mjs, content-audit.mjs.
tests/unit/              Vitest.            tests/e2e/   Playwright (+ support/mock-backend.mjs).
migrations/              The D1 schema.     wrangler.jsonc   The Worker: D1, rate limit, logs.
docs/content-audit.md    Generated: where content comes from, and what to read or confirm before launch.
.dev.vars.example        Every server-side setting.     .env.example   Every build-time setting.
```

Aliases: `#content` is `content/`, `#shared` is `shared/`, `~` is `app/`.

## 4. Changing content

All text supports light markup: `**strong**`, `_emphasis_` (set in the serif italic in headlines) and `[label](href)`.

Each content file exports a `provenance` note saying where its content comes from (`carried`, `new` or `mixed`). Keep it true when you edit the file, then run `npm run content:audit`.

### Add or change a product, a service or a role

Add an object to the array in `content/products.ts`, `content/services.ts` or `content/careers.ts` (plus `content/role-bodies.ts` for a role's description). The TypeScript type tells you every field. That is all: the page, the menus, the footer, the command palette, the brief's choices, the sitemap, `llms.txt` and the structured data are built from those arrays.

Then:
- a new **service** needs a picture: add `content/images/services/<name>.jpg`, name it in the service's `image`, write its `imageAlt`, and add a line to `content/images/sources.json`;
- a new **product** needs a scene: set `scene` to one of the existing scenes, or build a new one in `app/components/scenes/`, add its name to `SceneName` in `content/types.ts` and a line for it in `app/components/ProductScene.vue`;
- run `npm run og` to draw its share image, and `npm run content:audit`.

To remove a role that has been filled, delete it from both `careers.ts` and `role-bodies.ts`.

### Add a page

1. Create `app/pages/<name>.vue`. Copy the structure of `app/pages/engagement-models.vue`: `<PageHero>`, then sections, then `<CtaBand>`.
2. Call `usePageSeo({ title, description })` at the top.
3. Put its copy in `content/pages/<name>.ts` (with a `provenance` export) and export it from `content/index.ts`.
4. Add it to `listPages()` in `content/index.ts` (this puts it in the sitemap, `llms.txt`, the command palette and the browser tests) and, if it belongs in the menus, to `companyLinks` in `content/site.ts`.
5. `npm run og`, `npm run content:audit`, `npm run check`, `npm run test:e2e`.

### Pictures and icons

- **Pictures:** put the largest version you have in `content/images/` and show it with `<Pic name="folder/name" alt="..." sizes="..." />`. AVIF and WebP at four widths are made at build time. Restart `npm run dev` after adding a file. Record its origin in `content/images/sources.json`.
- **Icons:** write `<Icon name="ph:arrow-right" />` (Phosphor) or `simple-icons:github` (brand marks). Only icons that are used are bundled. A name that does not exist stops the build and says which file asked for it.

### Proof and client stories

`content/proof.ts` feeds the "In production" section of the home page.

- `liveProducts`: products of ours that are public. Each item quotes its product's own site and links to it; a unit test fails if the link is not the product's public URL. When a product site changes, change the item to match. A product with no public page does not go here.
- `clientStories`: empty today. Add an entry (client, sector, title, body, results, services, optional quote with the name and role of the person quoted) when a client has agreed to be named, and it appears under the live products. Never add an invented one.

## 5. Building pages: the parts to reuse

| Component | Use |
| --- | --- |
| `<PageHero label title lead>` | The top of every page except the home page. Slots: `actions`, `aside`, default. |
| `<SectionHead index label title intro>` | The top of a section: label on the line, headline, introduction. |
| `<SpineLabel index label>` | Just the label with the node the line passes through. |
| `<Headline text>` | A headline whose words rise into place. `_word_` is set in the serif italic. |
| `<Btn brief>` / `<Btn :brief="{ interests: ['web3'] }">` | Opens the project brief (optionally with choices made). `<Btn to="/trust">` is a link. |
| `<CtaBand>` | Closes every page. The line ends here. |
| `<FeatureGrid>`, `<StepLine>`, `<FaqList>`, `<FactRow>`, `<LinkCards>`, `<PlanList>` | Lists of features, steps, questions, numbers, links, plans. `<FaqList>` also writes the FAQ structured data. |
| `<Pic>`, `<Icon>`, `<TrustNotes>` | Pictures, icons, the four trust notes shown beside forms. |

A section is: `<section data-theme="paper" class="section-y"><div class="wrap"> ... </div></section>`. Alternate `ink` and `paper` down the page.

The header takes the colors of the surface under it as the page scrolls. A page whose first section is on paper (the policies) says so with `definePageMeta({ headerSurface: 'paper' })`, so the header is right from the first paint, before any script runs.

Classes from `main.css`: layout `wrap`, `wrap-flush`, `section-y`, `section-y-sm`; type `t-hero`, `t-h1` to `t-h4`, `t-lead`, `t-label`; parts `btn btn-primary|btn-secondary`, `card`, `field`, `link`, `ruled`, `prose-ybx`, `icon-tile`, `form-label`, `form-error`.

### The line

`<SpineLine>` (in the default layout) measures markers in the page and draws one path through them. Pages only place markers, and the components above already do:

- `data-spine-start` where the line begins (the home hero's mark),
- `data-spine-node` a station (inside `<SpineLabel>`),
- `data-spine-end` where it stops (inside `<CtaBand>`).

So: use `<SectionHead>` or `<SpineLabel>` at the top of each section and end the page with `<CtaBand>`, and the line draws itself.

## 6. Motion

- **On scroll:** add `data-reveal` (or `data-reveal="fade"`, `"scale"`) to an element; it fades up the first time it is scrolled to. `style="--reveal-i: 2"` staggers siblings. `<Headline>` does this for headlines. The plugin marks a seen element with the attribute `data-in`. Do not use a class for this: Vue rewrites the class list when a bound class changes.
- **On load, above the fold:** `class="rise"` with `style="--d: 3"` (order). Use `rise-solid` for the page's main introduction: it moves without fading, so the largest text is readable from the first frame (this is what keeps "largest contentful paint" low). These are pure CSS and need no script.
- **Never** hide content by default and reveal it with script. The hidden state only applies under `html.reveal-ready`, which the script sets itself.
- **Reduced motion:** `prefers-reduced-motion` turns every animation off in `main.css`. A new animation that uses script must check it too.
- **Smooth scrolling** (Lenis) runs only on devices with a mouse, never on phones and never on the payment pages. Scrollable overlays need `data-lenis-prevent`.
- **The hero** paints an SVG poster first (rendered on the server from `app/utils/threads.ts`). The live WebGL scene is drawn by a worker (`app/workers/thread-scene.worker.ts`) so it costs the page nothing while loading; it gives way to the poster for reduced motion, data saver, no WebGL2, or a device that cannot keep up.
- **Overlays** (menu, brief, palette, prompt) use `useOverlay()`: focus is kept inside, Escape closes, the page behind does not scroll, focus returns to the opener. They are loaded the first time they open.

## 7. Winning the enquiry

- **The brief** (`BriefForm.vue`): four steps (need, scope, engagement and timing, contact). The draft is kept in the visitor's browser (`localStorage`, key `ybx:brief:v1`). It opens as an overlay from any `<Btn brief>` and is a page at `/start`, which is where those buttons link when scripts are off.
- **Always within reach:** the header button, the phone action bar (`MobileActionBar.vue`, hidden wherever the page shows its own button or a form), the band that closes every page, and the command palette (Ctrl or Cmd + K). On a service or product page these site-wide buttons open the brief with that service or product already chosen (`usePageBriefPreset()`).
- **One polite prompt** (`ExitPrompt.vue`): once per visitor, desktop only, after 20 seconds, never on payment, legal, contact or brief pages.
- **Never lose a lead:** if the server cannot take an inquiry, the form keeps what was typed and offers email and Telegram with the text filled in.

## 8. Inquiries

Every form posts to `POST /api/inquiries`. The shape is defined once, in `shared/inquiry.ts` (zod), and used by the browser and the server.

```
type      project | contact | product | career | callback
contact   { name, email, company?, phone? }
details   { services?, product?, stage?, engagement?, timeline?, message?, role?, links? }
source    { page, referrer?, utm? }          added by useInquiry()
```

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
  "details": { "services": ["web3", "ai-ml"], "stage": "...", "engagement": "A dedicated team", "timeline": "...", "message": "..." },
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

## 9. Settings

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

## 10. Deploying

Everything runs on Cloudflare. Staging and production are two separate Workers, each with its own database and its own settings. Nothing is shared between them.

| | Staging | Production |
| --- | --- | --- |
| Command | `npm run deploy` | `npm run deploy:production` |
| Worker | `ybxlabs-website-staging` | `ybxlabs-website` |
| Address | `https://ybxlabs-website-staging.<account>.workers.dev` | its `workers.dev` address, and `https://ybxlabs.com` once the domain is attached |
| D1 database, created on the first deploy | `ybxlabs-website-staging-db` | `ybxlabs-website-db` |
| Search engines | asked to stay out | may index |
| Pages are built for | its own `workers.dev` address | `https://ybxlabs.com` |

One command does everything: it checks the account, runs lint, types and unit tests, builds, deploys, applies the database schema and runs the smoke test against the deployed address. It prints the address, and how to see logs and roll back. Neither command touches a domain, so both are safe to run at any time.

**Signing in.** A person at a terminal runs `npx wrangler login` once. CI and agents set `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` instead. The token needs three permissions on the account: Workers Scripts Edit, D1 Edit and Account Settings Read. Keep the token out of the repository and out of chat.

**From GitHub.** Actions, "Deploy to Cloudflare", Run workflow, choose staging or production. It needs the repository secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`, and it never attaches a domain.

**The "Deploy to Cloudflare" button** in `README.md`. Cloudflare copies the repository and builds it with `npm run build`. That build is a staging build (not indexable) until the build variable `NUXT_SITE_ENV=production` is set in the Worker's build settings.

**Rolling back the code:** `npx wrangler rollback --name <worker>`, or pick an earlier version in the Cloudflare dashboard. **Logs:** `npx wrangler tail --name <worker>`, or Workers Logs in the dashboard (logs and traces are on in `wrangler.jsonc`).

### Where things stand

As of 10 December 2026:

- **Staging is live** at `https://ybxlabs-website-staging.us-cf.workers.dev`: the Worker `ybxlabs-website-staging` with the database `ybxlabs-website-staging-db`. It has no settings yet, so inquiries are stored in D1 and email, the webhook, Turnstile and payments are off. It holds three test inquiries from the day it was deployed (name "Staging Check").
- That Cloudflare account does not hold the `ybxlabs.com` zone, so production cannot go there (see "Going live").
- **`ybxlabs.com` still shows the previous site.** Its DNS zone is on Cloudflare (nameservers `susan` and `keaton`), in another account, and the records for `ybxlabs.com` and `www` are proxied to a Vercel project. Both names answer with the old site.
- Merging this code does not change that. A Vercel project that is still connected to the repository stops at its build, with a message saying the site moved to Cloudflare, and goes on serving its last deployment.
- **The production Worker has not been deployed.**

### Going live (once, and only on the owner's word)

A Worker can only take a domain from a zone in its own Cloudflare account, so the production Worker is deployed in the account that holds the `ybxlabs.com` zone.

Before the day:

1. Sign in to that account. A token for going live needs the three account permissions above and, on the `ybxlabs.com` zone, Workers Routes Edit and DNS Edit.
2. `npm run deploy:production`. Then give the production Worker its settings (section 9): `npx wrangler secret bulk <file> --name ybxlabs-website`. At least `HEALTH_TOKEN`, the Turnstile pair, and the payment keys the old site uses.
3. Check the Worker on its `workers.dev` address: `npm run smoke -- <address> --expect=production --token=<HEALTH_TOKEN>`. Send one real inquiry and read it back (section 8). Make one small real payment through each gateway in use. Add the `workers.dev` host to the Turnstile widget while testing.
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

## 11. Quality

| Check | Command | Covers |
| --- | --- | --- |
| Lint and types | `npm run lint`, `npm run typecheck` | All code, including tests. |
| Unit tests | `npm test` | The inquiry contract, delivery and storage; content rules (slugs, links, pictures, proof sources, positioning, share images, title lengths); build helpers. |
| Browser tests | `npm run test:e2e` | Every page on a desktop and a phone (loads, no script errors, no sideways scroll, everything revealed); menus, search, the brief end to end with the signed webhook, the forms, the product scenes, the payment pages; axe-core accessibility checks. |
| Workers runtime | `npm run preview` then `npm run smoke -- http://localhost:8787` | The Worker itself, with a local D1. |
| Deploy dry run | `npm run deploy -- --dry-run` | Wrangler accepts the build. |

CI (`.github/workflows/ci.yml`) runs all of the above except the Workers runtime on every pull request, and checks that a build started on Vercel is refused.

The browser tests run against a real build with a stand-in for the backend. They send no email and touch no payment gateway. Tests pause for a second before sending a form, because a form sent faster than that is treated as a bot.

### Definition of done

- `npm run check` passes, and `npm run test:e2e` passes if a visitor can see the change.
- New copy is in `content/`, with a truthful `provenance`. Nothing is invented, and there are no prices or local-market details.
- It works on a 360 px wide phone and at 1920 px, with a keyboard alone, and with reduced motion.
- Text contrast meets WCAG AA on both surfaces; images have `alt`; controls are named by their visible text.
- A new page has `usePageSeo`, is in `listPages()`, and has a share image.
- No new dependency without a reason. No payment logic changed.

## 12. Before launch

`docs/content-audit.md` is the list: files with new wording to read, proof sources to re-check, generated pictures, company facts to confirm. Beyond content:

- Set the production settings (email, webhook, Turnstile, payments) and confirm with `/api/health`.
- Add real client stories to `content/proof.ts` when clients agree to be named.
- Make sure the `hi@ybxlabs.com` mailbox exists and is read: it is the public contact address and the default recipient of form emails.
- Read the new "AI and Machine Learning" service page, the Trust page and the Engagement models page.

## 13. Things that are easy to get wrong

- **A staging build looks like the real site but is not indexable.** `robots.txt` says `Disallow: /` and pages carry `noindex`. The smoke test tells you which kind a deployment is.
- **`fetch` on Workers rejects `redirect: 'error'`.** Use `'manual'` and treat a 3xx as a failure, as the webhook does.
- **`<noscript>` with elements inside breaks hydration.** Give it one string with `v-html` (see `app/pages/start.vue`).
- **A lazily loaded overlay mounts with `isOpen` already true.** `useOverlay()` handles it; new overlays should use it rather than their own focus code.
- **Deploy with `npm run deploy`, not with a bare `npx wrangler deploy`.** Run by hand in a terminal, Wrangler writes the database id it just created into `wrangler.jsonc`. That file is shared by staging and production, so committing the id would point both Workers at one database. A unit test fails if the id is there.
- **Wrangler does not ask before replacing a DNS record** when it attaches a domain from a script or CI. That is how going live works, and why `--domain` insists on a saved copy of the records (section 10).
- **A staging copy is built for its own address.** The first staging deployment to a new account builds twice: once to learn its `workers.dev` address, once more so that its share images and canonical links point there. The address is remembered in `.wrangler/ybx-deploy.json` (not committed), or asked from Cloudflare when an API token is set.
- **`node_modules/.cache/ybx-images`** holds encoded pictures. Deleting it only costs build time.
- **The first WebGL context is slow on machines without a graphics chip** (hundreds of milliseconds). That is why the hero runs in a worker; keep WebGL off the main thread.
- **During a page transition the old page is still in the document.** Code that measures or observes the page (the header's surface, the phone action bar) must wait until the page inside `<main>` has actually been replaced, not just for the route to change.
- **A mouse reaches a menu button before it clicks it.** The header menu opens on hover, so a click that follows must not close it, and a pointer crossing other buttons on its way into the open menu must not switch menus (`SiteHeader.vue`).

## 14. What was verified, and what was not

**Verified on Cloudflare, on staging (10 December 2026):** `npm run deploy` from start to finish on a real account, in both ways it can learn the staging address; the automatic creation of the D1 database on the first deploy and its reuse on the next; the schema step; the smoke test against the live address; a contact message and two project briefs sent from a browser, on a desktop and on a phone, and read back from D1; the rate limit (the sixth message within a minute from one address is refused).

**Not verified,** because each needs an account or a decision that was not available:

- The production deployment and going live. The `--domain` step has only been run as a dry run, and its refusals were exercised (no `--production`, no saved DNS records, a domain the site was not built for).
- Real payments through Razorpay, PhonePe and Zoho. The payment code is unchanged apart from opening in USD, and the Razorpay SDK was confirmed to reach Razorpay's API from the Workers runtime with a dummy key.
- Sending email through Resend.
- The signed webhook against the real backend. It is covered locally and in the browser tests, against a stand-in.
- Turnstile with real keys on a deployed Worker. It is covered in the local Workers runtime with Cloudflare's test keys.
