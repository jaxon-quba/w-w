import type { CaseSnapshot, Provenance, Quote } from './types'

export const provenance: Provenance = {
  status: 'sample',
  note:
    'Invented placeholders that show how real case studies and client quotes will look. Every item carries `sample: true`, is tagged "Sample" on the page, and is hidden in production. '
    + 'Replace each one with a real engagement (and remove `sample: true`) or delete it.',
}

export const caseSnapshots: CaseSnapshot[] = [
  {
    sample: true,
    sector: 'Financial services',
    title: 'Six model vendors behind one governed endpoint',
    body: 'A lending platform had a different AI provider in every team. We put all of them behind a single self-hosted gateway with per-team keys, routing by cost and latency, and cross-verification on anything that reaches a customer.',
    metrics: [
      { value: '6 → 1', label: 'AI integrations to maintain' },
      { value: '38%', label: 'Lower model spend' },
      { value: '9 weeks', label: 'Kickoff to production' },
    ],
    services: ['ai-ml', 'architectural-planning'],
  },
  {
    sample: true,
    sector: 'Logistics',
    title: 'A settlement ledger that reconciles itself',
    body: 'Carriers and shippers argued over delivery records. We designed a permissioned ledger with audited smart contracts, so a delivery, its proof and its payment are one record that neither side can edit afterwards.',
    metrics: [
      { value: '2 days → 4 min', label: 'Settlement time' },
      { value: '0', label: 'Critical findings at external audit' },
      { value: '99.95%', label: 'Node uptime over six months' },
    ],
    services: ['web3', 'architectural-planning'],
  },
  {
    sample: true,
    sector: 'Travel and rentals',
    title: 'From a paper counter to a signed phone in three minutes',
    body: 'A rental desk filled every agreement by hand. Passport capture, spoken consent and a sealed PDF replaced the form, and the booking, invoice and reminder now follow from the signature.',
    metrics: [
      { value: '3 min', label: 'Per agreement, on the customer\'s phone' },
      { value: '1', label: 'Place the price is typed' },
      { value: '7', label: 'Records created by one signature' },
    ],
    services: ['development', 'ai-ml'],
  },
]

export const quotes: Quote[] = [
  {
    sample: true,
    text: 'They treated our backend like their own product. The first review found the bottleneck we had been working around for a year.',
    name: 'Placeholder name',
    role: 'CTO, logistics company',
  },
  {
    sample: true,
    text: 'One team for the model layer, the infrastructure and the app meant one conversation instead of four vendors pointing at each other.',
    name: 'Placeholder name',
    role: 'Head of Engineering, fintech',
  },
]
