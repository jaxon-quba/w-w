import type { Action, Screen, Seo } from './types'

interface ExhibitStep {
  label: string
  detail: string
}

/** An invented, labeled example of how a product behaves. Drawn in type, never as a screen. */
export type ProductExample = {
  label: string
  title: string
  caption: string
} & (
  | { kind: 'trace', passage: string, steps: ExhibitStep[] }
  | { kind: 'request', endpoint: string, body: string }
)

/** Real pictures of the product, in order, each with what it shows. */
export interface ProductStills {
  kind: 'stills'
  title: string
  frames: {
    label: string
    /** Whose screen this is. */
    who: string
    picture: string
    caption: string
    alt: string
  }[]
  /** Where the pictures come from, and what in them is demo data. */
  credit: string
}

export interface ProductSection {
  /** A word or two for the margin: who this part is for, or what it is. */
  label: string
  heading: string
  paragraphs: string[]
  /** A real screen that shows what the text describes. */
  screen?: Screen
  /** Put the product's illustrative example after this part. */
  example?: true
}

/**
 * A product page is read from the operator's side: the situation the product
 * answers, then how it works for each person who touches it, then its limits.
 */
export interface Product {
  slug: string
  name: string
  kind: string
  /** Short description for the product index, structured data and llms.txt. */
  summary: string
  /** Present only for products with a public site of their own. */
  url?: string
  seo: Seo
  actions: Action[]
  /** The situation the product answers, as the person living with it would put it. The page leads with it. */
  situation: string
  lead: string
  sections: ProductSection[]
  /**
   * What the page shows. `stills` and `workspace` are real product pictures and
   * stand beside the introduction. `trace` and `request` are illustrative
   * examples and appear in the article under that label.
   */
  exhibit: ProductExample | ProductStills | { kind: 'workspace' }
}
