import type { Action, Feature, Inline, Provenance, Question, Seo, Step } from '../types'

export const provenance: Provenance = {
  status: 'mixed',
  source: 'https://ybxlabs.com/pricing, https://ybxlabs.com/refund-policy, https://ybxlabs.com/terms-conditions, the previous service and product pages',
  note:
    'The site publishes no prices. The first three engagement models restate the previous pricing page (per project, long-term, hourly) under the names used in contracts; '
    + 'the fourth restates what the product pages say about licensing. The commercial terms restate the refund policy, and ownership and the Statement of Work restate the terms and conditions. '
    + 'The steps from brief to kickoff restate the 24-hour reply and 48-hour kickoff the previous site promised. Read it once and confirm the four model names are the ones you use in proposals.',
}

interface ProductRow {
  slug: string
  name: string
  /** How the product is licensed, in a few words. */
  license: string
  detail: string
  action: Action
}

export const engagement = {
  seo: {
    title: 'Engagement models: how we work with you',
    description:
      'How YBX Labs engages: fixed-scope projects, dedicated teams, advisory work and product licensing, each set out in a Statement of Work before work starts.',
  } satisfies Seo,

  label: 'Engagement models',
  headline: 'Scoped and signed _before_ work starts.' satisfies Inline,
  intro:
    'Every engagement is shaped around your goals and written into a Statement of Work or Enterprise Agreement before work starts: deliverables, timelines, service levels and commercial terms.',

  models: {
    label: 'Engagement models',
    title: 'Four ways to _work_ with us.' satisfies Inline,
    items: [
      {
        name: 'Fixed-scope project',
        body: 'A defined scope with milestones. Each milestone is billed as it is completed.',
        fit: 'New builds, system upgrades, Web3 and AI projects',
      },
      {
        name: 'Dedicated team',
        body: 'A standing team on a retainer, for ongoing engineering and maintenance.',
        fit: 'Product teams, open-source maintenance, infrastructure',
      },
      {
        name: 'Advisory and audits',
        body: 'Reviews, audits and expert advice, billed for the time spent.',
        fit: 'Consulting, technical audits, architecture reviews',
      },
      {
        name: 'Product license',
        body: 'Our own products, licensed to your organization: FlavorAI per deployment, FlavorAI API self-hosted, FlavorGPT under your brand.',
        fit: 'FlavorAI, FlavorAI API, FlavorGPT',
      },
    ],
  },

  included: {
    label: 'In every engagement',
    title: 'What you can _count_ on.' satisfies Inline,
    items: [
      {
        title: 'A written scope',
        body: 'Deliverables, timelines and service levels are set out in a Statement of Work or Enterprise Agreement before work starts.',
        icon: 'ph:file-text',
      },
      {
        title: 'Full visibility',
        body: 'Weekly syncs and a real-time view of progress, from kickoff to launch.',
        icon: 'ph:eye',
      },
      {
        title: 'Ownership',
        body: 'On full payment, the custom deliverables defined in your Statement of Work are yours, including tailored code and custom-trained models.',
        icon: 'ph:key',
      },
      {
        title: 'Security from day one',
        body: 'Automated vulnerability scanning, strict authorization layers and system telemetry are part of the first build.',
        icon: 'ph:shield-check',
      },
    ] satisfies Feature[],
  },

  start: {
    label: 'How it starts',
    title: 'From brief to _kickoff_.' satisfies Inline,
    items: [
      { title: 'Brief', body: 'Tell us what you need in four short steps. A person reads it and replies within 24 hours on business days.' },
      { title: 'Proposal', body: 'You get a tailored plan with scope, timeline and cost.' },
      { title: 'Agreement', body: 'The plan becomes a Statement of Work or Enterprise Agreement, with deliverables and service levels in writing.' },
      { title: 'Kickoff', body: 'Work starts within 48 hours of an agreed plan.' },
    ] satisfies Step[],
  },

  products: {
    label: 'Products',
    title: 'Products, licensed to _fit_.' satisfies Inline,
    rows: [
      {
        slug: 'flavorai',
        name: 'FlavorAI',
        license: 'Enterprise agreement',
        detail: 'Scoped per deployment, with service levels in writing.',
        action: { label: 'Request a walkthrough', brief: { type: 'product', product: 'flavorai', interests: ['flavorai'] } },
      },
      {
        slug: 'flavorai-api',
        name: 'FlavorAI API',
        license: 'Enterprise license',
        detail: 'Self-hosted on your servers, with your own provider accounts.',
        action: { label: 'Request access', brief: { type: 'product', product: 'flavorai-api', interests: ['flavorai-api'] } },
      },
      {
        slug: 'flavorgpt',
        name: 'FlavorGPT',
        license: 'Workspace or white-label',
        detail: 'Use the hosted workspace, or ship it to your own customers under your brand.',
        action: { label: 'Talk about white-label', brief: { type: 'product', product: 'flavorgpt', interests: ['flavorgpt'] } },
      },
      {
        slug: 'sayso',
        name: 'Sayso',
        license: 'Plans by fleet size',
        detail: 'Count your vehicles; that is your plan. Staff accounts are never counted.',
        action: { label: 'See plans on the Sayso site', href: 'https://sayso.ybxlabs.com/pricing', external: true },
      },
    ] satisfies ProductRow[],
  },

  terms: {
    label: 'Commercial terms',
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
      q: 'Why are there no prices on this site?',
      a: 'Because scope drives cost. Tell us what you are building through the [project brief](/start) and you get a written proposal with scope, timeline and cost.',
    },
    {
      q: 'Can we get a fixed quote?',
      a: 'Yes. A fixed-scope project is quoted against its Statement of Work, and each milestone is billed as it is completed.',
    },
    {
      q: 'Do you sign service level agreements?',
      a: 'For enterprise engagements, yes. Deliverables, timelines and service levels are set out in a Statement of Work or Enterprise Agreement.',
    },
    {
      q: 'We have an invoice. Where do we pay?',
      a: 'On the [payment page](/payment). Enter the amount and currency from your invoice.',
    },
    {
      q: 'Who do we ask about a bill?',
      a: 'Write to [billing@ybxlabs.com](mailto:billing@ybxlabs.com) within 14 days of receiving the invoice.',
    },
  ] satisfies Question[],
}
