#!/usr/bin/env node
/**
 * Content audit: where every piece of the site's content comes from, and what
 * has to be read or confirmed before the site goes live.
 *
 *   npm run content:audit              rewrite docs/content-audit.md
 *   npm run content:audit -- --check   fail if docs/content-audit.md is out of date (used by CI)
 *
 * It reads three things:
 *   - the `provenance` note each content file exports (see content/types.ts),
 *   - the products that have a public site of their own, which is where what
 *     the site says about them can be checked,
 *   - content/images/sources.json, which says where each picture comes from.
 *
 * The report has no dates in it, so it only changes when the content does.
 */
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createJiti } from 'jiti'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const contentDir = join(root, 'content')
const reportFile = join(root, 'docs/content-audit.md')
const jiti = createJiti(import.meta.url)

const STATUS_ORDER = ['new', 'mixed', 'carried']
const STATUS_MEANING = {
  new: 'New wording about real things. Read it once.',
  mixed: 'Carried facts with new wording around them. Read the note.',
  carried: 'Taken from the previous site or a product\'s own site.',
}

function contentFiles(dir, found = []) {
  for (const entry of readdirSync(dir).sort()) {
    const path = join(dir, entry)
    if (statSync(path).isDirectory()) {
      if (entry !== 'images') contentFiles(path, found)
    }
    else if (entry.endsWith('.ts')) {
      found.push(path)
    }
  }
  return found
}

const cell = text => String(text ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ')

const files = []
for (const file of contentFiles(contentDir)) {
  const module = await jiti.import(file)
  if (module.provenance) files.push({ name: relative(root, file), ...module.provenance })
}

const { products } = await jiti.import(join(contentDir, 'products.ts'))
const liveProducts = products.filter(product => product.url)

// Files without a note of their own are covered by the file that uses them.
const covered = {
  'content/bodies.ts': 'Only looks up texts; has no content of its own.',
  'content/index.ts': 'Only gathers the other files; has no content of its own.',
  'content/types.ts': 'Types only.',
  'content/service-types.ts': 'Service article schema; no copy.',
  'content/product-types.ts': 'Product article schema; no copy.',
  'content/role-bodies.ts': 'Job descriptions. Covered by content/careers.ts.',
  'content/legal/index.ts': 'Covered by its own note.',
  'content/legal/bodies.ts': 'Only gathers the three policies.',
  'content/legal/privacy-policy.ts': 'Covered by content/legal/index.ts (word for word).',
  'content/legal/terms-conditions.ts': 'Covered by content/legal/index.ts (word for word).',
  'content/legal/refund-policy.ts': 'Covered by content/legal/index.ts (word for word).',
}
const unexplained = contentFiles(contentDir)
  .map(file => relative(root, file))
  .filter(name => !files.some(file => file.name === name) && !covered[name])

const pictures = JSON.parse(readFileSync(join(contentDir, 'images/sources.json'), 'utf8')).pictures

files.sort((a, b) => STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status) || a.name.localeCompare(b.name))
const toRead = files.filter(file => file.status !== 'carried')

const lines = [
  '# Content audit',
  '',
  '<!-- Written by `npm run content:audit`. Do not edit by hand: change the content files and run it again. -->',
  '',
  'Where the words and pictures come from, and what to confirm before launch. Illustrative examples explain technical decisions; they are not customer stories or measurements.',
  '',
  '## Launch checklist',
  '',
  `1. **Read the ${toRead.length} files marked "new" or "mixed"** in the table below. Check examples against the stated scope and evidence.`,
  `2. **Open the ${liveProducts.length} product sites listed under "Live products"** and confirm each still says what this site says about it.`,
  '3. **Check the company facts** in `content/site.ts`: the contact address (the mailbox must exist and be read), the social links, and the registered office shown in small print on the Contact page.',
  '4. **Check the open roles** in `content/careers.ts` against the jobs listed on the Careers page.',
  '',
  '## Files',
  '',
  '| Status | Meaning |',
  '| --- | --- |',
  ...STATUS_ORDER.map(status => `| ${status} | ${STATUS_MEANING[status]} |`),
  '',
  '| File | Status | Source | Note |',
  '| --- | --- | --- | --- |',
  ...files.map(file => `| \`${file.name}\` | ${file.status} | ${cell(file.source ?? '')} | ${cell(file.note ?? '')} |`),
  '',
  'Files with no note of their own:',
  '',
  ...Object.entries(covered).filter(([name]) => existsSync(join(root, name)) && !files.some(file => file.name === name)).map(([name, why]) => `- \`${name}\`: ${why}`),
  ...(unexplained.length ? ['', '**Not explained anywhere (add a `provenance` export):**', '', ...unexplained.map(name => `- \`${name}\``)] : []),
  '',
  '## Live products',
  '',
  'These products have public destinations. FlavorAI and FlavorAI API are available by inquiry, with no public product link.',
  '',
  '| Product | What the site says | Where to check it |',
  '| --- | --- | --- |',
  ...liveProducts.map(product => `| ${cell(product.name)} | ${cell(product.summary)} | ${product.url} |`),
  '',
  '## Pictures',
  '',
  'Masters are in `content/images/`; their origins are recorded in `content/images/sources.json`. Every one is a real screen of a real product. The Sayso stills come from its public product film, whose people and shop are demo data; `npm run sayso-captures` retakes them.',
  '',
  '| Picture | Origin | Note |',
  '| --- | --- | --- |',
  ...Object.entries(pictures).map(([name, picture]) => `| \`${name}\` | ${picture.origin} | ${cell(picture.source)} |`),
  '',
  'Share images in `public/og/`, the payment backdrop and the site icons are drawn by `npm run share-images`. Crops, the marks laid over a picture and the examples set in type are presentation, not simulated product screens.',
  '',
]

const report = lines.join('\n')

if (process.argv.includes('--check')) {
  const current = existsSync(reportFile) ? readFileSync(reportFile, 'utf8') : ''
  if (current !== report) {
    console.error('docs/content-audit.md is out of date. Run `npm run content:audit` and commit the result.')
    process.exit(1)
  }
  if (unexplained.length) {
    console.error(`These content files have no provenance note: ${unexplained.join(', ')}`)
    process.exit(1)
  }
  console.log(`docs/content-audit.md is up to date (${files.length} files, ${liveProducts.length} live products, ${Object.keys(pictures).length} pictures).`)
}
else {
  writeFileSync(reportFile, report)
  console.log(`Wrote docs/content-audit.md: ${files.length} files, ${liveProducts.length} live products, ${Object.keys(pictures).length} pictures.`)
  if (unexplained.length) console.warn(`No provenance note in: ${unexplained.join(', ')}`)
}
