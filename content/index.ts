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
import { careers, roles } from './careers'
import { legalDocuments } from './legal'
import { about } from './pages/about'
import { engagement } from './pages/engagement'
import { home } from './pages/home'
import { trust } from './pages/trust'
import { products } from './products'
import { caseSnapshots, quotes } from './samples'
import { routerModels, routerTasks, saysoStory, verifyCase, workspaceShots } from './scenes'
import { services } from './services'
import { companyLinks, legalLinks, site } from './site'
import type { CaseSnapshot, LegalDocument, NavGroup, Product, Quote, Role, Sampled, Service } from './types'

export type * from './types'
export { careers, companyLinks, legalLinks, site }

/* Pages --------------------------------------------------------------------
   Exported one by one, so a page only downloads its own copy. */

export { about as aboutPage, engagement as engagementPage, home as homePage, trust as trustPage }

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

/* Samples ------------------------------------------------------------------ */

/** Drops invented placeholder items unless samples are switched on for this build. */
export function withoutSamples<T extends Sampled>(items: T[], showSamples: boolean): T[] {
  return showSamples ? items : items.filter(item => !item.sample)
}

export function listCaseSnapshots(showSamples: boolean): CaseSnapshot[] {
  return withoutSamples(caseSnapshots, showSamples)
}

export function listQuotes(showSamples: boolean): Quote[] {
  return withoutSamples(quotes, showSamples)
}

/* Interactive scenes ------------------------------------------------------- */

export const scenes = { routerModels, routerTasks, verifyCase, workspaceShots, saysoStory }

/* Navigation --------------------------------------------------------------- */

export function navigation(): NavGroup[] {
  return [
    {
      label: 'Products',
      href: '/products',
      links: products.map(product => ({
        label: product.name,
        href: `/products/${product.slug}`,
        description: product.kicker,
      })),
    },
    {
      label: 'Services',
      href: '/services',
      links: services.map(service => ({
        label: service.short,
        href: `/services/${service.slug}`,
        description: service.name,
      })),
    },
    {
      label: 'Company',
      href: '/about-us',
      links: companyLinks,
    },
  ]
}

/* Every public page, for the sitemap, llms.txt and the command palette. ---- */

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
    { path: '/', title: 'YBX Labs', description: site.description, group: 'Company' },
    { path: '/products', title: 'Products', description: 'FlavorAI, FlavorAI API, FlavorGPT and Sayso: four products built in-house by YBX Labs.', group: 'Products' },
    ...products.map((product): PageEntry => ({
      path: `/products/${product.slug}`,
      title: product.name,
      description: product.summary,
      group: 'Products',
    })),
    { path: '/services', title: 'Services', description: 'Engineering services from YBX Labs: AI and machine learning, Web3, architecture, open source, development, consulting and workshops.', group: 'Services' },
    ...services.map((service): PageEntry => ({
      path: `/services/${service.slug}`,
      title: service.name,
      description: service.summary,
      group: 'Services',
    })),
    { path: '/about-us', title: 'About', description: about.seo.description, group: 'Company' },
    { path: '/trust', title: 'Trust and security', description: trust.seo.description, group: 'Company' },
    { path: '/engagement-models', title: 'Engagement models', description: engagement.seo.description, group: 'Company' },
    { path: '/contact-us', title: 'Contact', description: 'Talk to YBX Labs by email, on Telegram or through a short form. We reply within 24 hours on business days.', group: 'Company' },
    { path: '/start', title: 'Start a project', description: 'Tell YBX Labs what you are building in four short steps and get a tailored plan with scope, timeline and cost.', group: 'Company' },
    { path: '/careers', title: 'Careers', description: 'Open roles at YBX Labs. Remote-first, with open-source work as part of the job.', group: 'Careers' },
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
