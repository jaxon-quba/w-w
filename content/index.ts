/**
 * The data module.
 *
 * Pages, components and server routes read content only through the functions
 * exported here. Today they return the typed files in this folder. To serve
 * content from a backend or a CMS later, keep these signatures and change what
 * they return; nothing else in the app needs to know.
 *
 * Long texts that only one kind of page needs (policy texts, job descriptions)
 * are read through content/bodies.ts instead, so other pages do not load them.
 */
import { roles } from './careers'
import { film } from './film'
import { legalDocuments } from './legal'
import { about } from './pages/about'
import { careersPage, contactPage, notFoundPage, startPage } from './pages/company'
import { products } from './products'
import { services } from './services'
import { legalLinks, site } from './site'
import type { BoardRow, LegalDocument, Product, Role, Service } from './types'

export type * from './types'
export { careersPage, contactPage, film, legalLinks, notFoundPage, site, startPage }
export { about as aboutPage }

/* Products ----------------------------------------------------------------- */

export function listProducts(): Product[] {
  return products
}

export function findProduct(slug: string): Product | undefined {
  return products.find(product => product.slug === slug)
}

/* Services ----------------------------------------------------------------- */

export function listServices(): Service[] {
  return services
}

export function findService(slug: string): Service | undefined {
  return services.find(service => service.slug === slug)
}

/* Careers ------------------------------------------------------------------ */

export function listRoles(): Role[] {
  return roles
}

export function findRole(slug: string): Role | undefined {
  return roles.find(role => role.slug === slug)
}

/* Legal -------------------------------------------------------------------- */

export function listLegalDocuments(): LegalDocument[] {
  return legalDocuments
}

export function findLegalDocument(slug: string): LegalDocument | undefined {
  return legalDocuments.find(document => document.slug === slug)
}

/* The departures board: the site's menu --------------------------------------
   One row for everything a visitor can go to, each with its true status. A
   product with a public site of its own is "Live" and links there too. */

export function departuresBoard(): BoardRow[] {
  const host = (url: string) => new URL(url).host
  return [
    ...products.map((product): BoardRow => ({
      to: `/products/${product.slug}`,
      name: product.name,
      remark: product.kind,
      status: product.url ? 'Live' : 'On request',
      live: product.url ? { label: host(product.url), url: product.url } : undefined,
      group: 'Products',
    })),
    ...services.map((service): BoardRow => ({
      to: `/services/${service.slug}`,
      name: service.short,
      remark: service.tag,
      status: 'Open',
      group: 'Services',
    })),
    { to: '/about-us', name: 'About', remark: site.workingModel, status: 'One team', group: 'Company' },
    { to: '/careers', name: 'Careers', remark: roles.length === 1 ? '1 role' : `${roles.length} roles`, status: roles.length ? 'Hiring' : 'Closed', group: 'Company' },
    { to: '/contact-us', name: 'Contact', remark: site.contact.email, status: '24 h reply', group: 'Company' },
    { to: '/start', name: 'Start a project', remark: 'One sheet', status: 'Boarding', group: 'Company' },
  ]
}

/* Every public page, for the sitemap, llms.txt and the browser tests. -------- */

export interface PageEntry {
  path: string
  title: string
  description: string
  group: 'Company' | 'Products' | 'Services' | 'Careers' | 'Legal'
  /** ISO date of the last change, when known. */
  updatedAt?: string
}

export function listPages(): PageEntry[] {
  return [
    { path: '/', title: 'YBX Labs', description: film.seo.description, group: 'Company' },
    ...products.map((product): PageEntry => ({
      path: `/products/${product.slug}`,
      title: product.name,
      description: product.summary,
      group: 'Products',
    })),
    ...services.map((service): PageEntry => ({
      path: `/services/${service.slug}`,
      title: service.name,
      description: service.summary,
      group: 'Services',
    })),
    { path: '/about-us', title: 'About', description: about.seo.description, group: 'Company' },
    { path: '/contact-us', title: 'Contact', description: contactPage.seo.description, group: 'Company' },
    { path: '/start', title: 'Start a project', description: startPage.seo.description, group: 'Company' },
    { path: '/careers', title: 'Careers', description: careersPage.seo.description, group: 'Careers' },
    ...roles.map((role): PageEntry => ({
      path: `/careers/${role.slug}`,
      title: role.title,
      description: role.summary,
      group: 'Careers',
    })),
    ...legalDocuments.map((document): PageEntry => ({
      path: `/${document.slug}`,
      title: document.title,
      description: document.seo.description,
      group: 'Legal',
      updatedAt: document.updatedAt,
    })),
  ]
}
