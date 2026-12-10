import type { Provenance, Seo } from '../types'

export const provenance: Provenance = {
  status: 'mixed',
  source: 'https://ybxlabs.com/about-us, /terms-conditions, /privacy-policy',
  note: 'Facts carried from the previous About page and the policies, in new and much shorter wording. Nothing here is a new promise.',
}

export const about = {
  seo: {
    title: 'About YBX Labs',
    description:
      'YBX Labs builds technology infrastructure for companies: AI, Web3 and the backends under them, as products of its own and as client work. Formerly YesbhautikX.',
  } satisfies Seo,

  label: 'About',
  ask: 'Is it one team, from the first line to the last?',
  because: 'YBX Labs builds AI, Web3 and backend systems for companies. The engineers who make our own products are the ones who build yours.',

  facts: [
    { label: 'Before', value: 'YesbhautikX. The Y was always for yes.' },
    { label: 'Where', value: 'Remote-first.' },
    { label: 'Products', value: 'FlavorAI, FlavorAI API, FlavorGPT, Sayso.' },
    { label: 'Contracts', value: 'Every engagement runs on a signed Statement of Work.' },
    { label: 'Ownership', value: 'On full payment, what we build for you is yours.' },
    { label: 'Your data', value: 'Never sold. Never used to train public models.' },
  ],

  principles: [
    'No hype. If a simpler system solves it, we build the simpler system.',
    'Performance is the product.',
    'Security is engineering, not paperwork.',
  ],
}
