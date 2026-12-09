import type { LegalDocument, Provenance } from '../types'

export const provenance: Provenance = {
  status: 'carried',
  source: 'https://ybxlabs.com/privacy-policy, /terms-conditions, /refund-policy',
  note: 'The three policies, word for word. Each policy\'s text is in the file named after it in this folder; its title and dates are listed here.',
}

/** The policies: titles, dates and contacts. The text of each is in `<slug>.ts` beside this file. */
export const legalDocuments: LegalDocument[] = [
  {
    slug: "privacy-policy",
    title: "Privacy Policy",
    heading: "YBX Labs Privacy Policy",
    effectiveDate: "April 24, 2026",
    updatedAt: "2026-04-24",
    contactEmail: "privacy@ybxlabs.com",
    seo: {
      title: "Privacy Policy | YBX Labs",
      description: "Read the YBX Labs privacy policy. Learn how we collect, use, and protect your personal information.",
    },
  },
  {
    slug: "terms-conditions",
    title: "Terms & Conditions",
    heading: "YBX Labs Terms & Conditions",
    effectiveDate: "April 24, 2026",
    updatedAt: "2026-04-24",
    contactEmail: "legal@ybxlabs.com",
    seo: {
      title: "Terms & Conditions | YBX Labs",
      description: "Read the terms and conditions governing the use of YBX Labs website, products, and services.",
    },
  },
  {
    slug: "refund-policy",
    title: "Refund Policy",
    heading: "YBX Labs Payment & Refund Policy",
    effectiveDate: "April 24, 2026",
    updatedAt: "2026-04-24",
    contactEmail: "billing@ybxlabs.com",
    seo: {
      title: "Refund Policy | YBX Labs",
      description: "Understand the refund and cancellation terms for YBX Labs products and services.",
    },
  },
]
