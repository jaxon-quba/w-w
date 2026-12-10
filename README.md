# YBX Labs website

The website of [YBX Labs](https://ybxlabs.com): engineering services, product articles, careers, project inquiries and payments.

The home page says what YBX builds and then shows one product, Sayso, from both sides at once: the renter's phone at the signing step, and the record staff open at the counter. Service pages start with the situation a client is in, then the engineering decision, its limits and what the client takes over. Product pages show real screens where they exist and keep illustrative examples labeled.

Built with Nuxt 4, Vue 3, Tailwind CSS 4 and TypeScript. Pages are rendered ahead of time and served as static files; a Cloudflare Worker runs the API and keeps inquiries in D1. Content is typed files in `content/`, with no CMS.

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

One command checks the code, builds, deploys, prepares the database and smoke tests the result. [Staging](https://ybxlabs-website-staging.us-cf.workers.dev) and production are separate Workers with separate databases. Neither command attaches `ybxlabs.com`: going live is a third, deliberate command, described with the way back in [AGENTS.md](AGENTS.md#going-live-once-and-only-on-the-owners-word).

It can also be run from GitHub (Actions, "Deploy to Cloudflare", Run workflow) or with the button above.

## Check

```bash
npm run check        # lint, types, unit tests, content audit
npm run test:e2e     # browser tests on a desktop and a phone, with accessibility checks
npm run share-images # redraw the page share images, the payment backdrop and the site icons
npm run sayso-captures # retake the Sayso stills from its public product film (needs Chrome)
```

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
