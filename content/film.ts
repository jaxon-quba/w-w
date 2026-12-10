import type { Provenance, Seo } from './types'

export const provenance: Provenance = {
  status: 'mixed',
  source: 'https://ybxlabs.com, https://flavor-ai.tech, https://sayso.ybxlabs.com',
  note:
    'The home page. Each chapter is a question and one line; the product and service chapters take their question from content/products.ts and content/services.ts. '
    + 'The lines are new wording of carried facts. The contract clause in the FlavorAI demo is a made-up example, and the page says "example" beside it.',
}

/**
 * The home page is a film in seven chapters, one per station of the runway
 * (app/world/config.ts). Everything a visitor reads on it is here or in the
 * product and service files, and a unit test holds the total under 220 words.
 */
export const film = {
  seo: {
    title: 'YBX Labs: AI, Web3 and the backends under them',
    description:
      'Can one team build your AI, your chain and the backend under both? Yes. YBX Labs builds AI platforms, Web3 systems and high-concurrency backends, and ships products of its own.',
  } satisfies Seo,

  /** The one word the site is built on, and the only other answer it ever gives. */
  yes: 'Yes',
  no: 'No',

  arrival: {
    label: 'AI · Web3 · Backends',
    ask: 'Can one team build your AI, your chain and the backend under both?',
    because: 'YBX Labs builds all three, and ships products of its own.',
    action: 'Start a project',
  },

  /** One line per product, shorter than the product page's own. Keyed by the product's slug. */
  products: {
    'flavorai': 'Several models answer. FlavorAI returns what they agree on.',
    'flavorai-api': 'One API in the OpenAI format, on your own servers.',
    'flavorgpt': 'It connects to your data and tools, and finishes the work.',
    'sayso': 'A passport photo, one sentence on video, a signature. Sealed.',
  } as Record<string, string>,

  /** What a visitor can touch in each product chapter. */
  touch: {
    verify: {
      note: 'Example',
      question: 'What is the notice period in clause 14.2?',
      agreed: '60 days',
      dissent: '90 days',
      verdict: 'Four of five agree.',
      again: 'Ask again',
    },
    router: {
      models: ['claude-opus-4.7', 'gpt-5.5', 'kimi-k-4.7'],
      caption: 'Same endpoint. Same key.',
    },
    sign: {
      invite: 'Sign here',
      seal: 'Seal it',
      again: 'Again',
      sealed: 'Sealed',
    },
  },

  build: {
    label: 'Build with us',
    ask: 'Can you build ours, too?',
    because: 'The same engineers take client work in four fields.',
  },

  start: {
    label: 'Start',
    ask: 'Shall we start?',
    because: 'One sheet. A person replies within 24 hours on business days.',
  },
}
