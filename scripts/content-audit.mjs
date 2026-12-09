#!/usr/bin/env node
/**
 * Content audit: where every piece of the site's content comes from, and what
 * has to be read, confirmed or replaced before the site goes live.
 *
 *   npm run content:audit              rewrite docs/content-audit.md
 *   npm run content:audit -- --check   fail if docs/content-audit.md is out of date (used by CI)
 *
 * It reads three things:
 *   - the `provenance` note each content file exports (see content/types.ts),
 *   - every item marked `sample: true`,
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

const STATUS_ORDER = ['sample', 'new', 'mixed', 'carried']
const STATUS_MEANING = {
  sample: 'Invented placeholder. Hidden in production. Replace or delete.',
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

/** Finds every object marked `sample: true` inside a module's exports. */
function findSamples(value, path, found = []) {
  if (Array.isArray(value)) {
    value.forEach((item, index) => findSamples(item, `${path}[${index}]`, found))
  }
  else if (value && typeof value === 'object') {
    if (value.sample === true) {
      const title = value.title ?? value.text ?? value.name ?? value.label ?? value.value ?? ''
      found.push({ path, title: String(title).replace(/\s+/g, ' ').slice(0, 110) })
      return found
    }
    for (const [key, item] of Object.entries(value)) findSamples(item, path ? `${path}.${key}` : key, found)
  }
  return found
}

const cell = text => String(text ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ')

const files = []
const samples = []
for (const file of contentFiles(contentDir)) {
  const name = relative(root, file)
  const module = await jiti.import(file)
  if (module.provenance) files.push({ name, ...module.provenance })
  for (const [exportName, value] of Object.entries(module)) {
    if (exportName === 'provenance' || typeof value === 'function') continue
    for (const sample of findSamples(value, exportName)) samples.push({ file: name, ...sample })
  }
}

// Files without a note of their own are covered by the file that uses them.
const covered = {
  'content/bodies.ts': 'Only looks up texts; has no content of its own.',
  'content/index.ts': 'Only gathers the other files; has no content of its own.',
  'content/types.ts': 'Types only.',
  'content/role-bodies.ts': 'Job descriptions. Covered by content/careers.ts.',
  'content/legal/bodies.ts': 'Only gathers the three policies.',
  'content/legal/privacy-policy.ts': 'Covered by content/legal/index.ts (word for word).',
  'content/legal/terms-conditions.ts': 'Covered by content/legal/index.ts (word for word).',
  'content/legal/refund-policy.ts': 'Covered by content/legal/index.ts (word for word).',
}
const unexplained = contentFiles(contentDir)
  .map(file => relative(root, file))
  .filter(name => !files.some(file => file.name === name) && !covered[name])

const pictures = JSON.parse(readFileSync(join(contentDir, 'images/sources.json'), 'utf8')).pictures
const generated = Object.entries(pictures).filter(([, picture]) => picture.origin === 'generated')
const screenshots = Object.entries(pictures).filter(([, picture]) => picture.origin !== 'generated')

files.sort((a, b) => STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status) || a.name.localeCompare(b.name))
const toRead = files.filter(file => file.status !== 'carried')

const lines = [
  '# Content audit',
  '',
  '<!-- Written by `npm run content:audit`. Do not edit by hand: change the content files and run it again. -->',
  '',
  'Where the words, numbers and pictures on the site come from, and what to read, confirm or replace before the site goes live.',
  '',
  '## Launch checklist',
  '',
  `1. **Replace or delete the ${samples.length} sample items** listed under "Sample content". They are tagged "Sample" on staging and are hidden on production, so the site can launch with them still in the files, but the sections they fill will be empty until real ones exist.`,
  `2. **Read the ${toRead.length} files marked "sample", "new" or "mixed"** in the table below. Each note says exactly what is new and what to confirm.`,
  `3. **Look at the ${generated.length} generated pictures** listed under "Pictures". They are abstract illustrations, not photographs of real people, clients or places. Swap in real photography whenever you have it.`,
  '4. **Check the company facts** in `content/site.ts` (address, registration number, phone, email addresses). Every page and the structured data read them from there.',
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
  ...Object.entries(covered).filter(([name]) => existsSync(join(root, name))).map(([name, why]) => `- \`${name}\`: ${why}`),
  ...(unexplained.length ? ['', '**Not explained anywhere (add a `provenance` export):**', '', ...unexplained.map(name => `- \`${name}\``)] : []),
  '',
  '## Sample content',
  '',
  samples.length
    ? 'Every item below is invented. It is shown with a "Sample" tag on staging and development builds and is hidden on production (unless `NUXT_PUBLIC_SHOW_SAMPLES=true`).'
    : 'There is no sample content.',
  '',
  ...(samples.length ? ['| Where | What |', '| --- | --- |', ...samples.map(sample => `| \`${sample.file}\` → \`${sample.path}\` | ${cell(sample.title)} |`)] : []),
  '',
  '## Pictures',
  '',
  'Masters are in `content/images/`; their origins are recorded in `content/images/sources.json`.',
  '',
  '| Picture | Origin | Note |',
  '| --- | --- | --- |',
  ...[...generated, ...screenshots].map(([name, picture]) => `| \`${name}\` | ${picture.origin} | ${cell(picture.source)} |`),
  '',
  'Also drawn by code, with nothing to verify: the hero threads, the logo, the share images in `public/og/` (`npm run og`), the icons, and the payment page background.',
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
  console.log(`docs/content-audit.md is up to date (${files.length} files, ${samples.length} sample items, ${Object.keys(pictures).length} pictures).`)
}
else {
  writeFileSync(reportFile, report)
  console.log(`Wrote docs/content-audit.md: ${files.length} files, ${samples.length} sample items, ${Object.keys(pictures).length} pictures.`)
  if (unexplained.length) console.warn(`No provenance note in: ${unexplained.join(', ')}`)
}
