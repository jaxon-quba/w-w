# AGENTS.md

A guide to this repository for AI agents and for people. It says what the site is made of, where things go, how to change it safely, and how to deploy it. Read sections 1 to 3 before touching anything.

## 1. What this is

The website of YBX Labs (`ybxlabs.com`): four products (FlavorAI, FlavorAI API, FlavorGPT, Sayso), four services, careers, contact, a one-sheet project brief, and the company's payment pages.

- **The idea:** every page asks one question a buyer really has and answers "Yes." (The company began as YesbhautikX.) The only "No." is the page that does not exist.
- **The world:** behind every page is one real-time 3D scene, a white studio floor painted as an airfield, with a flock of folded-paper darts. The logo is a folded dart cut in four. While a question is open the flock flies loose, as white paper; when the answer is given it locks into a formation, drawn in ink. Every page has a station on the runway and a formation of its own.
- **The look:** white floor, ink-black type, one accent (international orange). Two typefaces: Archivo, a variable family set condensed for questions and wide for the answer, and B612 Mono for small labels. No stock or generated pictures: everything is drawn by code, plus real screenshots of FlavorGPT.
- **The layout:** on a wide screen the words are on the left, the formation on the right, and what can be touched lies under the formation as a sheet of paper. On a phone the formation has the top of the screen and everything else is stacked below it, within reach of a thumb.
- **Framework:** Nuxt 4 (Vue 3, Nitro), Tailwind CSS 4, TypeScript, three.js in a Web Worker, Lenis, GSAP (the brief's fold only). No CMS: content is typed files in `content/`.
- **Hosting:** Cloudflare Workers, for staging and production alike (`npm run deploy`, section 10). Nothing else: a build started on Vercel, where the previous site is hosted, stops with a message saying so.
- **How it is served:** every page is rendered to HTML at build time and served as a static file, with all of its words in it. A small server (the Worker) runs only the API routes (`/api/*`), the redirects, the payment pages' shell and the 404 page.

### Rules that keep it working

1. **Content lives in `content/`.** Pages and components never contain copy about the company, a product or a service. They read it through `#content` (`content/index.ts`).
2. **Say little.** Every page has a word budget, and a unit test holds it: 220 words for the home page, 130 for a product, 100 for a service, 160 for About. A page is a label, a question, the answer, a sentence or two, a few facts and something to touch. No FAQ, no feature grid, no process list. If a page needs more words, the page is wrong.
   A product or a service is **one screen** on a laptop (a browser test holds that at three window sizes): what does not fit goes in a slim band under it, not into the screen.
3. **Nothing is invented.** No placeholder clients, logos, certifications, numbers or quotes. A product is called "Live" only when it has a public site of its own, and the site says about it only what that site says.
4. **The services are the four the company offers publicly:** AI and ML, Web3, Architecture, Open source. A unit test names them.
5. **Do not change payment logic.** `app/pages/payment/**`, `app/pages/pay.vue`, `server/api/payment/**`, `server/utils/{env,razorpay,turnstile,zoho-payments}.ts`, `app/composables/useTurnstile*.ts`, `app/utils/payment-checkout-backdrop.ts` and the logic in `app/components/TurnstileChallengeModal.vue` are carried over from the previous site. One line differs: the payment form opens in USD (`selectedCurrency` in `app/pages/payment/index.vue`). Their look is changed only from `app/layouts/payment.vue` (rules prefixed `body.payment-page`), which also hides the quick-amount chips.
6. **The legal texts are word for word.** Edit `content/legal/*.ts` only when the company changes a policy.
7. **On paper, orange is never text.** It is too light to read on white. It marks the one thing to look at: the full stop of "Yes.", the button that starts a project, the visitor's own dart, the thing set aside. Everything else is ink on the floor color. (On the menu's black board, "Live" is orange: there it reads.)
8. **Every word is in the HTML, and nothing waits for the world.** The world is decoration with meaning, not content. A page works with scripts off, with reduced motion, and on a device that cannot draw the world: it then shows a still frame of the same scene (section 6).
9. **The site speaks to a global audience.** It publishes no prices and carries no local-market details: the registered office and its phone number appear once, in small print on the Contact page (payment providers require them). Visible copy uses US spelling. Unit tests and browser tests fail on a price, a local detail or British spelling.
10. **Run `npm run check` before you finish**, and the browser tests when you changed anything a visitor can see (section 11).

## 2. Commands

Node 22.22 or newer (`.nvmrc`). Install with `npm ci`.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server at `http://localhost:3000`. Inquiries are written to `.data/inquiries.jsonl`. |
| `npm run check` | Lint, type checks, unit tests and the content audit check. Run before every commit. |
| `npm run test:e2e` | Builds the site and runs the browser tests on a desktop and a phone, with accessibility checks. |
| `npm run stills` | Draws the still frames of the world (`public/world/`), the share images (`public/og/`) and the payment pages' background. Needs Chrome. Run after changing how the world looks, a page's question, or the page list, and commit the result. `-- --draft` is quick and rough; `-- --only=sayso` draws one. |
| `npm run preview` | Builds for Cloudflare and runs it in the local Workers runtime (`http://localhost:8787`), with a local D1 database. Reads `.dev.vars`. |
| `npm run deploy` | Deploys to the **staging** Worker. See section 10. |
| `npm run deploy:production` | Deploys the **production** Worker. Does not touch the domain; going live is a third command (section 10). |
| `npm run deploy -- --dry-run` | Builds and lets Wrangler validate everything. Uploads nothing, needs no account. |
| `npm run smoke -- <address>` | Checks a running copy of the site (pages, redirects, API, robots, features). |
| `npm run content:audit` | Rewrites `docs/content-audit.md` (where content comes from, live products, pictures). |
| `npm run build` | Builds for Cloudflare Workers (a staging build unless `NUXT_SITE_ENV=production`). The deploy commands run it for you. |

Add `?world=0` to any address to switch the world off for that visit (still frames, plain sections), or `?world=1`, `2` or `3` to force a quality tier whatever the frame rate. The browser tests use both.

The scripts set environment variables the Unix way (`NAME=value command`). On Windows use WSL.

## 3. Map of the code

```
content/                 Everything a visitor reads. Typed data, no logic.
  index.ts               The only door: listProducts(), findService(), departuresBoard(), listPages() ...
  types.ts               The shape of every kind of content.
  site.ts                Company facts: name, contact address, social links, and the registered office.
  film.ts                The home page: its seven chapters and the words on what can be touched.
  products.ts            The four products (and FlavorGPT's real screens).      services.ts   The four services.
  careers.ts             Roles (summary).         role-bodies.ts  Their full descriptions.
  pages/                 About, and the few lines of Careers, Contact, Start and "not found".
  legal/                 The three policies, word for word.
  bodies.ts              Long texts, loaded only by the pages that show them.
  images/                Real screenshots of FlavorGPT (+ sources.json: where each one comes from).

app/
  world/                 The 3D world. Plain TypeScript and three.js; no Vue.
    config.ts            Stations of the runway, camera framing for wide and tall screens, colors, dart counts.
    formations.ts        Where each dart goes in each formation. Pure arithmetic; unit tested.
    flock.ts             How the flock flies and locks: thirteen numbers per dart, per frame.
    scene.ts             Drawing: floor, darts, shadows, focus. `createWorld(canvas)`.
    shaders.ts  sun.ts   The shaders; the light by the visitor's clock.
    floor-art.ts         The numbers painted on the runway.
    worker.ts            Runs the scene off the page's thread; steps quality down if frames are slow.
    messages.ts          What the page and the worker say to each other.
    still-entry.ts       Draws one still frame; used by scripts/stills.mjs only.
  composables/
    useWorld.ts          The page's side of the world: start, `set({ station, lock, ... })`, fall back to stills.
    useFilm.ts           The home page as a film: scroll position to camera and flock.
    useStation.ts        Puts the flock at a page's station. useCoveredWorld(): pages with no world behind.
    useFit.ts            Sizes a screen's big type down until its words fit the height they have.
    useSound.ts          Sound, synthesized, off until switched on.
    useStatus.ts         Real readings for the status line.     useOwnDart.ts  The visitor's orange dart.
    useInquiry.ts        Sends a form to /api/inquiries.        usePageSeo.ts  Titles, canonical, share image.
  pages/                 One file per address. Product, service and role pages are `[slug].vue`.
  layouts/default.vue    The world, header, footer, status line, menu. layouts/payment.vue: the payment pages.
  components/
    world/               WorldCanvas: the canvas behind every page.
    film/                FilmChapter, FilmStart, FilmYes (the answer), FilmStill (a still frame).
    touch/               What can be touched: VerifyTouch, RouterTouch, ScreenTouch, SignTouch.
    brief/               PaperBrief (the sheet that folds), StartBlock (question + sheet).
    site/                SiteHeader, DeparturesBoard (the menu), StatusLine, SiteFooter.
    forms/               ContactForm, ApplicationForm.
    OneScreen.vue        The layout of every one-screen page.   FactList, LegalPage, Pic, Icon, RichBlocks.
  plugins/scroll.client.ts   Arriving elements (`data-rise`), smooth scrolling, "the app has started".
  utils/location.ts      loadedUrl(): the address the page was loaded with (see section 13).
  assets/css/main.css    The look: colors, type, buttons, paper, forms.

server/
  api/inquiries.post.ts  The one intake for every form.     api/health.get.ts   What is switched on.
  api/public-config.get.ts  Public settings set after the build (the Turnstile site key).
  api/payment/           Payment routes. Do not change.
  utils/inquiry/         settings, store (D1), deliver (email, webhook), guard (rate limit, Turnstile), reference.
  routes/                sitemap.xml, robots.txt, llms.txt, .well-known/security.txt (built from content).
  boot/env-names.ts      Accepts settings under their plain names. Loaded first.

shared/                  Code used by both browser and server: inquiry.ts (the contract), inline.ts, text.ts.
modules/                 Build-time modules: icons.ts, images.ts, cloudflare-headers.ts.
scripts/                 deploy.mjs, smoke.mjs, stills.mjs, content-audit.mjs.
public/world/            Still frames of every station, wide and tall (generated; committed).
public/og/               Share images, one per page (generated; committed).   public/fonts/  The two typefaces.
tests/unit/              Vitest.            tests/e2e/   Playwright (+ support/mock-backend.mjs).
migrations/              The D1 schema.     wrangler.jsonc   The Worker: D1, rate limit, logs.
docs/content-audit.md    Generated: where content comes from, and what to read or confirm before launch.
.dev.vars.example        Every server-side setting.     .env.example   Every build-time setting.
```

Aliases: `#content` is `content/`, `#shared` is `shared/`, `~` is `app/`.

## 4. Changing content

Each content file exports a `provenance` note saying where its content comes from (`carried`, `new` or `mixed`). Keep it true when you edit the file, then run `npm run content:audit`.

### The shape of a page's copy

Every page is an `Answer`: `ask` (a question a buyer would actually ask, ending in a question mark) and `because` (one or two sentences that back the "Yes."). Around it go a label, a few facts or lines, and buttons. That is all there is room for (rule 2). Write the question first. If the honest answer is not "yes", the page should not exist.

### Add or change a product, a service or a role

Add an object to the array in `content/products.ts`, `content/services.ts` or `content/careers.ts` (plus `content/role-bodies.ts` for a role's description). The TypeScript type tells you every field. The page, the menu's row, the home page's chapter or line, the brief's choices, the sitemap, `llms.txt` and the structured data are built from those arrays.

Then:
- a new **product** needs a formation: point `formation` at a station of the world, or add a station (section 6), a line in `film.products`, and, if it has something to touch, a component in `app/components/touch/`. Real screens of it go in `screens`: the flock shows them, a still frame is drawn for each, and its page shows them flat;
- a new **service** needs a shape: `shape` picks one of the four shapes of the build station, or add a fifth (section 6), and update the unit test that names the services;
- `kind` (products) and `tag` (services) must fit the menu's board: 27 characters. A unit test checks;
- run `npm run stills` for its still frame and share image, then `npm run content:audit` and `npm run check`.

To remove a role that has been filled, delete it from both `careers.ts` and `role-bodies.ts`. The Careers page, the menu and the flock's formation on that page (a skein in which one dart per open role is still paper-white) all count the roles. Then `npm run stills -- --only=careers`.

### Add a page

1. Create `app/pages/<name>.vue` around `<OneScreen>` (copy `app/pages/about-us.vue`), and call `usePageSeo({ title, description })` and `useStation('<station>')`.
2. Put its copy in `content/pages/` (with a `provenance` export) and export it from `content/index.ts`.
3. Add it to `listPages()` (sitemap, `llms.txt`, browser tests), to `departuresBoard()` if it belongs in the menu, to `shareImages()` in `scripts/stills.mjs`, and give it a word budget in `tests/unit/content.test.ts`.
4. `npm run stills`, `npm run content:audit`, `npm run check`, `npm run test:e2e`.

### Pictures and icons

- **Pictures:** only real screens of real products. Put the largest version in `content/images/`, name it in the product's `screens`, and record its origin in `content/images/sources.json` (a unit test fails while one is missing, or if one is not a screenshot). `<Pic name="folder/name" alt="..." sizes="..." />` shows one flat. AVIF and WebP at four widths are made at build time. Restart `npm run dev` after adding a file.
- **Icons:** write `<Icon name="ph:arrow-right" />` (Phosphor). Only icons that are used are bundled. A name that does not exist stops the build and says which file asked for it.

## 5. Building pages: the parts to reuse

| Part | Use |
| --- | --- |
| `<OneScreen still label kind ask because :said>` | Every page that is one screen. Default slot: the page's buttons. Slot `aside`: something to touch, which lies under the formation on a wide screen. Slot `below`: a band under the first screen (`class="below band"`). Slot `status`: a tag after the label. |
| `useStation('careers', { variant })` | Puts the flock at the page's station. Returns `said`, which turns true as the flock gathers: pass it to `<OneScreen>`. |
| `<FilmYes :said>` | The answer. It opens from narrow and light to wide and heavy when `said` turns true. `word="No"` on the error page. |
| `<FilmChapter id station number label ask because :score :reserve>` | One chapter of the home page. `score(progress)` says what the world does through it. Default slot: something to touch. Slot `links`: where to go next. `reserve`: on a phone, the share of the screen's height the formation needs. |
| `useFit({ frame, height, room })` | Sizes the big type (everything multiplied by `--fit`) down until the words fit. `FilmChapter` and `OneScreen` use it; before the type gets small, it marks the frame `data-compact`, and a phone drops the thing to touch instead. |
| `<FilmStill station>` | The still frame of a station, wide or tall. Fades out when the world is live. |
| `<FactList :items>` | Two or three facts side by side, in a band. |
| `<VerifyTouch>`, `<RouterTouch>`, `<ScreenTouch :screens>`, `<SignTouch>` | What can be touched. Each tells the world what was done (`v-model`), so the formation answers. In the film on a phone each has a shorter form. |
| `<PaperBrief @sent>` / `<StartBlock>` | The brief; the brief with its question. |
| `<Pic>`, `<Icon>`, `<RichBlocks>`, `<LegalPage slug>` | Pictures, icons, long text, a policy. |

Classes from `main.css`: layout `wrap`, `below`, `band`, `actions`; type `t-ask`, `t-ask-2`, `t-yes`, `t-lead`, `t-body`, `t-small`, `t-label`, `t-mono`; parts `btn` (`btn-orange`, `btn-line`, `btn-small`), `go` (a quiet link with an arrow), `link`, `sheet` (white paper with a shadow), `chip` (`chip-sheet` where it lies on the floor), `field`, `field-label`, `field-error`, `status-tag`, `prose`, `reading`.

The big type is sized in `--vu`: a hundredth of the window's width, or less when the window is low for its width (`--size-ask`, `--size-yes`). A screen-high composition then fits a 1366 by 643 laptop window as it fits a tall one. Use those sizes, not `vw`, for anything that must fit one screen.

A sheet's shadow falls the way the darts' shadows do: `useWorld()` sets `--sun-x` and `--sun-y` from the visitor's clock, and `.sheet` uses them.

The menu is `DeparturesBoard.vue`: a split-flap board with a row per destination from `departuresBoard()`. Each row is an ordinary link with an ordinary name for screen readers; the flaps are for the eye.

## 6. The world

One scene for the whole site (`app/world/`). The camera travels down a runway; each page has a **station** on it (`STATIONS` in `config.ts`), 64 units apart, with its number painted on the floor. At a station the flock holds a **formation**.

```
page (Vue)                                     worker (three.js)
  useWorld().set({ station, lock, phase, ... })  ->  scene.ts: camera, light, shadows, focus
  useFilm(): scroll -> station + lock                 flock.ts: where every dart is
  useStation('about')                                 formations.ts: where each dart goes
                                                 <-  ready / stats / gone
```

**What the page tells the world** (`WorldState`): `station` (a station's index, plus the fraction travelled to the next), `lock` (0 loose, 1 in formation), `phase` (progress inside a formation: squadrons merging, a signature closing into a seal), `variant` (which shape of the build station; which squadron disagrees; which way the stream takes behind the ring), `mosaic` and `picture` (the FlavorGPT screen), `pointer`. Everything is eased inside the worker, so the page may jump. A jump of more than two stations is not flown: the studio goes white and comes back there.

**Where the world is on the page:** behind the home page it is fixed, and the page scrolls over it. On every other page it is the first screen and scrolls away with it (`world.setTravels(true)`, which `useStation` calls); it stops drawing once it is out of sight.

**How a dart moves** (`flock.ts`): loose, it flies with its ribbon, a looping path shared with about 150 others, and leans towards the pointer or a finger. When `lock` rises it leaves for its place in the formation, each dart a little later than the last (`delay`), and turns from paper to ink. Darts beyond the formation's count keep flying, further back.

**Formations** (`formations.ts`) are lists of places in a small space of their own, about eight units wide; `flock.ts` moves them to the station and scales them for the screen. To add one: write a function that returns `{ slots, animate? }`, add its station to `STATIONS` and to `buildFormation`, and add a number for it in `floor-art.ts`. The unit tests in `tests/unit/world.test.ts` then check it without being told.

**Two framings** (`FRAMING`): `wide` puts the formation to the right and leaves the left for words; `tall` (screens narrower than 4:5) puts it in the top of the screen and leaves the bottom, where a thumb reaches, for words. Change both when you change one. On a wide screen each station's number is painted on the floor, left of the centerline, where the floor is clear between the words and the sheet; on a tall one the words cover the floor and nothing is painted under them.

**Quality** (`scene.ts`, `worker.ts`): three tiers (1,100, 2,400 or 4,000 darts; simpler shadows and no focus blur at the lowest), and a cap on the pixels drawn, so a very large window is drawn a little coarser rather than slower. `useWorld` picks a starting tier from what the device says of itself, on the careful side: the top tier only for a desktop with eight cores and 8 GB, never for graphics built into an Intel processor, and the middle tier on a phone only for an iPhone or a strong Android. The worker then steps down if frames take longer than 33 ms for a second and a half, and from the lowest tier gives up (`gone`), after which the page shows still frames. A browser that draws with the processor gets the lightest profile. A step down rebuilds the flock, which shows; starting a tier too low does not.

**When there is no world:** reduced motion, data saver, no `OffscreenCanvas`, `?world=0`, or `gone`. `html[data-world]` is then `still`, `<FilmStill>` stays visible, and the home page lays out as plain sections (`useFilm` does not start). Nothing else changes: the words never depended on it.

**Decided before the first paint:** a few lines of script in the page's head (`nuxt.config.ts`) add `html.is-live` (the script is running, so what "arrives" may start hidden) and, on a visit that gets the world, `html.film`. So the first thing drawn is already right: the question, with its answer still to come. If the app has not started eight seconds later, both classes are taken back and everything is simply there.

**Still frames** (`npm run stills`) are drawn by the same `scene.ts`, in Chrome, at the highest quality, then saved to `public/world/<station>-wide|tall.avif|webp` (`build-0` to `build-3` for the shapes of the build station; `flavorgpt-1`, `flavorgpt-2` for a product's further screens). Share images in `public/og/` are made from them. They are committed; unit tests fail if one is missing. Redraw them whenever the world's look changes.

**The light** (`sun.ts`) follows the visitor's local time: east and low in the morning, high at noon, west and low in the evening, a cool lamp at night. Only light and shadows change, never the floor, so text reads the same at any hour.

**Small things that are on purpose:** the mark, while held, has a slow wave running through it; paper goes into the ring and ink comes out, and behind the ring the stream swings over to the model that was picked; the visitor's signature replaces the flock's own; on the Careers page one dart per open role is still paper-white; a brief that is sent folds into a dart and joins the flock as the visitor's own orange one, remembered in `localStorage` (`ybx:dart`); a pointer leaving by the top of the window makes the flock form an arrow pointing at the start button, at most once every nine seconds, instead of a popup; sound is synthesized (`useSound`), off until switched on.

## 7. Motion and the film

- **The home page** (`useFilm.ts`, `FilmChapter.vue`): each chapter is a tall block whose screen-high stage stays put (`position: sticky`) while it scrolls. Progress 0 to 1 over that time drives the chapter: the question arrives at once, the flock gathers from 0.12 to 0.42, the answer is given at 0.44, everything leaves after 0.9. Between two chapters is one screen of travel with no words. The last chapter (the brief) is not held: a form should scroll as a form does.
- **A chapter fits its stage:** `useFit` sizes the question and the answer down until the chapter fits the window (`--fit`), so a chapter never needs scrolling inside itself. On a phone the top of the screen is the formation's (`reserve`), and the thing to touch is dropped before the question gets small.
- **The first answer:** the first chapter opens with the mark held; a moment after the world is running it breaks into flight and the answer is given. Coming back to the very top plays it again.
- **Arriving:** an element with `data-rise` rises into place the first time it is scrolled to (`style="--i: 2"` staggers). The hidden state applies only under `html.is-live`, so without scripts everything is simply there.
- **Reduced motion** turns every animation off in `main.css`, keeps the world still, and lays the home page out as plain sections. A new animation that uses script must check `prefers-reduced-motion` too (the board's flaps and the brief's fold do).
- **Smooth scrolling** (Lenis) runs only on devices with a mouse, never on phones and never on the payment pages. Scrollable overlays need `data-lenis-prevent`.
- **Overlays** (the menu) use `useOverlay()`: focus is kept inside, Escape closes, the page behind does not scroll, focus returns to the opener.

## 8. Inquiries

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

- **Staging is live** at `https://ybxlabs-website-staging.us-cf.workers.dev`: the Worker `ybxlabs-website-staging` with the database `ybxlabs-website-staging-db`. It has no settings yet, so inquiries are stored in D1 and email, the webhook, Turnstile and payments are off. It holds five test inquiries sent while checking it (name "Staging Check").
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
| Unit tests | `npm test` | Content rules (word budgets, the four services, the menu's columns, positioning, still frames and share images present, picture sources); the world's arithmetic (every formation, the flock reaching its places, the light at every hour); the inquiry contract, delivery and storage; build helpers. |
| Browser tests | `npm run test:e2e` | Every page on a desktop and a phone (loads, no script errors, no sideways scroll, everything arrived, no prices or local details); the home page as plain sections and as a film; what can be touched; the brief end to end with the signed webhook, including the fold; the forms; the menu; redirects; the world starting, standing down and coming back; the payment pages; axe-core accessibility checks. |
| Workers runtime | `npm run preview` then `npm run smoke -- http://localhost:8787` | The Worker itself, with a local D1. |
| Deploy dry run | `npm run deploy -- --dry-run` | Wrangler accepts the build. |

CI (`.github/workflows/ci.yml`) runs all of the above except the Workers runtime on every pull request, and checks that a build started on Vercel is refused. The browser tests there use the runner's own Chrome; Playwright's Chromium is fetched as a spare, and a runner image that lacks the font packages it asks for does not fail the job.

The browser tests run against a real build with a stand-in for the backend. They send no email and touch no payment gateway. Most of them visit with `?world=0`, which is the same on every machine; the tests of the world itself use `?world=1`. Tests pause for a second before sending a form, because a form sent faster than that is treated as a bot.

How the world *looks* is judged by eye: read the still frames in `public/world/` after `npm run stills`, on both shapes.

### Definition of done

- `npm run check` passes, and `npm run test:e2e` passes if a visitor can see the change.
- New copy is in `content/`, with a truthful `provenance`, inside its word budget. Nothing is invented, and there are no prices or local-market details.
- It works on a 320 px wide phone and at 1920 px, with a keyboard alone, with reduced motion, and with `?world=0`.
- Text contrast meets WCAG AA; orange is not used for text; controls are named by their visible text.
- A new page has `usePageSeo`, is in `listPages()`, has a still frame and a share image.
- If the world's look changed, the still frames were redrawn and looked at.
- No new dependency without a reason. No payment logic changed.

## 12. Before launch

`docs/content-audit.md` is the list: files with new wording to read, the live products to re-check, company facts to confirm. Beyond content:

- Set the production settings (email, webhook, Turnstile, payments) and confirm with `/api/health`.
- Make sure the `hi@ybxlabs.com` mailbox exists and is read: it is the public contact address and the default recipient of form emails.
- Open the staging copy on a real phone and a real laptop and watch the film through once. The development machine draws 3D with its processor, so smoothness on real hardware was never seen there (section 14).

## 13. Things that are easy to get wrong

- **A staging build looks like the real site but is not indexable.** `robots.txt` says `Disallow: /` and pages carry `noindex`. The smoke test tells you which kind a deployment is.
- **A page rendered ahead of time starts without its query.** For its first moments the address bar lacks `?interest=...` or `?utm_...`, and `route.query` is empty. Read the query with `loadedUrl()` (`app/utils/location.ts`), or `watch` the route instead of reading it once. Only a production build shows this; `npm run dev` does not.
- **`html.is-live` does not mean the app has started.** It is set before the first paint (section 6). A browser test that clicked on seeing it would click before anything listens: `visit()` in `tests/e2e/support/helpers.ts` waits for the app itself.
- **The world's picture meets the page at its edges.** The page is the floor's own color, so the picture has no vignette, and where it scrolls with the page its lower edge fades into it (`WorldCanvas.vue`, `FilmStill.vue`). Anything that darkens the picture's edges shows as a seam.
- **On a phone the address bar sliding away changes the window's height.** Where the world scrolls with the page it keeps the size it was first drawn at (`useWorld.ts`), or it would jump under the visitor's thumb.
- **Deploy with `npm run deploy`, not with a bare `npx wrangler deploy`.** Run by hand in a terminal, Wrangler writes the database id it just created into `wrangler.jsonc`. That file is shared by staging and production, so committing the id would point both Workers at one database. A unit test fails if the id is there.
- **Wrangler does not ask before replacing a DNS record** when it attaches a domain from a script or CI. That is how going live works, and why `--domain` insists on a saved copy of the records (section 10).
- **A staging copy is built for its own address.** The first staging deployment to a new account builds twice: once to learn its `workers.dev` address, once more so that its share images and canonical links point there. The address is remembered in `.wrangler/ybx-deploy.json` (not committed), or asked from Cloudflare when an API token is set.
- **The world's canvas can be handed to its worker only once.** `WorldCanvas` stops the world when it leaves the page (the payment pages have another layout) and a new canvas starts it again. Do not keep the worker alive across that.
- **Pictures reach the worker as bitmaps, which arrive upside down** compared with a canvas. Both textures are uploaded unflipped and the shaders account for it (`flipY = false` in `scene.ts`).
- **`half` is a reserved word in the shaders' language.** So are `input`, `output`, `sample` and `filter`.
- **`fetch` on Workers rejects `redirect: 'error'`.** Use `'manual'` and treat a 3xx as a failure, as the webhook does.
- **Orange on the floor color is 3:1.** Enough for a shape, not for text. `--color-orange-ink` exists for the rare word that must be orange.
- **`node_modules/.cache/ybx-images`** holds encoded pictures. Deleting it only costs build time.

## 14. What was verified, and what was not

On 10 December 2026, on the code as deployed to staging:

**Verified**

- `npm run check`: lint, type checks, 95 unit tests and the content audit pass.
- `npm run test:e2e`: 166 browser tests pass on a desktop and a phone, against a production build with a stand-in backend. They include the accessibility checks (axe-core, WCAG 2.1 A and AA) on thirteen pages, the menu, the 404 page and the home page while the film runs; every chapter fitting its screen at 1280 by 620 and on a 390 by 664 phone; a product or a service being one screen at 1366 by 643, 1536 by 739 and 1920 by 955; five pages at eight widths from 320 to 1920 pixels; and the film being walked with the keyboard.
- The Workers runtime (`npm run preview`) and the staging deployment both pass the smoke test (27 checks).
- On staging, two briefs were sent through the form, one from a desktop window and one from a phone-sized one, each folded and flew, and both were read back from the D1 database with what was typed.
- The status line on staging shows real readings: the Cloudflare location that answered and the round trip to it.
- Lighthouse against staging (a lab run): performance 98 to 100, accessibility 100, best practices 100 on the home page, a product and the brief, phone and desktop. Its SEO score is 66 only because staging asks not to be indexed.
- Every still frame was drawn at full quality and looked at, wide and tall; still frames were compared with the live world at three window shapes and lie where it lies.

**Not verified**

- **How it moves on real hardware.** The machine this was built on has no graphics card: it draws the world with its processor, at the lowest tier (1,100 darts, no focus blur, about 30 frames a second), and the recordings were made that way. The two higher tiers were seen only as still frames. Before launch, watch the film through on a real phone and a real laptop (section 12); if a device drops to still frames that should not, the thresholds are in `app/world/worker.ts`.
- **Browsers other than Chromium.** Safari and Firefox were not run. What was written with them in mind: the world needs WebGL 2 in a worker (Safari 17, Firefox 105), and falls back to still frames without it; the big type's width animation needs a variable font, which all three have.
- **Real phones' address bars.** The film's stage follows the window as the bar slides away (`dvh`), and elsewhere the world keeps its first size; both were reasoned, not seen, because an emulated phone has no such bar.
- **Sound** was not heard (the machine has no audio out). It is off until switched on.
- **Email, Turnstile and payments**: staging has no keys for them. The payment pages' logic is unchanged from the previous site and was not exercised against a gateway.
- **Production.** The production Worker has not been deployed, and `ybxlabs.com` still serves the previous site (section 10).
