import type { Product } from './product-types'
import type { Provenance } from './types'

const flavorGptSite = 'https://flavor-ai.tech/'
const saysoSite = 'https://sayso.ybxlabs.com/'

export const provenance: Provenance = {
  status: 'mixed',
  source: `https://ybxlabs.com/services/flavorai, https://ybxlabs.com/services/flavorai-api, ${flavorGptSite}, ${saysoSite}`,
  note:
    'Checked December 10, 2026. YBX’s FlavorAI description documents routing criteria, cross-verification and telemetry; its API description documents self-hosting, provider connections and the OpenAI request format. '
    + 'The decision trace and the request are illustrative examples, not production records, and are labeled so on the page. FlavorGPT’s public site describes chat and tools; the user, model administration and white-label controls are visible in the three screenshots listed in content/images/sources.json. '
    + 'Sayso’s public site documents the signing sequence, the signed PDF, the counter record, the limits listed under “Its limits” (its agreements page, “What it does not do”) and how it is built (its about and security pages). '
    + 'The four Sayso pictures are stills of the product film on that site; the people and the shop in them are Sayso’s demo data. '
    + 'Each page opens with the situation the product answers; those sentences are new wording, not customer quotes.',
}

export const products: Product[] = [
  {
    slug: 'flavorai',
    name: 'FlavorAI',
    kind: 'AI operating layer',
    summary: 'An AI operating layer that routes requests across models and checks their answers.',
    situation: 'One model answers every request, whatever the task, and nothing checks the answer before it goes out.',
    lead: 'FlavorAI sits between an application and its models. It can select a model for a task, then ask another model to check the draft before returning an answer.',
    sections: [
      {
        label: 'Routing',
        heading: 'Choosing the route',
        paragraphs: [
          'Extracting one field from a short note is different from comparing several long documents. FlavorAI routes a request according to the task, the cost of running it and how long the application can wait. At this point no answer exists; the decision is where to send the work.',
        ],
      },
      {
        label: 'Verification',
        heading: 'Checking the draft',
        paragraphs: [
          'Cross-verification begins with a draft. In the illustrated dispatch note, Monday appears in the source but describes packing, not collection. A second model can check the draft against the sentence about collection. Comparing the answers alone would miss the mistake if both models picked Monday.',
        ],
        example: true,
      },
      {
        label: 'Measurement',
        heading: 'Comparing two runs',
        paragraphs: [
          'FlavorAI reports token use and latency. To compare two routes, keep the prompt and passage the same and read those measurements alongside the checked answer. A shorter response time is useful only if the answer still identifies the day the application needs.',
        ],
      },
      {
        label: 'Its limits',
        heading: 'A second model is a check, not a guarantee',
        paragraphs: [
          'A check reads the draft against the source; it does not make an answer true. Two models can agree on a claim the source does not support, which is why the check goes back to the passage and not only to the other answer. The application still decides what happens to a draft that fails: hold it for a person, or ask again.',
        ],
      },
    ],
    exhibit: {
      kind: 'trace',
      label: 'Illustrative decision trace',
      title: 'Extract the collection day',
      passage: 'Packing starts on Monday. Collection is on Tuesday.',
      steps: [
        { label: 'Route', detail: 'Select a model suited to extracting one field from a short passage.' },
        { label: 'Draft', detail: 'The first model returns “Monday.”' },
        { label: 'Check', detail: 'A second model finds “Collection is on Tuesday.” Monday refers to packing.' },
        { label: 'Decision', detail: 'Hold the draft for review. Tuesday is the day the source supports.' },
      ],
      caption: 'An invented dispatch note and one possible review decision, not a live model run.',
    },
    actions: [
      { label: 'Request a walkthrough', href: '/start?interest=flavorai' },
      { label: 'See the API', href: '/products/flavorai-api' },
    ],
    seo: {
      title: 'FlavorAI: model routing and answer checks',
      description: 'See how FlavorAI routes an application’s request and checks a model’s answer, with an illustrative decision trace. Available on request from YBX Labs.',
    },
  },
  {
    slug: 'flavorai-api',
    name: 'FlavorAI API',
    kind: 'Self-hosted AI gateway',
    summary: 'A self-hosted, OpenAI-compatible endpoint for the model providers a team connects.',
    situation: 'Every application talks to its own AI provider, and changing one means rewriting them all.',
    lead: 'Run one endpoint on infrastructure you control. Applications send it requests in the OpenAI format; the gateway connects those requests to the model providers you configure.',
    sections: [
      {
        label: 'For the operator',
        heading: 'On the server',
        paragraphs: [
          'The team operating FlavorAI API installs the gateway and connects its chosen providers. An administrator configures internal users and the behavior of the API through a management interface.',
        ],
      },
      {
        label: 'For the developer',
        heading: 'In the application',
        paragraphs: [
          'Point an OpenAI-compatible client at the base URL of your installation. Use the access details supplied by its operator and choose a model identifier that the installation exposes. The application can then send a chat request with the usual messages array: a role and the text of the message.',
          'The example asks for a list of words in alphabetical order. To try the same task with a different configured model, change the identifier and keep the message. There is no need to change the application’s base URL.',
        ],
        example: true,
      },
      {
        label: 'Its limits',
        heading: 'The compatibility boundary',
        paragraphs: [
          'A shared request format does not give every model the same capabilities. If an application needs a particular input type or response option, check that the selected model supports it. The gateway supplies the interface; the model still determines what it can process.',
          'Self-hosting describes the gateway. When it calls an external provider, that provider still runs the model.',
        ],
      },
    ],
    exhibit: {
      kind: 'request',
      label: 'Illustrative request',
      title: 'A chat completion',
      endpoint: 'POST /v1/chat/completions',
      body: `{
  "model": "<configured-model>",
  "messages": [
    {
      "role": "user",
      "content": "Alphabetize: pear, fig, plum."
    }
  ]
}`,
      caption: 'The path is relative to the host. Replace <configured-model> with an identifier from your installation.',
    },
    actions: [
      { label: 'Request access', href: '/start?interest=flavorai-api' },
      { label: 'How FlavorAI checks answers', href: '/products/flavorai' },
    ],
    seo: {
      title: 'FlavorAI API: a self-hosted model gateway',
      description: 'Connect model providers to a self-hosted, OpenAI-compatible endpoint. See the operator and application steps and a sample chat request for FlavorAI API.',
    },
  },
  {
    slug: 'flavorgpt',
    name: 'FlavorGPT',
    kind: 'AI workspace',
    summary: 'A workspace for multi-model chat and connected tools, with model and branding controls for administrators.',
    url: flavorGptSite,
    situation: 'Everyone wants a different AI model, and someone has to decide who can use which.',
    lead: 'In FlavorGPT, people choose models and use tools from a conversation. Behind the chat screen, administrators manage the model catalog and set limits on how the tools run.',
    sections: [
      {
        label: 'For the person asking',
        heading: 'In a conversation',
        paragraphs: [
          'The model selector sits beside the message box. A person can start a thread, search earlier conversations in the left-hand history, or mention multiple models in one message to compare their replies in context.',
          'A personal knowledge base supplies reference material for an answer. Tools connected through the Model Context Protocol (MCP) let an agent act on a request. For work that produces code, the workspace offers a preview before the user chooses whether to deploy it.',
        ],
        screen: { label: 'Chat', picture: 'flavorgpt/chat', alt: 'FlavorGPT chat with searchable history on the left and a model selector beside the message box.' },
      },
      {
        label: 'For the administrator',
        heading: 'Behind the model list',
        paragraphs: [
          'An administrator sees a different screen. The Models view lists providers, status and tiers, so the operator can tell which entries are active. Above the catalog are limits on tool use: the number of rounds, the total calls, the execution time and repeated patterns. Choosing which models people see is separate from bounding the work a tool can do.',
        ],
        screen: { label: 'Models', picture: 'flavorgpt/admin-models', alt: 'The Models admin screen, with tool execution limits above a catalog with status, tier and provider filters.' },
      },
      {
        label: 'For the brand',
        heading: 'Under another brand',
        paragraphs: [
          'The white-label settings cover the name, website and description shown for the workspace. An administrator can supply a logo and favicon, and choose whether a signed-out visitor arrives at the landing page or goes straight to sign-in. These are workspace settings, not choices each chat user has to make.',
        ],
        screen: { label: 'Your brand', picture: 'flavorgpt/white-label', alt: 'White-label settings for the brand name, logo, favicon and the page that signed-out visitors see.' },
      },
    ],
    exhibit: { kind: 'workspace' },
    actions: [
      { label: 'Open FlavorGPT', href: flavorGptSite, external: true },
      { label: 'Discuss white-label use', href: '/start?interest=flavorgpt' },
    ],
    seo: {
      title: 'FlavorGPT: chat and workspace administration',
      description: 'Explore FlavorGPT from both sides of the workspace: conversations, model selection and tools for users; model limits and white-label settings for administrators.',
    },
  },
  {
    slug: 'sayso',
    name: 'Sayso',
    kind: 'Agreements signed by phone',
    summary: 'A rental agreement signed on the customer’s phone, with passport details, spoken consent and a signature in one record.',
    url: saysoSite,
    situation: 'A rental desk fills in every agreement by hand while the customer waits at the counter.',
    lead: 'A rental starts at the counter, but the customer reads and signs the agreement on their own phone. Sayso keeps the passport details, recorded consent and signature tied to that rental.',
    sections: [
      {
        label: 'At the counter',
        heading: 'A link for one rental',
        paragraphs: [
          'Staff choose the vehicle and enter the rental details before sharing an agreement link. The customer can open the link in a message or scan a code at the counter. They need a phone with a camera and a browser, but no app or account.',
        ],
      },
      {
        label: 'On the phone',
        heading: 'What the customer confirms',
        paragraphs: [
          'The passport photo supplies the name and document number. The customer checks the details on screen, then reads a short statement of consent aloud on video. The recording preserves the words they spoke. Signing with a finger on the phone is a separate, final step.',
        ],
      },
      {
        label: 'After signing',
        heading: 'One record, filed with the booking',
        paragraphs: [
          'Sayso seals the text, ID photos, consent video and signature together. A fingerprint identifies that version of the record: changing one of its parts would produce a different fingerprint. The signed PDF includes a code for checking it.',
          'The customer receives their copy by email. At the counter, staff can open the agreement and its video from the booking on the rental board; they do not have to match a recording to a separate paper form.',
        ],
      },
      {
        label: 'Its limits',
        heading: 'What it records, and what it does not decide',
        paragraphs: [
          'Sayso records what was agreed, by whom and when. It does not decide whether that is enough. Its built-in terms are a starting point, not legal advice, and whether a spoken “I agree” is sufficient depends on the country and the kind of contract. It is not a qualified electronic signature under eIDAS or similar laws.',
          'It reads a passport and keeps the photo. It does not check that the passport is genuine.',
        ],
      },
      {
        label: 'How it is built',
        heading: 'A site of its own for each company',
        paragraphs: [
          'Each company gets its own database and file storage; no table is shared with another company. Sayso runs on Cloudflare Workers, keeps its records in D1 and its files in R2, and uses Workers AI to transcribe the spoken sentence. The page a customer signs on is built ahead of time, so a phone on a slow connection has something to show after one response.',
        ],
      },
    ],
    exhibit: {
      kind: 'stills',
      title: 'The last minute of a rental agreement',
      frames: [
        {
          label: 'Sign',
          who: 'Customer',
          picture: 'sayso/signing',
          caption: 'The customer signs with a finger and writes their full name.',
          alt: 'The customer’s phone at Sayso’s signing step, with a handwritten signature and the full name written beneath it.',
        },
        {
          label: 'Sealed',
          who: 'Customer',
          picture: 'sayso/sealed',
          caption: 'The agreement gets a number and a fingerprint, and the signed PDF is ready to download.',
          alt: 'The customer’s phone after signing: an agreement number, thumbnails of the passport, video and signature, a record fingerprint and a Download PDF button.',
        },
        {
          label: 'Record',
          who: 'Counter',
          picture: 'sayso/record',
          caption: 'Staff open the record from the booking: the consent video, the passport and the signature.',
          alt: 'The counter’s phone with the signed record open: a consent video marked as confirmed, the passport and the signature.',
        },
        {
          label: 'Board',
          who: 'Counter',
          picture: 'sayso/board',
          caption: 'The rental is on today’s board, under “Out now”.',
          alt: 'The counter’s phone showing today’s board, with the new rental listed first under Out now.',
        },
      ],
      credit: 'Stills from the product film on sayso.ybxlabs.com. The shop and the people in it are demo data; Emma’s face and voice were made by a computer.',
    },
    actions: [
      { label: 'Open Sayso', href: saysoSite, external: true },
      { label: 'View the signing demo', href: `${saysoSite}start?demo=1`, external: true },
    ],
    seo: {
      title: 'Sayso: rental agreements signed on a phone',
      description: 'Follow a Sayso rental agreement from the counter link through a passport check, consent on video and a phone signature to the signed PDF.',
    },
  },
]
