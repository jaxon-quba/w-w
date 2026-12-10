/**
 * Types for everything a visitor reads.
 *
 * The files in this folder are the site's content. Pages never import them
 * directly: they go through `content/index.ts`, which is the one module to
 * change when content starts coming from a backend or a CMS.
 */
export type { Product } from './product-types'
export type { Service } from './service-types'

/** Text with light markup: `**strong**`, `_emphasis_` and `[label](href)`. Used by the policies and job descriptions. */
export type Inline = string

export type Block =
  | { kind: 'heading', level: 2 | 3, text: Inline }
  | { kind: 'paragraph', text: Inline }
  | { kind: 'list', ordered?: boolean, items: Inline[] }

/**
 * Where a file's content comes from. The content audit (`npm run content:audit`)
 * lists every file by this status.
 *
 * - `carried`: facts and wording taken from the previous ybxlabs.com or from a product's own site.
 * - `new`: new wording about things that exist. Read it once before launch.
 * - `mixed`: carried facts with new wording around them.
 *
 * There is no status for invented content, because the site has none.
 */
export interface Provenance {
  status: 'carried' | 'new' | 'mixed'
  source?: string
  note?: string
}

export interface Seo {
  title: string
  description: string
}

/** A short fact: a value and what it measures. Each one can be checked. */
export interface Fact {
  value: string
  label: string
}

/** Where the main button of a page leads. */
export interface Action {
  label: string
  /** A page address or an external URL. */
  href: string
  external?: boolean
}

/** A real screen of a product: a picture in content/images/, and what it shows. */
export interface Screen {
  /** A word or two, for the button that picks it. */
  label: string
  /** The picture's name: its path in content/images/ without the extension. */
  picture: string
  alt: string
}

export interface Role {
  slug: string
  title: string
  department: string
  location: string
  employmentType: string
  experience: string
  summary: string
}

export interface LegalDocument {
  slug: string
  title: string
  heading: string
  effectiveDate: string
  /** ISO date of the last change, for the sitemap. */
  updatedAt: string
  contactEmail: string
  seo: Seo
}
