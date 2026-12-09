import type { NavGroup, NavLink, Provenance } from './types'

export const provenance: Provenance = {
  status: 'carried',
  source: 'https://ybxlabs.com (footer, contact page, terms and conditions)',
  note: 'Company facts. Every page and the structured data read them from here, so a fact is corrected in one place.',
}

export const site = {
  name: 'YBX Labs',
  formerName: 'YesbhautikX',
  tagline: 'Unified Tech Innovation, Always at Your Side!',
  description:
    'YBX Labs builds AI platforms, Web3 systems and high-concurrency backends, and unifies them behind products and one accountable team. Makers of FlavorAI, FlavorGPT and Sayso.',
  productionUrl: 'https://ybxlabs.com',

  registration: {
    scheme: 'Udyam Registration (MSME, Government of India)',
    label: 'Udyam',
    number: 'UDYAM-GJ-30-0012290',
  },

  workingModel: 'Remote-first',
  governingLaw: 'India, with the courts of Ahmedabad, Gujarat',

  address: {
    careOf: 'Hitendra Bavadiya',
    street: 'Jaragali',
    locality: 'Gir Gadhada',
    district: 'Gir Somnath',
    region: 'Gujarat',
    postalCode: '362530',
    country: 'India',
    countryCode: 'IN',
  },

  contact: {
    email: 'hi@yesbhautik.co.in',
    phone: '+91 63535 86391',
    phoneHref: 'tel:+916353586391',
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

  social: [
    { name: 'LinkedIn', url: 'https://www.linkedin.com/company/ybxlabs', icon: 'ph:linkedin-logo' },
    { name: 'GitHub', url: 'https://github.com/YBXLabs', icon: 'ph:github-logo' },
    { name: 'X', url: 'https://x.com/ybxlabs', icon: 'ph:x-logo' },
    { name: 'Telegram', url: 'https://t.me/yesbhautik', icon: 'ph:telegram-logo' },
  ],
} as const

export function formatAddress(): string {
  const a = site.address
  return `C/O ${a.careOf}, ${a.street}, ${a.locality}, ${a.district}, ${a.region}, ${a.country} - ${a.postalCode}`
}

/** Pages under "Company" in the menus. Product and service links are built from their own files. */
export const companyLinks: NavLink[] = [
  { label: 'About', href: '/about-us', description: 'Who we are and how we work' },
  { label: 'Careers', href: '/careers', description: 'Open roles, remote-first' },
  { label: 'Trust and security', href: '/trust', description: 'How we handle your data and your code' },
  { label: 'Pricing', href: '/pricing', description: 'How engagements and products are priced' },
  { label: 'Contact', href: '/contact-us', description: 'Talk to a person' },
]

export const legalLinks: NavLink[] = [
  { label: 'Privacy Policy', href: '/privacy-policy' },
  { label: 'Terms & Conditions', href: '/terms-conditions' },
  { label: 'Refund Policy', href: '/refund-policy' },
]

export type { NavGroup }
