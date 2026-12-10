#!/usr/bin/env node
/**
 * Smoke test for a running copy of this checkout. GET requests only: it
 * never submits a form, starts a checkout or follows links to other hosts.
 *
 *   node scripts/smoke.mjs https://ybxlabs-website-staging.example.workers.dev
 *   node scripts/smoke.mjs https://ybxlabs.com --expect=production
 *
 * Options
 *   --expect=staging|production   fail unless the site reports this environment
 *   --token=<HEALTH_TOKEN>        show the feature list on a production site
 *   --wait=<seconds>              how long to wait for the site to answer (default 45)
 *   --build=<id>                  wait until the site serves this build before asking anything
 *                                 (the id is in .output/public/_nuxt/builds/latest.json)
 *
 * Exit code 0 when every check passes, 1 otherwise.
 */
import { createJiti } from 'jiti'
import sharp from 'sharp'
import { productPaths, servicePaths } from '../tests/catalog.ts'

const args = process.argv.slice(2)
const base = (args.find(arg => !arg.startsWith('--')) ?? '').replace(/\/+$/, '')
const option = (name, fallback) => args.find(arg => arg.startsWith(`--${name}=`))?.slice(name.length + 3) ?? fallback

if (!/^https?:\/\//.test(base)) {
  console.error('Usage: node scripts/smoke.mjs <base-url> [--expect=staging|production] [--token=...]')
  process.exit(1)
}

const expectEnv = option('expect', '')
const healthToken = option('token', process.env.HEALTH_TOKEN ?? '')
const waitSeconds = Number(option('wait', '45'))
const expectBuild = option('build', '')

let failed = 0
let passed = 0
const pass = (label) => { passed++; console.log(`  ok    ${label}`) }
const fail = (label, detail) => { failed++; console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ''}`) }
const note = label => console.log(`  note  ${label}`)

/** Runs one check; a thrown error is a failure with its message. */
async function check(label, run) {
  try {
    const detail = await run()
    pass(detail ? `${label} (${detail})` : label)
  }
  catch (error) {
    fail(label, error.message)
  }
}

function expect(condition, message) {
  if (!condition) throw new Error(message)
}

const get = (path, headers) => fetch(`${base}${path}`, { headers, redirect: 'manual' })

const { home, listPages } = await createJiti(import.meta.url).import('../content/index.ts')
const titles = new Map(listPages().map(page => [page.path, page.title]))
const editorialPaths = [...productPaths, ...servicePaths]
// Keep the eight public offerings in the smoke test even if one is dropped
// from the registry; pick up careers and other changing pages automatically.
const pagePaths = new Set(['/', ...editorialPaths, '/about-us', '/careers', '/contact-us', '/start', '/privacy-policy', '/terms-conditions', '/refund-policy', ...titles.keys()])
const redirects = [
  ['/services/flavorai', '/products/flavorai', 301],
  ['/services/flavorai-api', '/products/flavorai-api', 301],
  ['/services/web3.0', '/services/web3', 301],
  ['/pricing', '/start', 301],
  ['/engagement-models', '/start', 301],
  ['/trust', '/about-us', 301],
  ['/security', '/about-us', 301],
  ['/products', '/#flavorai', 301],
  ['/services', '/#build', 301],
  ['/services/development', '/#build', 301],
  ['/services/consulting', '/#build', 301],
  ['/services/corporate-workshops-and-trainings', '/#build', 301],
  ['/contact', '/contact-us', 301],
  ['/about', '/about-us', 301],
  ['/privacy', '/privacy-policy', 301],
  ['/terms', '/terms-conditions', 301],
  ['/pay', '/payment', 302],
]

function attribute(tag, name) {
  const match = tag?.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i'))
  return match?.[1] ?? match?.[2]
}

function headValue(head, tagName, key, value, attr) {
  const tags = head.match(new RegExp(`<${tagName}\\b[^>]*>`, 'gi')) ?? []
  return attribute(tags.find(tag => attribute(tag, key) === value), attr)
}

const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", '#39': "'", nbsp: ' ' }
const plainText = html => html.replace(/<br\b[^>]*>/gi, ' ').replace(/<[^>]+>/g, '')
  .replace(/&(amp|lt|gt|quot|apos|#39|nbsp);/g, (_, name) => entities[name]).replace(/\s+/g, ' ').trim()

async function servedImage(path, format, width, height) {
  const response = await get(path)
  expect(response.status === 200, `HTTP ${response.status} for ${path}`)
  expect(response.headers.get('content-type')?.split(';')[0].trim().toLowerCase() === `image/${format}`, `${path} is not served as image/${format}`)
  const image = await sharp(Buffer.from(await response.arrayBuffer())).metadata()
  expect(image.format === format && image.width === width && image.height === height,
    `${path}: expected ${width} × ${height} ${format}, got ${image.width} × ${image.height} ${image.format}`)
}

const pause = ms => new Promise(resolve => setTimeout(resolve, ms))

/** The build a prerendered page belongs to; Nuxt writes it into every page. */
const buildOf = html => html.match(/buildId:"([^"]+)"/)?.[1]

// How many answers in a row must come from the new build before the checks start.
const STEADY_ANSWERS = 3

/**
 * A fresh deployment can take a few seconds to answer everywhere, and for a moment the
 * previous build's pages can still be served, naming files that are already gone. One
 * answer from the new build does not end that moment: the next request can still reach
 * the build before. With `--build`, the checks wait until the build file and the home
 * page have both named the new build several times in a row.
 */
async function waitUntilUp() {
  const deadline = Date.now() + waitSeconds * 1000
  let last = ''
  let steady = 0
  while (Date.now() < deadline) {
    try {
      const response = await get('/api/health')
      if (!response.ok) {
        last = `HTTP ${response.status}`
        steady = 0
      }
      else if (!expectBuild) {
        return
      }
      else {
        const served = await (await get(`/_nuxt/builds/latest.json?${Date.now()}`)).json().catch(() => ({}))
        const page = buildOf(await (await get('/')).text())
        if (served.id === expectBuild && page === expectBuild) {
          steady++
          if (steady >= STEADY_ANSWERS) return
        }
        else {
          steady = 0
          last = `still serving build ${(served.id === expectBuild ? page : served.id) ?? 'unknown'}`
        }
      }
    }
    catch (error) {
      last = error.message
      steady = 0
    }
    await pause(steady ? 1000 : 2500)
  }
  throw new Error(expectBuild
    ? `${base} did not serve build ${expectBuild} within ${waitSeconds} seconds (${last})`
    : `${base} did not answer within ${waitSeconds} seconds (${last})`)
}

/**
 * One page and its HTML. With `--build`, a page that still names another build is asked
 * for again, for up to half a minute, so a late answer from the build before is not
 * reported as a fault in this one.
 */
async function getPage(path) {
  const deadline = Date.now() + Math.min(waitSeconds, 30) * 1000
  for (;;) {
    const response = await get(path)
    const html = await response.text()
    const served = buildOf(html)
    if (!expectBuild || response.status !== 200 || !served || served === expectBuild || Date.now() > deadline) {
      return { response, html }
    }
    await pause(2500)
  }
}

console.log(`\nSmoke test: ${base}\n`)

try {
  await waitUntilUp()
}
catch (error) {
  console.error(`  FAIL  ${error.message}\n`)
  process.exit(1)
}

/* The server side ----------------------------------------------------------- */

let health = null
await check('/api/health answers', async () => {
  const response = await get('/api/health', healthToken ? { 'x-health-token': healthToken } : undefined)
  expect(response.status === 200, `HTTP ${response.status}`)
  health = await response.json()
  expect(health.ok === true && health.service === 'ybxlabs-website', 'unexpected answer')
  if (expectEnv) expect(health.environment === expectEnv, `the site says it is "${health.environment}", expected "${expectEnv}"`)
  return health.environment
})

await check('the public form configuration is readable', async () => {
  const response = await get('/api/public-config')
  expect(response.status === 200, `HTTP ${response.status}`)
  expect(typeof (await response.json()).turnstileSiteKey === 'string', 'no public site key setting')
})

/* Pages ---------------------------------------------------------------------- */

let homeHtml = ''
for (const path of pagePaths) {
  await check(`${path} serves its page and share image`, async () => {
    const { response, html } = await getPage(path)
    expect(response.status === 200, `HTTP ${response.status}`)
    if (expectBuild) expect(buildOf(html) === expectBuild, `still served by build ${buildOf(html) ?? 'unknown'}, expected ${expectBuild}`)
    if (path === '/') homeHtml = html
    const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1] ?? ''
    const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] ?? ''
    expect(/<title>[^<]*YBX Labs/i.test(head), 'no YBX Labs title')
    const headings = [...main.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)]
    const heading = plainText(headings[0]?.[1] ?? '')
    expect(headings.length === 1 && heading, 'expected one server-rendered main heading')
    if (editorialPaths.includes(path)) {
      expect(heading === titles.get(path), `unexpected article heading: ${heading}`)
      expect(/<article\b/i.test(main) && /<h2\b/i.test(main), 'no server-rendered article sections')
    }

    const canonical = headValue(head, 'link', 'rel', 'canonical', 'href')
    expect(canonical && /^https?:\/\//i.test(canonical), 'no absolute canonical address')
    const { origin } = new URL(canonical)
    expect(canonical === `${origin}${path}`, `unexpected canonical address: ${canonical}`)
    const imagePath = `/og/${path.slice(1).replaceAll('/', '-') || 'home'}.jpg`
    const og = property => headValue(head, 'meta', 'property', property, 'content')
    expect(og('og:image') === `${origin}${imagePath}`, `expected share image ${origin}${imagePath}`)
    expect(headValue(head, 'meta', 'name', 'twitter:image', 'content') === og('og:image'), 'Twitter and Open Graph images differ')
    expect(og('og:image:width') === '1200' && og('og:image:height') === '630', 'share image size must be 1200 × 630')
    await servedImage(imagePath, 'jpeg', 1200, 630)

    if (path === '/') {
      expect(heading === home.title, `unexpected home headline: ${heading}`)
      for (const header of ['strict-transport-security', 'x-content-type-options', 'x-frame-options', 'referrer-policy']) {
        expect(response.headers.get(header), `missing header ${header}`)
      }
      expect(/<main\b[^>]*\sid=["']main["']/i.test(html), 'missing skip-link destination #main')
      const ids = new Set([...main.matchAll(/\sid=["']([^"']+)["']/g)].map(match => match[1]))
      for (const id of ['arrival', ...productPaths.map(path => path.split('/').pop()), 'build', 'start']) {
        expect(ids.has(id), `missing bookmark destination #${id}`)
      }
      const links = (main.match(/<a\b[^>]*>/gi) ?? []).map(tag => attribute(tag, 'href'))
      for (const url of editorialPaths) expect(links.includes(url), `no home-page link to ${url}`)
      // Canonicals can intentionally point at the public domain while testing
      // a production build on its workers.dev address.
      if (origin !== new URL(base).origin) return `canonical and share links point to ${origin}`
    }
  })
}

await check('/payment loads and is kept out of search', async () => {
  const response = await get('/payment')
  expect(response.status === 200, `HTTP ${response.status}`)
  expect((response.headers.get('x-robots-tag') ?? '').includes('noindex'), 'missing X-Robots-Tag: noindex')
})

await check('the payment backdrop is served', () => servedImage('/assets/payment-bg.png', 'png', 1200, 750))

for (const tag of homeHtml.match(/<link\b[^>]*>/gi) ?? []) {
  if (attribute(tag, 'rel') !== 'preload' || attribute(tag, 'as') !== 'font') continue
  const href = attribute(tag, 'href')
  await check(`preloaded font ${href} is served`, async () => {
    expect(href, 'font preload has no href')
    const { pathname, search } = new URL(href, base)
    const response = await get(pathname + search)
    expect(response.status === 200, `HTTP ${response.status}`)
    expect(!response.headers.get('content-type')?.startsWith('text/html'), 'got HTML instead of a font')
  })
}

await check('a script file is served with a long cache life', async () => {
  const asset = homeHtml.match(/\/_nuxt\/[\w.-]+\.js/)?.[0]
  expect(asset, 'no script found in the home page')
  const response = await get(asset)
  expect(response.status === 200, `HTTP ${response.status} for ${asset}`)
  expect((response.headers.get('cache-control') ?? '').includes('immutable'), `cache-control is "${response.headers.get('cache-control')}"`)
})

/* Addresses ------------------------------------------------------------------ */

for (const [from, to, status] of redirects) {
  await check(`${from} moves to ${to}`, async () => {
    const response = await get(from)
    expect(response.status === status, `HTTP ${response.status}, expected ${status}`)
    const location = response.headers.get('location') ?? ''
    expect(location === to || location === `${base}${to}`, `goes to "${location}"`)
  })
}

await check('an unknown address gets the 404 page', async () => {
  const response = await get('/this-page-does-not-exist', { Accept: 'text/html' })
  expect(response.status === 404, `HTTP ${response.status}`)
  expect((await response.text()).includes('Page not found'), 'not the 404 page')
})

/* Discovery ------------------------------------------------------------------ */

await check('/sitemap.xml lists the pages', async () => {
  const response = await get('/sitemap.xml')
  expect(response.status === 200, `HTTP ${response.status}`)
  const xml = await response.text()
  expect(xml.includes('<urlset'), 'not a sitemap')
  const paths = new Set([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => new URL(match[1].trim()).pathname))
  for (const path of pagePaths) expect(paths.has(path), `sitemap omits ${path}`)
  for (const path of paths) {
    expect(!/^\/payment(?:\/|$)/.test(path) && !redirects.some(([from]) => from === path), `sitemap lists ${path}`)
  }
  return `${paths.size} pages`
})

await check('/robots.txt matches the environment', async () => {
  const response = await get('/robots.txt')
  expect(response.status === 200, `HTTP ${response.status}`)
  const text = await response.text()
  const blocksAll = /^Disallow: \/\s*$/m.test(text)
  const environment = health?.environment
  if (environment === 'production') {
    expect(!blocksAll && text.includes('Sitemap:'), 'production must allow indexing and name its sitemap')
    return 'indexable'
  }
  expect(blocksAll, 'a site that is not production must ask not to be indexed')
  return 'not indexable'
})

await check('/llms.txt describes the site for AI agents', async () => {
  const response = await get('/llms.txt')
  expect(response.status === 200, `HTTP ${response.status}`)
  const text = await response.text()
  expect(text.startsWith('# YBX Labs'), 'unexpected content')
  for (const path of editorialPaths) expect(text.includes(`${path})`), `guide omits ${path}`)
})

/* What is switched on ---------------------------------------------------------- */

const features = health?.features
if (features) {
  const { inquiries, payments } = features
  console.log('\n  Features')
  note(`inquiries are stored in: ${inquiries.store}`)
  note(`email to the team: ${inquiries.email ? 'on' : 'off (set RESEND_API_KEY)'}`)
  note(`backend webhook: ${inquiries.webhook ? `on${inquiries.webhookSigned ? ', signed' : ', NOT signed (set BACKEND_WEBHOOK_SECRET)'}` : 'off (set BACKEND_WEBHOOK_URL)'}`)
  note(`Turnstile check: ${inquiries.turnstile ? 'on' : 'off (set TURNSTILE_SECRET_KEY and TURNSTILE_SITE_KEY)'}`)
  note(`rate limit: ${inquiries.rateLimit}`)
  note(`payments: Razorpay ${payments.razorpay ? 'on' : 'off'}, PhonePe ${payments.phonepe ? 'on' : 'off'}, Zoho ${payments.zoho ? 'on' : 'off'}`)

  if (inquiries.store === 'none' && !inquiries.email && !inquiries.webhook) {
    fail('inquiries have somewhere to go', 'no database, no email and no webhook: every form would show "contact us directly"')
  }
  else {
    pass('inquiries have somewhere to go')
  }
}
else if (health?.environment === 'production') {
  note('feature list hidden on production; pass --token=<HEALTH_TOKEN> to see it')
}

console.log(`\n${failed ? `${failed} check${failed === 1 ? '' : 's'} failed, ` : ''}${passed} passed.\n`)
process.exit(failed ? 1 : 0)
