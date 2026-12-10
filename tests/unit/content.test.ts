import { readdirSync, readFileSync } from 'node:fs'
import sharp from 'sharp'
import { describe, expect, it } from 'vitest'
import { aboutPage, careersPage, contactPage, home, listLegalDocuments, listPages, listProducts, listRoles, listServices, notFoundPage, servicePassages, site, startPage, workspaceNote } from '#content'
import { findLegalBody, findRoleBody } from '#content/bodies'
import { roleBodies } from '#content/role-bodies'
import { parseInline } from '#shared/inline'
import { productPaths, products as expectedProducts, servicePaths, services as expectedServices } from '../catalog'

const products = listProducts()
const services = listServices()
const roles = listRoles()
const policies = listLegalDocuments()
const pages = listPages()
const paths = pages.map(page => page.path)

function strings(value: unknown): string[] {
  if (typeof value === 'string') return [value]
  return value && typeof value === 'object' ? Object.values(value).flatMap(strings) : []
}

describe('the public catalog', () => {
  it('lists all four products and four services, each at its own permanent address', () => {
    expect(products.map(({ slug }) => `/products/${slug}`).sort()).toEqual([...productPaths].sort())
    expect(services.map(({ slug }) => `/services/${slug}`).sort()).toEqual([...servicePaths].sort())
    expect(paths.filter(path => path.startsWith('/products/')).sort()).toEqual([...productPaths].sort())
    expect(paths.filter(path => path.startsWith('/services/')).sort()).toEqual([...servicePaths].sort())
  })

  it('uses safe, unique slugs and registers all company, role and policy pages once', () => {
    for (const list of [products, services, roles]) {
      const slugs = list.map(item => item.slug)
      expect(new Set(slugs).size).toBe(slugs.length)
      for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
    }
    expect(new Set(paths).size).toBe(paths.length)
    for (const path of ['/', '/about-us', '/start', '/contact-us', '/careers',
      ...roles.map(role => `/careers/${role.slug}`), '/privacy-policy', '/terms-conditions', '/refund-policy']) {
      expect(paths).toContain(path)
    }
    for (const page of pages) {
      expect(page.path).toMatch(/^\/[a-z0-9/-]*$/)
      expect(page.title.trim().length, page.path).toBeGreaterThan(1)
      expect(page.description.trim().length, page.path).toBeGreaterThan(20)
    }
  })

  function checkArticle(lead: string, passages: { heading: string, paragraphs: string[] }[], topics: readonly RegExp[]) {
    expect(lead.trim()).toMatch(/\S/)
    const headings = passages.map(passage => passage.heading.trim())
    expect(new Set(headings).size).toBe(headings.length)
    expect(headings.length).toBeGreaterThanOrEqual(2)
    for (const { heading, paragraphs } of passages) {
      expect(heading.trim()).toMatch(/\S/)
      expect(paragraphs.length, heading).toBeGreaterThan(0)
      for (const paragraph of paragraphs) {
        expect(paragraph, heading).toMatch(/[.!?]/)
        for (const token of parseInline(paragraph)) {
          if (token.type === 'link' && token.href.startsWith('/')) expect(paths, token.text).toContain(token.href.split(/[?#]/)[0])
        }
      }
    }
    // Neither SEO descriptions nor link labels count as explanations.
    const body = [lead, ...passages.flatMap(section => section.paragraphs)].join(' ')
    for (const topic of topics) expect(body).toMatch(topic)
  }

  for (const { slug, topics, exhibit } of expectedProducts) {
    it(`${slug} opens with the situation it answers, then explains and shows how it works`, () => {
      const product = products.find(item => item.slug === slug)!
      expect(product.situation).toMatch(/[.!?]$/)
      checkArticle(product.lead, product.sections, topics)
      for (const section of product.sections) expect(section.label.trim(), section.heading).toMatch(/\S/)
      expect(product.exhibit.kind).toBe(exhibit)
      // An illustrative example needs a place in the article; real pictures stand on their own.
      const placed = product.sections.filter(section => section.example)
      expect(placed).toHaveLength(product.exhibit.kind === 'trace' || product.exhibit.kind === 'request' ? 1 : 0)
      if (product.exhibit.kind === 'request') {
        expect(product.exhibit.endpoint).toBe('POST /v1/chat/completions')
        expect(JSON.parse(product.exhibit.body)).toMatchObject({
          model: expect.any(String), messages: [{ role: 'user', content: expect.any(String) }],
        })
      }
      if (product.exhibit.kind === 'stills') {
        expect(product.exhibit.frames.length).toBeGreaterThan(1)
        expect(product.exhibit.credit).toMatch(/demo data/)
        for (const frame of product.exhibit.frames) {
          for (const text of [frame.label, frame.who, frame.caption, frame.alt]) expect(text.trim(), frame.picture).toMatch(/\S/)
        }
      }
    })
  }
  for (const { slug, topics, example } of expectedServices) {
    it(`${slug} is read from the business's side: problem, outcome, decision, limits, signs and handover`, () => {
      const service = services.find(item => item.slug === slug)!
      expect(service.situation).toMatch(/[.!?]$/)
      expect(service.fit).toMatch(/[.!?]/)
      expect(servicePassages.map(part => part.key)).toEqual(['problem', 'outcome', 'decision', 'limits', 'handover'])
      checkArticle(service.lead, servicePassages.map(part => service[part.key]), topics)
      expect(service.watch.heading.trim()).toMatch(/\S/)
      expect(service.watch.rows.length).toBeGreaterThanOrEqual(3)
      for (const row of service.watch.rows) {
        expect(row.sign).toMatch(/[.!?]$/)
        expect(row.meaning).toMatch(/[.!?]$/)
      }
      expect(service.example.kind).toBe(example)
      expect(service.example.title.trim()).toMatch(/\S/)
      expect(service.example.context).toMatch(/[.!?]/)
      expect(service.briefNote).toMatch(/[.!?]/)
    })
  }

  it('explains why queuing an export returns sooner without making it cheaper, and when an operator steps in', () => {
    const architecture = services.find(item => item.slug === 'architectural-planning')!
    expect(architecture.situation).toMatch(/large export/)
    expect(architecture.limits.paragraphs.join(' ')).toMatch(/return sooner\. It does not make the export cheaper/)
    expect(architecture.watch.rows.map(row => row.sign).join(' ')).toMatch(/oldest queued job.*database connection.*Ordinary reads/s)
  })

  it('only advertises verified public sites, with a specific inquiry route for request-only products', () => {
    for (const { slug, name, publicUrl } of expectedProducts) {
      const product = products.find(item => item.slug === slug)!
      expect(product.name).toBe(name)
      expect(product.url ?? null).toBe(publicUrl)
      const external = product.actions.filter(action => action.external)
      if (publicUrl) {
        expect(product.actions[0]?.href).toBe(publicUrl)
        expect(external.map(action => action.href)).toContain(publicUrl)
        for (const action of external) expect(new URL(action.href).origin).toBe(new URL(publicUrl).origin)
      }
      else {
        expect(external).toHaveLength(0)
        expect(product.actions.map(action => action.href)).toContain(`/start?interest=${slug}`)
      }
      for (const action of product.actions.filter(action => !action.external)) {
        const dest = new URL(action.href, site.productionUrl)
        expect(dest.origin).toBe(site.productionUrl)
        expect(paths, action.href).toContain(dest.pathname)
        if (dest.searchParams.has('interest')) expect(dest.searchParams.get('interest')).toBe(slug)
      }
    }
    for (const service of services) {
      if (service.shownBy) expect(productPaths, service.slug).toContain(`/products/${service.shownBy}`)
    }
  })

  it('writes titles and descriptions that fit search results', () => {
    for (const { seo } of [...products, ...services, home, aboutPage, careersPage, contactPage, startPage, ...policies]) {
      const shown = seo.title.includes(site.name) ? seo.title : `${seo.title} | ${site.name}`
      expect(shown.length, shown).toBeLessThanOrEqual(65)
      expect(seo.description.length, seo.title).toBeGreaterThanOrEqual(50)
      expect(seo.description.length, seo.title).toBeLessThanOrEqual(180)
    }
  })

  it('publishes the company contacts and the text of every listed policy and role', () => {
    expect(site.contact.email).toBe('hi@ybxlabs.com')
    expect(site.registeredOffice.phoneHref).toBe(`tel:${site.registeredOffice.phone.replace(/\s/g, '')}`)
    for (const policy of policies) {
      expect(findLegalBody(policy.slug)?.length, policy.slug).toBeGreaterThan(10)
      expect(policy.updatedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    }
    for (const role of roles) expect(findRoleBody(role.slug)?.length, role.slug).toBeGreaterThan(3)
  })

  it('keeps the original terms, privacy and refund language', () => {
    const text = (slug: string) => JSON.stringify(findLegalBody(slug))
    expect(text('privacy-policy')).toContain('We are in the business of engineering, not data brokering.')
    expect(text('terms-conditions')).toContain('exclusive jurisdiction of the courts located in Ahmedabad, Gujarat, India')
    expect(text('refund-policy')).toContain('Invoices past due may accrue a late fee of 1.5% per month')
  })
})

describe('global positioning', () => {
  // Policy bodies and the required office address are the two exceptions;
  // role descriptions and the new figure captions are not exempt.
  const { registeredOffice: _office, ...publicSite } = site
  const copy = strings([publicSite, home, workspaceNote, aboutPage, careersPage, contactPage, startPage, notFoundPage,
    products, services, roles, roleBodies, pages])

  it('keeps prices and local-market details out of the copy', () => {
    expect(copy.filter(text => /₹|\bINR\b|rupee|Udyam|MSME|\+91|\bIndia\b|Gujarat|Ahmedabad|\.co\.in\b/i.test(text))).toEqual([])
    expect(copy.filter(text => /[$₹€£]\s?\d|\b(?:USD|EUR|GBP)\b/.test(text))).toEqual([])
  })

  it('is written in US spelling', () => {
    const ise = ['optim', 'organ', 'special', 'central', 'custom', 'priorit', 'minim', 'maxim', 'monet', 'modern', 'recogn', 'author',
      'summar', 'standard', 'synchron', 'personal', 'visual', 'util', 'container', 'decentral', 'categor', 'final', 'normal', 'initial', 'real']
    const british = new RegExp([
      `\\b(?:${ise.join('|')})is(?:e|ed|es|ing|ation|ations)\\b`,
      '\\banalys(?:e|ed|es|ing)\\b',
      '\\b(?:licence|defence|offence|colour|behaviour|favour|honour|labour|neighbour|fibre|centre|metre|theatre|catalogue|judgement|specialism)',
      '\\b(?:programmes?|whilst)\\b',
      '\\b(?:label|model|travel|cancel|signal)l(?:ed|ing)\\b',
    ].join('|'), 'i')
    expect(copy.filter(text => british.test(text))).toEqual([])
  })

  it('does not present placeholders as facts', () => {
    expect(copy.filter(text => /lorem|placeholder|\bTBD\b|\bTBC\b|coming soon|sample (?:client|quote|case)/i.test(text))).toEqual([])
  })
})

describe('editorial images', () => {
  it('ships a decodable, share-sized JPEG for every public page, with no orphan images', async () => {
    const dir = new URL('../../public/og/', import.meta.url)
    const expected = paths.map(path => `${path.slice(1).replaceAll('/', '-') || 'home'}.jpg`).sort()
    expect(readdirSync(dir).sort()).toEqual(expected)
    for (const name of expected) {
      const image = sharp(readFileSync(new URL(name, dir)))
      expect(await image.metadata(), name).toMatchObject({ format: 'jpeg', width: 1200, height: 630 })
      await image.resize(1, 1).raw().toBuffer()
    }
  })

  it('records screenshot provenance, including the actual workspace and admin screens', () => {
    const dir = new URL('../../content/images/', import.meta.url)
    const { pictures } = JSON.parse(readFileSync(new URL('sources.json', dir), 'utf8')) as {
      pictures: Record<string, { origin: string, source: string }>
    }
    const walk = (folder: URL, prefix = ''): string[] => readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
      if (entry.isDirectory()) return walk(new URL(`${entry.name}/`, folder), `${prefix}${entry.name}/`)
      return /\.(png|jpe?g|webp)$/.test(entry.name) ? [`${prefix}${entry.name.replace(/\.[^.]+$/, '')}`] : []
    })
    const masters = walk(dir)
    expect(Object.keys(pictures).sort()).toEqual(masters.sort())
    expect(masters).toEqual(expect.arrayContaining(['flavorgpt/chat', 'flavorgpt/admin-models', 'sayso/signing', 'sayso/record']))
    for (const [name, picture] of Object.entries(pictures)) {
      expect(picture.origin, name).toBe('screenshot')
      expect(picture.source, name).toMatch(/\S/)
      // Sayso's film uses made-up people; the register has to say so wherever a still is kept.
      if (name.startsWith('sayso/')) expect(picture.source, name).toMatch(/sayso\.ybxlabs\.com.*demo data/is)
    }
    for (const product of products) {
      for (const { screen } of product.sections) {
        if (!screen) continue
        expect(masters, `${product.name}: ${screen.label}`).toContain(screen.picture)
        expect(screen.alt, screen.picture).toMatch(/\S/)
      }
      if (product.exhibit.kind === 'stills') {
        for (const frame of product.exhibit.frames) expect(masters, `${product.name}: ${frame.label}`).toContain(frame.picture)
      }
    }
  })

  it('measures the Sayso stills, so the two signatures on the home page can share one line', async () => {
    const dir = new URL('../../content/images/sayso/', import.meta.url)
    const geometry = JSON.parse(readFileSync(new URL('geometry.json', dir), 'utf8')) as {
      crops: Record<string, Record<string, { left: number, top: number, width: number, height: number }>>
      marks: Record<string, { signature?: { x: number, y: number, w: number, h: number }, baseline?: number, corner?: { x: number, y: number } }>
    }
    for (const [name, crops] of Object.entries(geometry.crops)) {
      const { width, height } = await sharp(readFileSync(new URL(`${name.split('/')[1]}.png`, dir))).metadata()
      for (const [view, crop] of Object.entries(crops)) {
        expect(crop.left + crop.width, `${name}-${view}`).toBeLessThanOrEqual(width)
        expect(crop.top + crop.height, `${name}-${view}`).toBeLessThanOrEqual(height)
      }
    }
    // The home page's portrait reads exactly these three.
    for (const name of ['sayso/signing', 'sayso/signing-close', 'sayso/record-detail']) {
      const { signature, baseline } = geometry.marks[name]!
      for (const value of [signature!.x, signature!.y, signature!.w, signature!.h, baseline!]) {
        expect(value, name).toBeGreaterThan(0)
        expect(value, name).toBeLessThan(1)
      }
      // The line passes through the signature it is drawn for.
      expect(baseline!, name).toBeGreaterThan(signature!.y)
      expect(baseline!, name).toBeLessThan(signature!.y + signature!.h)
    }
    expect(home.work.product).toBe('sayso')
    expect(home.work.credit).toMatch(/sayso\.ybxlabs\.com.*demo data/)
  })
})
