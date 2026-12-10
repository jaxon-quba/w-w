import { rmSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'

/**
 * Site environment. It decides three things at build time:
 *   - whether search engines may index the build (production only),
 *   - whether sample content is shown (everything except production),
 *   - the name of the Cloudflare Worker (see `cloudflareName` below).
 *
 * A build is production only when it says so: NUXT_SITE_ENV=production, or a
 * Vercel production deployment. Anything else is treated as staging so that a
 * build nobody configured can never be mistaken for the live site.
 */
type SiteEnv = 'production' | 'staging' | 'development'

function resolveSiteEnv(): SiteEnv {
  const explicit = process.env.NUXT_SITE_ENV
  if (explicit === 'production' || explicit === 'staging' || explicit === 'development') return explicit
  if (process.env.NODE_ENV === 'development') return 'development'
  if (process.env.VERCEL_ENV === 'production') return 'production'
  return 'staging'
}

const siteEnv = resolveSiteEnv()

const siteUrl = (
  process.env.NUXT_SITE_URL
  || process.env.NUXT_PUBLIC_APP_URL
  || (process.env.VERCEL_ENV === 'preview' && process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '')
  || (siteEnv === 'development' ? 'http://localhost:3000' : 'https://ybxlabs.com')
).replace(/\/+$/, '')

const showSamples = process.env.NUXT_PUBLIC_SHOW_SAMPLES
  ? process.env.NUXT_PUBLIC_SHOW_SAMPLES === 'true'
  : siteEnv !== 'production'

// Cloudflare Workers Builds (the "Deploy to Cloudflare" button and Git
// integration) runs `npm run build` without a preset, so pick it for them.
const nitroPreset = process.env.NITRO_PRESET || (process.env.WORKERS_CI ? 'cloudflare_module' : undefined)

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

/** Where builds for Cloudflare and Node put their output. */
const defaultOutputDir = fileURLToPath(new URL('./.output', import.meta.url))

export default defineNuxtConfig({
  compatibilityDate: '2026-12-09',

  modules: ['@nuxt/eslint', '@nuxt/fonts', '@nuxt/scripts', '@nuxtjs/turnstile'],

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
        { name: 'theme-color', content: '#07090c' },
      ],
      link: [
        { rel: 'icon', href: '/favicon.ico', sizes: '48x48' },
        { rel: 'icon', href: '/icon.svg', type: 'image/svg+xml' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
      ],
    },
    pageTransition: { name: 'page', mode: 'out-in' },
  },

  fonts: {
    defaults: { subsets: ['latin'] },
    families: [
      // The two typefaces of every headline are fetched before they are first
      // needed, so a headline is not re-wrapped when its typeface arrives.
      { name: 'Instrument Sans', provider: 'google', weights: ['400 700'], styles: ['normal'], preload: true },
      { name: 'Instrument Serif', provider: 'google', weights: [400], styles: ['italic'], preload: true },
      { name: 'JetBrains Mono', provider: 'google', weights: ['400 600'], styles: ['normal'] },
    ],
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
    ...(nitroPreset ? { preset: nitroPreset } : {}),
    // `server/boot/env-names.ts` only has side effects, so the bundler must be told to keep it.
    moduleSideEffects: [envNamesFile],
    // Cloudflare and Vercel compress responses themselves. A plain Node server
    // does not, so for that build the files are compressed ahead of time.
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
    '/pricing': redirect('/engagement-models'),

    // Addresses people guess.
    '/contact': redirect('/contact-us'),
    '/about': redirect('/about-us'),
    '/privacy': redirect('/privacy-policy'),
    '/terms': redirect('/terms-conditions'),
    '/security': redirect('/trust'),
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
      showSamples,
      turnstileSiteKey: process.env.NUXT_TURNSTILE_SITE_KEY || process.env.TURNSTILE_SITE_KEY || '',
    },
  },

  hooks: {
    'nitro:init'(nitro) {
      // Adds `server/boot/env-names.ts` to the files Nitro loads first. It is
      // added here, not under `nitro.unenv`, so the host preset's own list stays.
      nitro.options.unenv.push({ meta: { name: 'ybx-env-names' }, polyfill: [envNamesFile] })

      // A build for Vercel writes to .vercel/output, but while it renders the
      // pages it would serve any files still lying in .output/public from an
      // earlier build for another host: a stale home page and robots.txt. So
      // a build that does not own .output removes it first.
      if (!nitro.options.dev && !nitro.options.output.dir.startsWith(defaultOutputDir)) {
        rmSync(defaultOutputDir, { recursive: true, force: true })
      }
    },
  },

  typescript: {
    strict: true,
  },

  eslint: {
    config: { stylistic: false },
  },
})
