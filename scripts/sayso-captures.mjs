#!/usr/bin/env node
/**
 * npm run sayso-captures — retake the Sayso stills in content/images/sayso/.
 *
 * The pictures come from the product film at the top of Sayso's public home
 * page (https://sayso.ybxlabs.com/). The film is drawn by the page itself, not
 * played from a video file, so it can be paused on a step and captured at any
 * resolution. The script changes three things and nothing else: it pauses the
 * film, hides the film's moving pointer, and cuts away the dark stage outside
 * each handset's rounded outline so the phones can stand on this site's ground.
 *
 * It writes four masters and `geometry.json`, which records where the
 * signature sits in each picture. The home page reads those numbers to line the
 * two signatures up, and `modules/images.ts` reads the crops listed there, so
 * one run of this script keeps pictures, crops and alignment in step.
 *
 * The people and the shop in the film are Sayso's own demo data ("Linh and
 * Emma are made up. Emma's face and voice were made by a computer."). Say so
 * wherever a picture is shown; content/images/sources.json records the same.
 *
 * Needs Chrome. Playwright's own browser is used unless CHROME_PATH points to
 * another one.
 */
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'
import sharp from 'sharp'

const SOURCE = 'https://sayso.ybxlabs.com/'
const SCALE = 8 // device pixels per CSS pixel: a 246 px wide handset becomes a 2,000 px master
const MARGIN = 2 // CSS pixels kept around the handset, so its outer ring is inside the picture

const root = fileURLToPath(new URL('../', import.meta.url))
const outDir = join(root, 'content/images/sayso')
await mkdir(outDir, { recursive: true })

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ['--hide-scrollbars'],
})
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: SCALE,
  locale: 'en-US',
})
const page = await context.newPage()
await page.goto(SOURCE, { waitUntil: 'networkidle', timeout: 60_000 })
await page.waitForTimeout(1500)

const chapter = name => page.locator('section.hero button.chapter', { hasText: name }).click()
const playPause = () => page.locator('section.hero button.round').first().click()
const until = (test, timeout = 40_000) => page.waitForFunction(test, null, { timeout, polling: 30 })

/**
 * Captures one handset. `place` is the film's own name for it: `phone` is the
 * customer's, `desk` is the counter's. `parts` are selectors inside the
 * handset whose boxes are measured, in CSS pixels from the picture's corner.
 */
async function shoot(name, place, parts) {
  // The page's content policy refuses injected style sheets, so the pointer is hidden through its own style.
  await page.evaluate(() => {
    for (const el of document.querySelectorAll('.world .pointer')) el.style.setProperty('visibility', 'hidden', 'important')
  })
  await page.waitForTimeout(80)

  const measured = await page.evaluate(({ place, parts, margin }) => {
    const handset = document.querySelector(`.place.${place} .handset`)
    if (!handset) throw new Error(`No handset for "${place}". The film's markup has changed.`)
    const box = handset.getBoundingClientRect()
    const ring = getComputedStyle(handset).boxShadow.match(/\)\s0px 0px 0px ([\d.]+)px(?!\sinset)/)
    const found = {}
    for (const [key, selector] of Object.entries(parts)) {
      const el = handset.querySelector(selector)
      if (!el) throw new Error(`Nothing matches "${selector}" in the ${place} handset. The film's markup has changed.`)
      const r = el.getBoundingClientRect()
      found[key] = {
        x: r.x - box.x + margin,
        y: r.y - box.y + margin,
        w: r.width,
        h: r.height,
        radius: Number.parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0,
      }
    }
    return {
      clip: { x: box.x - margin, y: box.y - margin, width: box.width + margin * 2, height: box.height + margin * 2 },
      radius: Number.parseFloat(getComputedStyle(handset).borderRadius),
      ring: ring ? Number.parseFloat(ring[1]) : 0,
      parts: found,
    }
  }, { place, parts, margin: MARGIN })

  const raw = await page.screenshot({ clip: measured.clip })
  const { width, height } = await sharp(raw).metadata()

  // Everything outside the handset's outer ring becomes transparent.
  const inset = (MARGIN - measured.ring) * SCALE
  const radius = (measured.radius + measured.ring) * SCALE
  const outline = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">`
    + `<rect x="${inset}" y="${inset}" width="${width - inset * 2}" height="${height - inset * 2}" rx="${radius}" ry="${radius}" fill="#fff"/></svg>`,
  )
  await sharp(raw)
    .ensureAlpha()
    .composite([{ input: outline, blend: 'dest-in' }])
    .png({ compressionLevel: 9, effort: 10 })
    .toFile(join(outDir, `${name}.png`))

  console.log(`  ${name}.png  ${width} × ${height}`)
  return { width, height, parts: measured.parts, radius: measured.radius + measured.ring }
}

console.log(`Capturing from ${SOURCE}`)

// 1. The customer's phone at the signing step: signature drawn, full name written, keyboard put away.
await chapter('Sign')
await until(() => {
  const name = document.querySelector('.place.phone .page[data-screen="sign"] .named b')
  const keyboard = document.querySelector('.place.phone .keyboard')
  return name?.textContent?.trim() === 'Emma Louise Carter' && keyboard && !keyboard.classList.contains('up')
})
await page.waitForTimeout(260)
await playPause()
await page.waitForTimeout(700)
const signing = await shoot('signing', 'phone', { glass: '.glass', pad: '.pad', stroke: '.pad svg', doc: '.doc', named: '.named' })

// 2. The same phone once the agreement is sealed, before the download is pressed.
await playPause()
await until(() => {
  const done = document.querySelector('.place.phone .page[data-screen="done"]')
  return done?.querySelector('.print.sealed') && done.querySelectorAll('.holds li.in').length === 3
})
await page.waitForTimeout(420)
await playPause()
await page.waitForTimeout(600)
await shoot('sealed', 'phone', { glass: '.glass' })
await playPause()

// 3. The counter's phone with the signed record open, before the video is played.
await chapter('Done')
await until(() => document.querySelector('.place.desk .sheet.detail.up'))
await page.waitForTimeout(1000)
await playPause()
await page.waitForTimeout(500)
const record = await shoot('record', 'desk', {
  glass: '.glass',
  sheet: '.sheet.detail',
  proofs: '.sheet.detail .proofs',
  owed: '.sheet.detail .owed',
  card: '.sheet.detail .paper.sig',
  stroke: '.sheet.detail .paper.sig svg',
})
await playPause()

// 4. The counter's board after the payment is taken. The film ends here and stays on this frame.
await until(() => {
  const sheet = document.querySelector('.place.desk .sheet.detail')
  const pill = document.querySelector('.place.desk .row.fresh .pill')
  return sheet && !sheet.classList.contains('up') && /paid/i.test(pill?.textContent || '')
})
await page.waitForTimeout(1500)
await shoot('board', 'desk', { glass: '.glass' })

await browser.close()

/* Geometry ------------------------------------------------------------------ */

const px = value => Math.round(value * SCALE)
const round = value => Number(value.toFixed(4))

/** A box as fractions of the picture or crop it lies in. */
function within(part, frame) {
  return {
    x: round((part.x - frame.x) / frame.w),
    y: round((part.y - frame.y) / frame.h),
    w: round(part.w / frame.w),
    h: round(part.h / frame.h),
  }
}
const whole = shot => ({ x: 0, y: 0, w: shot.width / SCALE, h: shot.height / SCALE })
const corner = (radius, frame) => ({ x: round(radius / frame.w), y: round(radius / frame.h) })
const region = frame => ({ left: px(frame.x), top: px(frame.y), width: px(frame.w), height: px(frame.h) })

// Crops stop one CSS pixel short of the screen's sides, so no sliver of the handset's bezel comes with them.
const EDGE = 1

// The enlarged detail: the record sheet from its top edge to the gap under the passport and signature cards.
const sheet = record.parts.sheet
const proofsEnd = record.parts.proofs.y + record.parts.proofs.h
const detail = { x: sheet.x + EDGE, y: sheet.y, w: sheet.w - EDGE * 2, h: (proofsEnd + record.parts.owed.y) / 2 - sheet.y }

// The close crop for narrow screens: the screen's full width, from under the agreement summary to under the written name.
const glass = signing.parts.glass
const docEnd = signing.parts.doc.y + signing.parts.doc.h
const namedEnd = signing.parts.named.y + signing.parts.named.h
const close = { x: glass.x + EDGE, y: docEnd + 1.5, w: glass.w - EDGE * 2, h: namedEnd + 9 - (docEnd + 1.5) }

const geometry = {
  about: 'Written by scripts/sayso-captures.mjs; do not edit by hand. Crops are in pixels of the master they are cut from. '
    + 'Marks are fractions of the picture named: the signature box, the height at which the signature\'s stroke is centered, '
    + 'and the corner radius of the picture\'s outline as fractions of its width and height.',
  source: SOURCE,
  capturedAt: new Date().toISOString().slice(0, 10),
  crops: {
    'sayso/record': { detail: region(detail) },
    'sayso/signing': { close: region(close) },
  },
  marks: {
    'sayso/signing': {
      signature: within(signing.parts.pad, whole(signing)),
      baseline: round((signing.parts.stroke.y + signing.parts.stroke.h / 2) / (signing.height / SCALE)),
      corner: corner(signing.radius, whole(signing)),
    },
    'sayso/signing-close': {
      signature: within(signing.parts.pad, close),
      baseline: round((signing.parts.stroke.y + signing.parts.stroke.h / 2 - close.y) / close.h),
    },
    'sayso/record': {
      corner: corner(record.radius, whole(record)),
    },
    'sayso/record-detail': {
      signature: within(record.parts.card, detail),
      baseline: round((record.parts.stroke.y + record.parts.stroke.h / 2 - detail.y) / detail.h),
      corner: corner(sheet.radius, detail),
    },
  },
}
await writeFile(join(outDir, 'geometry.json'), `${JSON.stringify(geometry, null, 2)}\n`)
console.log('  geometry.json')
console.log('Restart the dev server or rebuild so the pictures are encoded again.')
