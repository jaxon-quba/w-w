import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs'
import { extname, join, relative } from 'node:path'
import { addTemplate, addTypeTemplate, defineNuxtModule, useLogger } from '@nuxt/kit'
import sharp, { type Region } from 'sharp'

/**
 * Pictures.
 *
 * Masters live in `content/images/` (PNG, JPEG or WebP, the largest version
 * available). This module encodes each one as AVIF and WebP at several widths,
 * serves the results under `/img/` with a content hash in the file name, and
 * exposes a manifest (`#build/ybx-images.mjs`) that the `<Pic>` component
 * reads. Encoded files are cached in `node_modules/.cache/ybx-images`, so only
 * new or changed masters cost build time.
 */

// Bump when the encoder settings below change, so cached files are re-encoded.
const SETTINGS_VERSION = 'v1'
const WIDTHS = [480, 800, 1200, 1800]
const MASTER_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp'])
const NAME_PATTERN = /^[a-z0-9][a-z0-9/_-]*$/

/**
 * Crops. A crop is cut from its master at build time and becomes a picture of
 * its own, named `<master>-<crop>` (for example `flavorgpt/chat-detail`).
 *
 * The FlavorGPT crops are given here, in pixels of the original 3840 × 2160
 * captures. A folder can also carry a `geometry.json` whose `crops` have the
 * same shape; the Sayso stills do, written by `npm run sayso-captures`, so
 * their crops always match the pictures they were measured on.
 */
const details: Record<string, Record<string, Region>> = {
  'flavorgpt/chat': {
    'detail': { left: 1472, top: 690, width: 1500, height: 824 },
    'mobile': { left: 2080, top: 950, width: 832, height: 570 },
  },
  'flavorgpt/admin-models': {
    'detail': { left: 916, top: 883, width: 1490, height: 819 },
    'mobile': { left: 1556, top: 921, width: 832, height: 570 },
  },
}

const GEOMETRY_FILE = 'geometry.json'

export interface ImageEntry {
  /** Intrinsic width and height of the master, for layout without shift. */
  w: number
  h: number
  /** A tiny blurred preview as a data URL, shown while the picture loads. Empty for cut-out pictures. */
  blur: string
  avif: [width: number, url: string][]
  webp: [width: number, url: string][]
}

function walk(dir: string, files: string[] = [], crops: typeof details = {}): string[] {
  if (!existsSync(dir)) return files
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry)
    if (statSync(path).isDirectory()) walk(path, files, crops)
    else if (MASTER_EXTENSIONS.has(extname(entry).toLowerCase())) files.push(path)
    else if (entry === GEOMETRY_FILE) Object.assign(crops, JSON.parse(readFileSync(path, 'utf8')).crops)
  }
  return files
}

async function inBatches<T>(items: T[], size: number, run: (item: T) => Promise<void>) {
  const queue = [...items]
  await Promise.all(Array.from({ length: Math.min(size, queue.length) }, async () => {
    for (let item = queue.shift(); item !== undefined; item = queue.shift()) await run(item)
  }))
}

export default defineNuxtModule({
  meta: { name: 'ybx-images' },
  async setup(_options, nuxt) {
    const logger = useLogger('images')
    const mastersDir = join(nuxt.options.rootDir, 'content/images')
    const outDir = join(nuxt.options.rootDir, 'node_modules/.cache/ybx-images')
    mkdirSync(outDir, { recursive: true })

    const manifest: Record<string, ImageEntry> = {}
    const wanted = new Set<string>()
    const jobs: { input: Buffer, width: number, format: 'avif' | 'webp', file: string }[] = []

    async function register(name: string, input: Buffer) {
      if (manifest[name]) throw new Error(`[images] Two masters are named "${name}". Keep one.`)
      const hash = createHash('sha1').update(SETTINGS_VERSION).update(input).digest('hex').slice(0, 10)
      const { width, height, hasAlpha } = await sharp(input).metadata()
      if (!width || !height) throw new Error(`[images] Could not read the size of ${name}.`)

      const widths = WIDTHS.filter(w => w < width)
      if (widths.length < WIDTHS.length) widths.push(width)

      const entry: ImageEntry = { w: width, h: height, blur: '', avif: [], webp: [] }
      // A cut-out picture gets no preview: it would stay visible through the transparent parts.
      if (!hasAlpha) {
        const blur = await sharp(input).resize({ width: 24 }).blur(1.2).webp({ quality: 40 }).toBuffer()
        entry.blur = `data:image/webp;base64,${blur.toString('base64')}`
      }

      for (const w of widths) {
        for (const format of ['avif', 'webp'] as const) {
          const file = `${name.replace(/\//g, '-')}-${hash}-${w}.${format}`
          entry[format].push([w, `/img/${file}`])
          wanted.add(file)
          if (!existsSync(join(outDir, file))) jobs.push({ input, width: w, format, file })
        }
      }
      manifest[name] = entry
    }

    const crops = { ...details }
    for (const master of walk(mastersDir, [], crops).sort()) {
      const name = relative(mastersDir, master).replace(/\\/g, '/').replace(/\.[^.]+$/, '')
      if (!NAME_PATTERN.test(name)) throw new Error(`[images] Invalid picture name: ${name}`)
      const input = readFileSync(master)
      await register(name, input)
      for (const [view, region] of Object.entries(crops[name] ?? {})) {
        await register(`${name}-${view}`, await sharp(input).extract(region).png().toBuffer())
      }
    }

    if (jobs.length) {
      const started = Date.now()
      logger.info(`Encoding ${jobs.length} picture files (cached afterwards)...`)
      await inBatches(jobs, 4, async ({ input, width, format, file }) => {
        const pipeline = sharp(input).resize({ width, withoutEnlargement: true })
        await (format === 'avif'
          ? pipeline.avif({ quality: 58, effort: 4 })
          : pipeline.webp({ quality: 80, effort: 4 })
        ).toFile(join(outDir, file))
      })
      logger.success(`Pictures encoded in ${((Date.now() - started) / 1000).toFixed(1)}s`)
    }

    // The whole directory is published, so files no master asks for any more are removed.
    for (const file of readdirSync(outDir)) {
      if (!wanted.has(file)) rmSync(join(outDir, file), { force: true })
    }

    nuxt.options.nitro.publicAssets ||= []
    nuxt.options.nitro.publicAssets.push({ dir: outDir, baseURL: '/img', maxAge: 60 * 60 * 24 * 365 })

    addTemplate({
      filename: 'ybx-images.mjs',
      write: true,
      getContents: () => `export const images = ${JSON.stringify(manifest, null, 2)}\n`,
    })
    addTypeTemplate({
      filename: 'types/ybx-images.d.ts',
      getContents: () => [
        `declare module '#build/ybx-images.mjs' {`,
        `  export interface ImageEntry { w: number, h: number, blur: string, avif: [number, string][], webp: [number, string][] }`,
        `  export type ImageName = ${Object.keys(manifest).map(name => JSON.stringify(name)).join(' | ') || 'never'}`,
        `  export const images: Record<ImageName, ImageEntry>`,
        `}`,
        '',
      ].join('\n'),
    })

    // A new or replaced master needs a fresh manifest, so restart the dev server for it.
    nuxt.options.watch.push(mastersDir)
  },
})
