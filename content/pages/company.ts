import type { Provenance, Seo } from '../types'

export const provenance: Provenance = {
  status: 'mixed',
  source: 'https://ybxlabs.com/careers, /contact-us, and the published role descriptions',
  note: 'The working model, application requirements and contact channels are carried over. The introductions and form guidance are new wording.',
}

export const careersPage = {
  seo: {
    title: 'Careers at YBX Labs',
    description: 'Explore open roles at YBX Labs, a remote-first engineering team. Read the responsibilities and requirements for each role and apply directly.',
  } satisfies Seo,
  label: 'Careers',
  title: 'Work with us at YBX Labs.',
  lead: 'Some of us evaluate the models FlavorGPT uses. Others design the screens people work with or help clients decide what to build. We’re a remote-first team, and open-source work is part of the job.',
  applyTitle: 'What to send',
  applyGuide: 'Apply on the page for the role you want. Include your LinkedIn and X profiles. If there’s a piece of work that shows how you think, a link to it is more useful than a long introduction.',
  optionalGuide: 'You can also share a resume, GitHub profile or a video under three minutes. Make sure the reviewer can open the links without requesting access.',
  open: 'Don’t see your role? Email us with an example of your work and tell us where you’d like to contribute.',
  applicationIntro: 'Your name, email and two profile links are enough to apply. The other fields are optional.',
  // Short introductions to the full responsibilities published with each role.
  roleIntros: {
    'technical-business-development-manager': 'Work out what a client’s systems need, design a proof of concept with engineering, and see the conversation through to a signed agreement.',
    'founders-office': 'Work directly with the founder. Research a decision, turn it into a brief, then follow up with the teams responsible for putting it into practice.',
    'ai-ml-engineer': 'Build retrieval pipelines, evaluate model outputs and get inference running efficiently for FlavorGPT and our other AI products.',
    'senior-full-stack-engineer': 'Take features from a database schema and API through to the interface. Review other engineers’ work and help run what you ship.',
    'business-development-intern': 'Research prospective customers, prepare outreach and join discovery calls. Work alongside the people who will take those conversations forward.',
    'ui-ux-design-intern': 'Turn user research into prototypes, test them with people, and work with engineers to carry the design through to the product.',
  } as Record<string, string>,
}

export const contactPage = {
  seo: {
    title: 'Contact YBX Labs',
    description: 'Send a message to the YBX Labs team, find the right address for billing, legal or privacy questions, or get in touch on Telegram.',
  } satisfies Seo,
  label: 'Contact',
  title: 'Talk to the team.',
  lead: 'Ask about a product, follow up on a conversation, or get help with an invoice. If you already have an inquiry reference, include it so we can pick up where we left off.',
  formTitle: 'Send a message',
  directoryTitle: 'For a specific question',
  departments: [
    { key: 'billing', title: 'Billing', detail: 'Invoices, payments and refund requests.' },
    { key: 'legal', title: 'Legal', detail: 'Contract reviews and terms of service.' },
    { key: 'privacy', title: 'Privacy', detail: 'Questions or requests about your data.' },
  ] as const,
}

export const startPage = {
  seo: {
    title: 'Start a project with YBX Labs',
    description: 'Tell YBX Labs what you want to build or which product you want to explore. Send a project brief and hear back within 24 hours on business days.',
  } satisfies Seo,
  label: 'Project inquiries',
  title: 'Tell us about your project.',
  lead: 'You don’t need a specification to start. Tell us who you’re building for, what you already have, and the decision you need help making.',
  contextTitle: 'A useful place to start',
  context: 'If something is already running, describe what isn’t working today. If you’re starting from scratch, tell us what the first person to use it should be able to do.',
  formTitle: 'Your project brief',
  interestsHint: 'Choose as many as apply, or select “Not sure yet.”',
}

export const notFoundPage = {
  seo: {
    title: 'Page not found | YBX Labs',
    description: 'This address does not match a page on the YBX Labs website. Go to the home page or contact the team for help.',
  } satisfies Seo,
  title: 'Page not found',
  description: 'We couldn’t find anything at this address. Check the link, or head back to the home page to find a product, service or open role.',
  action: 'Back to home',
  errorTitle: 'This page couldn’t load',
  errorDescription: 'Something went wrong while loading this page. Try again, or contact the team if the problem continues.',
}
