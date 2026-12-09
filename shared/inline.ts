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

export interface WordPart {
  text: string
  em: boolean
}

/**
 * Splits marked-up text into words for word-by-word animation. A word keeps
 * the punctuation attached to it even when only part of it is emphasised, so
 * `_one line_.` gives "one" and "line." and never a full stop on its own.
 */
export function splitWords(source: string): WordPart[][] {
  const words: WordPart[][] = []
  let current: WordPart[] = []
  for (const token of parseInline(source)) {
    for (const piece of token.text.split(/(\s+)/)) {
      if (!piece) continue
      if (/^\s+$/.test(piece)) {
        if (current.length) words.push(current)
        current = []
      }
      else {
        current.push({ text: piece, em: token.type === 'em' })
      }
    }
  }
  if (current.length) words.push(current)
  return words
}

/** The text with all markup removed, for titles, descriptions and plain-text outputs. */
export function plainText(source: string): string {
  return parseInline(source).map(token => token.text).join('')
}

/** Only these link targets are rendered as links: pages of this site, web addresses, email and phone. */
export function isSafeHref(href: string): boolean {
  return /^(\/(?!\/)|https?:\/\/|mailto:|tel:)/i.test(href)
}
