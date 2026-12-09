import { listPages } from '#content'

/**
 * /sitemap.xml: every public page, built from the content files.
 * Prerendered at build time, so it is served as a static file.
 */
const escapeXml = (value: string) => value
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')

export default defineEventHandler((event) => {
  const { siteUrl } = useRuntimeConfig(event).public

  const urls = listPages().map((page) => {
    const location = `${siteUrl}${page.path === '/' ? '/' : page.path}`
    const lastmod = page.updatedAt ? `\n    <lastmod>${page.updatedAt}</lastmod>` : ''
    return `  <url>\n    <loc>${escapeXml(location)}</loc>${lastmod}\n  </url>`
  })

  setResponseHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`
})
