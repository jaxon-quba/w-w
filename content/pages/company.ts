import type { Provenance, Seo } from '../types'

export const provenance: Provenance = {
  status: 'new',
  source: 'https://ybxlabs.com/careers, /contact-us',
  note: 'The few lines on the Careers, Contact, Start and "not found" pages. New wording; the reply time and the working model are carried from the previous site.',
}

/** The lines on the smaller pages. Each asks its question and answers it. */
export const careersPage = {
  seo: {
    title: 'Careers at YBX Labs',
    description: 'Open roles at YBX Labs. Remote-first, with open-source work as part of the job.',
  } satisfies Seo,
  label: 'Careers',
  ask: 'Are you hiring?',
  because: 'Remote-first, with open-source work as part of the job.',
  /** How to apply, in three steps. */
  steps: [
    'Record a short video about yourself, under three minutes.',
    'Have your LinkedIn and X profiles ready. GitHub and a resume are welcome.',
    'Send them with the form on the role\'s page.',
  ],
  open: 'No role that fits? Write to us anyway.',
}

export const contactPage = {
  seo: {
    title: 'Contact YBX Labs',
    description: 'Talk to YBX Labs by email, on Telegram or through a short form. A person replies within 24 hours on business days.',
  } satisfies Seo,
  label: 'Contact',
  ask: 'Can I talk to a person?',
  because: 'Write to us. A person replies within 24 hours on business days.',
}

export const startPage = {
  seo: {
    title: 'Start a project with YBX Labs',
    description: 'Tell YBX Labs what you need on one sheet. A person replies within 24 hours on business days.',
  } satisfies Seo,
}

export const notFoundPage = {
  title: 'Page not found',
  because: 'This page does not exist. Almost everything else here is a yes.',
  action: 'Back to the start',
  /** For errors other than a missing page. */
  broken: 'Something went wrong on our side. Try again in a moment.',
}
