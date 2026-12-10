import type { Provenance, Service } from './types'

export const provenance: Provenance = {
  status: 'mixed',
  source: 'https://ybxlabs.com/services/* and https://ybxlabs.com/about-us',
  note:
    'The four services the company offers publicly. What each consists of is carried from the previous service pages and the About page; the questions are new wording. '
    + 'The "AI and Machine Learning" lines restate the About page and what FlavorAI and FlavorGPT already do.',
}

export const services: Service[] = [
  {
    slug: 'ai-ml',
    name: 'AI and Machine Learning',
    short: 'AI and ML',
    ask: 'Can AI answer from our own data, and show its work?',
    because: 'We connect models to the data and tools you already have, check what they produce, and hand over something your team can run.',
    summary: 'Context-aware AI workflows and large-scale model integrations, built on your data and operated by your team.',
    line: 'Models and agents on your data.',
    tag: 'Models, agents, your data',
    does: ['Model integration and routing', 'Retrieval over your own data', 'Agents that use your tools', 'Custom model training'],
    note: 'On full payment, a model we train for you is yours.',
    shownBy: 'flavorai',
    shape: 0,
    seo: {
      title: 'AI and machine learning engineering',
      description: 'YBX Labs builds, deploys and manages context-aware AI workflows: model orchestration, retrieval over your data, agents, custom training and verification.',
    },
  },
  {
    slug: 'web3',
    name: 'Web3 and Blockchain',
    short: 'Web3',
    ask: 'Can a blockchain system hold up in real operations?',
    because: 'We build for security and throughput first: contracts tested and audited before they deploy, on infrastructure that stays up.',
    summary: 'Secure, high-throughput blockchain architecture and decentralized finance applications for real operations.',
    line: 'Smart contracts, DeFi and nodes.',
    tag: 'Contracts, DeFi, nodes',
    does: ['Smart contracts, written and audited', 'DeFi and trading systems', 'Decentralized apps under load', 'Nodes, deployed and maintained'],
    note: 'What is written to a public chain cannot be undone. That is why we audit first.',
    shape: 1,
    seo: {
      title: 'Web3 and blockchain development',
      description: 'Secure, high-throughput blockchain architecture from YBX Labs: DeFi systems, smart contract development and auditing, decentralized apps and node management.',
    },
  },
  {
    slug: 'architectural-planning',
    name: 'Architecture Planning and Engineering',
    short: 'Architecture',
    ask: 'Can a backend take the load before the load arrives?',
    because: 'We design and build multi-threaded systems for high concurrency, with security and telemetry in place from the first day.',
    summary: 'Multi-threaded backend systems designed for high concurrency, security and growth without friction.',
    line: 'Backends built for load.',
    tag: 'Backends built for load',
    does: ['Services in Go and Rust', 'Containers and deployment pipelines', 'Vulnerability scanning and telemetry', 'Data routing with strict authorization'],
    shownBy: 'flavorai-api',
    shape: 2,
    seo: {
      title: 'Architecture planning and backend engineering',
      description: 'YBX Labs designs and builds multi-threaded backend systems for high concurrency: Go and Rust services, containerized deployment, security and telemetry from day one.',
    },
  },
  {
    slug: 'open-source',
    name: 'Open Source',
    short: 'Open source',
    ask: 'Can open source be safe inside an enterprise?',
    because: 'We choose the right projects, audit their code and their licenses, adapt them where they fall short, and keep them patched.',
    summary: 'Open-source software adopted safely: selection, security and license audits, custom changes and long-term maintenance.',
    line: 'Audited, adapted and maintained.',
    tag: 'Audited and maintained',
    does: ['Selection and integration', 'Security and license audits', 'Custom modifications', 'Long-term maintenance'],
    shownBy: 'flavorgpt',
    shape: 3,
    seo: {
      title: 'Open-source strategy, auditing and maintenance',
      description: 'YBX Labs helps enterprises adopt open source safely: tool selection and integration, dependency and license auditing, custom modifications and long-term maintenance.',
    },
  },
]
