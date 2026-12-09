/**
 * /robots.txt
 *
 * Production builds welcome search engines and AI crawlers and point them to
 * the sitemap. Every other build (staging, previews) asks all crawlers to stay
 * away, so a copy of the site never competes with the real one.
 */
export default defineEventHandler((event) => {
  const { siteUrl, siteEnv } = useRuntimeConfig(event).public

  setResponseHeader(event, 'Content-Type', 'text/plain; charset=utf-8')

  if (siteEnv !== 'production') {
    return 'User-agent: *\nDisallow: /\n'
  }

  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    'Disallow: /payment',
    'Disallow: /pay',
    '',
    `Sitemap: ${siteUrl}/sitemap.xml`,
    '',
    `# A plain-text guide to this site for AI assistants: ${siteUrl}/llms.txt`,
    '',
  ].join('\n')
})
