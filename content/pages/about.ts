import type { Provenance, Seo } from '../types'

export const provenance: Provenance = {
  status: 'mixed',
  source: 'https://ybxlabs.com/about-us, /products, /terms-conditions, /privacy-policy',
  note: 'New editorial copy based on the company’s published work. The descriptions of ownership, licensing and client data follow the terms and privacy policy.',
}

export const aboutPage = {
  seo: {
    title: 'About YBX Labs',
    description: 'Meet the remote-first engineering team behind FlavorAI and Sayso. Learn what YBX Labs builds with clients and how we handle ownership and data.',
  } satisfies Seo,

  label: 'About YBX Labs',
  title: 'The engineers behind the products.',
  lead: 'We build software for other teams and run products of our own. The people who decide how a request moves through FlavorAI bring that same experience to a client’s backend.',

  workTitle: 'Two examples from our own work',
  work: [
    {
      name: 'FlavorAI API',
      description: 'A team can switch AI providers without rewriting every application. The API speaks the OpenAI format and runs on the team’s own servers.',
      href: '/products/flavorai-api',
    },
    {
      name: 'Sayso',
      description: 'At a rental counter, a signature alone doesn’t identify the customer. Sayso collects a passport photo, a short video and a signature on the customer’s phone and keeps them with the agreement.',
      href: '/products/sayso',
    },
  ],

  practiceTitle: 'Working with us',
  practiceLead: 'Our client work spans AI and machine learning, Web3, backend architecture and open-source software. A project can start with one decision: which model to use, what to keep on your servers, or how to make an existing service handle more traffic.',
  terms: [
    {
      title: 'Agree on the work',
      description: 'For custom work, a statement of work or enterprise agreement sets out the deliverables, schedule and any service commitments.',
      link: 'Scope of services',
      href: '/terms-conditions#2-scope-of-services',
    },
    {
      title: 'Know what you own',
      description: 'On full payment, you own the custom deliverables named in your agreement. We retain our existing products and frameworks; your license describes how you can use them.',
      link: 'Intellectual property terms',
      href: '/terms-conditions#3-intellectual-property-rights',
    },
    {
      title: 'Keep control of your data',
      description: 'You own the data you bring to a project. We don’t sell personal or enterprise data, and we don’t use private enterprise data to train public models.',
      link: 'How we use your information',
      href: '/privacy-policy#3-how-we-use-your-information',
    },
  ],
}

export { aboutPage as about }
