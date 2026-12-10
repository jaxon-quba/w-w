import type { Provenance } from './types'

export const provenance: Provenance = {
  status: 'carried',
  source: 'https://ybxlabs.com (footer, contact page, terms and conditions)',
  note:
    'Company facts. Every page and the structured data read them from here, so a fact is corrected in one place. '
    + 'The public contact address is hi@ybxlabs.com: make sure that mailbox exists and is read before launch. '
    + 'The registered office and its phone number are shown on the Contact page only, in small print, because payment providers require a merchant to publish them.',
}

export const site = {
  name: 'YBX Labs',
  formerName: 'YesbhautikX',
  description:
    'YBX Labs builds AI platforms and blockchain systems, designs backend architecture and works on open-source software. Its products are FlavorAI, FlavorAI API, FlavorGPT and Sayso.',
  productionUrl: 'https://ybxlabs.com',

  workingModel: 'Remote-first',

  contact: {
    email: 'hi@ybxlabs.com',
    telegram: { handle: '@yesbhautik', url: 'https://t.me/yesbhautik' },
    reply: 'A person replies within 24 hours on business days.',
  },

  /** Addresses named in the policies. */
  departments: {
    privacy: 'privacy@ybxlabs.com',
    legal: 'legal@ybxlabs.com',
    billing: 'billing@ybxlabs.com',
  },

  /**
   * The registered office. Shown in small print on the Contact page and
   * nowhere else: payment providers require a merchant's site to publish an
   * address and a phone number. It is not a way to reach the team.
   */
  registeredOffice: {
    address: 'C/O Hitendra Bavadiya, Jaragali, Gir Gadhada, Gir Somnath, Gujarat, India - 362530',
    phone: '+91 63535 86391',
    phoneHref: 'tel:+916353586391',
  },

  social: [
    { name: 'LinkedIn', url: 'https://www.linkedin.com/company/ybxlabs' },
    { name: 'GitHub', url: 'https://github.com/YBXLabs' },
    { name: 'X', url: 'https://x.com/ybxlabs' },
    { name: 'Telegram', url: 'https://t.me/yesbhautik' },
  ],
} as const

export const legalLinks = [
  { label: 'Privacy', href: '/privacy-policy' },
  { label: 'Terms', href: '/terms-conditions' },
  { label: 'Refunds', href: '/refund-policy' },
] as const
