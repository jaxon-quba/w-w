import type { Fact, Inline, Provenance, Seo, Step } from '../types'

export const provenance: Provenance = {
  status: 'mixed',
  source: 'https://ybxlabs.com',
  note:
    'The numbers, the process steps and the trust statements are carried from the previous site and its policies. The headlines and the "problem" paragraph are new marketing wording. '
    + 'The "In production" section takes its items from content/proof.ts.',
}

interface TrustItem {
  title: string
  body: string
  icon: string
}

export const home = {
  seo: {
    title: 'YBX Labs: scattered technology, unified',
    description:
      'YBX Labs builds AI platforms, Web3 systems and high-concurrency backends, and unifies them behind one accountable team. Makers of FlavorAI, FlavorGPT and Sayso.',
  } satisfies Seo,

  hero: {
    eyebrow: 'Unified tech innovation',
    lines: ['Scattered technology,', '_unified._'] satisfies Inline[],
    body: 'We build AI platforms, Web3 systems and high-concurrency backends, then bring them together behind products and one accountable team.',
    primary: 'Start a project',
    secondary: { label: 'Explore products', href: '/products' },
    facts: [
      { value: '200+', label: 'AI models behind one API' },
      { value: '4', label: 'Products built in-house' },
      { value: '24 h', label: 'Reply time on business days' },
      { value: '48 h', label: 'From agreed plan to kickoff' },
    ] satisfies Fact[],
  },

  problem: {
    label: 'The problem',
    text: 'Most companies don\'t have a technology problem. They have a _scattered_ technology problem. Six AI vendors. Three clouds. A blockchain pilot. A backend that buckles on launch day. We bring it into _one line_.' satisfies Inline,
  },

  disciplines: {
    label: 'What converges',
    title: 'Four disciplines. _One_ team.' satisfies Inline,
    intro: 'Each of these is a specialty on its own. The value is in having them answer to the same people.',
    slugs: ['ai-ml', 'web3', 'architectural-planning', 'open-source'],
  },

  products: {
    label: 'Products',
    title: 'Proof you can _click_.' satisfies Inline,
    intro: 'We run what we sell. Four products, built in-house, each one a working answer to a scattered problem. Try them here.',
  },

  services: {
    label: 'Services',
    title: 'Hire the team that _builds_ the products.' satisfies Inline,
    intro: 'Every enterprise has its own technical hurdles. Beyond our products, we step in as architectural partners with services designed to scale alongside your organization.',
  },

  process: {
    label: 'How we work',
    title: 'From first call to _launch_.' satisfies Inline,
    intro: 'A transparent workflow that keeps you in the loop. Share your idea, get a tailored plan with scope, timeline and cost, and development starts within 48 hours.',
    steps: [
      { title: 'Discovery', body: 'We understand your goals, audience and technical needs, and choose the stack together.' },
      { title: 'Design and prototyping', body: 'Wireframes, UI/UX mockups and an MVP you can put in front of people.' },
      { title: 'Development', body: 'Coding, integrations and rigorous testing, with weekly syncs and a live progress view.' },
      { title: 'Launch and scale', body: 'Deployment, monitoring and iterative improvements. Support continues after launch.' },
    ] satisfies Step[],
  },

  trust: {
    label: 'Trust',
    title: 'Built to be _trusted_ with the hard parts.' satisfies Inline,
    intro: 'Enterprise work is won on details. These are ours, and each one is written into our terms and policies.',
    items: [
      {
        title: 'You own the work',
        body: 'Own your code, data and infrastructure. On full payment, the custom deliverables in your Statement of Work are yours.',
        icon: 'ph:key',
      },
      {
        title: 'Your data stays yours',
        body: 'We do not sell your data, and we do not use private client data to train public foundational models.',
        icon: 'ph:lock-key',
      },
      {
        title: 'Security from day one',
        body: 'Automated vulnerability scanning, strict authorization layers and system telemetry are part of the first build.',
        icon: 'ph:shield-check',
      },
      {
        title: 'Nothing hidden',
        body: 'Real-time progress dashboards and weekly syncs. Scope, timelines and service levels are written down before work starts.',
        icon: 'ph:eye',
      },
    ] satisfies TrustItem[],
    link: { label: 'Read how we handle trust and security', href: '/trust' },
  },

  proof: {
    label: 'In production',
    title: 'Live today. _See_ for yourself.' satisfies Inline,
    intro: 'These products of ours are public. Open them, use them, and judge the engineering for yourself.',
    stories: 'Client work',
  },

  careers: {
    label: 'Careers',
    title: 'Come build _with us_.' satisfies Inline,
    body: 'Remote-first, open source as part of the job, and real work from the first week.',
    link: { label: 'See open roles', href: '/careers' },
  },

  cta: {
    label: 'Start',
    title: 'Always at _your side_.' satisfies Inline,
    body: 'Tell us what you are building. A person reads it and replies within 24 hours on business days.',
  },
}
