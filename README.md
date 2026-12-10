# YBX Labs website

The website of [YBX Labs](https://ybxlabs.com): four products, four services, a one-sheet project brief, careers and the payment pages.

Every page asks one question a buyer has and answers "Yes." Behind the pages is one real-time 3D scene: a white studio floor painted as an airfield, where a flock of folded-paper darts flies loose while a question is open and locks into a formation when it is answered. Where that scene cannot or should not run, pages show still frames of it.

Built with Nuxt 4, Vue 3, Tailwind CSS 4, TypeScript and three.js, and hosted on Cloudflare Workers. Pages are rendered ahead of time and served as static files; a small Worker runs the API and keeps inquiries in a D1 database. Content is typed files in `content/`, with no CMS.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/jaxon-quba/w-w)

## Start

```bash
npm ci
npm run dev          # http://localhost:3000
```

Node 22.22 or newer. Nothing needs configuring to run it: forms work, and what they send is written to `.data/inquiries.jsonl`.

## Deploy

```bash
npx wrangler login           # once; CI and agents set CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID instead
npm run deploy               # staging, on a workers.dev address
npm run deploy:production    # the production Worker
```

One command checks the code, builds, deploys, prepares the database and smoke tests the result. Staging and production are separate Workers with separate databases. Neither command touches `ybxlabs.com`: going live is a third, deliberate command, described with the way back in [AGENTS.md](AGENTS.md#going-live-once-and-only-on-the-owners-word).

It can also be run from GitHub (Actions, "Deploy to Cloudflare", Run workflow) or with the button above.

## Check

```bash
npm run check        # lint, types, unit tests, content audit
npm run test:e2e     # browser tests on a desktop and a phone, with accessibility checks
npm run stills       # redraws the still frames and share images, after the look of the world changes
```

Add `?world=0` to any address to see a page without the 3D scene.

## Where things are

| | |
| --- | --- |
| [AGENTS.md](AGENTS.md) | How the site is built, how to change it, how to deploy it. Written for AI agents and people alike. Start here. |
| [docs/content-audit.md](docs/content-audit.md) | Where every piece of content comes from, and what to read or confirm before launch. |
| [.dev.vars.example](.dev.vars.example), [.env.example](.env.example) | Every setting, explained. |
| [PAYMENT_SETUP.md](PAYMENT_SETUP.md) | The payment pages. |
| `content/` | Everything a visitor reads. |

## License

See [LICENSE](LICENSE).
