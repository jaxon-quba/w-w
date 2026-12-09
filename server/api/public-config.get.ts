/**
 * GET /api/public-config
 *
 * The public settings that can be set after the site was built. Today that is
 * one value: the Turnstile site key, which is public by design (it is in the
 * page source of any site that uses Turnstile).
 *
 * Most pages are built ahead of time and carry the settings known at build
 * time. On Cloudflare, settings are usually given to the running Worker
 * instead. A page that finds no site key asks here before its first security
 * check (see `ensurePublicConfig`), so both ways of configuring the site work.
 */
export default defineEventHandler((event) => {
  const config = useRuntimeConfig(event).public as {
    turnstileSiteKey?: string
    turnstile?: { siteKey?: string }
  }
  return {
    turnstileSiteKey: config.turnstile?.siteKey || config.turnstileSiteKey || '',
  }
})
