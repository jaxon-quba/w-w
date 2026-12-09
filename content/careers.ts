import type { Feature, Provenance, Role, Step } from './types'

export const provenance: Provenance = {
  status: 'carried',
  source: 'https://ybxlabs.com/careers',
  note: 'Roles, perks and the application steps are carried over. Remove a role from the list when it is filled.',
}

export const careers = {
  heading: 'Build the future _with us_.',
  subtitle:
    'We\'re looking for curious, driven people who want to work on meaningful technology and innovation.',
  perks: [
    { title: 'Remote-first', body: 'Work from anywhere, flexible hours.', icon: 'ph:globe-simple' },
    { title: 'Cutting-edge tech', body: 'AI, Web3, cloud and more.', icon: 'ph:rocket-launch' },
    { title: 'Open source', body: 'Contribute to OSS as part of your work.', icon: 'ph:git-branch' },
    { title: 'Growth', body: 'Conferences, start-up support, mentorship.', icon: 'ph:graduation-cap' },
  ] satisfies Feature[],
  applySteps: [
    {
      title: 'Record a short intro video',
      body: 'A quick pitch about yourself: who you are, what excites you about this role, and why you\'d be a great fit. Keep it under 3 minutes. Upload it anywhere (YouTube unlisted, Loom, Google Drive) and have the link ready.',
    },
    {
      title: 'Prepare your links',
      body: 'LinkedIn and X profiles are required. GitHub, a resume or CV, and anything else we should see (portfolio, blog) are welcome.',
    },
    {
      title: 'Send it over',
      body: 'Use the form on the role\'s page, or message us on Telegram with the same links.',
    },
  ] satisfies Step[],
  openApplication:
    'We\'re always open to hearing from exceptional people. Send your pitch and links to us.',
  email: 'hi@yesbhautik.co.in',
  telegramUrl: 'https://t.me/yesbhautik',
}

export const roles: Role[] = [
  {
    slug: "technical-business-development-manager",
    title: "Technical Business Development Manager (TBDM)",
    department: "Sales & Strategic Partnerships",
    location: "Remote",
    employmentType: "Contract",
    experience: "4-7 years",
    summary: "As our Technical Business Development Manager, you will serve as the critical bridge between our engineering capabilities and our enterprise clients' business needs.",
    body: [
      { kind: 'heading', level: 2, text: "About the Role" },
      { kind: 'paragraph', text: "As our Technical Business Development Manager, you will serve as the critical bridge between our engineering capabilities and our enterprise clients' business needs. Unlike a traditional sales role, this position requires a deep, hands-on understanding of complex technical architectures. You will partner with IT leaders, CTOs, and engineering leads to uncover their technical pain points and demonstrate exactly how our solutions integrate into their existing tech stacks to drive ROI. You are a consultant first and a closer second, trusted by technical buyers because you speak their language." },
      { kind: 'heading', level: 2, text: "What You Will Do" },
      {
        kind: 'list',
        items: [
          "Drive the entire enterprise sales cycle from initial technical discovery to proof-of-concept (POC) design, negotiation, and closing.",
          "Lead technical scoping sessions with prospective clients to evaluate their infrastructure, identify security/integration requirements, and map out viable solutions.",
          "Translate highly technical product capabilities into clear business value and revenue-driving narratives for non-technical stakeholders.",
          "Collaborate closely with our product and engineering teams, bringing actionable market feedback to help shape the product roadmap.",
          "Build and manage a robust pipeline of high-value enterprise accounts, maintaining accurate forecasting and account data in the CRM.",
        ],
      },
      { kind: 'heading', level: 2, text: "Requirements" },
      {
        kind: 'list',
        items: [
          "5+ years of experience in enterprise business development, technical sales, or solutions engineering.",
          "A strong technical foundation (e.g., a degree in Computer Science, Engineering, or equivalent hands-on experience in software development, cloud architecture, or systems integration).",
          "Proven track record of consistently meeting or exceeding revenue targets in a complex, multi-stakeholder B2B environment.",
          "Ability to clearly explain complex technical concepts to both engineering teams and C-level executives.",
          "Exceptional written and verbal communication skills, with a high degree of comfort delivering technical demonstrations.",
        ],
      },
    ],
  },
  {
    slug: "founders-office",
    title: "Founder's Office",
    department: "Operations & strategy",
    location: "Remote",
    employmentType: "Full-time",
    experience: "3-5 years",
    summary: "Operating out of the Founder's Office, you will act as a strategic partner and force multiplier for the CEO.",
    body: [
      { kind: 'heading', level: 2, text: "About the Role" },
      { kind: 'paragraph', text: "Operating out of the Founder's Office, you will act as a strategic partner and force multiplier for the CEO. This is a fully remote, high-visibility role where no two days are the same. You will sit at the intersection of strategy and execution, helping to drive company-wide initiatives, manage executive priorities, and ensure seamless communication across all departments. This role requires someone with a highly analytical mind, zero ego, and the ability to bring structure to ambiguity. You will get an unfiltered look at how to scale an enterprise company from the top down." },
      { kind: 'heading', level: 2, text: "What You Will Do" },
      {
        kind: 'list',
        items: [
          "Spearhead high-priority, cross-functional projects on behalf of the Founder, ensuring they are executed on time and aligned with company goals.",
          "Conduct vital operational research, analyze business metrics, and prepare comprehensive briefs, investor updates, and board decks.",
          "Act as a gatekeeper and strategic sounding board for the Founder, prioritizing their time, triaging inbound requests, and resolving bottlenecks before they escalate.",
          "Facilitate executive leadership meetings, build the agendas, capture key decisions, and relentlessly follow up on action items.",
          "Draft internal and external communications on behalf of the Founder, maintaining an authentic and professional tone.",
        ],
      },
      { kind: 'heading', level: 2, text: "Requirements" },
      {
        kind: 'list',
        items: [
          "3+ years of experience in management consulting, venture capital, investment banking, or a Chief of Staff / strategic operations role at a fast-growing tech company.",
          "Exceptional project management skills with a proven ability to drive multiple complex initiatives to completion simultaneously.",
          "Strong financial literacy and data analysis skills; you must be highly proficient in Excel/Google Sheets and building presentation decks.",
          "High emotional intelligence, unquestionable integrity, and the discretion to handle highly sensitive and confidential company information.",
          "Proven ability to thrive in a fully remote environment, demonstrating proactive communication, self-discipline, and deep accountability.",
        ],
      },
    ],
  },
  {
    slug: "ai-ml-engineer",
    title: "AI/ML Engineer",
    department: "AI & Research",
    location: "Remote",
    employmentType: "Full-time",
    experience: "2-5 years",
    summary: "Join our AI team to build, fine-tune, and deploy large language models and ML pipelines that power FlavorGPT and other AI products.",
    body: [
      { kind: 'heading', level: 2, text: "About the Role" },
      { kind: 'paragraph', text: "Join our AI team to build, fine-tune, and deploy large language models and ML pipelines that power FlavorGPT and other AI products." },
      { kind: 'heading', level: 2, text: "Responsibilities" },
      {
        kind: 'list',
        items: [
          "Build and optimise LLM-based applications (RAG, agents, tool-use).",
          "Develop evaluation frameworks and prompt engineering strategies.",
          "Work with vector databases (Pinecone, Weaviate, Cloudflare Vectorize).",
          "Deploy models on cloud infrastructure with efficient inference pipelines.",
        ],
      },
      { kind: 'heading', level: 2, text: "Requirements" },
      {
        kind: 'list',
        items: [
          "2+ years working with ML/AI in production environments.",
          "Experience with Python, PyTorch or TensorFlow, and LLM APIs.",
          "Understanding of transformer architectures and fine-tuning techniques.",
          "Familiarity with cloud-based GPU infrastructure.",
        ],
      },
    ],
  },
  {
    slug: "senior-full-stack-engineer",
    title: "Senior Full-Stack Engineer",
    department: "Engineering",
    location: "Remote",
    employmentType: "Full-time",
    experience: "4-7 years",
    summary: "We are looking for a Senior Full-Stack Engineer to help build and scale our core products.",
    body: [
      { kind: 'heading', level: 2, text: "About the Role" },
      { kind: 'paragraph', text: "We are looking for a Senior Full-Stack Engineer to help build and scale our core products. You will work across the entire stack — from designing APIs and database schemas to building pixel-perfect UIs." },
      { kind: 'heading', level: 2, text: "Responsibilities" },
      {
        kind: 'list',
        items: [
          "Architect and implement features end-to-end across frontend and backend.",
          "Work with Vue/Nuxt, React/Next.js, Node.js, Go, Rust and TypeScript daily.",
          "Design and optimise PostgreSQL and Redis-based data stores.",
          "Participate in code reviews and mentor junior engineers.",
          "Deploy and manage services on Cloudflare Workers, AWS, GCP, Azure, and oracle.",
        ],
      },
      { kind: 'heading', level: 2, text: "Requirements" },
      {
        kind: 'list',
        items: [
          "4+ years of professional full-stack experience.",
          "Strong proficiency in TypeScript, Node.js, Go, Rust and at least one modern frontend framework.",
          "Experience with CI/CD pipelines, containerisation, and cloud platforms.",
          "Confident communication skills and a bias for shipping.",
        ],
      },
    ],
  },
  {
    slug: "business-development-intern",
    title: "Business Development Intern",
    department: "Sales & Strategic Partnerships",
    location: "Remote",
    employmentType: "Full-time",
    experience: "2 Years",
    summary: "The Business Development Intern role is designed for a highly motivated individual looking to build a foundation in enterprise tech sales.",
    body: [
      { kind: 'heading', level: 2, text: "About the Role" },
      { kind: 'paragraph', text: "The Business Development Intern role is designed for a highly motivated individual looking to build a foundation in enterprise tech sales. You will work directly alongside our senior business development and sales teams, getting a front-row seat to how enterprise deals are sourced, nurtured, and closed. We don't hire interns to fetch coffee; you will be doing real work that impacts our pipeline. This is a fast-paced learning environment where your curiosity, resilience, and attention to detail will help drive our market expansion." },
      { kind: 'heading', level: 2, text: "What You Will Do" },
      {
        kind: 'list',
        items: [
          "Conduct deep-dive market research to identify target accounts, key decision-makers, and current industry trends.",
          "Draft and execute outbound outreach campaigns using email, LinkedIn, and phone to generate initial interest from prospective clients.",
          "Qualify inbound leads and set up discovery meetings for the senior Business Development team.",
          "Maintain and organize account data within our CRM (Salesforce/HubSpot) to ensure the sales team has accurate, actionable information.",
          "Shadow discovery calls and technical demos, gradually taking on more active roles in initial prospect conversations.",
        ],
      },
      { kind: 'heading', level: 2, text: "Requirements" },
      {
        kind: 'list',
        items: [
          "Currently pursuing or recently completed a degree in Business, Marketing, Economics, Communications, or a related field.",
          "Exceptional written and verbal communication skills; you know how to write a concise, compelling email.",
          "A high level of self-motivation, organization, and a genuine interest in building a career in B2B tech sales.",
          "Comfortable handling rejection and navigating a fast-paced, metric-driven environment.",
          "Basic proficiency with productivity tools (Google Workspace/Microsoft Office) and a quick learner when it comes to new software (CRMs, sales engagement platforms).",
        ],
      },
    ],
  },
  {
    slug: "ui-ux-design-intern",
    title: "UI/UX Design Intern",
    department: "Design",
    location: "Remote",
    employmentType: "Internship",
    experience: "0-1 years",
    summary: "We are looking for a UI/UX Design Intern who is passionate about creating beautiful and intuitive interfaces.",
    body: [
      { kind: 'heading', level: 2, text: "About the Role" },
      { kind: 'paragraph', text: "We are looking for a UI/UX Design Intern who is passionate about creating beautiful and intuitive interfaces. You will work closely with our product and engineering teams to design user experiences for web and mobile products." },
      { kind: 'heading', level: 2, text: "What You Will Do" },
      {
        kind: 'list',
        items: [
          "Create wireframes, prototypes, and high-fidelity mockups in Figma.",
          "Conduct user research and usability testing.",
          "Collaborate with developers to ensure design fidelity in production.",
          "Contribute to and maintain our design system.",
        ],
      },
      { kind: 'heading', level: 2, text: "Requirements" },
      {
        kind: 'list',
        items: [
          "Portfolio demonstrating strong visual and interaction design skills.",
          "Proficiency in Figma or Sketch.",
          "Basic understanding of HTML/CSS is a plus.",
          "Currently pursuing or recently completed a degree in Design, HCI, or related field.",
        ],
      },
    ],
  },
]
