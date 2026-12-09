import { site } from '#content'

/**
 * Sets everything a search engine or a link preview reads for a page: title,
 * description, canonical address, share image and whether it may be indexed.
 *
 * Only production builds are indexable. The share image is the pre-rendered
 * file in `public/og/` named after the page's address (see `npm run og`).
 */
export function usePageSeo(options: {
  title: string
  description: string
  /** Keep this page out of search results even in production. */
  noindex?: boolean
}) {
  const route = useRoute()
  const config = useRuntimeConfig().public

  const path = route.path === '/' ? '/' : route.path.replace(/\/+$/, '')
  const canonical = `${config.siteUrl}${path === '/' ? '/' : path}`
  const fullTitle = options.title.includes(site.name) ? options.title : `${options.title} | ${site.name}`
  const image = `${config.siteUrl}/og/${ogImageName(path)}.png`
  const indexable = config.siteEnv === 'production' && !options.noindex

  useSeoMeta({
    title: fullTitle,
    description: options.description,
    ogTitle: fullTitle,
    ogDescription: options.description,
    ogUrl: canonical,
    ogType: 'website',
    ogSiteName: site.name,
    ogLocale: 'en_US',
    ogImage: image,
    ogImageWidth: 1200,
    ogImageHeight: 630,
    ogImageAlt: fullTitle,
    twitterCard: 'summary_large_image',
    twitterTitle: fullTitle,
    twitterDescription: options.description,
    twitterImage: image,
    robots: indexable ? 'index, follow, max-image-preview:large' : 'noindex, nofollow',
  })

  useHead({
    link: [{ rel: 'canonical', href: canonical }],
  })

  return { canonical, title: fullTitle, image }
}

/** The file name (without extension) of a page's share image: `/products/sayso` becomes `products-sayso`. */
export function ogImageName(path: string): string {
  const name = path.replace(/^\/+|\/+$/g, '').replace(/\//g, '-')
  return name || 'home'
}

/** Adds structured data (schema.org JSON-LD) to the page. */
export function useStructuredData(data: Record<string, unknown> | Record<string, unknown>[]) {
  useHead({
    script: [{
      type: 'application/ld+json',
      innerHTML: JSON.stringify(Array.isArray(data) ? { '@context': 'https://schema.org', '@graph': data } : { '@context': 'https://schema.org', ...data }),
    }],
  })
}
