import type { Inline, Provenance, Seo } from '../types'

export const provenance: Provenance = {
  status: 'mixed',
  source: 'https://ybxlabs.com/about-us',
  note: 'The paragraphs are carried from the previous About page. The headline, the section titles and the four principles are new wording built on sentences from that page and the privacy policy.',
}

export const about = {
  seo: {
    title: 'About YBX Labs',
    description:
      'YBX Labs builds technology infrastructure for the modern enterprise: proprietary AI and Web3 products, and specialized engineering services. Formerly YesbhautikX.',
  } satisfies Seo,

  label: 'About',
  headline: 'We strip away the hype and build what _actually matters_.' satisfies Inline,
  intro:
    'YBX Labs builds robust technology infrastructure for the modern enterprise. We focus strictly on high-performance solutions across artificial intelligence, machine learning and Web3, delivering both proprietary products and specialized engineering services.',

  story: {
    label: 'What we believe',
    title: 'Raw performance. Secure systems. Architecture that _scales_.' satisfies Inline,
    paragraphs: [
      'We strip away the hype surrounding emerging technologies and focus on what actually matters to businesses: raw performance, secure systems and scalable architecture that solves real operational problems.',
      'YBX Labs is rebranded from YesbhautikX, carrying forward a strong foundation of engineering excellence into a new chapter of enterprise technology.',
    ],
  },

  build: {
    label: 'What we build',
    title: 'A portfolio of our _own_ products.' satisfies Inline,
    body: 'We engineer a diverse portfolio of proprietary, enterprise-grade products. From advanced AI orchestration platforms to Web3 and crypto-finance tooling, our ecosystem is designed to handle complex logic, heavy concurrent workloads and the strict security requirements of modern business environments.',
  },

  help: {
    label: 'How we help',
    title: 'Architectural partners, not a _vendor_.' satisfies Inline,
    body: 'Every enterprise has unique technical hurdles. Beyond our core product lineup, we step in as architectural partners to provide targeted, specialized services designed to scale alongside your organization.',
    items: [
      {
        slug: 'ai-ml',
        title: 'AI and Machine Learning',
        body: 'We build, deploy and manage context-aware artificial intelligence workflows and large-scale model integrations tailored to your specific data and operational needs.',
      },
      {
        slug: 'web3',
        title: 'Web3 Development',
        body: 'We design secure, scalable blockchain infrastructure, decentralized applications and financial architectures.',
      },
      {
        slug: 'architectural-planning',
        title: 'Architecture Planning',
        body: 'We architect and audit backend systems, focusing on multi-threaded performance, enterprise concurrency and bulletproof deployment pipelines.',
      },
      {
        slug: 'open-source',
        title: 'Open-Source Management',
        body: 'We help organizations strategically and securely implement, maintain and contribute to open-source software at an enterprise scale.',
      },
    ],
  },

  principles: {
    label: 'Principles',
    title: 'What we hold ourselves _to_.' satisfies Inline,
    items: [
      {
        title: 'Performance is the product',
        body: 'Software is only as good as the infrastructure it sits on. We choose stacks and designs for the load you will have, not the demo.',
        icon: 'ph:lightning',
      },
      {
        title: 'Security is engineering',
        body: 'We treat data privacy and security as fundamental engineering requirements, not just legal obligations.',
        icon: 'ph:shield-check',
      },
      {
        title: 'No hype',
        body: 'If a simpler system solves the problem, we build the simpler system. Emerging technology earns its place.',
        icon: 'ph:funnel',
      },
      {
        title: 'You keep what we build',
        body: 'Own your code, data and infrastructure. No lock-in.',
        icon: 'ph:key',
      },
    ],
  },

  facts: {
    label: 'Company',
    title: 'The _facts_.' satisfies Inline,
  },
}
