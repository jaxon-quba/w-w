import type { ClientStory, LiveProduct, Provenance } from './types'

export const provenance: Provenance = {
  status: 'carried',
  source: 'https://sayso.ybxlabs.com, https://flavor-ai.tech',
  note:
    'Proof a visitor can check. Each item says only what its source page says, and links to that page. Both pages were read on 10 December 2026: '
    + 'if a product site changes, change the item to match. There are no client stories yet; add one only when the client has agreed to be named.',
}

/**
 * Products of ours that are public and running. Every statement here is made
 * on the product's own site, which each item links to. Do not add a product
 * that has no public page to check it against.
 */
export const liveProducts: LiveProduct[] = [
  {
    product: 'sayso',
    label: 'Sayso · rentals and tours',
    title: 'Running a rental counter, _every day_.',
    body: 'Sayso was built with a rental and tour company in northern Vietnam, where motorbikes go out every morning and tours leave for the mountains. It runs their counter every day.',
    facts: [
      { value: '3 min', label: 'From link to signed agreement, with no app' },
      { value: '7', label: 'Records left behind by one signature' },
      { value: '3', label: 'Languages customers read, speak and sign in' },
    ],
    source: { label: 'sayso.ybxlabs.com', url: 'https://sayso.ybxlabs.com/' },
  },
  {
    product: 'flavorgpt',
    label: 'FlavorGPT · AI workspace',
    title: 'A public AI workspace, _live_ today.',
    body: 'FlavorGPT is live at flavor-ai.tech: multi-model chat, autonomous agents, MCP tool integration, a personal knowledge base, and code preview and deploy built in.',
    facts: [
      { value: '6', label: 'Models in one message' },
      { value: '32-char', label: 'Fingerprint sign-in, no email needed' },
      { value: '1 click', label: 'To deploy code to a public URL' },
    ],
    source: { label: 'flavor-ai.tech', url: 'https://flavor-ai.tech/' },
  },
]

/**
 * Work done for clients, published with their agreement. Empty until a client
 * has agreed to be named. An entry added here appears on the home page, under
 * the live products.
 */
export const clientStories: ClientStory[] = []
