import { formatAddress, listPages, listProducts, listServices, site } from '#content'

/**
 * /llms.txt: a plain-text guide to the site for AI assistants, in the
 * llms.txt convention (a title, a summary, then sections of links with one
 * factual line each). Built from the same content files as the pages.
 */
export default defineEventHandler((event) => {
  const { siteUrl } = useRuntimeConfig(event).public
  const link = (path: string) => `${siteUrl}${path === '/' ? '/' : path}`
  const pages = listPages()

  const section = (title: string, group: string) => {
    const items = pages.filter(page => page.group === group && page.path !== '/')
    return [`## ${title}`, '', ...items.map(page => `- [${page.title}](${link(page.path)}): ${page.description}`), '']
  }

  const lines = [
    `# ${site.name}`,
    '',
    `> ${site.description}`,
    '',
    `${site.name} (formerly ${site.formerName}) is a technology company registered in India (${site.registration.label} ${site.registration.number}). It is ${site.workingModel.toLowerCase()}.`,
    `Contact: ${site.contact.email}, ${site.contact.phone}, Telegram ${site.contact.telegram.handle}. ${site.contact.responseShort}.`,
    `Registered address: ${formatAddress()}.`,
    '',
    '## Products',
    '',
    ...listProducts().map(product =>
      `- [${product.name}](${link(`/products/${product.slug}`)}): ${product.summary}${product.url ? ` Product site: ${product.url}` : ''}`),
    '',
    '## Services',
    '',
    ...listServices().map(service => `- [${service.name}](${link(`/services/${service.slug}`)}): ${service.summary}`),
    '',
    ...section('Company', 'Company'),
    ...section('Careers', 'Careers'),
    ...section('Policies', 'Legal'),
  ]

  setResponseHeader(event, 'Content-Type', 'text/plain; charset=utf-8')
  return `${lines.join('\n').trimEnd()}\n`
})
