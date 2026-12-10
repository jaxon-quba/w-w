import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  aboutPage, careersPage, contactPage, departuresBoard, film, listLegalDocuments, listPages, listProducts, listRoles, listServices,
  notFoundPage, site, startPage,
} from '#content'
import { findLegalBody, findRoleBody } from '#content/bodies'
import { roleBodies } from '#content/role-bodies'
import { BUILD_VARIANTS, STATIONS } from '../../app/world/config'

const products = listProducts()
const services = listServices()
const roles = listRoles()
const pages = listPages()
const paths = new Set(pages.map(page => page.path))

/** Every string anywhere inside a content object. */
function strings(value: unknown, found: string[] = []): string[] {
  if (typeof value === 'string') found.push(value)
  else if (Array.isArray(value)) value.forEach(item => strings(item, found))
  else if (value && typeof value === 'object') Object.values(value).forEach(item => strings(item, found))
  return found
}

/** How many words a visitor reads in these pieces of copy. A lone dot or dash is not a word. */
const words = (...copy: unknown[]) => strings(copy).join(' ').split(/\s+/).filter(token => /[\p{L}\p{N}]/u.test(token)).length

describe('content', () => {
  it('gives every product, service and role a unique slug made of safe characters', () => {
    for (const list of [products, services, roles]) {
      const slugs = list.map(item => item.slug)
      expect(new Set(slugs).size).toBe(slugs.length)
      for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
    }
  })

  it('offers exactly the services the company offers publicly', () => {
    expect(services.map(service => service.slug)).toEqual(['ai-ml', 'web3', 'architectural-planning', 'open-source'])
  })

  it('lists every page once, under an address that starts with a slash', () => {
    expect(paths.size).toBe(pages.length)
    for (const page of pages) {
      expect(page.path).toMatch(/^\/[a-z0-9/-]*$/)
      expect(page.title.length).toBeGreaterThan(1)
      expect(page.description.length).toBeGreaterThan(20)
    }
  })

  it('writes titles and descriptions that fit a search result', () => {
    for (const item of [...products, ...services, film, aboutPage, careersPage, contactPage, startPage, ...listLegalDocuments()]) {
      // The page adds " | YBX Labs" to a title that does not already name the company.
      const shown = item.seo.title.includes(site.name) ? item.seo.title : `${item.seo.title} | ${site.name}`
      expect(shown.length, shown).toBeLessThanOrEqual(65)
      expect(item.seo.description.length, item.seo.title).toBeGreaterThanOrEqual(50)
      expect(item.seo.description.length, item.seo.title).toBeLessThanOrEqual(180)
    }
  })

  it('asks a question on every page, and backs the answer', () => {
    for (const item of [film.arrival, film.build, film.start, aboutPage, careersPage, contactPage, ...products, ...services]) {
      expect(item.ask, item.ask).toMatch(/\?$/)
      expect(item.because.length, item.ask).toBeGreaterThan(20)
    }
    for (const product of products) expect(film.products[product.slug], product.slug).toBeTruthy()
  })

  it('only links to pages that exist, and to product sites over https', () => {
    const serviceSlugs = new Set(services.map(service => service.slug))
    const productSlugs = new Set(products.map(product => product.slug))
    for (const product of products) {
      expect(product.facts.length, product.slug).toBe(3)
      for (const action of product.actions) {
        if (action.external) {
          expect(action.href, product.slug).toMatch(/^https:\/\//)
          continue
        }
        const [path, query] = action.href.split('?')
        expect(paths, action.href).toContain(path)
        if (query) expect(productSlugs, action.href).toContain(new URLSearchParams(query).get('interest'))
      }
      // A product is "live" only when it has a public site of its own, and then its first button goes there.
      if (product.url) expect(product.actions[0]!.href).toBe(product.url)
    }
    for (const service of services) {
      if (service.shownBy) expect(productSlugs, service.slug).toContain(service.shownBy)
      expect(serviceSlugs.size).toBe(services.length)
    }
  })

  it('has the text of every policy and the description of every role', () => {
    for (const document of listLegalDocuments()) {
      const body = findLegalBody(document.slug)
      expect(body?.length, document.slug).toBeGreaterThan(10)
      expect(document.updatedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    }
    for (const role of roles) expect(findRoleBody(role.slug)?.length, role.slug).toBeGreaterThan(3)
  })

  it('carries the policies word for word', () => {
    const text = (slug: string) => JSON.stringify(findLegalBody(slug))
    expect(text('privacy-policy')).toContain('We are in the business of engineering, not data brokering.')
    expect(text('terms-conditions')).toContain('exclusive jurisdiction of the courts located in Ahmedabad, Gujarat, India')
    expect(text('refund-policy')).toContain('Invoices past due may accrue a late fee of 1.5% per month')
  })

  it('states the company facts', () => {
    expect(site.contact.email).toMatch(/^[a-z]+@ybxlabs\.com$/)
    expect(site.registeredOffice.phoneHref).toBe(`tel:${site.registeredOffice.phone.replace(/\s/g, '')}`)
  })
})

/**
 * The site says little on purpose. These are the most words a page's copy
 * may have: its label, question, answer, the lines that back it, its facts,
 * the words on what can be touched, and its buttons. Form fields, the menu
 * and the footer are the interface and are not counted; neither are job
 * descriptions and the policies, which are documents.
 */
describe('word budgets', () => {
  const WORD_BUDGET = { home: 220, product: 130, service: 100, about: 160 }

  // Which of the home page's things to touch belongs to which product.
  const touch: Record<string, unknown> = {
    'flavorai': film.touch.verify,
    'flavorai-api': [film.touch.router.caption, film.touch.router.models],
    'flavorgpt': products.find(product => product.slug === 'flavorgpt')!.screens!.map(screen => screen.label),
    'sayso': film.touch.sign,
  }
  const hostOf = (url?: string) => (url ? new URL(url).host : '')

  it(`keeps the home page under ${WORD_BUDGET.home} words`, () => {
    const answers = products.length + 2
    const count = words(
      film.arrival,
      Array.from({ length: answers }, () => film.yes),
      products.map(product => [product.name, product.ask, film.products[product.slug], touch[product.slug], product.name, hostOf(product.url)]),
      film.build,
      services.map(service => [service.short, service.line]),
      film.start,
    )
    expect(count).toBeLessThanOrEqual(WORD_BUDGET.home)
  })

  it(`keeps every product page under ${WORD_BUDGET.product} words`, () => {
    for (const product of products) {
      const count = words(
        product.name, product.kind, product.url ? 'Live' : 'On request', product.ask, film.yes, product.because,
        product.facts, touch[product.slug], product.actions.map(action => action.label),
      )
      expect(count, product.slug).toBeLessThanOrEqual(WORD_BUDGET.product)
    }
  })

  it(`keeps every service page under ${WORD_BUDGET.service} words`, () => {
    for (const service of services) {
      const shownBy = products.find(product => product.slug === service.shownBy)
      const count = words(
        'Service', service.name, service.ask, film.yes, service.because, service.does, service.note,
        'Start a project', shownBy ? `See it in ${shownBy.name}` : '',
      )
      expect(count, service.slug).toBeLessThanOrEqual(WORD_BUDGET.service)
    }
  })

  it(`keeps the About page under ${WORD_BUDGET.about} words`, () => {
    const count = words(aboutPage.label, site.name, aboutPage.ask, film.yes, aboutPage.because, aboutPage.facts, aboutPage.principles, 'Start a project', 'Careers')
    expect(count).toBeLessThanOrEqual(WORD_BUDGET.about)
  })

  it('keeps the smaller pages to a few lines', () => {
    expect(words(careersPage.label, careersPage.ask, careersPage.because, careersPage.steps, careersPage.open)).toBeLessThanOrEqual(70)
    expect(words(contactPage.label, contactPage.ask, contactPage.because)).toBeLessThanOrEqual(30)
    expect(words(notFoundPage.because, notFoundPage.action)).toBeLessThanOrEqual(20)
  })
})

/**
 * The site speaks to a global audience. These rules cover the copy in
 * `content/`; the browser tests check the finished pages for the same things.
 * The policies are word for word and are not covered, and neither is the
 * registered office, which is shown once, in small print, on the contact page.
 */
describe('global positioning', () => {
  const { registeredOffice: _office, ...publicSite } = site
  const copy = strings([
    products, services, roles, roleBodies, film, aboutPage, careersPage, contactPage, startPage, notFoundPage,
    departuresBoard(), pages, publicSite,
  ])

  it('keeps local-market details out of the copy', () => {
    const local = /₹|\bINR\b|rupee|Udyam|MSME|\+91|\bIndia\b|Gujarat|Ahmedabad|\.co\.in\b/i
    expect(copy.filter(text => local.test(text))).toEqual([])
  })

  it('names no prices', () => {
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

  it('invents nothing: no placeholder words anywhere', () => {
    expect(copy.filter(text => /lorem|placeholder|\bTBD\b|\bTBC\b|coming soon|sample (?:client|quote|case)/i.test(text))).toEqual([])
  })
})

describe('the departures board', () => {
  const rows = departuresBoard()

  it('has a row for every product and service, and for the company pages', () => {
    const destinations = rows.map(row => row.to)
    for (const product of products) expect(destinations).toContain(`/products/${product.slug}`)
    for (const service of services) expect(destinations).toContain(`/services/${service.slug}`)
    for (const row of rows) expect(paths, row.to).toContain(row.to)
    expect(new Set(destinations).size).toBe(rows.length)
  })

  it('fits every row into the board\'s columns', () => {
    for (const row of rows) {
      expect(row.name.length, row.name).toBeLessThanOrEqual(15)
      expect(row.remark.length, row.remark).toBeLessThanOrEqual(27)
      expect(row.status.length, row.status).toBeLessThanOrEqual(10)
    }
  })

  it('says "Live" only of a product with a public site, and links to it', () => {
    for (const row of rows) {
      const product = products.find(candidate => `/products/${candidate.slug}` === row.to)
      expect(Boolean(row.live), row.name).toBe(Boolean(product?.url))
      if (row.live) {
        expect(row.status).toBe('Live')
        expect(row.live.url).toBe(product!.url)
      }
    }
  })
})

describe('still frames and share images', () => {
  const worldDir = new URL('../../public/world/', import.meta.url)
  const ogDir = new URL('../../public/og/', import.meta.url)
  const frames = [
    ...STATIONS.filter(station => station !== 'build'),
    ...BUILD_VARIANTS.map((_, shape) => `build-${shape}`),
    // A product with several real screens has a frame for each after the first.
    ...products.flatMap(product => (product.screens ?? []).slice(1).map((_, index) => `${product.formation}-${index + 1}`)),
  ]

  it('has a still frame of every station, wide and tall (run `npm run stills`)', () => {
    for (const frame of frames) {
      for (const shape of ['wide', 'tall']) {
        for (const type of ['avif', 'webp']) expect(existsSync(new URL(`${frame}-${shape}.${type}`, worldDir)), `${frame}-${shape}.${type}`).toBe(true)
      }
    }
  })

  it('gives every product and service a station of its own', () => {
    for (const product of products) expect(STATIONS as readonly string[], product.slug).toContain(product.formation)
    expect(services.map(service => service.shape).sort()).toEqual(BUILD_VARIANTS.map((_, shape) => shape))
  })

  it('has a share image for every page, and none left over (run `npm run stills`)', () => {
    const expected = pages.map(page => `${page.path.replace(/^\/+|\/+$/g, '').replace(/\//g, '-') || 'home'}.jpg`).sort()
    expect(readdirSync(ogDir).sort()).toEqual(expected)
  })
})

describe('picture sources', () => {
  it('are recorded for every picture (content/images/sources.json)', () => {
    const imagesDir = new URL('../../content/images/', import.meta.url)
    const { pictures } = JSON.parse(readFileSync(new URL('sources.json', imagesDir), 'utf8')) as { pictures: Record<string, { origin: string }> }
    const found: string[] = []
    const walk = (folder: URL, prefix: string) => {
      for (const entry of readdirSync(folder, { withFileTypes: true })) {
        if (entry.isDirectory()) walk(new URL(`${entry.name}/`, folder), `${prefix}${entry.name}/`)
        else if (/\.(png|jpe?g|webp)$/.test(entry.name)) found.push(`${prefix}${entry.name.replace(/\.[^.]+$/, '')}`)
      }
    }
    walk(imagesDir, '')
    expect(Object.keys(pictures).sort()).toEqual(found.sort())
    // Nothing on the site is a generated picture: the screens are real, and everything else is drawn by code.
    for (const [name, picture] of Object.entries(pictures)) expect(picture.origin, name).toBe('screenshot')
    for (const product of products) {
      for (const screen of product.screens ?? []) expect(found, `${product.name}: ${screen.label}`).toContain(screen.picture)
    }
  })
})
