#!/usr/bin/env node
/**
 * Draws the still frames of the world, and the share images made from them.
 *
 *   npm run stills                 every frame and every share image
 *   npm run stills -- --only=sayso just the frames whose name contains "sayso"
 *   npm run stills -- --no-share   frames only
 *   npm run stills -- --share-only share images only, from the frames already drawn
 *   npm run stills -- --draft      quick and rough, for trying things out
 *
 * A still frame is the world at one station with the flock in formation,
 * drawn by the same code that draws it live (app/world/scene.ts), in a
 * browser, at the best quality. Pages show these frames first, and show only
 * these to visitors with reduced motion, an old browser or a slow device.
 * They are written to public/world/ as AVIF and WebP, in two shapes: wide
 * (desktops) and tall (phones). See SHAPES below for why each is so wide.
 *
 * A share image is what a link preview shows: the page's question over its
 * still frame, 1200 by 630, a JPEG in public/og/ named after the page's address.
 *
 * This needs Chrome (the one Playwright uses) and takes a few minutes, so it
 * is run by hand when the look of the world or a page's question changes, and
 * its output is committed. Unit tests check that no frame or share image is
 * missing.
 */
import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { dirname, extname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'
import { build } from 'esbuild'
import { createJiti } from 'jiti'
import sharp from 'sharp'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const flag = name => args.includes(`--${name}`)
const option = name => args.find(arg => arg.startsWith(`--${name}=`))?.slice(name.length + 3)
const only = option('only')
const draft = flag('draft')

const jiti = createJiti(import.meta.url, { alias: { '#content': join(root, 'content'), '#shared': join(root, 'shared'), '~': join(root, 'app') } })
const content = await jiti.import(join(root, 'content/index.ts'))
const { STATIONS } = await jiti.import(join(root, 'app/world/config.ts'))
const station = name => STATIONS.indexOf(name)

/* What to draw ----------------------------------------------------------------- */

const roles = content.listRoles().length
const services = content.listServices()

/** Every still frame: its file name, and the state of the world it shows. */
const FRAMES = [
  { name: 'arrival', state: { station: station('arrival'), lock: 1 } },
  { name: 'flavorai', state: { station: station('flavorai'), lock: 1, phase: 0.74, variant: 4 } },
  { name: 'flavorai-api', state: { station: station('flavorai-api'), lock: 1, variant: 1 }, settle: 9 },
  // A product with real screens gets a frame for each: `flavorgpt`, `flavorgpt-1`, `flavorgpt-2`.
  ...content.listProducts().flatMap(product => (product.screens ?? []).map((screen, index) => ({
    name: index ? `${product.formation}-${index}` : product.formation,
    state: { station: station(product.formation), lock: 1, mosaic: 1, picture: 1 },
    picture: `/${screen.picture}.png`,
  }))),
  { name: 'sayso', state: { station: station('sayso'), lock: 1, phase: 0 } },
  ...services.map(service => ({ name: `build-${service.shape}`, state: { station: station('build'), lock: 1, variant: service.shape } })),
  { name: 'start', state: { station: station('start'), lock: 1 } },
  { name: 'careers', state: { station: station('careers'), lock: 1 }, openRoles: roles },
  { name: 'contact', state: { station: station('contact'), lock: 1 } },
  { name: 'about', state: { station: station('about'), lock: 1 } },
  { name: 'nowhere', state: { station: station('nowhere'), lock: 1 } },
]

/**
 * The two shapes a frame is drawn in. Each is wider than the screens it is shown on, on purpose:
 * the world keeps its height and gains width as a window widens, so a frame shown at the window's
 * height, with its sides cut off, lies exactly where the live world will be when it takes over.
 */
const SHAPES = {
  wide: { format: 'wide', width: 2400, height: 1000 },
  tall: { format: 'tall', width: 1000, height: 1680 },
}

/** Every share image: the page it is for, the frame behind it, and the words on it. */
function shareImages() {
  const yes = `${content.film.yes}.`
  const pages = [
    { path: '/', frame: 'arrival', ask: content.film.arrival.ask, answer: yes },
    ...content.listProducts().map(product => ({ path: `/products/${product.slug}`, frame: product.formation, label: product.name, ask: product.ask, answer: yes })),
    ...services.map(service => ({ path: `/services/${service.slug}`, frame: `build-${service.shape}`, label: service.name, ask: service.ask, answer: yes })),
    { path: '/about-us', frame: 'about', label: content.aboutPage.label, ask: content.aboutPage.ask, answer: yes },
    { path: '/careers', frame: 'careers', label: content.careersPage.label, ask: content.careersPage.ask, answer: yes },
    { path: '/contact-us', frame: 'contact', label: content.contactPage.label, ask: content.contactPage.ask, answer: yes },
    { path: '/start', frame: 'start', label: content.film.start.label, ask: content.film.start.ask, answer: yes },
    ...content.listRoles().map(role => ({ path: `/careers/${role.slug}`, frame: 'careers', label: `${role.department} · ${role.location}`, ask: role.title })),
    ...content.listLegalDocuments().map(document => ({ path: `/${document.slug}`, frame: 'start', label: 'Policy', ask: document.title })),
  ]
  return pages.map(page => ({ ...page, file: `${page.path.replace(/^\/+|\/+$/g, '').replace(/\//g, '-') || 'home'}.jpg` }))
}

/* A browser with the world's code in it -------------------------------------------- */

const bundle = await build({
  entryPoints: [join(root, 'app/world/still-entry.ts')],
  bundle: true,
  format: 'iife',
  write: false,
  target: 'es2022',
  logLevel: 'warning',
})
const script = bundle.outputFiles[0].text
const systemChrome = ['/usr/bin/google-chrome-stable', '/usr/bin/google-chrome'].find(path => existsSync(path))
const browser = await chromium.launch({
  executablePath: systemChrome,
  args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--hide-scrollbars'],
})
const TYPES = { '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.svg': 'image/svg+xml' }
const FONTS = `
  @font-face { font-family: Archivo; src: url(/fonts/archivo-latin.woff2) format("woff2"); font-weight: 100 900; font-stretch: 62% 125%; }
  @font-face { font-family: "B612 Mono"; src: url(/fonts/b612-mono-400-latin.woff2) format("woff2"); font-weight: 400; }
  @font-face { font-family: "B612 Mono"; src: url(/fonts/b612-mono-700-latin.woff2) format("woff2"); font-weight: 700; }
`
const context = await browser.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })
await context.route('http://stills.local/**', (route) => {
  const path = decodeURIComponent(new URL(route.request().url()).pathname)
  if (path === '/') return route.fulfill({ contentType: 'text/html', body: `<!doctype html><style>${FONTS} body { margin: 0; }</style><body></body>` })
  if (path === '/still.js') return route.fulfill({ contentType: 'text/javascript', body: script })
  for (const folder of ['public', 'content/images']) {
    const file = join(root, folder, path)
    if (existsSync(file)) return route.fulfill({ contentType: TYPES[extname(file)] ?? 'application/octet-stream', body: readFileSync(file) })
  }
  return route.fulfill({ status: 404, body: 'not found' })
})

/* Still frames ------------------------------------------------------------------- */

const worldDir = join(root, 'public/world')
mkdirSync(worldDir, { recursive: true })
const started = Date.now()
const frames = flag('share-only') ? [] : FRAMES.filter(frame => !only || frame.name.includes(only))
const page = await context.newPage()
page.on('pageerror', error => console.error(`  page error: ${error.message}`))
await page.goto('http://stills.local/')
await page.addScriptTag({ url: '/still.js' })

for (const frame of frames) {
  for (const [shape, { format, width, height }] of Object.entries(SHAPES)) {
    const data = await page.evaluate(request => window.renderStill(request), {
      width,
      height,
      // Drawn at twice the size and scaled down: smoother than any other way of softening edges.
      ratio: draft ? 1 : 2,
      format,
      hour: 10.5,
      state: frame.state,
      settle: frame.settle ?? 7,
      picture: frame.picture,
      openRoles: frame.openRoles,
    })
    const image = sharp(Buffer.from(data.split(',')[1], 'base64')).resize(width, height, { kernel: 'lanczos3' })
    const base = join(worldDir, `${frame.name}-${shape}`)
    await image.clone().avif({ quality: draft ? 40 : 52, effort: draft ? 2 : 6 }).toFile(`${base}.avif`)
    await image.clone().webp({ quality: draft ? 60 : 78, effort: draft ? 2 : 5 }).toFile(`${base}.webp`)
    // The payment pages name their background themselves (a file their code is not to be changed for): the runway, still.
    if (frame.name === 'start' && shape === 'wide') {
      // Smaller and a little softer than the still: it sits behind a form, and must be a PNG.
      await image.clone().resize(1200, 750).blur(1.6).png({ palette: true, colours: 64, quality: 70, effort: 9, compressionLevel: 9 }).toFile(join(root, 'public/assets/payment-bg.png'))
    }
    console.log(`  ${frame.name}-${shape}`)
  }
}
await page.close()

/* Share images ------------------------------------------------------------------- */

if (!flag('no-share')) {
  const ogDir = join(root, 'public/og')
  mkdirSync(ogDir, { recursive: true })
  const mark = readFileSync(join(root, 'app/utils/logo.ts'), 'utf8')
  const pathOf = name => mark.match(new RegExp(`${name} = '([^']+)'`))[1]
  const logo = `<svg viewBox="0 0 557 136" fill="#0a0a0b" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="${pathOf('LOGO_MARK_PATH')}"/><path d="${pathOf('LOGO_YBX_PATH')}"/><path d="${pathOf('LOGO_LABS_PATH')}"/></svg>`
  const escape = text => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;')
  const share = await context.newPage()
  for (const image of shareImages()) {
    if (only && !image.file.includes(only) && !image.frame.includes(only)) continue
    const size = image.ask.length > 62 ? 64 : image.ask.length > 42 ? 76 : 92
    await share.setContent(`<!doctype html><style>
      ${FONTS.replaceAll('url(/', 'url(http://stills.local/')}
      * { box-sizing: border-box; margin: 0; }
      body { width: 1200px; height: 630px; overflow: hidden; background: #f4f3ef; color: #0a0a0b; font-family: Archivo, sans-serif; position: relative; }
      .frame { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 12% 50%; }
      .veil { position: absolute; inset: 0; background: linear-gradient(90deg, #f4f3ef 0%, #f4f3efe6 34%, #f4f3ef00 66%); }
      .words { position: absolute; left: 64px; top: 56px; bottom: 52px; width: 620px; display: flex; flex-direction: column; }
      .logo { width: 172px; }
      .label { margin-top: auto; font: 400 17px "B612 Mono", monospace; letter-spacing: 0.07em; text-transform: uppercase; color: #696965; }
      .ask { margin-top: 14px; font-size: ${size}px; font-weight: 640; font-stretch: 70%; line-height: 0.95; letter-spacing: -0.012em; text-wrap: balance; }
      .yes { margin-top: 10px; margin-left: -6px; font-size: ${image.ask.length > 62 ? 132 : 156}px; font-weight: 900; font-stretch: 125%; line-height: 0.8; letter-spacing: -0.05em; }
      .yes i { font-style: normal; color: #ff4f00; }
    </style><body>
      <img class="frame" src="http://stills.local/world/${image.frame}-wide.webp">
      <div class="veil"></div>
      <div class="words">
        <div class="logo">${logo}</div>
        <p class="label">${escape(image.label ?? 'YBX Labs')}</p>
        <p class="ask">${escape(image.ask)}</p>
        ${image.answer ? `<p class="yes">${escape(image.answer.replace(/\.$/, ''))}<i>.</i></p>` : ''}
      </div>
    </body>`, { waitUntil: 'load' })
    await share.evaluate(() => document.fonts.ready)
    const shot = await share.screenshot({ type: 'png' })
    // A photograph, in effect: a JPEG is a quarter the size of a PNG here, and every link preview takes one.
    await sharp(shot).jpeg({ quality: 86, mozjpeg: true, chromaSubsampling: '4:4:4' }).toFile(join(ogDir, image.file))
    console.log(`  og/${image.file}`)
  }
  await share.close()
}

await browser.close()
console.log(`Done in ${Math.round((Date.now() - started) / 1000)} s.`)
