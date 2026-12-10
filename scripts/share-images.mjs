#!/usr/bin/env node
/**
 * npm run share-images — typeset a 1200 × 630 JPEG for every public page and
 * draw the 1200 × 750 PNG already used by the payment pages. No browser,
 * remote images or running site required.
 *
 * Content contract: listPages() supplies canonical paths, plain-text titles,
 * descriptions and section names (group). The cover uses home.title, the
 * visible headline, rather than the search-result title. The masthead and
 * footer reuse the site's logo paths and site.productionUrl. Page order sets
 * the folio numbers; only the path sets the filename, just as in usePageSeo.
 */
import { mkdir, readdir, unlink, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createJiti } from 'jiti'
import sharp from 'sharp'

const root = fileURLToPath(new URL('../', import.meta.url))
const jiti = createJiti(import.meta.url)
const { home, listPages, site } = await jiti.import(join(root, 'content/index.ts'))
const { LOGO_MARK_PATH, LOGO_YBX_PATH, LOGO_LABS_PATH } = await jiti.import(join(root, 'app/utils/logo.ts'))

const paper = '#f8f6f1'
const ink = '#1c242c'
const blue = '#193e80'
const serif = 'Liberation Serif, Georgia, serif'
const sans = 'Liberation Sans, Arial, sans-serif'
const xml = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const two = n => String(n).padStart(2, '0')
const fileFor = path => `${path.replace(/^\/+|\/+$/g, '').replaceAll('/', '-') || 'home'}.jpg`
const ogDir = join(root, 'public/og')
const paymentFile = join(root, 'public/assets/payment-bg.png')

// An engraved book in cross section. Each curve is a leaf sharing the same
// binding; the proportion turned changes as you move through the edition.
function plate(index, count) {
  const leaves = []
  for (let i = 0; i <= 28; i++) {
    const angle = Math.PI * (i / 28) ** (0.72 + 0.8 * index / Math.max(1, count - 1))
    const dx = 104 * Math.cos(angle)
    const lift = 68 * Math.sin(angle)
    const edgeX = (146 + dx).toFixed(2)
    const edgeY = (144 - lift - 8 * Math.cos(angle)).toFixed(2)
    const bowX = (146 + dx * 0.57).toFixed(2)
    const bowY = (138 - lift * 0.76).toFixed(2)
    leaves.push(`<path d="M146 151 Q${bowX} ${bowY} ${edgeX} ${edgeY} v106 Q${bowX} ${Number(bowY) + 106} 146 257"/>`)
  }
  return `<g transform="translate(854 139)">
    <rect width="290" height="360" fill="${blue}"/>
    <path d="M14.5 0v360" stroke="${paper}" opacity=".28"/>
    <g fill="none" stroke="${paper}" stroke-width="1.25" opacity=".82">${leaves.join('')}</g>
    <path d="M37 307.5h216" stroke="${paper}" opacity=".48"/>
    <g fill="${paper}" font-family="${sans}" font-size="16">
      <text x="37" y="336" letter-spacing="2">FOLIO</text>
      <text x="253" y="336" text-anchor="end">${two(index + 1)} / ${two(count)}</text>
    </g>
  </g>`
}

function frame(page, index, count) {
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
    <rect width="1200" height="630" fill="${paper}"/>
    <g transform="translate(56 37) scale(.348)">
      <path fill="${blue}" fill-rule="evenodd" d="${LOGO_MARK_PATH}"/>
      <path fill="${ink}" d="${LOGO_YBX_PATH}"/><path fill="${ink}" d="${LOGO_LABS_PATH}"/>
    </g>
    <text x="1144" y="70" text-anchor="end" fill="${blue}" font-family="${sans}" font-size="18" letter-spacing="2.8">${xml(page.group.toUpperCase())}</text>
    <path d="M56 106.5h1088 M56 538.5h1088" stroke="${ink}" opacity=".46"/>
    ${plate(index, count)}
    <text x="56" y="588" fill="${ink}" font-family="${sans}" font-size="22">${xml(new URL(site.productionUrl).hostname)}</text>
    <path d="M1130 573h14v14h-14z" fill="${blue}"/>
  </svg>`)
}

// Measure the actual glyphs. A short product name can be set much larger
// than a long role title; neither gets clipped or needs a per-page override.
async function typeset(markup, face, { width, height, size, minSize }) {
  for (let pt = size; pt >= minSize; pt -= 2) {
    const image = sharp({ text: { text: markup, font: `${face} ${pt}`, dpi: 72, width, wrap: 'word-char', rgba: true } })
    const box = await image.metadata()
    if (box.height <= height && box.width <= width) return { input: await image.png().toBuffer(), height: box.height }
  }
  throw new Error('Text exceeds the share image type area')
}

const sentences = new Intl.Segmenter('en', { granularity: 'sentence' })
async function card(page, index, count) {
  const cover = page.path === '/'
  const title = xml((cover ? home.title : page.title).trim())
  // Set the second clause of the cover in italic, as a book subtitle.
  const headline = cover ? title.replace(/, (.+)$/, `,\n<i>$1</i>`) : title
  const [firstSentence] = sentences.segment(page.description.trim())
  const summary = firstSentence?.segment.trim()
  const body = !cover && summary
    ? await typeset(`<span foreground="${ink}">${xml(summary)}</span>`, sans, { width: 708, height: 110, size: 29, minSize: 21 })
    : null
  const gap = body ? 28 : 0
  const heading = await typeset(`<span foreground="${ink}">${headline}</span>`, serif, {
    width: 744, height: 360 - gap - (body?.height ?? 0), size: cover ? 84 : 102, minSize: 40,
  })
  const top = 139 + Math.floor((360 - heading.height - gap - (body?.height ?? 0)) / 2)
  const layers = [{ input: heading.input, left: 56, top }]
  if (body) layers.push({ input: body.input, left: 56, top: top + heading.height + gap })
  return sharp(frame(page, index, count)).composite(layers).jpeg({ quality: 89, mozjpeg: true, chromaSubsampling: '4:4:4' }).toBuffer()
}

function paymentBackdrop() {
  // Low-contrast paper and horizontal rules only. No branding or text behind
  // a form, and nothing that needs a particular crop or screen size.
  return sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="750">
    <defs>
      <linearGradient id="wash" x2="1" y2="1" gradientUnits="objectBoundingBox">
        <stop stop-color="${paper}"/><stop offset="1" stop-color="#e9e7e1"/>
      </linearGradient>
      <pattern id="rules" width="1" height="94" patternUnits="userSpaceOnUse">
        <path d="M0 93.5h1" stroke="${ink}" stroke-opacity=".055"/>
      </pattern>
    </defs>
    <rect width="1200" height="750" fill="url(#wash)"/>
    <rect width="1200" height="750" fill="url(#rules)"/>
  </svg>`)).removeAlpha().png({ compressionLevel: 9 }).toBuffer()
}

const pages = listPages()
const names = new Set(pages.map(page => fileFor(page.path)))
if (!pages.some(page => page.path === '/') || names.size !== pages.length) throw new Error('Expected a home page and unique share image filenames')

// Finish rendering before replacing anything: bad content should not leave a
// mix of editions. Removed pages lose their generated JPEG on the next run.
const files = new Map()
for (const [index, page] of pages.entries()) {
  try {
    files.set(join(ogDir, fileFor(page.path)), await card(page, index, pages.length))
  }
  catch (error) {
    throw new Error(`Could not typeset ${page.path}: ${error.message}`, { cause: error })
  }
}
files.set(paymentFile, await paymentBackdrop())
await mkdir(ogDir, { recursive: true })
await mkdir(dirname(paymentFile), { recursive: true })
for (const [path, bytes] of files) await writeFile(path, bytes)
for (const file of await readdir(ogDir, { withFileTypes: true })) {
  if (file.isFile() && file.name.endsWith('.jpg') && !names.has(file.name)) await unlink(join(ogDir, file.name))
}
console.log(`Wrote ${pages.length} share images to public/og/ and public/assets/payment-bg.png.`)
