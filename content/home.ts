import type { Provenance, Seo } from './types'

export const provenance: Provenance = {
  status: 'mixed',
  source: 'content/services.ts, content/products.ts and the original FlavorGPT workspace and admin screenshots in content/images/',
  note: 'The service and product descriptions come from their respective entries. The editorial introduction and captions are new. The two interface details are views of actual screens, not a reconstruction.',
}

export const home = {
  title: 'AI platforms and blockchain systems, built for the teams that run them.',
  lead: 'We build software with the people who will operate it. That means working with your data, deciding what belongs on-chain and making sure your engineers can trace a request long after launch.',
  seo: {
    title: 'YBX Labs | AI platforms and blockchain engineering',
    description: 'Explore our work in AI and ML, blockchain, backend architecture and open source. See the product decisions behind FlavorAI, FlavorAI API, FlavorGPT and Sayso.',
  } satisfies Seo,
  services: {
    title: 'Engineering services',
    lead: 'Start with the decision your team needs to make. Each service describes the work, a technical example and what your engineers take over.',
  },
  products: {
    title: 'Selected product work',
    lead: 'Four products, four different boundaries: which model handles a request, where an API runs, who controls a workspace and how an agreement gets signed.',
  },
  next: {
    title: 'What are you building?',
    lead: 'Tell us what already exists, what needs to change and who will run it. A short brief is enough to start the conversation.',
  },
}

export const workspaceNote = {
  question: 'Who controls which models are available?',
  answer: 'The workspace user picks a model for a conversation. An administrator decides which models are enabled and which tier can use them. The list on the right of the composer starts here, in the model catalog.',
  workspaceAlt: 'FlavorGPT chat composer with the Deepseek R1 model selector beside the microphone.',
  adminAlt: 'FlavorGPT model catalog showing model names with provider, active status and tier columns.',
}
