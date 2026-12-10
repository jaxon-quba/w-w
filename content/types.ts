/**
 * Types for everything a visitor reads.
 *
 * The files in this folder are the site's content. Pages never import them
 * directly: they go through `content/index.ts`, which is the one module to
 * change when content starts coming from a backend or a CMS.
 */

/** Text with light markup: `**strong**`, `_emphasis_` and `[label](href)`. */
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

/** What the "Start a project" brief opens with when a button asks for it. */
export interface BriefPreset {
  /** Which kind of inquiry the button starts. */
  type?: 'project' | 'product'
  /** Slugs of services or products to preselect. */
  interests?: string[]
  /** For product requests: the product being asked about. */
  product?: string
}

export interface Action {
  label: string
  /** A page address, an external URL, or omitted when the button opens the brief. */
  href?: string
  external?: boolean
  brief?: BriefPreset
}

export interface Fact {
  value: string
  label: string
}

export interface Feature {
  title: string
  body: string
  icon: string
}

export interface Step {
  title: string
  body: string
}

export interface Question {
  q: string
  a: Inline
}

export type SceneName = 'router' | 'verify' | 'workspace' | 'sayso'

/** A plan of a product, named and described. The site shows no prices; the product's own site does. */
export interface Plan {
  name: string
  detail: string
}

export interface Product {
  slug: string
  name: string
  /** Short category label, shown in small capitals. */
  kicker: string
  /** The headline. `_word_` is set in the serif italic. */
  headline: Inline
  /** One or two sentences: what it is. Also used for search engines and llms.txt. */
  summary: string
  /** A longer introduction for the product page. */
  lead: string
  /** The product's own website, when it has one. */
  url?: string
  scene: SceneName
  actions: Action[]
  facts: Fact[]
  features: Feature[]
  featuresTitle: Inline
  steps?: { title: Inline, items: Step[] }
  extras?: { title: Inline, intro?: string, items: Feature[] }
  /** The product's plans, with a link to where they are published in full. */
  plans?: { title: Inline, intro: string, items: Plan[], note: string, href: string }
  faq?: Question[]
  /** Slugs of services that go with this product. */
  related: string[]
  seo: Seo
  provenance: Provenance
}

export interface Service {
  slug: string
  /** Full name, used as the page title. */
  name: string
  /** Short name for menus and chips. */
  short: string
  /** The headline. `_word_` is set in the serif italic. */
  headline: Inline
  /** One or two sentences: what it is. Also used for search engines and llms.txt. */
  summary: string
  lead: string
  icon: string
  /** Name of a picture in `content/images/`. */
  image: string
  imageAlt: string
  capabilitiesTitle: Inline
  capabilities: Feature[]
  /** Extra detail sections: stacks, what is excluded, and so on. */
  details?: { title: string, items: { label: string, text: string }[] }[]
  process?: { title: Inline, items: Step[] }
  reasons?: { title: Inline, items: Step[] }
  faq?: Question[]
  /** Slugs of products that show this service in practice. */
  related: string[]
  seo: Seo
  provenance: Provenance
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

/**
 * Proof a visitor can check: one of our products, public and running, with the
 * page where each statement about it is made.
 */
export interface LiveProduct {
  /** Slug of the product. */
  product: string
  label: string
  /** The headline. `_word_` is set in the serif italic. */
  title: Inline
  body: string
  facts: Fact[]
  /** The product's own public page, where a visitor can check all of the above. */
  source: { label: string, url: string }
}

/** Work done for a client, published with the client's agreement. */
export interface ClientStory {
  /** The client, named as they agreed to be named. */
  client: string
  sector: string
  title: string
  body: string
  results: Fact[]
  /** Slugs of the services involved. */
  services: string[]
  /** What the client said, and who said it. */
  quote?: { text: string, name: string, role: string }
}

export interface NavLink {
  label: string
  href: string
  description?: string
  external?: boolean
}

export interface NavGroup {
  label: string
  href: string
  links: NavLink[]
}
