#!/usr/bin/env node
/**
 * Smoke test: asks a running copy of the site the questions that tell whether
 * a deployment worked. It reads only; the one POST it makes is an invalid
 * inquiry that the server must refuse, so nothing is stored or sent.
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

const get = (path, init = {}) => fetch(`${base}${path}`, { redirect: 'manual', ...init })

/**
 * A fresh deployment can take a few seconds to answer everywhere, and for a moment the
 * previous build's pages can still be served, naming files that are already gone. With
 * `--build`, the checks wait until the build that was just deployed is the one answering.
 */
async function waitUntilUp() {
  const deadline = Date.now() + waitSeconds * 1000
  let last = ''
  while (Date.now() < deadline) {
    try {
      const response = await get('/api/health')
      if (!response.ok) {
        last = `HTTP ${response.status}`
      }
      else if (!expectBuild) {
        return
      }
      else {
        const served = await (await get(`/_nuxt/builds/latest.json?${Date.now()}`)).json().catch(() => ({}))
        if (served.id === expectBuild) return
        last = `still serving build ${served.id ?? 'unknown'}`
      }
    }
    catch (error) {
      last = error.message
    }
    await new Promise(resolve => setTimeout(resolve, 2500))
  }
  throw new Error(expectBuild
    ? `${base} did not serve build ${expectBuild} within ${waitSeconds} seconds (${last})`
    : `${base} did not answer within ${waitSeconds} seconds (${last})`)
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
  const response = await get('/api/health', { headers: healthToken ? { 'x-health-token': healthToken } : {} })
  expect(response.status === 200, `HTTP ${response.status}`)
  health = await response.json()
  expect(health.ok === true && health.service === 'ybxlabs-website', 'unexpected answer')
  if (expectEnv) expect(health.environment === expectEnv, `the site says it is "${health.environment}", expected "${expectEnv}"`)
  return health.environment
})

await check('the inquiry API refuses an invalid message', async () => {
  const response = await get('/api/inquiries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type: 'contact', contact: { email: 'not-an-address' } }),
  })
  expect(response.status === 400, `HTTP ${response.status}, expected 400`)
  const body = await response.json()
  expect(body.error === 'validation' && body.fields?.['contact.email'], 'no validation details in the answer')
})

/* Pages ---------------------------------------------------------------------- */

let homeHtml = ''
await check('the home page loads with security headers', async () => {
  const response = await get('/')
  expect(response.status === 200, `HTTP ${response.status}`)
  homeHtml = await response.text()
  expect(/<title>[^<]*YBX Labs/.test(homeHtml), 'no YBX Labs title')
  expect(homeHtml.includes('id="main"'), 'no main content')
  for (const header of ['strict-transport-security', 'x-content-type-options', 'x-frame-options', 'referrer-policy']) {
    expect(response.headers.get(header), `missing header ${header}`)
  }
})

await check('the share image the home page names is served', async () => {
  const image = homeHtml.match(/<meta property="og:image" content="([^"]+)"/)?.[1]
  expect(image, 'the home page names no share image')
  const { origin, pathname } = new URL(image, base)
  const response = await get(pathname)
  expect(response.status === 200, `HTTP ${response.status} for ${pathname}`)
  expect((response.headers.get('content-type') ?? '').startsWith('image/'), `${pathname} is not an image`)
  // Link previews fetch the address as written, so say so when it is another copy's.
  return origin === new URL(base).origin ? 'links to this copy' : `the page links to ${origin}`
})

for (const path of ['/products/flavorai', '/products/sayso', '/services/ai-ml', '/services/open-source', '/about-us', '/careers', '/contact-us', '/start', '/privacy-policy']) {
  await check(`${path} loads`, async () => {
    const response = await get(path)
    expect(response.status === 200, `HTTP ${response.status}`)
    const html = await response.text()
    expect(/<h1[\s>]/.test(html), 'no heading')
    expect(/rel="canonical"/.test(html), 'no canonical address')
  })
}

await check('/payment loads and is kept out of search', async () => {
  const response = await get('/payment')
  expect(response.status === 200, `HTTP ${response.status}`)
  expect((response.headers.get('x-robots-tag') ?? '').includes('noindex'), 'missing X-Robots-Tag: noindex')
})

await check('the world\'s still frames and typeface are served', async () => {
  for (const file of ['/world/arrival-wide.avif', '/world/arrival-tall.webp', '/fonts/archivo-latin.woff2']) {
    const response = await get(file)
    expect(response.status === 200, `HTTP ${response.status} for ${file}`)
  }
})

await check('a script file is served with a long cache life', async () => {
  const asset = homeHtml.match(/\/_nuxt\/[\w.-]+\.js/)?.[0]
  expect(asset, 'no script found in the home page')
  const response = await get(asset)
  expect(response.status === 200, `HTTP ${response.status} for ${asset}`)
  expect((response.headers.get('cache-control') ?? '').includes('immutable'), `cache-control is "${response.headers.get('cache-control')}"`)
})

/* Addresses ------------------------------------------------------------------ */

for (const [from, to, status] of [
  ['/services/flavorai', '/products/flavorai', 301],
  ['/services/web3.0', '/services/web3', 301],
  ['/pricing', '/start', 301],
  ['/services/consulting', '/#build', 301],
  ['/trust', '/about-us', 301],
  ['/pay', '/payment', 302],
]) {
  await check(`${from} moves to ${to}`, async () => {
    const response = await get(from)
    expect(response.status === status, `HTTP ${response.status}, expected ${status}`)
    const location = response.headers.get('location') ?? ''
    expect(location === to || location === `${base}${to}`, `goes to "${location}"`)
  })
}

await check('an unknown address gets the 404 page', async () => {
  const response = await get('/this-page-does-not-exist', { headers: { Accept: 'text/html' } })
  expect(response.status === 404, `HTTP ${response.status}`)
  expect((await response.text()).includes('Page not found'), 'not the 404 page')
})

/* Discovery ------------------------------------------------------------------ */

await check('/sitemap.xml lists the pages', async () => {
  const xml = await (await get('/sitemap.xml')).text()
  const count = xml.match(/<url>/g)?.length ?? 0
  expect(xml.includes('<urlset') && count >= 20, `${count} pages listed`)
  return `${count} pages`
})

await check('/robots.txt matches the environment', async () => {
  const text = await (await get('/robots.txt')).text()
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
  const text = await (await get('/llms.txt')).text()
  expect(text.startsWith('# YBX Labs'), 'unexpected content')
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
