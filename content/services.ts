import type { Provenance, Service } from './types'

export const provenance: Provenance = {
  status: 'mixed',
  source: 'https://ybxlabs.com/services/* and https://ybxlabs.com/about-us',
  note:
    'Capabilities, stacks, process, reasons and questions are carried from the previous service pages. Headlines are new wording. '
    + 'The "AI and Machine Learning" page is new: its summary comes from the About page and its capability list restates what FlavorAI and FlavorGPT already do. Read it before launch.',
}

export const services: Service[] = [
  {
    slug: 'ai-ml',
    name: 'AI and Machine Learning',
    short: 'AI and ML',
    headline: 'AI that knows your _context_ and proves its work.',
    summary:
      'We build, deploy and manage context-aware AI workflows and large-scale model integrations tailored to your data and operational needs.',
    lead:
      'The same engineering that runs FlavorAI and FlavorGPT, applied to your systems. We connect models to the data and tools you already have, check what they produce, and leave you with something your team can operate.',
    icon: 'ph:brain',
    image: 'services/ai-ml',
    imageAlt: 'Glowing fibres joining a lattice of clear glass spheres, like nodes in a network.',
    capabilitiesTitle: 'From a first model to a _fleet_ of them.',
    capabilities: [
      {
        title: 'Model integration and orchestration',
        body: 'Route work across providers such as AWS Bedrock, Azure AI and OpenAI by task complexity, cost and latency, without tying your product to one of them.',
        icon: 'ph:arrows-merge',
      },
      {
        title: 'Retrieval over your data (RAG)',
        body: 'Ground outputs in your actual company data, so the model answers from your private knowledge base and not from guesswork.',
        icon: 'ph:database',
      },
      {
        title: 'Agents and tool use',
        body: 'Connect models to your databases, APIs and toolstack over MCP so they can take real action, with limits on how far a workflow may run.',
        icon: 'ph:robot',
      },
      {
        title: 'Custom model training',
        body: 'Fine-tune and train dedicated models on your proprietary data for specialised tasks. Custom-trained models are yours once the work is paid for.',
        icon: 'ph:graduation-cap',
      },
      {
        title: 'Verification and telemetry',
        body: 'Cross-verify outputs between models to reduce hallucinations, and track prompt effectiveness, token usage and latency in production.',
        icon: 'ph:seal-check',
      },
      {
        title: 'Private deployment',
        body: 'Your proprietary data, queries and workflows remain yours. We do not use private client data to train public foundational models.',
        icon: 'ph:lock-key',
      },
    ],
    faq: [
      {
        q: 'Who is responsible for what the AI decides?',
        a: 'AI is probabilistic and can be wrong. We provide the infrastructure and orchestration; human oversight and verification of outputs stay with you, as set out in our [terms](/terms-conditions). We design the workflow so that oversight is practical.',
      },
      {
        q: 'Do we own a model you train for us?',
        a: 'Yes. Upon full payment you own the final custom deliverables defined in your Statement of Work, including custom-trained models.',
      },
    ],
    related: ['flavorai', 'flavorai-api', 'flavorgpt'],
    seo: {
      title: 'AI and Machine Learning engineering',
      description:
        'YBX Labs builds, deploys and manages context-aware AI workflows: model orchestration, retrieval over your data, agents, custom training and verification.',
    },
    provenance,
  },

  {
    slug: 'web3',
    name: 'Web3 and Blockchain',
    short: 'Web3',
    headline: 'Move past the hype. Build chains that _hold_.',
    summary:
      'Secure, high-throughput blockchain architectures and decentralized finance applications engineered for real-world enterprise operations.',
    lead:
      'Our Web3 development services focus strictly on security, immutability and high-throughput architecture. We build robust blockchain foundations for financial institutions, decentralized platforms and modern enterprise ecosystems.',
    icon: 'ph:cube',
    image: 'services/web3',
    imageAlt: 'A chain of clear glass links, edge-lit in teal, against a dark background.',
    capabilitiesTitle: 'Decentralized systems that perform at _enterprise scale_.',
    capabilities: [
      {
        title: 'Crypto-finance strategies',
        body: 'We engineer secure decentralized finance (DeFi) architectures, trading algorithms and automated liquidity protocols designed for real-world financial operations.',
        icon: 'ph:chart-line-up',
      },
      {
        title: 'Smart contract development and auditing',
        body: 'We write, test and deploy rigorous smart contracts, minimising vulnerability surfaces and ensuring fault-tolerant execution on public or private ledgers.',
        icon: 'ph:file-code',
      },
      {
        title: 'High-performance decentralized apps',
        body: 'We build front-to-back Web3 applications that handle heavy concurrent workloads without compromising on user experience or network latency.',
        icon: 'ph:app-window',
      },
      {
        title: 'Node and infrastructure management',
        body: 'Secure deployment and maintenance of dedicated blockchain nodes, so your operations keep maximum uptime and data integrity.',
        icon: 'ph:hard-drives',
      },
    ],
    faq: [
      {
        q: 'Can a transaction be undone if something goes wrong?',
        a: 'No. Data and transactions written to a public blockchain are public, decentralized and immutable by design. That is why contracts are tested and audited before deployment. Our [terms](/terms-conditions) set out where responsibility lies.',
      },
      {
        q: 'Do you accept payment in crypto?',
        a: 'For specific contracts and by prior agreement, select stablecoins such as USDC and USDT. Details are in the [refund policy](/refund-policy).',
      },
    ],
    related: ['flavorai', 'flavorai-api'],
    seo: {
      title: 'Web3 and blockchain development',
      description:
        'Secure, high-throughput blockchain architecture from YBX Labs: DeFi systems, smart contract development and auditing, decentralized apps and node management.',
    },
    provenance,
  },

  {
    slug: 'architectural-planning',
    name: 'Architecture Planning and Engineering',
    short: 'Architecture',
    headline: 'Raw multi-threaded performance. _Built_ to scale.',
    summary:
      'Robust, multi-threaded backend systems built for high concurrency. We design the secure foundational blueprints your enterprise needs to scale without friction.',
    lead:
      'Your software is only as good as the infrastructure it sits on. We architect backend systems and deployment pipelines engineered for high concurrency, security and reliability. We don\'t just plan systems; we build the blueprints that let your enterprise grow without technical friction.',
    icon: 'ph:blueprint',
    image: 'services/architecture',
    imageAlt: 'Dozens of steel cables converging on a single hub, seen from below against a dusk sky.',
    capabilitiesTitle: 'Our _approach_.',
    capabilities: [
      {
        title: 'Performance-driven stack',
        body: 'We prioritise enterprise-grade, memory-safe languages like Golang and Rust, so your backend handles intense, multi-threaded workloads without bottlenecking.',
        icon: 'ph:lightning',
      },
      {
        title: 'Containerization and deployment',
        body: 'We design optimised, easily deployable server environments using Docker and modern panel-managed systems, with consistent staging and production environments.',
        icon: 'ph:package',
      },
      {
        title: 'Security and telemetry',
        body: 'Security isn\'t an afterthought. We integrate automated server-side vulnerability scanning, rigorous shell-scripted security protocols and comprehensive system telemetry from day one.',
        icon: 'ph:shield-check',
      },
      {
        title: 'Database and workflow routing',
        body: 'We structure complex, cross-platform data flows with strict authorization layers, so your data is routed exactly where it needs to go, instantly and securely.',
        icon: 'ph:tree-structure',
      },
    ],
    related: ['flavorai-api', 'flavorai', 'sayso'],
    seo: {
      title: 'Architecture planning and backend engineering',
      description:
        'YBX Labs designs and builds multi-threaded backend systems for high concurrency: Go and Rust services, containerized deployment, security and telemetry from day one.',
    },
    provenance,
  },

  {
    slug: 'open-source',
    name: 'Open Source',
    short: 'Open source',
    headline: 'The open-source ecosystem, _secured_ for the enterprise.',
    summary:
      'Safely leverage the open-source ecosystem with rigorous security auditing, strategic integration and long-term enterprise maintenance.',
    lead:
      'Open-source software accelerates development, but bringing it into an enterprise environment requires strict governance, security auditing and long-term maintenance planning. We act as your architectural partner to do it safely.',
    icon: 'ph:git-branch',
    image: 'services/open-source',
    imageAlt: 'Loose threads in many colours woven into one dense teal fabric, photographed close up.',
    capabilitiesTitle: 'What we _do_.',
    capabilities: [
      {
        title: 'Strategic implementation',
        body: 'We evaluate, select and integrate the right open-source tools that align with your existing tech stack and business objectives.',
        icon: 'ph:compass',
      },
      {
        title: 'Security auditing and compliance',
        body: 'We rigorously scan open-source dependencies for vulnerabilities and make sure all licensing complies with your enterprise legal standards.',
        icon: 'ph:shield-check',
      },
      {
        title: 'Custom modifications',
        body: 'When off-the-shelf open-source tools don\'t quite fit, our engineering team modifies and extends the source code to meet your exact operational requirements.',
        icon: 'ph:wrench',
      },
      {
        title: 'Ongoing maintenance',
        body: 'We manage version updates, patch security flaws and keep your open-source infrastructure stable and reliable year after year.',
        icon: 'ph:arrows-clockwise',
      },
    ],
    related: ['flavorgpt', 'flavorai-api'],
    seo: {
      title: 'Open-source strategy, auditing and maintenance',
      description:
        'YBX Labs helps enterprises adopt open source safely: tool selection and integration, dependency and licence auditing, custom modifications and long-term maintenance.',
    },
    provenance,
  },

  {
    slug: 'development',
    name: 'Development',
    short: 'Development',
    headline: 'From brainstorm to deployment, on the stack you _prefer_.',
    summary:
      'YBX Labs becomes part of your development process, so you build enterprise-grade, scalable applications with best practices in mind, and get them done better and faster.',
    lead:
      'We handle the entire lifecycle of your project, from brainstorming to deployment and ongoing support, using your preferred modern tech stack. Whether you need a new app, a system upgrade or a complex platform, we streamline the process so you can focus on your business goals.',
    icon: 'ph:code',
    image: 'services/development',
    imageAlt: 'Fine threads drawn through the metal heddles of a loom, lit in warm amber and teal.',
    capabilitiesTitle: 'What we _offer_.',
    capabilities: [
      {
        title: 'Custom development',
        body: 'New applications, system upgrades and complex platforms, built front to back on a modern stack of your choosing.',
        icon: 'ph:app-window',
      },
      {
        title: 'Planning',
        body: 'Roadmap creation, scope definition and resource allocation before a line of code is written.',
        icon: 'ph:map-trifold',
      },
      {
        title: 'Execution',
        body: 'Agile workflows (Scrum or Kanban), sprint planning and daily standups.',
        icon: 'ph:kanban',
      },
      {
        title: 'Delivery',
        body: 'Strict deadlines, budget tracking and risk mitigation.',
        icon: 'ph:flag-checkered',
      },
      {
        title: 'Support',
        body: 'Post-launch maintenance, updates and scalability tweaks.',
        icon: 'ph:lifebuoy',
      },
    ],
    details: [
      {
        title: 'The stacks we work in',
        items: [
          { label: 'Frontend', text: 'React, Angular, Vue.js, Flutter, Swift (iOS), Kotlin (Android)' },
          { label: 'Backend', text: 'Node.js, Python (Django, Flask), Ruby on Rails, Go, PHP (Laravel)' },
          { label: 'Databases', text: 'PostgreSQL, MySQL, MongoDB, Firebase, Cassandra' },
          { label: 'Cloud and DevOps', text: 'AWS, Azure, Google Cloud, Docker, Kubernetes, CI/CD pipelines' },
        ],
      },
      {
        title: 'What we don\'t do',
        items: [
          { label: 'Java', text: 'Spring, Hibernate and the rest of that ecosystem.' },
          { label: '.NET', text: 'C#, ASP.NET and related frameworks.' },
          { label: 'Projects without a vision', text: 'We work with selected clients. If the founders have no clear vision or confidence in it, we are not the right team.' },
        ],
      },
    ],
    process: {
      title: 'A transparent process that keeps you in the _loop_.',
      items: [
        { title: 'Discovery', body: 'We understand your goals, audience and technical needs, and choose the tech stack together.' },
        { title: 'Design and prototyping', body: 'Wireframes, UI/UX mockups and MVP development.' },
        { title: 'Development', body: 'Coding, integrations and rigorous testing (QA).' },
        { title: 'Launch and scale', body: 'Deployment, monitoring and iterative improvements.' },
      ],
    },
    reasons: {
      title: 'Why teams _choose_ us.',
      items: [
        { title: 'No lock-in', body: 'Own your code, data and infrastructure.' },
        { title: 'Flexible collaboration', body: 'Work with our team hourly, per project or long-term.' },
        { title: 'Transparency', body: 'Real-time progress dashboards and weekly syncs.' },
        { title: 'Future-proofing', body: 'Build with tools that scale as you grow.' },
      ],
    },
    faq: [
      { q: 'Can I suggest a tech stack not listed here?', a: 'Absolutely. Share your preference and we will confirm compatibility.' },
      { q: 'What if my project involves legacy systems?', a: 'We modernise outdated architectures, for example migrating monolithic apps to microservices.' },
      { q: 'How do you handle communication?', a: 'Slack or Teams for quick chats, Zoom for weekly deep-dives, and Jira or Asana for task tracking.' },
      { q: 'What about timelines for urgent projects?', a: 'We prioritise speed without compromising quality. Ask about our "Rapid Launch" package.' },
      { q: 'Can you scale the team mid-project?', a: 'Yes. We adjust resources based on your evolving needs.' },
      { q: 'How fast can we start?', a: 'Share your project idea and vision, get a tailored plan with scope, timeline and cost, and development can start within 48 hours.' },
    ],
    related: ['sayso', 'flavorgpt', 'flavorai-api'],
    seo: {
      title: 'Custom software development and project management',
      description:
        'YBX Labs handles the full lifecycle of your project, from discovery and design to deployment and support, on your preferred modern stack. No lock-in.',
    },
    provenance,
  },

  {
    slug: 'consulting',
    name: 'Consulting',
    short: 'Consulting',
    headline: 'Tough calls, made _beside_ your team.',
    summary:
      'We help take your application to the next level: planning the next big steps, reviewing architecture and brainstorming with your team so you reach your most ambitious goals.',
    lead:
      'Our goal is to share our expertise and domain knowledge with your team, tackling tough issues right by your side and collaborating on many levels.',
    icon: 'ph:compass',
    image: 'services/consulting',
    imageAlt: 'A teal thread pinned in a zigzag route across a sheet of pencil construction lines.',
    capabilitiesTitle: 'Where we _help_.',
    capabilities: [
      {
        title: 'Technical guidance and architectural reviews',
        body: 'An outside read of your system from engineers who build high-concurrency backends and AI platforms themselves.',
        icon: 'ph:magnifying-glass',
      },
      {
        title: 'Advising best practices',
        body: 'What to adopt, what to skip, and what to fix first.',
        icon: 'ph:check-circle',
      },
      {
        title: 'Solving design decisions',
        body: 'We work through the decisions that are expensive to get wrong, with your team in the room.',
        icon: 'ph:path',
      },
    ],
    details: [
      {
        title: 'Topics we are asked about',
        items: [
          { label: 'AI', text: 'Where models fit in your product and how to run them.' },
          { label: 'Technical audit', text: 'A review of architecture, code and deployment.' },
          { label: 'Tech architecture', text: 'Designing the system before you build it.' },
          { label: 'Cloud cost', text: 'Finding what you pay for and do not need.' },
          { label: 'Business and brand development', text: 'Shaping the product and how it reaches its market.' },
        ],
      },
    ],
    related: ['flavorai', 'flavorai-api'],
    seo: {
      title: 'Technical consulting and architecture reviews',
      description:
        'YBX Labs consults on AI, technical audits, architecture and cloud cost. We review, advise and work through design decisions beside your team.',
    },
    provenance,
  },

  {
    slug: 'corporate-workshops-and-trainings',
    name: 'Corporate Workshops and Trainings',
    short: 'Workshops',
    headline: 'Bring your team up to speed, _hands-on_.',
    summary:
      'Have a YBX Labs team member come to you. Get your team up to speed with guided workshops on a wide variety of modern technologies.',
    lead:
      'Get your team up to speed with our experts in modern technologies. Our goal is to change the way we approach knowledge, learning and education through hands-on training tailored to your needs.',
    icon: 'ph:chalkboard-teacher',
    image: 'services/workshops',
    imageAlt: 'Seven thread spools in graded colours standing in a row on a pale wooden shelf.',
    capabilitiesTitle: 'How a workshop _runs_.',
    capabilities: [
      {
        title: 'Tailored to your needs',
        body: 'The agenda is built around your stack and the problems your team is facing now.',
        icon: 'ph:target',
      },
      {
        title: 'Hands-on, not slides',
        body: 'Guided work on real examples, led by the engineers who do this every day.',
        icon: 'ph:hand-pointing',
      },
      {
        title: 'We come to you',
        body: 'A YBX Labs team member joins your team for the session.',
        icon: 'ph:users-three',
      },
    ],
    related: ['flavorgpt', 'flavorai'],
    seo: {
      title: 'Corporate workshops and technical training',
      description:
        'Hands-on workshops from YBX Labs engineers, tailored to your team: modern AI, Web3, backend architecture and open-source practice.',
    },
    provenance,
  },
]
