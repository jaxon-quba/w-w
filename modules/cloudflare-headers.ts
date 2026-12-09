import { existsSync } from 'node:fs'
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { defineNuxtModule } from '@nuxt/kit'

/**
 * Cloudflare applies every rule in `_headers` that matches a path, and joins
 * the values. The file Nitro writes has overlapping rules (for example
 * `/_nuxt/*` and `/_nuxt/builds/*`), so some files would be sent two
 * Cache-Control values at once.
 *
 * After a Cloudflare build, this rewrites the file so that the most specific
 * rule wins: rules are ordered from general to specific, and each rule first
 * removes (`! Name`) any value a more general rule set for the same header.
 */

interface Rule {
  path: string
  headers: [name: string, value: string][]
}

export function parseHeadersFile(source: string): Rule[] {
  const rules: Rule[] = []
  for (const line of source.split('\n')) {
    if (!line.trim() || line.trim().startsWith('#')) continue
    if (!/^\s/.test(line)) {
      rules.push({ path: line.trim(), headers: [] })
      continue
    }
    const rule = rules[rules.length - 1]
    const separator = line.indexOf(':')
    if (!rule || separator < 0 || line.trim().startsWith('!')) continue
    rule.headers.push([line.slice(0, separator).trim(), line.slice(separator + 1).trim()])
  }
  return rules
}

/** General rules first: fewer path segments, and a wildcard before an exact path of the same depth. */
function specificity(path: string): number {
  const segments = path.split('/').filter(Boolean)
  const wildcard = segments[segments.length - 1] === '*'
  return (wildcard ? segments.length - 1 : segments.length) * 2 + (wildcard ? 0 : 1)
}

export function orderHeaderRules(source: string): string {
  const rules = parseHeadersFile(source).sort((a, b) => specificity(a.path) - specificity(b.path))
  return `${rules.map(rule => [
    rule.path,
    ...rule.headers.flatMap(([name, value]) => [`  ! ${name}`, `  ${name}: ${value}`]),
  ].join('\n')).join('\n')}\n`
}

export default defineNuxtModule({
  meta: { name: 'ybx-cloudflare-headers' },
  setup(_options, nuxt) {
    nuxt.hook('nitro:init', (nitro) => {
      nitro.hooks.hook('compiled', async () => {
        if (!nitro.options.preset.startsWith('cloudflare')) return
        const file = join(nitro.options.output.publicDir, '_headers')
        if (!existsSync(file)) return
        await writeFile(file, orderHeaderRules(await readFile(file, 'utf8')))
      })
    })
  },
})
