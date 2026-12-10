import type { Provenance } from './types'

export const provenance: Provenance = {
  status: 'mixed',
  source: 'https://ybxlabs.com, https://flavor-ai.tech, https://sayso.ybxlabs.com',
  note:
    'Data for the interactive product scenes. The FlavorGPT screenshots are real. The router and verification scenes are simulations and say so on the page: '
    + 'provider and model names come from the product sites, while the relative strengths that decide a route, the latency shown and the answers are illustrative. The Sayso story (Linh and Emma) is the made-up example from the Sayso site.',
}

/* FlavorAI API: the model router ------------------------------------------- */

export interface RouterModel {
  id: string
  provider: string
  /** Relative strengths from 1 to 5, used only to decide the simulated route. */
  quality: number
  speed: number
  economy: number
}

export const routerModels: RouterModel[] = [
  { id: 'claude-opus-4.7', provider: 'Anthropic', quality: 5, speed: 2, economy: 1 },
  { id: 'gpt-5.5', provider: 'OpenAI', quality: 5, speed: 3, economy: 2 },
  { id: 'gemini-pro', provider: 'Google', quality: 4, speed: 4, economy: 3 },
  { id: 'kimi-k-4.7', provider: 'OpenRouter', quality: 4, speed: 3, economy: 4 },
  { id: 'deepseek-r1', provider: 'AWS Bedrock', quality: 4, speed: 2, economy: 5 },
  { id: 'llama-3', provider: 'Azure AI', quality: 3, speed: 5, economy: 5 },
  { id: 'mistral', provider: 'AWS Bedrock', quality: 3, speed: 5, economy: 4 },
  { id: 'minimax-m2', provider: 'OpenRouter', quality: 3, speed: 4, economy: 5 },
]

export interface RouterTask {
  id: string
  label: string
  prompt: string
  /** What the route should favor for this kind of work. */
  weights: { quality: number, speed: number, economy: number }
  reason: string
}

export const routerTasks: RouterTask[] = [
  {
    id: 'contract',
    label: 'Review a contract',
    prompt: 'List every clause in this supply agreement that shifts liability to us.',
    weights: { quality: 3, speed: 0.5, economy: 0.5 },
    reason: 'Complex reasoning: routed for quality.',
  },
  {
    id: 'support',
    label: 'Answer a customer',
    prompt: 'Where is my order #48213? Reply in two sentences.',
    weights: { quality: 0.5, speed: 3, economy: 1 },
    reason: 'A person is waiting: routed for latency.',
  },
  {
    id: 'batch',
    label: 'Tag 10,000 tickets',
    prompt: 'Classify each ticket as billing, bug, feature or other.',
    weights: { quality: 1.5, speed: 0.2, economy: 3 },
    reason: 'High volume, simple task: routed for cost.',
  },
]

/* FlavorAI: cross-verification -------------------------------------------- */

export const verifyCase = {
  question: 'What is the notice period in clause 14.2 of the attached supply agreement?',
  answers: [
    { model: 'Model A', text: '60 days\' written notice.', agrees: true },
    { model: 'Model B', text: 'Sixty days, in writing.', agrees: true },
    { model: 'Model C', text: '90 days\' written notice.', agrees: false },
  ],
  verdict: '60 days\' written notice',
  note: '2 of 3 models agree. The dissenting answer is held back and logged for review.',
}

/* FlavorGPT: the workspace ------------------------------------------------- */

export interface WorkspaceShot {
  id: string
  label: string
  caption: string
  /** A full-screen screenshot, or a side panel that slides over the chat. */
  kind: 'screen' | 'panel'
  image: string
  alt: string
}

export const workspaceShots: WorkspaceShot[] = [
  {
    id: 'chat',
    label: 'Chat',
    caption: 'One prompt box, any model. Reasoning mode, search, voice and files sit beside it.',
    kind: 'screen',
    image: 'flavorgpt/chat',
    alt: 'FlavorGPT start screen: a chat history sidebar on the left and a prompt box in the center with a model selector set to Deepseek R1.',
  },
  {
    id: 'mcp',
    label: 'MCP tools',
    caption: 'Connect an MCP server from a catalog of ready templates, such as GitHub and Notion.',
    kind: 'panel',
    image: 'flavorgpt/panel-mcp',
    alt: 'FlavorGPT "Create Tool" panel with MCP Server selected and a system catalog listing GitHub and Notion templates.',
  },
  {
    id: 'openapi',
    label: 'API tools',
    caption: 'Turn any API with an OpenAPI schema into a tool the model can call.',
    kind: 'panel',
    image: 'flavorgpt/panel-openapi',
    alt: 'FlavorGPT "Create Tool" panel with OpenAPI Tool selected: name, description, base URL, custom headers and schema fields.',
  },
  {
    id: 'knowledge',
    label: 'Knowledge',
    caption: 'Build a knowledge base from files, URLs and notes. FlavorGPT fetches and indexes each page.',
    kind: 'panel',
    image: 'flavorgpt/panel-knowledge',
    alt: 'FlavorGPT "Create Knowledge base" panel with fields for indexed files, file upload, URL sources and notes.',
  },
  {
    id: 'model',
    label: 'Your models',
    caption: 'Add a custom model from any OpenAI SDK-compatible endpoint and test the connection.',
    kind: 'panel',
    image: 'flavorgpt/panel-model',
    alt: 'FlavorGPT "Create Model" panel: name, model ID, endpoint URL, API key, API type and maximum context length.',
  },
  {
    id: 'assistant',
    label: 'Assistants',
    caption: 'Package a model, a prompt, files and conversation starters as an assistant your team can share.',
    kind: 'panel',
    image: 'flavorgpt/panel-assistant',
    alt: 'FlavorGPT "Create Assistant" panel: name, description, icon, model, prompt, knowledge bases, conversation starters and permissions.',
  },
  {
    id: 'admin',
    label: 'Admin',
    caption: 'Hundreds of models in one admin view, with safety limits for tool workflows.',
    kind: 'screen',
    image: 'flavorgpt/admin-models',
    alt: 'FlavorGPT admin Models page showing 582 models in total with 167 enabled, tool workflow safety limits and a list of Anthropic models.',
  },
  {
    id: 'brand',
    label: 'White label',
    caption: 'Set the brand name, logo, website and login behavior, and ship it as your own product.',
    kind: 'screen',
    image: 'flavorgpt/white-label',
    alt: 'FlavorGPT admin "Customize White Label" page with brand identity fields, login redirect behavior and logo and favicon uploads.',
  },
]

/* Sayso: one agreement, acted out ----------------------------------------- */

export const saysoStory = {
  disclosure: 'Linh and Emma are made up, as on the Sayso site.',
  shop: 'Lotus Trail',
  staff: 'Linh',
  customer: 'Emma Louise Carter',
  customerCountry: 'United Kingdom',
  vehicle: 'Honda XR 150',
  period: '20 Nov 09:00 to 23 Nov 18:00',
  sentence: 'My name is Emma Louise Carter. I have read this agreement and I agree to all its terms.',
  consent: 'Spoken consent: confirmed (96% match)',
  invoice: 'INV-2026-0042',
  steps: [
    { id: 'send', label: 'Send', caption: 'Linh picks the motorbike, types the price and sends a link.' },
    { id: 'scan', label: 'Scan', caption: 'Emma photographs her passport, and her details fill themselves in.' },
    { id: 'say', label: 'Say', caption: 'She says one sentence on video: her face, her voice, her words.' },
    { id: 'sign', label: 'Sign', caption: 'She signs with her finger, and the agreement is sealed. Try it: draw on the phone.' },
    { id: 'done', label: 'Done', caption: 'It is on the board already. Linh plays the video and takes the money.' },
  ],
  leftBehind: [
    'Agreement sealed as a PDF',
    'Booking on today\'s board',
    'Invoice INV-2026-0042',
    'Alert in Telegram',
    'Copy emailed to Emma',
    'Return reminder set',
  ],
}
