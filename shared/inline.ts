/**
 * The light inline markup used in content files:
 *   **strong**, _emphasis_ and [label](href).
 * It is parsed into tokens and rendered as elements, never as raw HTML.
 */

export type InlineToken =
  | { type: 'text' | 'strong' | 'em', text: string }
  | { type: 'link', text: string, href: string }

const PATTERN = /\*\*(.+?)\*\*|(?<![\w])_(.+?)_(?![\w])|\[([^\]]+)\]\(([^)\s]+)\)/g

export function parseInline(source: string): InlineToken[] {
  const tokens: InlineToken[] = []
  let last = 0
  for (const match of source.matchAll(PATTERN)) {
    if (match.index > last) tokens.push({ type: 'text', text: source.slice(last, match.index) })
    if (match[1] !== undefined) tokens.push({ type: 'strong', text: match[1] })
    else if (match[2] !== undefined) tokens.push({ type: 'em', text: match[2] })
    else tokens.push({ type: 'link', text: match[3]!, href: match[4]! })
    last = match.index + match[0].length
  }
  if (last < source.length) tokens.push({ type: 'text', text: source.slice(last) })
  return tokens
}

/** The text with all markup removed, for titles, descriptions and plain-text outputs. */
export function plainText(source: string): string {
  return parseInline(source).map(token => token.text).join('')
}

/** Only these link targets are rendered as links: pages of this site, web addresses, email and phone. */
export function isSafeHref(href: string): boolean {
  return /^(\/(?!\/)|https?:\/\/|mailto:|tel:)/i.test(href)
}
