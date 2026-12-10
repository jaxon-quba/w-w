import type { NavGroup, NavLink, Provenance } from './types'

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
  tagline: 'Unified Tech Innovation, Always at Your Side!',
  description:
    'YBX Labs builds AI platforms, Web3 systems and high-concurrency backends, and unifies them behind products and one accountable team. Makers of FlavorAI, FlavorGPT and Sayso.',
  productionUrl: 'https://ybxlabs.com',

  workingModel: 'Remote-first',

  contact: {
    email: 'hi@ybxlabs.com',
    telegram: { handle: '@yesbhautik', url: 'https://t.me/yesbhautik' },
    responseTime: 'We typically respond within 24 hours on business days. For urgent matters, reach out on Telegram.',
    responseShort: 'Replies within 24 hours on business days',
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
    { name: 'LinkedIn', url: 'https://www.linkedin.com/company/ybxlabs', icon: 'ph:linkedin-logo' },
    { name: 'GitHub', url: 'https://github.com/YBXLabs', icon: 'ph:github-logo' },
    { name: 'X', url: 'https://x.com/ybxlabs', icon: 'ph:x-logo' },
    { name: 'Telegram', url: 'https://t.me/yesbhautik', icon: 'ph:telegram-logo' },
  ],
} as const

/** Pages under "Company" in the menus. Product and service links are built from their own files. */
export const companyLinks: NavLink[] = [
  { label: 'About', href: '/about-us', description: 'Who we are and how we work' },
  { label: 'Engagement models', href: '/engagement-models', description: 'How we scope, staff and contract the work' },
  { label: 'Trust and security', href: '/trust', description: 'How we handle your data and your code' },
  { label: 'Careers', href: '/careers', description: 'Open roles, remote-first' },
  { label: 'Contact', href: '/contact-us', description: 'Talk to a person' },
]

export const legalLinks: NavLink[] = [
  { label: 'Privacy Policy', href: '/privacy-policy' },
  { label: 'Terms & Conditions', href: '/terms-conditions' },
  { label: 'Refund Policy', href: '/refund-policy' },
]

export type { NavGroup }
