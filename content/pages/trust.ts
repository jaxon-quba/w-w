import type { Inline, Provenance, Seo } from '../types'

export const provenance: Provenance = {
  status: 'mixed',
  source: 'https://ybxlabs.com/privacy-policy, /terms-conditions, /refund-policy, the previous service and product pages, https://sayso.ybxlabs.com/security',
  note:
    'A new page that gathers statements already made in the policies and on product pages. Nothing here is a new promise. '
    + 'The paragraph about this website\'s forms describes how this codebase works. The "what we do not claim" section and the security contact are new: confirm you are happy to publish them.',
}

export const trust = {
  seo: {
    title: 'Trust and security at YBX Labs',
    description:
      'How YBX Labs handles your data, your code and your payments: ownership, privacy commitments, engineering practices and where to report a concern.',
  } satisfies Seo,

  label: 'Trust and security',
  headline: 'Trust is a set of _specifics_.' satisfies Inline,
  intro:
    'We treat data privacy and security as fundamental engineering requirements, not just legal obligations. This page states what that means in practice, and where each statement is written down.',

  commitments: [
    {
      id: 'data',
      label: 'Your data',
      title: 'Yours, and _kept_ that way.' satisfies Inline,
      icon: 'ph:lock-key',
      points: [
        'We do not sell your personal or enterprise data.',
        'We do not use private enterprise client data to train public foundational models.',
        'We collect only the information necessary to provide, secure and improve our technology.',
        'You can ask for a record of the personal data we hold, for corrections, and for deletion.',
      ],
      source: { label: 'Privacy policy', href: '/privacy-policy' },
    },
    {
      id: 'ownership',
      label: 'Your code and IP',
      title: 'What we build for you is _yours_.' satisfies Inline,
      icon: 'ph:key',
      points: [
        'On full payment, you own the custom deliverables defined in your Statement of Work, including tailored code and custom-trained models.',
        'You retain full ownership of the data, configurations and assets you give us.',
        'No lock-in: own your code, data and infrastructure.',
        'Deliverables, timelines and service levels are written into a Statement of Work or Enterprise Agreement.',
      ],
      source: { label: 'Terms and conditions', href: '/terms-conditions' },
    },
    {
      id: 'engineering',
      label: 'How we build',
      title: 'Security from the _first_ build.' satisfies Inline,
      icon: 'ph:shield-check',
      points: [
        'Encrypted data in transit and secure, isolated environments.',
        'Automated threat and vulnerability scanning, and continuous architectural audits.',
        'Strict authorization layers on data flows, and system telemetry from day one.',
        'Open-source dependencies scanned for vulnerabilities and checked for licence compliance.',
      ],
      source: { label: 'Architecture planning', href: '/services/architectural-planning' },
    },
    {
      id: 'payments',
      label: 'Your payments',
      title: 'Card details never touch _our_ servers.' satisfies Inline,
      icon: 'ph:credit-card',
      points: [
        'Payments on this site are taken by Razorpay, PhonePe or Zoho Payments in their own secure checkout.',
        'Every payment is verified with the gateway from our server before it is confirmed.',
        'Billing disputes are reviewed when raised within 14 days of the invoice.',
      ],
      source: { label: 'Payment and refund policy', href: '/refund-policy' },
    },
  ],

  products: {
    label: 'In our products',
    title: 'Each product states its _own_ terms.' satisfies Inline,
    items: [
      {
        slug: 'flavorai',
        name: 'FlavorAI',
        body: 'Parses your proprietary context and RAG pipelines without leaking sensitive information to public models.',
      },
      {
        slug: 'flavorai-api',
        name: 'FlavorAI API',
        body: 'Self-hosted under an enterprise licence, with the provider accounts you connect. Requests run through infrastructure you control.',
      },
      {
        slug: 'flavorgpt',
        name: 'FlavorGPT',
        body: 'Anonymous usage options, zero-retention policies for sensitive inputs, and infrastructure built to meet strict SOC2, GDPR and HIPAA standards.',
      },
      {
        slug: 'sayso',
        name: 'Sayso',
        body: 'Each company gets a site of its own, with its own database and file storage, shared with no other company. ID photos and videos are deleted after the time you choose.',
      },
    ],
  },

  website: {
    label: 'This website',
    title: 'What happens when you write to _us_.' satisfies Inline,
    points: [
      'Forms are protected against automated abuse by Cloudflare Turnstile and rate limiting.',
      'What you send is used to reply to you and to scope your request. It is not sold or shared for marketing.',
      'A project brief you have not sent yet is saved only in your own browser, so you can come back to it.',
    ],
  },

  claims: {
    label: 'What we do not claim',
    title: 'No badges without _paperwork_.' satisfies Inline,
    body: 'We do not display certification logos we cannot hand you documents for. If your procurement process needs specific compliance evidence, ask. We will tell you exactly what exists today, and what we would put in place for your engagement.',
  },

  company: {
    label: 'Who you are dealing with',
    title: 'A registered company with _published_ terms.' satisfies Inline,
  },

  report: {
    label: 'Report a concern',
    title: 'Found something? _Tell us._' satisfies Inline,
    body: 'If you believe you have found a security problem in one of our products or on this site, write to us. A person reads it.',
  },
}
