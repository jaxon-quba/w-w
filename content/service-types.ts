import type { Seo } from './types'

interface Passage {
  heading: string
  /** Paragraphs may contain the site's inline links. */
  paragraphs: string[]
}

interface Annotation {
  label: string
  text: string
}

/** Each example has the shape of the artifact it explains. */
type Example = { title: string, context: string } & (
  | { kind: 'source-check', sources: Annotation[], result: Annotation }
  | { kind: 'settlement', states: Annotation[] }
  | { kind: 'queue', paths: { label: string, steps: string[] }[], boundary: Annotation }
  | { kind: 'patch', fixture: Annotation, entries: Annotation[] }
)

export interface Service {
  slug: string
  name: string
  short: string
  /** Stable catalog description for structured data and discovery. */
  summary: string
  seo: Seo
  /** Editorial introduction to the service on the home page. */
  fit: string
  lead: string
  scope: Passage
  decisions: Passage
  handover: Passage
  example: Example
  /** Service-specific starting material for the project brief. */
  briefNote: string
  /** Related product, where the connection is documented. */
  shownBy?: string
}
