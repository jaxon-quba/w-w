import type { Action, Screen, Seo } from './types'

interface ExhibitStep {
  label: string
  detail: string
}

/** Editorial figures, separate from actual product screenshots. */
export type ProductExample = {
  label: string
  title: string
  caption: string
} & (
  | { kind: 'trace', passage: string, steps: ExhibitStep[] }
  | { kind: 'request', endpoint: string, body: string }
  | { kind: 'workflow', steps: ExhibitStep[] }
)

export interface Product {
  slug: string
  name: string
  kind: string
  /** Short description for the product index, structured data and llms.txt. */
  summary: string
  /** Present only for products with a public site of their own. */
  url?: string
  screens?: Screen[]
  seo: Seo
  actions: Action[]
  lead: string
  sections: { heading: string, paragraphs: string[] }[]
  exhibit: ProductExample | { kind: 'workspace' }
}
