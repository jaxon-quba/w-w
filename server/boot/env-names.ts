/**
 * Lets the payment and security settings be given under their plain names
 * (PHONEPE_CLIENT_ID, ZOHO_API_KEY, TURNSTILE_SECRET_KEY ...) on every host.
 *
 * Nuxt only reads a setting at run time under its NUXT_ name. On Vercel the
 * plain names have always worked because they were present while building. On
 * Cloudflare, secrets exist only at run time, so each plain name is copied to
 * its NUXT_ name here, before anything reads the configuration. A NUXT_ name
 * that is already set wins.
 *
 * This file is loaded first, ahead of the rest of the server (see `nitro.unenv`
 * in nuxt.config.ts). The Razorpay settings need no entry: the payment code
 * reads both of their names itself.
 */
const NAMES: Record<string, string[]> = {
  PHONEPE_CLIENT_ID: ['NUXT_PHONEPE_CLIENT_ID'],
  PHONEPE_API_KEY: ['NUXT_PHONEPE_API_KEY'],
  ZOHO_ACCOUNT_ID: ['NUXT_ZOHO_ACCOUNT_ID'],
  ZOHO_API_KEY: ['NUXT_ZOHO_API_KEY'],
  ZOHO_SIGN_KEY: ['NUXT_ZOHO_SIGNING_KEY'],
  NUXT_ZOHO_SIGN_KEY: ['NUXT_ZOHO_SIGNING_KEY'],
  ZOHO_CLIENT_ID: ['NUXT_ZOHO_CLIENT_ID'],
  ZOHO_CLIENT_SECRET: ['NUXT_ZOHO_CLIENT_SECRET'],
  ZOHO_REFRESH_TOKEN: ['NUXT_ZOHO_REFRESH_TOKEN'],
  ZOHO_IS_SANDBOX: ['NUXT_ZOHO_IS_SANDBOX'],
  TURNSTILE_SECRET_KEY: ['NUXT_TURNSTILE_SECRET_KEY'],
  TURNSTILE_SITE_KEY: ['NUXT_PUBLIC_TURNSTILE_SITE_KEY'],
  NUXT_TURNSTILE_SITE_KEY: ['NUXT_PUBLIC_TURNSTILE_SITE_KEY'],
}

for (const [plain, targets] of Object.entries(NAMES)) {
  const value = process.env[plain]
  if (!value) continue
  for (const target of targets) {
    if (!process.env[target]) process.env[target] = value
  }
}
