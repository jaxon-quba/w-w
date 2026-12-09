/**
 * Makes sure public settings that were given to the running server, rather
 * than at build time, have reached this page. See `server/api/public-config.get.ts`.
 *
 * It asks the server at most once per visit, and only when the page has no
 * Turnstile site key of its own. It never fails: without an answer the page
 * carries on with what it has.
 */
let pending: Promise<void> | null = null

export function ensurePublicConfig(): Promise<void> {
  if (import.meta.server) return Promise.resolve()

  const config = useRuntimeConfig().public as {
    turnstileSiteKey?: string
    turnstile?: { siteKey?: string }
  }
  if (config.turnstile?.siteKey || config.turnstileSiteKey) return Promise.resolve()

  pending ??= $fetch<{ turnstileSiteKey?: string }>('/api/public-config')
    .then(({ turnstileSiteKey }) => {
      if (!turnstileSiteKey) return
      config.turnstileSiteKey = turnstileSiteKey
      if (config.turnstile) config.turnstile.siteKey = turnstileSiteKey
    })
    .catch(() => {})

  return pending
}
