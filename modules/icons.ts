import { readdirSync, readFileSync, statSync } from 'node:fs'
import { createRequire } from 'node:module'
import { extname, join, relative } from 'node:path'
import { addTemplate, addTypeTemplate, defineNuxtModule, updateTemplates } from '@nuxt/kit'

/**
 * Icons.
 *
 * Any `ph:name` (Phosphor) or `simple-icons:name` (brand marks) written in a
 * file under `app/` or `content/` is collected at build time and shipped as
 * inline SVG through `#build/ybx-icons.mjs`. Nothing is fetched at runtime and
 * only the icons in use are bundled. A name that does not exist stops the
 * build and names the file that asked for it.
 */

const COLLECTIONS = {
  'ph': '@iconify-json/ph/icons.json',
  'simple-icons': '@iconify-json/simple-icons/icons.json',
} as const

const ICON_PATTERN = /(?<![\w-])(ph|simple-icons):([a-z0-9]+(?:-[a-z0-9]+)*)/g
const SCANNED_EXTENSIONS = new Set(['.vue', '.ts'])

interface IconifyCollection {
  width?: number
  height?: number
  icons: Record<string, { body: string, width?: number, height?: number }>
  aliases?: Record<string, { parent: string }>
}

function walk(dir: string, files: string[] = []): string[] {
  let entries: string[]
  try {
    entries = readdirSync(dir)
  }
  catch {
    return files
  }
  for (const entry of entries) {
    const path = join(dir, entry)
    if (statSync(path).isDirectory()) walk(path, files)
    else if (SCANNED_EXTENSIONS.has(extname(entry))) files.push(path)
  }
  return files
}

export default defineNuxtModule({
  meta: { name: 'ybx-icons' },
  setup(_options, nuxt) {
    const require = createRequire(import.meta.url)
    const rootDir = nuxt.options.rootDir
    const scanDirs = [nuxt.options.srcDir, join(rootDir, 'content')]
    const collections = new Map<string, IconifyCollection>()

    function collection(prefix: keyof typeof COLLECTIONS): IconifyCollection {
      let loaded = collections.get(prefix)
      if (!loaded) {
        loaded = JSON.parse(readFileSync(require.resolve(COLLECTIONS[prefix]), 'utf8')) as IconifyCollection
        collections.set(prefix, loaded)
      }
      return loaded
    }

    function findUsedIcons(): Map<string, string> {
      const used = new Map<string, string>()
      for (const dir of scanDirs) {
        for (const file of walk(dir)) {
          for (const match of readFileSync(file, 'utf8').matchAll(ICON_PATTERN)) {
            if (!used.has(match[0])) used.set(match[0], relative(rootDir, file))
          }
        }
      }
      return used
    }

    let bundled = new Set<string>()

    function generate(): string {
      const used = findUsedIcons()
      const entries: string[] = []
      for (const [name, file] of [...used].sort(([a], [b]) => a.localeCompare(b))) {
        const [prefix, iconName] = name.split(':') as [keyof typeof COLLECTIONS, string]
        const set = collection(prefix)
        const icon = set.icons[iconName] ?? set.icons[set.aliases?.[iconName]?.parent ?? '']
        if (!icon) throw new Error(`[icons] "${name}" is used in ${file} but is not in the ${prefix} icon set.`)
        entries.push(`  ${JSON.stringify(name)}: { b: ${JSON.stringify(icon.body)}, w: ${icon.width ?? set.width ?? 16}, h: ${icon.height ?? set.height ?? 16} },`)
      }
      bundled = new Set(used.keys())
      return `export const icons = {\n${entries.join('\n')}\n}\n`
    }

    addTemplate({ filename: 'ybx-icons.mjs', write: true, getContents: generate })
    addTypeTemplate({
      filename: 'types/ybx-icons.d.ts',
      getContents: () => `declare module '#build/ybx-icons.mjs' {\n  export const icons: Record<string, { b: string, w: number, h: number }>\n}\n`,
    })

    if (nuxt.options.dev) {
      // Regenerate when a saved file starts using an icon that is not bundled yet.
      nuxt.hook('vite:extendConfig', (config) => {
        config.plugins ||= []
        config.plugins.push({
          name: 'ybx-icons:watch',
          async handleHotUpdate({ file, read }) {
            if (!SCANNED_EXTENSIONS.has(extname(file)) || !scanDirs.some(dir => file.startsWith(dir))) return
            const source = await read()
            const hasNewIcon = [...source.matchAll(ICON_PATTERN)].some(match => !bundled.has(match[0]))
            if (hasNewIcon) await updateTemplates({ filter: template => template.filename === 'ybx-icons.mjs' })
          },
        })
      })
    }
  },
})
