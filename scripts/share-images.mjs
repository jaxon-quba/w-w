#!/usr/bin/env node
/**
 * npm run share-images — draw the pictures the site ships but no page draws:
 *
 *   public/og/<page>.jpg         a 1200 × 630 share image for every public page
 *   public/assets/payment-bg.png the quiet backdrop behind the payment forms
 *   public/icon.svg, favicon.ico, apple-touch-icon.png   the site icons
 *
 * No browser, remote file or running site is needed. Text is set in the
 * site's own typeface from the two static files in scripts/fonts/ (Host
 * Grotesk, SIL Open Font License; the license text is public/fonts/host-grotesk-OFL.txt).
 *
 * Content contract: listPages() supplies canonical paths, plain-text titles,
 * descriptions and section names. The cover uses home.title, the visible
 * headline. A service card leads with its situation, as its page does. The
 * home and Sayso cards show the two Sayso stills with their signatures on one
 * line, placed from content/images/sayso/geometry.json; the FlavorGPT card
 * shows its real chat screen. Only the path sets a file's name, as in usePageSeo.
 */
import { mkdir, readdir, readFile, unlink, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createJiti } from 'jiti'
import sharp from 'sharp'

const root = fileURLToPath(new URL('../', import.meta.url))
const jiti = createJiti(import.meta.url)
const { home, listPages, listServices, site } = await jiti.import(join(root, 'content/index.ts'))
const { LOGO_MARK_PATH, LOGO_YBX_PATH, LOGO_LABS_PATH } = await jiti.import(join(root, 'app/utils/logo.ts'))
const geometry = JSON.parse(await readFile(join(root, 'content/images/sayso/geometry.json'), 'utf8'))

// The palette of app/assets/css/main.css.
const ground = '#efede8'
const groundDeep = '#e4e1d9'
const ink = '#1e2124'
const muted = '#555a5e'
const line = '#cdc9c0'
const accent = '#6b1a2a'

// The static files name their family "Host Grotesk Light"; the comma keeps Pango from reading "Light" as a weight.
const fonts = {
  regular: { fontfile: join(root, 'scripts/fonts/host-grotesk-400.ttf'), font: 'Host Grotesk Light,' },
  medium: { fontfile: join(root, 'scripts/fonts/host-grotesk-500.ttf'), font: 'Host Grotesk Light, Medium' },
}

const W = 1200
const H = 630
const MARGIN = 64
const xml = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const fileFor = path => `${path.replace(/^\/+|\/+$/g, '').replaceAll('/', '-') || 'home'}.jpg`
const ogDir = join(root, 'public/og')
const publicDir = join(root, 'public')
const paymentFile = join(root, 'public/assets/payment-bg.png')

/* Type ---------------------------------------------------------------------- */

/**
 * Sets text and measures the actual glyphs, stepping the size down until the
 * block fits. A short product name is set much larger than a long role title;
 * neither is clipped or needs a per-page override.
 */
async function typeset(text, { face, color, width, height, size, minSize, tracking = 0, leading = 1 }) {
  for (let pt = size; pt >= minSize; pt -= 2) {
    const spacing = Math.round(tracking * pt * 1024)
    // `leading` scales the font's own line height (about 1.15 of the size).
    const markup = `<span foreground="${color}" letter_spacing="${spacing}" line_height="${leading}">${xml(text)}</span>`
    const image = sharp({
      text: { text: markup, font: `${face.font} ${pt}`, fontfile: face.fontfile, dpi: 72, width, wrap: 'word', rgba: true },
    })
    const box = await image.metadata()
    if (box.height <= height && box.width <= width) return { input: await image.png().toBuffer(), width: box.width, height: box.height }
  }
  throw new Error(`"${text.slice(0, 40)}…" does not fit the share image type area`)
}

/* Pictures ------------------------------------------------------------------ */

const master = name => join(root, 'content/images', `${name}.png`)

/** Rounds the corners of a picture: `radii` is [top-left, top-right, bottom-right, bottom-left]. */
async function rounded(input, width, radii) {
  const picture = sharp(input).resize({ width })
  const { data, info } = await picture.png().toBuffer({ resolveWithObject: true })
  const [tl, tr, br, bl] = radii
  const { width: w, height: h } = info
  const shape = `M${tl} 0H${w - tr}A${tr} ${tr} 0 0 1 ${w} ${tr}V${h - br}A${br} ${br} 0 0 1 ${w - br} ${h}H${bl}A${bl} ${bl} 0 0 1 0 ${h - bl}V${tl}A${tl} ${tl} 0 0 1 ${tl} 0Z`
  const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><path d="${shape}" fill="#fff"/></svg>`)
  return { input: await sharp(data).ensureAlpha().composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer(), width: w, height: h }
}

/**
 * The Sayso pair: the phone at the signing step and the enlarged record,
 * placed so both signatures sit on one line, with the line and both boxes
 * drawn in the accent. Returns layers for the right-hand side of a card.
 */
async function saysoPair() {
  const phoneMark = geometry.marks['sayso/signing']
  const recordMark = geometry.marks['sayso/record-detail']
  const crop = geometry.crops['sayso/record'].detail

  const phoneW = 176
  const recordW = 316
  const phone = { input: await sharp(master('sayso/signing')).resize({ width: phoneW }).png().toBuffer() }
  const phoneH = (await sharp(phone.input).metadata()).height
  const sheet = await rounded(await sharp(master('sayso/record')).extract(crop).png().toBuffer(), recordW, [recordW * recordMark.corner.x, recordW * recordMark.corner.x, 0, 0])
  const pad = 12

  const recordLeft = W - MARGIN - recordW
  const phoneLeft = recordLeft - 44 - phoneW
  const lineY = 400
  const phoneTop = Math.round(lineY - phoneH * phoneMark.baseline)
  const recordTop = Math.round(lineY - sheet.height * recordMark.baseline)

  const box = (mark, left, top, w, h) => ({ x: left + mark.x * w, y: top + mark.y * h, w: mark.w * w, h: mark.h * h })
  const a = box(phoneMark.signature, phoneLeft, phoneTop, phoneW, phoneH)
  const b = box(recordMark.signature, recordLeft, recordTop, recordW, sheet.height)
  const corner = phoneW * phoneMark.corner.x

  const under = `
    <defs><filter id="soft" x="-30%" y="-30%" width="160%" height="170%"><feGaussianBlur stdDeviation="16"/></filter></defs>
    <path d="M${phoneLeft - 28} ${lineY + 0.5}H${W}" stroke="${line}"/>
    <rect x="${phoneLeft + 10}" y="${phoneTop + 34}" width="${phoneW - 20}" height="${phoneH - 30}" rx="${corner}" fill="${ink}" opacity=".3" filter="url(#soft)"/>
    <rect x="${recordLeft + 12}" y="${recordTop + 40}" width="${recordW - 24}" height="${sheet.height + pad - 28}" fill="${ink}" opacity=".28" filter="url(#soft)"/>
    <rect x="${recordLeft}" y="${recordTop + sheet.height - 1}" width="${recordW}" height="${pad + 1}" fill="#f6f4ee"/>`
  const over = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <path d="M${a.x + a.w} ${lineY}H${b.x}" stroke="${accent}" stroke-width="2.5"/>
    <rect x="${a.x}" y="${a.y}" width="${a.w}" height="${a.h}" rx="6" fill="none" stroke="${accent}" stroke-width="2.5"/>
    <rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="6" fill="none" stroke="${accent}" stroke-width="2.5"/>
  </svg>`)

  return {
    under,
    textWidth: phoneLeft - MARGIN - 48,
    layers: [
      { input: phone.input, left: phoneLeft, top: phoneTop },
      { input: sheet.input, left: recordLeft, top: recordTop },
      { input: over, left: 0, top: 0 },
    ],
  }
}

/** FlavorGPT's real chat screen, cropped as on its page. */
async function flavorgptScreen() {
  const width = 470
  const screen = await rounded(await sharp(master('flavorgpt/chat')).extract({ left: 1472, top: 690, width: 1500, height: 824 }).png().toBuffer(), width, [8, 8, 8, 8])
  const left = W - MARGIN - width
  const top = Math.round((H - screen.height) / 2) + 6
  return {
    under: `
      <defs><filter id="soft" x="-30%" y="-30%" width="160%" height="170%"><feGaussianBlur stdDeviation="16"/></filter></defs>
      <rect x="${left + 14}" y="${top + 40}" width="${width - 28}" height="${screen.height - 26}" fill="${ink}" opacity=".32" filter="url(#soft)"/>`,
    textWidth: left - MARGIN - 48,
    layers: [{ input: screen.input, left, top }],
  }
}

/* Cards --------------------------------------------------------------------- */

function frame(label, under = '', band = false) {
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <rect width="${W}" height="${H}" fill="${band ? groundDeep : ground}"/>
    ${under}
    <g transform="translate(${MARGIN} 40) scale(.3)" fill="${ink}">
      <path fill-rule="evenodd" d="${LOGO_MARK_PATH}"/><path d="${LOGO_YBX_PATH}"/><path d="${LOGO_LABS_PATH}"/>
    </g>
    <rect x="${MARGIN}" y="${H - 54}" width="10" height="10" fill="${accent}"/>
  </svg>`)
}

const services = new Map(listServices().map(service => [`/services/${service.slug}`, service]))
const sentences = new Intl.Segmenter('en', { granularity: 'sentence' })

async function card(page) {
  const cover = page.path === '/'
  const service = services.get(page.path)
  const picture = cover || page.path === '/products/sayso' ? await saysoPair() : page.path === '/products/flavorgpt' ? await flavorgptScreen() : null

  // What the card says: a small line that names the page, a headline, and a sentence under it.
  const label = cover ? home.label : service ? `${page.group} · ${service.name}` : page.group === 'Company' ? site.name : `${page.group}`
  const headline = cover ? home.title : service ? service.situation : page.title
  const [first] = sentences.segment(page.description.trim())
  const summary = cover || service ? null : first?.segment.trim()

  const width = picture?.textWidth ?? W - MARGIN * 2 - 120
  const top = 132
  const area = H - top - 88
  const eyebrow = await typeset(label.toUpperCase(), { face: fonts.medium, color: muted, width, height: 40, size: 17, minSize: 13, tracking: 0.09 })
  const body = summary
    ? await typeset(summary, { face: fonts.regular, color: muted, width: Math.min(width, 860), height: 120, size: 27, minSize: 20, leading: 1.12 })
    : null
  const gap = body ? 26 : 0
  const title = await typeset(headline, {
    face: fonts.regular, color: ink, width, height: area - eyebrow.height - 26 - gap - (body?.height ?? 0),
    size: picture ? 52 : service ? 68 : 88, minSize: 30, tracking: -0.035, leading: 0.93,
  })
  const domain = await typeset(new URL(site.productionUrl).hostname, { face: fonts.medium, color: ink, width: 400, height: 40, size: 21, minSize: 21 })

  const layers = [
    { input: eyebrow.input, left: MARGIN, top },
    { input: title.input, left: MARGIN, top: top + eyebrow.height + 26 },
    { input: domain.input, left: MARGIN + 24, top: H - 62 },
    ...(picture?.layers ?? []),
  ]
  if (body) layers.push({ input: body.input, left: MARGIN, top: top + eyebrow.height + 26 + title.height + gap })
  return sharp(frame(label, picture?.under, Boolean(picture))).composite(layers).jpeg({ quality: 90, mozjpeg: true, chromaSubsampling: '4:4:4' }).toBuffer()
}

/* Payment backdrop ---------------------------------------------------------- */

function paymentBackdrop() {
  // The ground and a few level rules only. No branding or text behind a form,
  // and nothing that needs a particular crop or screen size.
  return sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="750">
    <defs>
      <pattern id="rules" width="1" height="94" patternUnits="userSpaceOnUse">
        <path d="M0 93.5h1" stroke="${ink}" stroke-opacity=".06"/>
      </pattern>
    </defs>
    <rect width="1200" height="750" fill="${ground}"/>
    <rect width="1200" height="750" fill="url(#rules)"/>
  </svg>`)).removeAlpha().png({ compressionLevel: 9 }).toBuffer()
}

/* Icons --------------------------------------------------------------------- */

// The mark on an accent tile. The path is drawn in the logo's own 557 × 150 box.
const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="13" fill="${accent}"/><path fill="#f6efe9" fill-rule="evenodd" clip-rule="evenodd" transform="translate(10.5 12) scale(.2775)" d="${LOGO_MARK_PATH}"/></svg>\n`

/** An .ico file that holds PNGs, which every current browser reads. */
async function ico(sizes) {
  const images = await Promise.all(sizes.map(size => sharp(Buffer.from(iconSvg), { density: 72 * size / 16 }).resize(size, size).png().toBuffer()))
  const header = Buffer.alloc(6 + 16 * images.length)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(images.length, 4)
  let offset = header.length
  for (const [i, image] of images.entries()) {
    const entry = 6 + 16 * i
    header.writeUInt8(sizes[i] % 256, entry)
    header.writeUInt8(sizes[i] % 256, entry + 1)
    header.writeUInt16LE(1, entry + 4)
    header.writeUInt16LE(32, entry + 6)
    header.writeUInt32LE(image.length, entry + 8)
    header.writeUInt32LE(offset, entry + 12)
    offset += image.length
  }
  return Buffer.concat([header, ...images])
}

/* Write --------------------------------------------------------------------- */

const pages = listPages()
const names = new Set(pages.map(page => fileFor(page.path)))
if (!pages.some(page => page.path === '/') || names.size !== pages.length) throw new Error('Expected a home page and unique share image filenames')

// Finish rendering before replacing anything: bad content should not leave a
// mix of editions. Removed pages lose their generated JPEG on the next run.
const files = new Map()
for (const page of pages) {
  try {
    files.set(join(ogDir, fileFor(page.path)), await card(page))
  }
  catch (error) {
    throw new Error(`Could not typeset ${page.path}: ${error.message}`, { cause: error })
  }
}
files.set(paymentFile, await paymentBackdrop())
files.set(join(publicDir, 'icon.svg'), Buffer.from(iconSvg))
files.set(join(publicDir, 'favicon.ico'), await ico([16, 32, 48]))
files.set(join(publicDir, 'apple-touch-icon.png'), await sharp(Buffer.from(iconSvg.replace('rx="13"', 'rx="0"')), { density: 810 }).resize(180, 180).png({ compressionLevel: 9 }).toBuffer())

await mkdir(ogDir, { recursive: true })
await mkdir(dirname(paymentFile), { recursive: true })
for (const [path, bytes] of files) await writeFile(path, bytes)
for (const file of await readdir(ogDir, { withFileTypes: true })) {
  if (file.isFile() && file.name.endsWith('.jpg') && !names.has(file.name)) await unlink(join(ogDir, file.name))
}
console.log(`Wrote ${pages.length} share images to public/og/, the payment backdrop and the site icons.`)
