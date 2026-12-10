// Public promises, independent of the content registry: dropping an offering
// from both the page generator and its data must not silently drop its tests.
export const products = [
  { slug: 'flavorai', name: 'FlavorAI', publicUrl: null, exhibit: 'trace', topics: [/rout(?:e|es|ing)/i, /cross-verification/i] },
  { slug: 'flavorai-api', name: 'FlavorAI API', publicUrl: null, exhibit: 'request', topics: [/OpenAI-compatible/i, /self-host/i] },
  { slug: 'flavorgpt', name: 'FlavorGPT', publicUrl: 'https://flavor-ai.tech/', exhibit: 'workspace', topics: [/model selector/i, /administrator/i] },
  { slug: 'sayso', name: 'Sayso', publicUrl: 'https://sayso.ybxlabs.com/', exhibit: 'stills', topics: [/passport/i, /consent/i, /signed PDF/i, /eIDAS/] },
] as const

export const services = [
  { slug: 'ai-ml', example: 'source-check', topics: [/retriev/i, /agents?/i, /evidence/i] },
  { slug: 'web3', example: 'settlement', topics: [/smart contracts?/i, /audit/i, /settle(?:ment|d)/i] },
  { slug: 'architectural-planning', example: 'queue', topics: [/concurren/i, /queue/i, /retry/i] },
  { slug: 'open-source', example: 'patch', topics: [/license/i, /upstream/i, /patch/i] },
] as const

export const productPaths = products.map(({ slug }) => `/products/${slug}`)
export const servicePaths = services.map(({ slug }) => `/services/${slug}`)
