# YBX Labs website

The website of [YBX Labs](https://ybxlabs.com): four products, seven services, a project brief, careers and the payment pages.

Built with Nuxt 4, Vue 3, Tailwind CSS 4 and TypeScript. Pages are rendered ahead of time and served as static files; a small Cloudflare Worker runs the API. Content is typed files in `content/`, with no CMS.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/jaxon-quba/w-w)

## Start

```bash
npm ci
npm run dev          # http://localhost:3000
```

Node 22.22 or newer. Nothing needs configuring to run it: forms work, and what they send is written to `.data/inquiries.jsonl`.

## Deploy

```bash
npx wrangler login
npm run deploy               # staging, on a workers.dev address
npm run deploy:production    # the production Worker
```

One command checks the code, builds, deploys, prepares the database and smoke tests the result. Neither command touches `ybxlabs.com`: moving the domain is a separate, deliberate step described in [AGENTS.md](AGENTS.md#moving-the-domain-the-owner-does-this-once).

It can also be run from GitHub (Actions, "Deploy to Cloudflare", Run workflow) or with the button above.

## Check

```bash
npm run check        # lint, types, unit tests, content audit
npm run test:e2e     # browser tests on a desktop and a phone, with accessibility checks
```

## Where things are

| | |
| --- | --- |
| [AGENTS.md](AGENTS.md) | How the site is built, how to change it, how to deploy it. Written for AI agents and people alike. Start here. |
| [docs/content-audit.md](docs/content-audit.md) | Where every piece of content comes from, and what to replace or confirm before launch. |
| [.dev.vars.example](.dev.vars.example), [.env.example](.env.example) | Every setting, explained. |
| [PAYMENT_SETUP.md](PAYMENT_SETUP.md) | The payment pages. |
| `content/` | Everything a visitor reads. |

## Licence

See [LICENSE](LICENSE).
