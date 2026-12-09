#!/usr/bin/env node
/**
 * Draws the share images: the 1200 x 630 picture shown when a page's link is
 * posted on LinkedIn, X, Slack, WhatsApp and so on.
 *
 *   npm run og                 draw every page's image into public/og/
 *   npm run og -- /pricing     draw only the pages named
 *
 * One image per page listed by `listPages()` in content/index.ts, named after
 * the page's address (`/products/sayso` becomes `public/og/products-sayso.png`;
 * the home page is `home.png`). `usePageSeo()` points each page at its image.
 *
 * Run it after adding a page or changing a title, and commit the result. A
 * unit test fails while a page has no image.
 *
 * It needs a Chromium (the one Playwright uses) and, for the typefaces, access
 * to Google Fonts. Without that access it still works, in a system typeface.
 */
import { existsSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'
import { createJiti } from 'jiti'
import sharp from 'sharp'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const jiti = createJiti(import.meta.url)

const content = await jiti.import(resolve(root, 'content/index.ts'))
const { createThreads, threadPath, LINE_HEX } = await jiti.import(resolve(root, 'app/utils/threads.ts'))
const { LOGO_MARK_PATH, LOGO_YBX_PATH, LOGO_LABS_PATH } = await jiti.import(resolve(root, 'app/utils/logo.ts'))
const { parseInline } = await jiti.import(resolve(root, 'shared/inline.ts'))

const WIDTH = 1200
const HEIGHT = 630
const outDir = resolve(root, 'public/og')

const escape = text => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** Inline markup to HTML: only emphasis is drawn differently on a card. */
const inline = text => parseInline(text).map(token => (token.type === 'em' ? `<em>${escape(token.text)}</em>` : escape(token.text))).join('')

const ogName = path => path.replace(/^\/+|\/+$/g, '').replace(/\//g, '-') || 'home'

/** What each card says. */
function cards() {
  const { homePage, site } = content
  const products = new Map(content.listProducts().map(item => [`/products/${item.slug}`, item]))
  const services = new Map(content.listServices().map(item => [`/services/${item.slug}`, item]))
  const roles = new Map(content.listRoles().map(item => [`/careers/${item.slug}`, item]))

  return content.listPages().map((page) => {
    if (page.path === '/') {
      return { path: page.path, label: homePage.hero.eyebrow, title: homePage.hero.lines.join(' '), text: site.tagline }
    }
    const product = products.get(page.path)
    if (product) return { path: page.path, label: `Product · ${product.kicker}`, title: product.name, text: product.summary }
    const service = services.get(page.path)
    if (service) return { path: page.path, label: 'Service', title: service.name, text: service.summary }
    const role = roles.get(page.path)
    if (role) return { path: page.path, label: `Open role · ${role.location}`, title: role.title, text: role.summary }
    const label = page.group === 'Legal' ? 'Legal' : page.group === 'Company' ? site.name : page.group
    return { path: page.path, label, title: page.title, text: page.description }
  })
}

/** The threads, drawn in a box in the card's top right corner so that they meet at FOCUS. */
const THREAD_BOX = { left: 430, width: 920, height: 318 }
const layout = createThreads('wide')
const FOCUS = { x: THREAD_BOX.left + layout.focus[0] * THREAD_BOX.width, y: THREAD_BOX.height }

const threadsSvg = `
<svg class="threads" width="${THREAD_BOX.width}" height="${THREAD_BOX.height}" viewBox="0 0 1 1" preserveAspectRatio="none" fill="none"
  style="left:${THREAD_BOX.left}px">
  <defs>
    ${layout.threads.map((thread, index) => `
    <linearGradient id="t${index}" gradientUnits="userSpaceOnUse" x1="${thread.start[0]}" y1="${thread.start[1]}" x2="${layout.focus[0]}" y2="${layout.focus[1]}">
      <stop offset="0" stop-color="${thread.hex}" stop-opacity="0.1" />
      <stop offset="0.45" stop-color="${thread.hex}" stop-opacity="0.55" />
      <stop offset="0.92" stop-color="${LINE_HEX}" stop-opacity="1" />
    </linearGradient>`).join('')}
  </defs>
  ${layout.threads.map((thread, index) => `<path d="${threadPath(thread, layout.focus)}" stroke="url(#t${index})" stroke-width="${(1.5 * thread.weight).toFixed(2)}" vector-effect="non-scaling-stroke" stroke-linecap="round" />`).join('\n  ')}
</svg>`

function titleSize(title) {
  const length = title.replace(/[_*]/g, '').length
  if (length <= 10) return 124
  if (length <= 18) return 104
  if (length <= 30) return 84
  if (length <= 48) return 68
  return 58
}

/** The text under the title: whole sentences while they fit, otherwise cut at a word. */
function clamp(text, max) {
  if (text.length <= max) return text
  const sentences = text.match(/[^.!?]+[.!?]+(\s|$)/g) ?? []
  let fitted = ''
  for (const sentence of sentences) {
    if ((fitted + sentence).trim().length > max) break
    fitted += sentence
  }
  if (fitted.trim().length >= 40) return fitted.trim()
  return `${text.slice(0, text.lastIndexOf(' ', max - 1)).replace(/[,;:.]$/, '')}…`
}

function cardHtml(card) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600&family=Instrument+Serif:ital@1&family=JetBrains+Mono:wght@500&display=block">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: ${WIDTH}px; height: ${HEIGHT}px; }
  body {
    position: relative;
    overflow: hidden;
    background:
      radial-gradient(520px 380px at ${FOCUS.x}px ${FOCUS.y}px, rgb(45 212 191 / 0.16), transparent 70%),
      radial-gradient(900px 520px at 0% 100%, rgb(90 169 255 / 0.07), transparent 70%),
      #07090c;
    color: #f4f1ea;
    font-family: "Instrument Sans", system-ui, -apple-system, "Segoe UI", sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .threads { position: absolute; top: 0; overflow: visible; }
  .line {
    position: absolute;
    left: ${FOCUS.x - 1}px;
    top: ${FOCUS.y + 34}px;
    width: 2px;
    bottom: 0;
    background: linear-gradient(${LINE_HEX}, #22d3ee);
    border-radius: 2px;
  }
  .mark {
    position: absolute;
    left: ${FOCUS.x - 46}px;
    top: ${FOCUS.y - 46}px;
    width: 92px;
    height: 92px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    background: #0b0f12;
    border: 1.5px solid rgb(45 212 191 / 0.55);
    box-shadow: 0 0 0 10px rgb(45 212 191 / 0.07), 0 0 60px rgb(45 212 191 / 0.35);
  }
  .mark svg { width: 50px; margin-left: -1px; }
  .logo { position: absolute; left: 72px; top: 62px; height: 40px; }
  .domain {
    position: absolute;
    left: 72px;
    bottom: 60px;
    font-family: "JetBrains Mono", ui-monospace, monospace;
    font-size: 19px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: #8b939c;
  }
  .text { position: absolute; left: 72px; top: 150px; bottom: 112px; width: 790px; display: flex; flex-direction: column; justify-content: center; }
  .label {
    display: flex;
    align-items: center;
    gap: 16px;
    font-family: "JetBrains Mono", ui-monospace, monospace;
    font-size: 20px;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: ${LINE_HEX};
  }
  .label::before { content: ""; width: 44px; height: 2px; background: ${LINE_HEX}; }
  h1 {
    margin-top: 26px;
    font-size: ${titleSize(card.title)}px;
    line-height: 0.98;
    letter-spacing: -0.045em;
    font-weight: 500;
    text-wrap: balance;
  }
  h1 em { font-family: "Instrument Serif", Georgia, serif; font-weight: 400; letter-spacing: -0.02em; color: #5eead4; padding-right: 0.04em; }
  p {
    margin-top: 28px;
    max-width: 700px;
    font-size: 27px;
    line-height: 1.36;
    color: #a4abb3;
    text-wrap: pretty;
  }
</style>
</head>
<body>
  ${threadsSvg}
  <span class="line"></span>
  <span class="mark">
    <svg viewBox="0 0 155 139" fill="none"><path d="${LOGO_MARK_PATH}" fill="${LINE_HEX}" fill-rule="evenodd" /></svg>
  </span>
  <svg class="logo" viewBox="0 0 557 150" fill="none">
    <path d="${LOGO_MARK_PATH}" fill="${LINE_HEX}" fill-rule="evenodd" />
    <path d="${LOGO_YBX_PATH}" fill="#f4f1ea" />
    <path d="${LOGO_LABS_PATH}" fill="#f4f1ea" />
  </svg>
  <div class="text">
    <div class="label">${escape(card.label)}</div>
    <h1>${inline(card.title)}</h1>
    <p>${escape(clamp(card.text, card.title.length > 30 ? 120 : 150))}</p>
  </div>
  <div class="domain">ybxlabs.com${card.path === '/' ? '' : escape(card.path)}</div>
</body>
</html>`
}

const wanted = process.argv.slice(2).filter(arg => arg.startsWith('/'))
const list = cards().filter(card => !wanted.length || wanted.includes(card.path))
if (!list.length) {
  console.error(`No page matches ${wanted.join(', ')}.`)
  process.exit(1)
}

mkdirSync(outDir, { recursive: true })

const systemChrome = ['/usr/bin/google-chrome-stable', '/usr/bin/google-chrome'].find(path => existsSync(path))
const browser = await chromium.launch({ executablePath: systemChrome })
const page = await (await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: 1 })).newPage()

let total = 0
for (const card of list) {
  await page.setContent(cardHtml(card), { waitUntil: 'load' })
  await page.evaluate(() => document.fonts.ready)
  const file = resolve(outDir, `${ogName(card.path)}.png`)
  // Palette PNG: a third of the size, with no visible difference on these flat, dark cards.
  const image = await sharp(await page.screenshot({ type: 'png' })).png({ palette: true, colours: 256, quality: 100, effort: 10 }).toBuffer()
  await sharp(image).toFile(file)
  total += image.length
  console.log(`${(image.length / 1024).toFixed(0).padStart(4)} KB  public/og/${ogName(card.path)}.png`)
}

await browser.close()
console.log(`\n${list.length} share image${list.length === 1 ? '' : 's'}, ${(total / 1024).toFixed(0)} KB in total.`)
