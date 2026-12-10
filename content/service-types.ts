import type { Seo } from './types'

export interface Passage {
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

/**
 * A service page is read in a fixed order, from the business's side first:
 * the problem, what the team gets, the engineering decision, its limits, what
 * the people running it watch for, and what the client takes over. The page
 * supplies the name of each part; a service supplies the heading and the text.
 */
export interface Service {
  slug: string
  name: string
  short: string
  /** Stable catalog description for structured data and discovery. */
  summary: string
  seo: Seo
  /** The situation in one sentence, as the business would describe it. The home page and the service page lead with it. */
  situation: string
  /** What we do about it, in a sentence. Shown under the situation on the home page. */
  fit: string
  lead: string
  problem: Passage
  outcome: Passage
  decision: Passage
  limits: Passage
  /** What the person running the system sees, and what each sign means. */
  watch: {
    heading: string
    rows: { sign: string, meaning: string }[]
  }
  handover: Passage
  /** An invented, labeled example of the decision. Not client work. */
  example: Example
  /** Service-specific starting material for the project brief. */
  briefNote: string
  /** Related product, where the connection is documented. */
  shownBy?: string
}

/** The parts of a service page that are passages of text, in reading order, with the name the page gives each. */
export const servicePassages = [
  { key: 'problem', label: 'The problem' },
  { key: 'outcome', label: 'What your team gets' },
  { key: 'decision', label: 'The decision' },
  { key: 'limits', label: 'Its limits' },
  { key: 'handover', label: 'What you take over' },
] as const
