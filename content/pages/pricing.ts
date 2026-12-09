import type { Inline, Provenance, Question, Seo } from '../types'

export const provenance: Provenance = {
  status: 'mixed',
  source: 'https://ybxlabs.com/pricing, https://ybxlabs.com/refund-policy, https://ybxlabs.com/services/development',
  note:
    'The three average figures are carried from the previous pricing page, which gave no unit for them (per project? per month?). Confirm what they mean, or remove them. '
    + 'Engagement models and payment terms restate the refund policy and the development page.',
}

export const pricing = {
  seo: {
    title: 'Pricing: how engagements and products are priced',
    description:
      'How YBX Labs prices its work: hourly, per project or long-term, with terms written into a Statement of Work. Plus current prices for Sayso and FlavorGPT.',
  } satisfies Seo,

  label: 'Pricing',
  headline: 'Clear prices, written _down_.' satisfies Inline,
  intro:
    'Services are quoted per engagement and put in writing before work starts. Products have their own published prices.',

  models: {
    label: 'Services',
    title: 'Three ways to _work_ with us.' satisfies Inline,
    items: [
      {
        name: 'Hourly',
        body: 'For reviews, audits and advice. You pay for the hours worked.',
        fit: 'Consulting, technical audits, architecture reviews',
      },
      {
        name: 'Per project',
        body: 'A defined scope with milestones. Each milestone is billed as it is completed.',
        fit: 'New builds, system upgrades, Web3 and AI projects',
      },
      {
        name: 'Long-term',
        body: 'A standing team on a retainer, for ongoing engineering and maintenance.',
        fit: 'Product teams, open-source maintenance, infrastructure',
      },
    ],
  },

  averages: {
    label: 'Average pricing',
    title: 'Where quotes usually _start_.' satisfies Inline,
    note: 'Averages. Your quote depends on scope: share your idea and you get a tailored plan with scope, timeline and cost.',
    items: [
      { name: 'Development services', price: '₹18,000' },
      { name: 'AI asset management', price: '₹10,000' },
      { name: 'AI services and tools', price: '₹20,000' },
    ],
  },

  products: {
    label: 'Products',
    title: 'Products have _published_ prices.' satisfies Inline,
  },

  terms: {
    label: 'Payment terms',
    title: 'The small print, in _plain_ words.' satisfies Inline,
    items: [
      { title: 'Services', body: 'Billed on a milestone or retainer basis. The payment schedule is set out in your Statement of Work. Unless it says otherwise, invoices are due within 30 days.' },
      { title: 'Products', body: 'Billed as a recurring subscription, monthly or annually, paid upfront. Cancel at any time; cancellation takes effect at the end of the billing cycle.' },
      { title: 'How to pay', body: 'Major credit cards and bank or wire transfers. For specific contracts and by prior agreement, select stablecoins such as USDC and USDT.' },
      { title: 'Refunds', body: 'Completed milestones and provisioned software are non-refundable. If a project ends early, you pay for work done and any prepaid excess is returned.' },
    ],
    link: { label: 'Read the full payment and refund policy', href: '/refund-policy' },
  },

  faq: [
    {
      q: 'Can I get a fixed quote?',
      a: 'Yes. Tell us what you are building through the [project brief](/start). You get a tailored plan with scope, timeline and cost.',
    },
    {
      q: 'I have an invoice. Where do I pay?',
      a: 'On the [payment page](/payment). Enter the amount and currency from your invoice.',
    },
    {
      q: 'Do you sign service level agreements?',
      a: 'For enterprise engagements, yes. Deliverables, timelines and service levels are set out in a Statement of Work or Enterprise Agreement.',
    },
    {
      q: 'Who do I ask about a bill?',
      a: 'Write to [billing@ybxlabs.com](mailto:billing@ybxlabs.com) within 14 days of receiving the invoice.',
    },
  ] satisfies Question[],
}
