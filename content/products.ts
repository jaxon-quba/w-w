import type { Product, Provenance } from './types'

export const provenance: Provenance = {
  status: 'mixed',
  source: 'https://ybxlabs.com, https://flavor-ai.tech, https://sayso.ybxlabs.com',
  note:
    'Features, steps, prices and questions are carried from the previous site and from each product\'s own site. Headlines and connecting sentences are new wording. '
    + 'Two claims of the previous site were left out because they could not be checked: "billions of requests per second" and "50% less price". Put them back only with evidence. '
    + 'Sayso prices are copied from sayso.ybxlabs.com as of 9 December 2026; that site stays the source of truth.',
}

export const products: Product[] = [
  {
    slug: 'flavorai',
    name: 'FlavorAI',
    kicker: 'Enterprise AI operating layer',
    headline: 'Many models. _One_ answer you can stand behind.',
    summary:
      'An AI operating layer that routes, cross-verifies and orchestrates workflows across multiple foundation models for reliable enterprise outputs.',
    lead:
      'FlavorAI is our flagship AI orchestration platform, built entirely in-house on the FlavorGPT architecture. It sits between your enterprise applications and the world\'s most powerful language models. When a single model isn\'t enough, FlavorAI routes, manages and verifies your AI workloads.',
    scene: 'verify',
    actions: [
      { label: 'Request a walkthrough', brief: { type: 'product', product: 'flavorai', interests: ['flavorai'] } },
      { label: 'See the API', href: '/products/flavorai-api' },
    ],
    facts: [
      { value: 'In-house', label: 'Designed and built entirely by YBX Labs' },
      { value: 'Cross-verified', label: 'Models check each other before an answer leaves' },
      { value: 'Isolated', label: 'Your context is kept away from public models' },
    ],
    featuresTitle: 'Orchestration, verification and _control_.',
    features: [
      {
        title: 'Multi-model orchestration',
        body: 'Stop relying on a single provider. FlavorAI routes requests across platforms like AWS Bedrock, Azure AI and OpenAI based on task complexity, cost and latency requirements.',
        icon: 'ph:arrows-merge',
      },
      {
        title: 'Automated cross-verification',
        body: 'Ensure factual accuracy and reduce hallucinations. FlavorAI can pit models against one another to cross-verify outputs before they ever reach your end users or internal databases.',
        icon: 'ph:seal-check',
      },
      {
        title: 'Deep telemetry and prompt management',
        body: 'Track exactly how your models are performing: granular telemetry on prompt effectiveness, token usage and latency, so you can optimise your AI operations in real time.',
        icon: 'ph:chart-line-up',
      },
      {
        title: 'Enterprise security and isolation',
        body: 'Your data stays yours. FlavorAI parses your proprietary context and RAG pipelines without leaking sensitive information to public models.',
        icon: 'ph:lock-key',
      },
    ],
    steps: {
      title: 'What happens to _one_ request.',
      items: [
        { title: 'It arrives', body: 'Your application sends a request to FlavorAI in place of a single model provider.' },
        { title: 'It is routed', body: 'FlavorAI chooses the models for the job by task complexity, cost and latency requirements.' },
        { title: 'It is cross-checked', body: 'Outputs are verified against each other. Disagreement is caught before it reaches a user or a database.' },
        { title: 'It is recorded', body: 'Prompt, tokens and latency are logged, so you can see what worked and tune what did not.' },
      ],
    },
    faq: [
      {
        q: 'Which providers can FlavorAI route across?',
        a: 'Platforms like AWS Bedrock, Azure AI and OpenAI. Routing follows task complexity, cost and latency requirements.',
      },
      {
        q: 'Is our data used to train models?',
        a: 'No. We do not use private enterprise client data to train public foundational models. See the [privacy policy](/privacy-policy).',
      },
      {
        q: 'How is FlavorAI licensed?',
        a: 'Per deployment. Deliverables, timelines and service levels are set out in a Statement of Work or Enterprise Agreement. [Tell us what you need](/start) and we will scope it.',
      },
    ],
    related: ['ai-ml', 'architectural-planning', 'consulting'],
    seo: {
      title: 'FlavorAI: the enterprise AI operating layer',
      description:
        'FlavorAI routes, cross-verifies and orchestrates AI workloads across multiple foundation models, with telemetry and data isolation built in. By YBX Labs.',
    },
    provenance,
  },

  {
    slug: 'flavorai-api',
    name: 'FlavorAI API',
    kicker: 'AI asset management',
    headline: '200+ models behind _one_ endpoint.',
    summary:
      'Manage your AI APIs and assets within one centralised infrastructure, and reach every model through a single OpenAI-compatible API endpoint.',
    lead:
      'FlavorAI API consolidates all your AI assets into one secure infrastructure with a unified API endpoint. Connect the providers you already use, set the rules in a GUI, and call everything in the OpenAI API format. It suits enterprises scaling AI-driven products or automating workflows.',
    scene: 'router',
    actions: [
      { label: 'Request access', brief: { type: 'product', product: 'flavorai-api', interests: ['flavorai-api'] } },
      { label: 'How FlavorAI verifies', href: '/products/flavorai' },
    ],
    facts: [
      { value: '200+', label: 'AI models reachable through one API' },
      { value: '1', label: 'Endpoint, in the OpenAI API format' },
      { value: 'Self-hosted', label: 'Runs on your servers under an enterprise licence' },
    ],
    featuresTitle: 'Every model you pay for, in _one_ place.',
    features: [
      {
        title: 'One endpoint, OpenAI-compatible',
        body: 'Your API follows the unified OpenAI API structure, so existing SDKs and tools keep working. You start using it without writing a single piece of integration code.',
        icon: 'ph:plugs-connected',
      },
      {
        title: 'Bring your own providers',
        body: 'Connect your external AI providers and APIs: OpenAI, AWS Bedrock, Claude, OpenRouter and more.',
        icon: 'ph:stack',
      },
      {
        title: 'Hosted on your server',
        body: 'Use our infrastructure with enterprise licensing and host it yourself. Requests travel through systems you control.',
        icon: 'ph:hard-drives',
      },
      {
        title: 'Configured in a GUI',
        body: 'Customise the platform, internal users, API behaviour and more from an interface, not from config files.',
        icon: 'ph:sliders-horizontal',
      },
      {
        title: 'Keys and usage in one view',
        body: 'Manage your AI ecosystem, monitor usage telemetry and control API keys from a single command centre.',
        icon: 'ph:key',
      },
      {
        title: 'Private by design',
        body: 'One API, 200+ models, and your prompts stay inside the infrastructure and provider accounts you chose.',
        icon: 'ph:eye-slash',
      },
    ],
    steps: {
      title: 'Live in _three_ steps.',
      items: [
        { title: 'Connect', body: 'Add your external AI providers and APIs, such as OpenAI, AWS Bedrock, Claude and OpenRouter.' },
        { title: 'Customise', body: 'Set up the platform, internal users and API behaviour through the GUI.' },
        { title: 'Call', body: 'Create your API and start using it with the unified OpenAI API structure.' },
      ],
    },
    faq: [
      {
        q: 'Do we have to change our code?',
        a: 'Not beyond the base URL and key. The API uses the OpenAI API structure, so clients written for it keep working.',
      },
      {
        q: 'Where does it run?',
        a: 'On your server. FlavorAI API is licensed to enterprises for self-hosting.',
      },
      {
        q: 'Which models are available?',
        a: 'The ones your connected providers offer. More than 200 models can be reached through the single endpoint.',
      },
    ],
    related: ['ai-ml', 'architectural-planning', 'development'],
    seo: {
      title: 'FlavorAI API: 200+ AI models behind one OpenAI-compatible endpoint',
      description:
        'FlavorAI API puts your AI providers behind a single OpenAI-compatible endpoint that you host yourself. Connect OpenAI, AWS Bedrock, Claude, OpenRouter and more.',
    },
    provenance,
  },

  {
    slug: 'flavorgpt',
    name: 'FlavorGPT',
    kicker: 'AI workspace',
    headline: 'AI that works with your _tools_, not just your prompts.',
    summary:
      'FlavorGPT connects to your databases, APIs and files, then deploys autonomous agents that reason, code and ship while you focus on the decisions that matter.',
    lead:
      'Agents, multi-model chat, MCP tools and fingerprint privacy in one workspace. Use it as it is, or ship it to your own customers under your brand.',
    url: 'https://flavor-ai.tech/',
    scene: 'workspace',
    actions: [
      { label: 'Try FlavorGPT', href: 'https://flavor-ai.tech/', external: true },
      { label: 'White-label it', brief: { type: 'product', product: 'flavorgpt', interests: ['flavorgpt'] } },
    ],
    facts: [
      { value: '100+', label: 'LLMs in one workspace' },
      { value: '6', label: 'Models can answer one message' },
      { value: '32-char', label: 'Fingerprint sign-in, no email needed' },
      { value: '1 click', label: 'To deploy code to a public URL' },
    ],
    featuresTitle: 'Everything in _one_ workspace.',
    features: [
      {
        title: 'Multiple LLMs',
        body: 'Featuring 100+ LLMs, including Claude Opus 4.7, GPT 5.5, Kimi K-4.7, MiniMax M2 and more.',
        icon: 'ph:stack',
      },
      {
        title: 'Autonomous agents',
        body: 'Deploy intelligent agents that autonomously execute complex workflows, reason through multi-step problems and deliver finished results.',
        icon: 'ph:robot',
      },
      {
        title: 'Multi-model orchestration',
        body: 'Route requests and chat across leading foundation models like Claude, OpenAI and Gemini from a single, unified interface.',
        icon: 'ph:arrows-merge',
      },
      {
        title: 'MCP and tool integration',
        body: 'Connect your AI directly to your existing databases, APIs and enterprise toolstack so it can take real action.',
        icon: 'ph:plugs-connected',
      },
      {
        title: 'Live data retrieval (RAG)',
        body: 'Ground your AI\'s outputs in your actual company data, so it operates intelligently on your private knowledge base.',
        icon: 'ph:database',
      },
      {
        title: 'Custom model training',
        body: 'Fine-tune and train dedicated models exclusively on your proprietary enterprise data for highly specialised tasks.',
        icon: 'ph:brain',
      },
      {
        title: 'Integrated code deployment',
        body: 'Generate, preview and deploy functional code directly within the interface without switching contexts or tabs.',
        icon: 'ph:rocket-launch',
      },
      {
        title: 'White-label infrastructure',
        body: 'Ship our AI operating layer directly to your customers as your own fully branded product.',
        icon: 'ph:paint-brush-broad',
      },
      {
        title: 'Flexible monetisation',
        body: 'Monetise your AI deployments with built-in payment integrations for Stripe, PayPal and crypto.',
        icon: 'ph:credit-card',
      },
      {
        title: 'Enterprise security and compliance',
        body: 'Deploy across global regions with infrastructure built to meet strict SOC2, GDPR and HIPAA standards.',
        icon: 'ph:shield-check',
      },
      {
        title: 'Centralised operational dashboard',
        body: 'Manage your entire AI ecosystem, monitor usage telemetry and control API keys from a single command centre.',
        icon: 'ph:gauge',
      },
      {
        title: 'Privacy by default',
        body: 'Strictly anonymous usage options and zero-retention policies for your sensitive inputs.',
        icon: 'ph:fingerprint',
      },
    ],
    faq: [
      {
        q: 'Is there a free tier?',
        a: 'Yes. A free tier is available and no credit card is required. Current plans are on [flavor-ai.tech](https://flavor-ai.tech/).',
      },
      {
        q: 'Can we offer it to our own customers?',
        a: 'Yes. FlavorGPT can be white-labelled: brand name, logo, website and login behaviour are set in the admin panel. [Tell us about your product](/start).',
      },
      {
        q: 'Can it use a model we host ourselves?',
        a: 'Yes. A custom model can be added from any OpenAI SDK-compatible endpoint.',
      },
    ],
    related: ['ai-ml', 'development', 'open-source'],
    seo: {
      title: 'FlavorGPT: AI that works with your tools, not just your prompts',
      description:
        'FlavorGPT is an AI workspace with 100+ LLMs, autonomous agents, MCP tools, a private knowledge base and one-click code deployment. Also available white-label.',
    },
    provenance,
  },

  {
    slug: 'sayso',
    name: 'Sayso',
    kicker: 'For rental shops and tour desks',
    headline: 'Rental agreements, signed on your customer\'s _own phone_.',
    summary:
      'Sayso replaces the paper rental agreement. Your customer photographs their passport, says one sentence aloud on video and signs with a finger, in about three minutes. The signed agreement is already the booking and the invoice.',
    lead:
      'They photograph their passport, say "I agree" on video and sign with a finger. Three minutes, no app. Sayso was built with a rental and tour company in northern Vietnam, where it runs the counter every day.',
    url: 'https://sayso.ybxlabs.com/',
    scene: 'sayso',
    actions: [
      { label: 'Start Sayso free', href: 'https://sayso.ybxlabs.com/signup', external: true },
      { label: 'Sign a demo agreement', href: 'https://sayso.ybxlabs.com/start?demo=1', external: true },
    ],
    facts: [
      { value: '3 min', label: 'From link to signed agreement' },
      { value: 'No app', label: 'A phone with a camera and a browser' },
      { value: '3', label: 'Languages for customers: English, Vietnamese, Chinese' },
      { value: '14 days', label: 'Free, with no card' },
    ],
    featuresTitle: 'What _one_ signature leaves behind.',
    features: [
      {
        title: 'The agreement, sealed',
        body: 'A PDF with the passport details, what the customer said and their signature, under one fingerprint.',
        icon: 'ph:seal-check',
      },
      {
        title: 'A booking on today\'s board',
        body: 'Which vehicle the customer has, and when it is due back.',
        icon: 'ph:calendar-check',
      },
      {
        title: 'A numbered invoice',
        body: 'Written by itself. The receipt follows the payment.',
        icon: 'ph:receipt',
      },
      {
        title: 'An alert in your chat',
        body: 'Telegram or Zalo, with one link to the documents and the video.',
        icon: 'ph:chat-circle-dots',
      },
      {
        title: 'The customer\'s copy, by email',
        body: 'The signed PDF goes out without anybody pressing send.',
        icon: 'ph:envelope-simple',
      },
      {
        title: 'A reminder when it is due back',
        body: 'In your chat on the day, and again while it is still out.',
        icon: 'ph:bell-ringing',
      },
      {
        title: 'A line in the month\'s books',
        body: 'What the rental earned, beside what the month cost.',
        icon: 'ph:chart-line-up',
      },
    ],
    steps: {
      title: 'Send. Scan. Say. Sign. _Done._',
      items: [
        { title: 'Send', body: 'Staff pick the vehicle, type the price and send a link on WhatsApp or Zalo, or show a code at the counter.' },
        { title: 'Scan', body: 'The customer photographs their passport and their details fill themselves in.' },
        { title: 'Say', body: 'They read one sentence aloud on video: their face, their voice, their words.' },
        { title: 'Sign', body: 'They sign with a finger, and the agreement is sealed under a fingerprint.' },
        { title: 'Done', body: 'It is on the board already. Staff play the video and take the money.' },
      ],
    },
    extras: {
      title: 'After the signature, it runs the _desk_.',
      intro: 'Use the agreements alone, or switch on the rest.',
      items: [
        { title: 'Agreements', body: 'Passport photo, "I agree" on video, signature, sealed PDF.', icon: 'ph:signature' },
        { title: 'Bookings and fleet', body: 'Who is out, what is free, who is due back.', icon: 'ph:steering-wheel' },
        { title: 'Money', body: 'Invoices, receipts, costs, profit by month.', icon: 'ph:coins' },
        { title: 'Messages', body: 'WhatsApp, Zalo, Telegram and email, from your own accounts.', icon: 'ph:chats-circle' },
        { title: 'AI assistants', body: 'Claude or ChatGPT do desk work, with a key you control.', icon: 'ph:robot' },
        { title: 'Website and prices', body: 'One price list for your website and your agreements.', icon: 'ph:globe-simple' },
      ],
    },
    pricing: {
      title: 'Priced by the size of your _fleet_.',
      intro: 'Count your vehicles. That is your plan. Staff accounts are never counted.',
      plans: [
        { name: 'Starter', price: '$18', period: 'a month', detail: 'Up to 10 vehicles' },
        { name: 'Business', price: '$48', period: 'a month', detail: 'Up to 40 vehicles' },
        { name: 'Fleet', price: '$120', period: 'a month', detail: 'Up to 150 vehicles' },
        { name: 'Enterprise', price: 'Talk to us', detail: 'More vehicles, or several branches' },
      ],
      note: 'Every plan runs the whole desk. The first 14 days are free, with no card.',
      href: 'https://sayso.ybxlabs.com/pricing',
    },
    faq: [
      {
        q: 'Does a spoken "I agree" hold up?',
        a: 'It is strong evidence that the customer knew what they agreed to: a video of them saying it, beside their ID, their signature and a timestamped record. Laws differ from country to country, so have your terms read by a lawyer. The wording of your agreement is yours; Sayso keeps the evidence.',
      },
      {
        q: 'What does the customer need?',
        a: 'A phone with a camera and a browser. No app and no account. They get a link on WhatsApp or Zalo, or scan a code at your counter.',
      },
      {
        q: 'What if their accent is strong?',
        a: 'The check forgives pronunciation and is strict about meaning: a clear "I agree", and no "not". After three tries the customer carries on anyway, and the recording comes to you to decide.',
      },
      {
        q: 'Which languages?',
        a: 'Customers read, speak and sign in English, Vietnamese or Chinese. The admin panel is in English or Vietnamese.',
      },
      {
        q: 'Where is our data kept?',
        a: 'In a site of your own, with its own database and file storage on Cloudflare\'s network, shared with no other company. ID photos and videos are deleted after the time you choose. The signed PDF stays.',
      },
    ],
    related: ['development', 'ai-ml', 'architectural-planning'],
    seo: {
      title: 'Sayso: rental agreements signed on the customer\'s own phone',
      description:
        'Sayso replaces the paper rental agreement. Customers photograph their passport, say "I agree" on video and sign with a finger in about three minutes. By YBX Labs.',
    },
    provenance,
  },
]
