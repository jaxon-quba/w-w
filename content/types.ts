/**
 * Types for everything a visitor reads.
 *
 * The files in this folder are the site's content. Pages never import them
 * directly: they go through `content/index.ts`, which is the one module to
 * change when content starts coming from a backend or a CMS.
 *
 * The site says little on purpose. Every page asks one question a buyer
 * really has and answers "Yes." A unit test counts the words of each page
 * against a budget (tests/unit/content.test.ts), so copy cannot creep back.
 */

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

/** A question a buyer has, and the sentence or two that back the answer "Yes." */
export interface Answer {
  /** The question, as the buyer would put it. */
  ask: string
  /** Why the answer is yes. */
  because: string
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

/** The formation the flock holds on a page (app/world/config.ts). */
export type Formation =
  | 'arrival' | 'flavorai' | 'flavorai-api' | 'flavorgpt' | 'sayso' | 'build' | 'start' | 'careers' | 'contact' | 'about' | 'nowhere'

export interface Product extends Answer {
  slug: string
  name: string
  /** What kind of thing it is, in a few words: 27 characters at most, for the departures board. */
  kind: string
  /** One sentence for search engines and llms.txt. */
  summary: string
  /** Three facts. */
  facts: Fact[]
  /** The product's own public site. A product that has one is "live". */
  url?: string
  /** Real screens of the product. The flock shows them, and the product's page shows them flat. */
  screens?: Screen[]
  /** The main button, and an optional second one. */
  actions: Action[]
  formation: Formation
  seo: Seo
}

export interface Service extends Answer {
  slug: string
  /** Full name, used as the page title. */
  name: string
  /** Short name for buttons and lists. */
  short: string
  /** One sentence for search engines, llms.txt and the home page. */
  summary: string
  /** One line for the home page. */
  line: string
  /** A few words for the departures board: 27 characters at most. */
  tag: string
  /** What the work consists of, as short lines. */
  does: string[]
  /** One more line worth knowing, when there is one. */
  note?: string
  /** A product that shows this service in practice. */
  shownBy?: string
  /** Which shape the flock takes for this service: 0 net, 1 chain, 2 arch, 3 tree. */
  shape: 0 | 1 | 2 | 3
  seo: Seo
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

/** One line of the departures board, which is the site's menu. */
export interface BoardRow {
  /** What the row leads to. */
  to: string
  name: string
  /** A few words about it. */
  remark: string
  /** Its true status, in a word or two. */
  status: string
  /** Rows that are live link out as well. */
  live?: { label: string, url: string }
  group: 'Products' | 'Services' | 'Company'
}
