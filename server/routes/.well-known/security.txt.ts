import { site } from '#content'

/**
 * /.well-known/security.txt: where to report a security problem (RFC 9116).
 * The expiry date is set a little under a year from the build, so every
 * deploy renews it.
 */
export default defineEventHandler((event) => {
  const { siteUrl } = useRuntimeConfig(event).public
  const expires = new Date(Date.now() + 330 * 24 * 60 * 60 * 1000)
  expires.setUTCHours(0, 0, 0, 0)

  setResponseHeader(event, 'Content-Type', 'text/plain; charset=utf-8')
  return [
    `Contact: mailto:${site.contact.email}`,
    `Expires: ${expires.toISOString()}`,
    'Preferred-Languages: en',
    `Canonical: ${siteUrl}/.well-known/security.txt`,
    `Policy: ${siteUrl}/trust`,
    '',
  ].join('\n')
})
