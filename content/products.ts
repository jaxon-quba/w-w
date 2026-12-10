import type { Product, Provenance } from './types'

export const provenance: Provenance = {
  status: 'mixed',
  source: 'https://ybxlabs.com, https://flavor-ai.tech, https://sayso.ybxlabs.com',
  note:
    'Every fact is carried from the previous site or from the product\'s own site; the questions and the sentences around the facts are new wording. '
    + 'Two claims of the previous site are left out because they could not be checked: "billions of requests per second" and "50% less price". '
    + 'FlavorGPT and Sayso are public: their pages link to them, and what is said here can be checked there.',
}

export const products: Product[] = [
  {
    slug: 'flavorai',
    name: 'FlavorAI',
    kind: 'AI operating layer',
    ask: 'Can you trust an answer when the models disagree?',
    because: 'FlavorAI sits between your applications and the models. It routes each request, has the models check each other, and records what happened.',
    summary: 'An AI operating layer that routes, cross-verifies and orchestrates work across several foundation models.',
    facts: [
      { value: 'Cross-verified', label: 'Models check each other before an answer leaves' },
      { value: 'Routed', label: 'By task, cost and latency, across AWS Bedrock, Azure AI and OpenAI' },
      { value: 'Isolated', label: 'Your data is not used to train public models' },
    ],
    actions: [
      { label: 'Request a walkthrough', href: '/start?interest=flavorai' },
      { label: 'See the API', href: '/products/flavorai-api' },
    ],
    formation: 'flavorai',
    seo: {
      title: 'FlavorAI: an answer you can trust when models disagree',
      description: 'FlavorAI routes, cross-verifies and orchestrates AI workloads across several foundation models, with telemetry and data isolation built in. By YBX Labs.',
    },
  },
  {
    slug: 'flavorai-api',
    name: 'FlavorAI API',
    kind: 'One endpoint, every model',
    ask: 'Can 200+ models sit behind one endpoint?',
    because: 'FlavorAI API puts the AI providers you already pay for behind a single endpoint in the OpenAI format, on servers you control.',
    summary: 'One OpenAI-compatible endpoint for more than 200 AI models, hosted on your own servers.',
    facts: [
      { value: '200+', label: 'Models reachable through one API' },
      { value: '1', label: 'Endpoint, in the OpenAI API format' },
      { value: 'Self-hosted', label: 'On your servers, under an enterprise license' },
    ],
    actions: [
      { label: 'Request access', href: '/start?interest=flavorai-api' },
      { label: 'How FlavorAI verifies', href: '/products/flavorai' },
    ],
    formation: 'flavorai-api',
    seo: {
      title: 'FlavorAI API: 200+ AI models behind one endpoint',
      description: 'FlavorAI API puts your AI providers behind a single OpenAI-compatible endpoint that you host yourself. Connect OpenAI, AWS Bedrock, Claude, OpenRouter and more.',
    },
  },
  {
    slug: 'flavorgpt',
    name: 'FlavorGPT',
    kind: 'AI workspace',
    ask: 'Can AI work inside your tools, not just your prompts?',
    because: 'FlavorGPT connects to your databases, APIs and files. Its agents reason, write code and ship it. Use it as it is, or put your own brand on it.',
    summary: 'An AI workspace with 100+ language models, autonomous agents, MCP tools and one-click code deployment. Also available white-label.',
    url: 'https://flavor-ai.tech/',
    screens: [
      { label: 'Chat', picture: 'flavorgpt/chat', alt: 'FlavorGPT: a chat with a list of earlier conversations and a choice of models.' },
      { label: 'Models', picture: 'flavorgpt/admin-models', alt: 'FlavorGPT admin: the list of models, with their providers and limits.' },
      { label: 'Your brand', picture: 'flavorgpt/white-label', alt: 'FlavorGPT admin: white-label settings for name, logo and sign-in.' },
    ],
    facts: [
      { value: '100+', label: 'Language models in one workspace' },
      { value: '6', label: 'Models can answer one message' },
      { value: '1 click', label: 'To deploy code to a public address' },
    ],
    actions: [
      { label: 'Open FlavorGPT', href: 'https://flavor-ai.tech/', external: true },
      { label: 'Put your brand on it', href: '/start?interest=flavorgpt' },
    ],
    formation: 'flavorgpt',
    seo: {
      title: 'FlavorGPT: AI that works inside your tools',
      description: 'FlavorGPT is an AI workspace with 100+ language models, autonomous agents, MCP tools, a private knowledge base and one-click code deployment. Also white-label.',
    },
  },
  {
    slug: 'sayso',
    name: 'Sayso',
    kind: 'Agreements signed by phone',
    ask: 'Can a rental agreement be signed by phone, in three minutes?',
    because: 'The customer photographs their passport, says one sentence on video and signs with a finger. Sayso seals all three, and runs a rental counter in northern Vietnam every day.',
    summary: 'Sayso replaces the paper rental agreement: a passport photo, one sentence on video and a signature, in about three minutes, with no app.',
    url: 'https://sayso.ybxlabs.com/',
    facts: [
      { value: '3 min', label: 'From link to signed agreement' },
      { value: 'No app', label: 'A phone with a camera and a browser' },
      { value: '3', label: 'Languages: English, Vietnamese, Chinese' },
    ],
    actions: [
      { label: 'Open Sayso', href: 'https://sayso.ybxlabs.com/', external: true },
      { label: 'Sign a demo agreement', href: 'https://sayso.ybxlabs.com/start?demo=1', external: true },
    ],
    formation: 'sayso',
    seo: {
      title: 'Sayso: rental agreements signed on a phone',
      description: 'Sayso replaces the paper rental agreement. Customers photograph their passport, say "I agree" on video and sign with a finger, in about three minutes.',
    },
  },
]
