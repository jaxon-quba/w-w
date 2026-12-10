import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'

/**
 * The site is hosted on Cloudflare Workers, staging and production alike
 * (AGENTS.md, "Deploying"). Its forms store what they receive in a Cloudflare
 * database, so a copy built on another host would look right and lose every
 * inquiry. A build started on Vercel, where the previous site was hosted, is
 * therefore stopped here, with the reason.
 */
if (process.env.VERCEL || (process.env.NITRO_PRESET ?? '').startsWith('vercel')) {
  throw new Error(
    'This site is deployed to Cloudflare Workers, not to Vercel. Deploy it with `npm run deploy` '
    + '(AGENTS.md, "Deploying"), and disconnect this repository from the Vercel project so that it stops building there.',
  )
}

/**
 * Site environment. It decides two things at build time:
 *   - whether search engines may index the build (production only),
 *   - the name of the Cloudflare Worker (see `cloudflareName` below).
 *
 * A build is production only when it says so, with NUXT_SITE_ENV=production.
 * Anything else is treated as staging, so that a build nobody configured can
 * never be mistaken for the live site.
 */
type SiteEnv = 'production' | 'staging' | 'development'

function resolveSiteEnv(): SiteEnv {
  const explicit = process.env.NUXT_SITE_ENV
  if (explicit === 'production' || explicit === 'staging' || explicit === 'development') return explicit
  if (process.env.NODE_ENV === 'development') return 'development'
  return 'staging'
}

const siteEnv = resolveSiteEnv()

const siteUrl = (
  process.env.NUXT_SITE_URL
  || process.env.NUXT_PUBLIC_APP_URL
  || (siteEnv === 'development' ? 'http://localhost:3000' : 'https://ybxlabs.com')
).replace(/\/+$/, '')

// Every build is for Cloudflare Workers. The one exception is the plain Node
// server the browser tests run against (`npm run build:e2e`).
const nitroPreset = process.env.NITRO_PRESET || 'cloudflare_module'

// Staging and production are two separate Workers, each with its own D1
// database. Workers Builds deploys to the Worker named in wrangler.jsonc, so
// the name is only overridden for staging builds made by `npm run deploy`.
const cloudflareName = siteEnv === 'production' || process.env.WORKERS_CI ? undefined : 'ybxlabs-website-staging'

// Nuxt adds every redirect to the router, where the prerender crawler would
// find it and write a meta-refresh HTML file. A static host would then answer
// 200 with that file in place of the redirect, so redirects are never prerendered.
const redirect = (to: string, statusCode: 301 | 302 = 301) => ({
  redirect: { to, statusCode },
  prerender: false as const,
})

const securityHeaders = {
  // The value the site has always sent. Browsers that have seen it refuse plain HTTP for two years.
  'Strict-Transport-Security': 'max-age=63072000',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'SAMEORIGIN',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), browsing-topics=()',
}

/** Loaded before the rest of the server, so settings are accepted under their plain names. */
const envNamesFile = fileURLToPath(new URL('./server/boot/env-names.ts', import.meta.url))

export default defineNuxtConfig({
  compatibilityDate: '2026-12-09',

  modules: ['@nuxt/eslint', '@nuxt/scripts', '@nuxtjs/turnstile'],

  devtools: { enabled: false },
  telemetry: false,

  css: ['~/assets/css/main.css'],

  // A component's name is its file name, whatever folder it is in.
  components: [{ path: '~/components', pathPrefix: false }],

  alias: {
    '#content': fileURLToPath(new URL('./content', import.meta.url)),
  },

  vite: {
    plugins: [tailwindcss()],
  },

  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'format-detection', content: 'telephone=no' },
        { name: 'theme-color', content: '#f4f3ef' },
      ],
      script: [
        {
          // Runs before the first paint. `is-live`: the script is running, so what "arrives" may start
          // hidden. `film`: this visit gets the live world and the home page as a film (not with
          // reduced motion or data saver, not where the world cannot run, not with `?world=0`).
          // Deciding it here means nothing is shown and then withdrawn. If the app has not started
          // eight seconds later, both are taken back, and everything is simply there.
          key: 'first-paint',
          tagPosition: 'head',
          innerHTML: [
            '(function(){var c=document.documentElement.classList;c.add("is-live");',
            'try{var n=navigator.connection;',
            'if(new URLSearchParams(location.search).get("world")!=="0"',
            '&&!matchMedia("(prefers-reduced-motion: reduce)").matches',
            '&&!(n&&n.saveData===true)',
            '&&typeof Worker!=="undefined"&&typeof OffscreenCanvas!=="undefined"',
            '&&"transferControlToOffscreen" in HTMLCanvasElement.prototype)c.add("film")}catch(e){}',
            'setTimeout(function(){if(!window.__ybxStarted){c.remove("is-live");c.remove("film")}},8000)})()',
          ].join(''),
        },
      ],
      link: [
        // The one typeface every first screen needs, fetched before the stylesheet asks for it.
        { rel: 'preload', as: 'font', type: 'font/woff2', href: '/fonts/archivo-latin.woff2', crossorigin: 'anonymous' },
        { rel: 'icon', href: '/favicon.ico', sizes: '48x48' },
        { rel: 'icon', href: '/icon.svg', type: 'image/svg+xml' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
      ],
    },
    pageTransition: { name: 'page', mode: 'out-in' },
  },

  turnstile: {
    siteKey: process.env.NUXT_TURNSTILE_SITE_KEY || process.env.TURNSTILE_SITE_KEY || '',
  },

  experimental: {
    // Pages read their content from typed modules, not from fetched data, so
    // there is no payload worth a second request per page.
    payloadExtraction: false,
  },

  nitro: {
    preset: nitroPreset,
    // `server/boot/env-names.ts` only has side effects, so the bundler must be told to keep it.
    moduleSideEffects: [envNamesFile],
    // Cloudflare compresses responses itself. A plain Node server does not,
    // so for that build the files are compressed ahead of time.
    compressPublicAssets: nitroPreset === 'node-server' ? { gzip: true, brotli: true } : false,
    cloudflare: {
      deployConfig: true,
      nodeCompat: true,
      wrangler: cloudflareName ? { name: cloudflareName } : {},
    },
    prerender: {
      // Emit /about-us.html (served at /about-us), not /about-us/index.html,
      // so page addresses keep having no trailing slash on every host.
      autoSubfolderIndex: false,
      crawlLinks: true,
      failOnError: true,
      routes: ['/', '/sitemap.xml', '/robots.txt', '/llms.txt', '/.well-known/security.txt'],
    },
  },

  routeRules: {
    '/**': { headers: securityHeaders },

    // Payment pages read their amount and gateway from the address, load the
    // gateways' scripts and stay out of search results. They are rendered in
    // the browser; the payment API routes do the work that must be trusted.
    '/payment': { ssr: false, prerender: false, headers: { 'X-Robots-Tag': 'noindex' } },
    '/payment/**': { ssr: false, prerender: false, headers: { 'X-Robots-Tag': 'noindex' } },
    '/pay': redirect('/payment', 302),
    '/api/**': { headers: { 'X-Robots-Tag': 'noindex', 'Cache-Control': 'no-store' } },

    // The Apple Pay domain file has no extension, so a static host would send
    // it without a content type. This is the type the site has always sent.
    '/.well-known/apple-developer-merchantid-domain-association': {
      headers: { 'Content-Type': 'application/octet-stream' },
    },

    // Addresses of the previous site that moved.
    '/services/flavorai': redirect('/products/flavorai'),
    '/services/flavorai-api': redirect('/products/flavorai-api'),
    '/services/web3.0': redirect('/services/web3'),

    // Pages and services that are gone. Each goes to the nearest thing that still answers it.
    '/pricing': redirect('/start'),
    '/engagement-models': redirect('/start'),
    '/trust': redirect('/about-us'),
    '/security': redirect('/about-us'),
    '/products': redirect('/#flavorai'),
    '/services': redirect('/#build'),
    '/services/development': redirect('/#build'),
    '/services/consulting': redirect('/#build'),
    '/services/corporate-workshops-and-trainings': redirect('/#build'),

    // Addresses people guess.
    '/contact': redirect('/contact-us'),
    '/about': redirect('/about-us'),
    '/privacy': redirect('/privacy-policy'),
    '/terms': redirect('/terms-conditions'),
  },

  runtimeConfig: {
    // Server only. Razorpay keys are read from the environment at request time
    // (RAZORPAY_* or NUXT_RAZORPAY_*), so the defaults stay empty.
    razorpayKeyId: '',
    razorpayKeySecret: '',
    razorpayTestKeyId: '',
    razorpayTestKeySecret: '',
    razorpayIsSandbox: false,
    phonepeClientId: process.env.PHONEPE_CLIENT_ID || process.env.NUXT_PHONEPE_CLIENT_ID,
    phonepeApiKey: process.env.PHONEPE_API_KEY || process.env.NUXT_PHONEPE_API_KEY,
    zohoAccountId: process.env.ZOHO_ACCOUNT_ID || process.env.NUXT_ZOHO_ACCOUNT_ID,
    zohoApiKey: process.env.ZOHO_API_KEY || process.env.NUXT_ZOHO_API_KEY,
    zohoSigningKey: process.env.ZOHO_SIGN_KEY || process.env.NUXT_ZOHO_SIGN_KEY,
    zohoClientId: process.env.ZOHO_CLIENT_ID || process.env.NUXT_ZOHO_CLIENT_ID,
    zohoClientSecret: process.env.ZOHO_CLIENT_SECRET || process.env.NUXT_ZOHO_CLIENT_SECRET,
    zohoRefreshToken: process.env.ZOHO_REFRESH_TOKEN || process.env.NUXT_ZOHO_REFRESH_TOKEN,
    zohoIsSandbox: process.env.ZOHO_IS_SANDBOX === 'true',
    turnstile: {
      secretKey: process.env.NUXT_TURNSTILE_SECRET_KEY || process.env.TURNSTILE_SECRET_KEY || '',
    },
    public: {
      siteUrl,
      siteEnv,
      turnstileSiteKey: process.env.NUXT_TURNSTILE_SITE_KEY || process.env.TURNSTILE_SITE_KEY || '',
    },
  },

  hooks: {
    'nitro:init'(nitro) {
      // Adds `server/boot/env-names.ts` to the files Nitro loads first. It is
      // added here, not under `nitro.unenv`, so the host preset's own list stays.
      nitro.options.unenv.push({ meta: { name: 'ybx-env-names' }, polyfill: [envNamesFile] })
    },
  },

  typescript: {
    strict: true,
  },

  eslint: {
    config: { stylistic: false },
  },
})
