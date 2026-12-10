import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  aboutPage, careers, engagementPage, homePage, listClientStories, listLegalDocuments, listLiveProducts, listPages, listProducts,
  listRoles, listServices, navigation, scenes, site, trustPage,
} from '#content'
import { findLegalBody, findRoleBody } from '#content/bodies'
import { roleBodies } from '#content/role-bodies'
import { parseInline } from '#shared/inline'

const products = listProducts()
const services = listServices()
const roles = listRoles()
const pages = listPages()
const paths = new Set(pages.map(page => page.path))

const imagesDir = new URL('../../content/images/', import.meta.url)
const hasImage = (name: string) => ['.png', '.jpg', '.jpeg', '.webp'].some(extension => existsSync(new URL(`${name}${extension}`, imagesDir)))

/** Every string anywhere inside a content object. */
function strings(value: unknown, found: string[] = []): string[] {
  if (typeof value === 'string') found.push(value)
  else if (Array.isArray(value)) value.forEach(item => strings(item, found))
  else if (value && typeof value === 'object') Object.values(value).forEach(item => strings(item, found))
  return found
}

describe('content', () => {
  it('gives every product, service and role a unique slug made of safe characters', () => {
    for (const list of [products, services, roles]) {
      const slugs = list.map(item => item.slug)
      expect(new Set(slugs).size).toBe(slugs.length)
      for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
    }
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
    for (const item of [...products, ...services, homePage, aboutPage, engagementPage, trustPage, ...listLegalDocuments()]) {
      // The page adds " | YBX Labs" to a title that does not already name the company.
      const shown = item.seo.title.includes(site.name) ? item.seo.title : `${item.seo.title} | ${site.name}`
      expect(shown.length, shown).toBeLessThanOrEqual(65)
      expect(item.seo.description.length, item.seo.title).toBeGreaterThanOrEqual(50)
      expect(item.seo.description.length, item.seo.title).toBeLessThanOrEqual(165)
    }
  })

  it('only relates products and services that exist', () => {
    const productSlugs = new Set(products.map(product => product.slug))
    const serviceSlugs = new Set(services.map(service => service.slug))
    for (const product of products) for (const slug of product.related) expect(serviceSlugs, product.slug).toContain(slug)
    for (const service of services) for (const slug of service.related) expect(productSlugs, service.slug).toContain(slug)
    for (const slug of homePage.disciplines.slugs) expect(serviceSlugs).toContain(slug)
    for (const item of aboutPage.help.items) expect(serviceSlugs).toContain(item.slug)
    for (const item of trustPage.products.items) expect(productSlugs).toContain(item.slug)
  })

  it('only links to pages that exist', () => {
    const everything = [products, services, roles, homePage, aboutPage, engagementPage, trustPage, careers, navigation()]
    const internal = strings(everything)
      .flatMap(text => parseInline(text))
      .flatMap(token => (token.type === 'link' && token.href.startsWith('/') ? [token.href.split('#')[0]!] : []))
    const known = new Set([...paths, '/payment'])
    for (const href of internal) expect(known, href).toContain(href)
    for (const group of navigation()) {
      for (const link of group.links) expect(known, link.href).toContain(link.href)
    }
  })

  it('has a picture file for every picture it names', () => {
    for (const service of services) {
      expect(hasImage(service.image), service.image).toBe(true)
      expect(service.imageAlt.length, service.slug).toBeGreaterThan(15)
    }
    for (const shot of scenes.workspaceShots) {
      expect(hasImage(shot.image), shot.image).toBe(true)
      expect(shot.alt.length, shot.id).toBeGreaterThan(15)
    }
    expect(readdirSync(new URL('brand/', imagesDir)).length).toBeGreaterThan(0)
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
 * The site speaks to a global audience. These rules cover the copy in
 * `content/`; the browser tests check the finished pages for the same things.
 * The policies are word for word and are not covered, and neither is the
 * registered office, which is shown once, in small print, on the contact page.
 */
describe('global positioning', () => {
  const { registeredOffice: _office, ...publicSite } = site
  const copy = strings([
    products, services, roles, roleBodies, homePage, aboutPage, engagementPage, trustPage, careers, scenes,
    listLiveProducts(), listClientStories(), navigation(), pages, publicSite,
  ])

  it('keeps local-market details out of the copy', () => {
    const local = /₹|\bINR\b|rupee|Udyam|MSME|\+91|\bIndia\b|Gujarat|Ahmedabad|\.co\.in\b/i
    expect(copy.filter(text => local.test(text))).toEqual([])
  })

  it('names no prices', () => {
    expect(copy.filter(text => /[$₹€£]\s?\d|\b(?:USD|EUR|GBP)\b/.test(text))).toEqual([])
    for (const product of products) {
      for (const plan of product.plans?.items ?? []) expect(Object.keys(plan).sort(), `${product.slug}: ${plan.name}`).toEqual(['detail', 'name'])
    }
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
})

describe('proof', () => {
  it('points every statement at the product\'s own public page', () => {
    const live = listLiveProducts()
    expect(live.length).toBeGreaterThan(0)
    for (const item of live) {
      const product = products.find(candidate => candidate.slug === item.product)
      expect(product, item.product).toBeDefined()
      expect(item.source.url, item.product).toMatch(/^https:\/\//)
      // A product with no public site of its own cannot be shown as proof.
      expect(item.source.url, item.product).toBe(product!.url)
      expect(item.source.url).toContain(item.source.label)
      expect(item.facts.length, item.product).toBeGreaterThan(0)
    }
  })

  it('names the client, and the person quoted, in every client story', () => {
    const invented = /placeholder|sample|lorem|example|to be confirmed|tbc|tbd/i
    const serviceSlugs = new Set(services.map(service => service.slug))
    for (const story of listClientStories()) {
      expect(story.client.trim().length, story.title).toBeGreaterThan(1)
      expect(story.client, story.title).not.toMatch(invented)
      for (const slug of story.services) expect(serviceSlugs, story.title).toContain(slug)
      if (story.quote) {
        expect(story.quote.name.trim().length, story.title).toBeGreaterThan(1)
        expect(story.quote.name, story.title).not.toMatch(invented)
      }
    }
  })
})

describe('share images', () => {
  it('exist for every page (run `npm run og` after adding a page)', () => {
    const missing = pages
      .map(page => `public/og/${page.path.replace(/^\/+|\/+$/g, '').replace(/\//g, '-') || 'home'}.png`)
      .filter(file => !existsSync(new URL(`../../${file}`, import.meta.url)))
    expect(missing).toEqual([])
  })
})

describe('picture sources', () => {
  it('are recorded for every picture (content/images/sources.json)', () => {
    const { pictures } = JSON.parse(readFileSync(new URL('sources.json', imagesDir), 'utf8')) as { pictures: Record<string, { origin: string, source: string }> }
    const masters: string[] = []
    const walk = (dir: URL, prefix: string) => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        if (entry.isDirectory()) walk(new URL(`${entry.name}/`, dir), `${prefix}${entry.name}/`)
        else if (/\.(png|jpe?g|webp)$/i.test(entry.name)) masters.push(`${prefix}${entry.name.replace(/\.[^.]+$/, '')}`)
      }
    }
    walk(imagesDir, '')
    expect(Object.keys(pictures).sort()).toEqual(masters.sort())
    for (const picture of Object.values(pictures)) {
      expect(['screenshot', 'generated', 'photo']).toContain(picture.origin)
      expect(picture.source.length).toBeGreaterThan(10)
    }
  })
})
