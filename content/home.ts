import type { Provenance, Seo } from './types'

export const provenance: Provenance = {
  status: 'mixed',
  source: 'content/services.ts, content/products.ts, content/pages/about.ts, https://sayso.ybxlabs.com/ and the pictures in content/images/',
  note:
    'The introduction and section headings are new wording. The Sayso captions restate what Sayso’s public site documents: the passport photo, the spoken “I agree”, the finger signature, the record staff open from the booking and the signed PDF sent by email. '
    + 'Both Sayso pictures are stills of the product film on that site; its people and shop are demo data, as the credit line says. '
    + 'The three commitments under “What you can expect” follow the terms and the privacy policy. The FlavorGPT annotation describes two real screens.',
}

/** The headline, in the two phrases it breaks into when there is room for both. */
const titleLines = ['We build AI platforms and blockchain systems', 'for the people who have to run them.']

export const home = {
  label: 'Engineering practice',
  title: titleLines.join(' '),
  titleLines,
  lead: 'YBX Labs is an engineering practice. We plan the architecture, write the software and hand over a system your own team can operate. We build our own products the same way. Here is one of them, from both sides of a rental counter.',
  action: 'Discuss a project',
  seo: {
    title: 'YBX Labs | AI platforms and blockchain engineering',
    description: 'YBX Labs builds AI platforms, blockchain systems and backend architecture for the teams that run them. See the work behind Sayso, FlavorGPT, FlavorAI and FlavorAI API.',
  } satisfies Seo,

  /** The featured work. The pictures and where their signatures sit come from content/images/sayso/. */
  work: {
    label: 'Selected work',
    product: 'sayso',
    title: 'A renter signs on their phone. At the counter, the agreement is already filed with the booking.',
    phone: {
      label: 'On the renter’s phone',
      text: 'Emma opens a link from the shop, photographs her passport, says “I agree” on video and signs with a finger. There is no app to install and no account to create.',
      alt: 'A phone showing Sayso’s signing step: a motorbike rental agreement, a handwritten signature reading Emma Carter, the full name written beneath it and a Sign and submit button.',
    },
    record: {
      label: 'At the counter',
      text: 'Staff open the signed record from the booking. The consent video, the passport and the signature are in one place, and the renter gets the signed PDF by email.',
      alt: 'Enlarged detail of the counter’s record for Emma Louise Carter: a still of her consent video marked “Spoken consent, 96% match, confirmed”, her passport, and the same handwritten signature.',
    },
    trace: {
      label: 'Trace the signature',
      note: 'Drawn once on the phone. Filed with the booking, beside the video and the passport.',
    },
    credit: 'Stills from the product film on sayso.ybxlabs.com. The shop and the people in it are demo data; Emma’s face and voice were made by a computer.',
    more: 'How Sayso works',
    site: 'Visit Sayso',
  },

  services: {
    title: 'Where we are brought in',
    lead: 'Most projects start with one of four situations. Each has a page that begins with the problem as your team would describe it, then the engineering decision, where it stops helping and what you take over.',
  },
  products: {
    title: 'Our products',
    lead: 'Four products, four different questions: which model handles a request, where an API runs, who controls a workspace and how an agreement gets signed. Two are public; two are available on request.',
  },
  next: {
    title: 'Tell us what you are working on.',
    lead: 'A short brief is enough to start: what exists, what needs to change and who will run it.',
    expectTitle: 'What you can expect',
    expect: [
      { text: 'A reference number as soon as you send the brief, and a reply from a person within 24 hours on business days.' },
      { text: 'A statement of work that sets out the deliverables, the schedule and any service commitments.', link: 'Scope of services', href: '/terms-conditions#2-scope-of-services' },
      { text: 'Ownership of the custom deliverables named in your agreement, on full payment.', link: 'Intellectual property terms', href: '/terms-conditions#3-intellectual-property-rights' },
      { text: 'Your data stays yours. We don’t sell it, and we don’t use private enterprise data to train public models.', link: 'How we use your information', href: '/privacy-policy#3-how-we-use-your-information' },
    ],
  },
}

/** The annotated FlavorGPT screens on the FlavorGPT page. */
export const workspaceNote = {
  question: 'Who controls which models are available?',
  answer: 'The workspace user picks a model for a conversation. An administrator decides which models are enabled and which tier can use them. The list on the right of the composer starts here, in the model catalog.',
  workspaceAlt: 'FlavorGPT chat composer with the Deepseek R1 model selector beside the microphone.',
  adminAlt: 'FlavorGPT model catalog showing model names with provider, active status and tier columns.',
}
