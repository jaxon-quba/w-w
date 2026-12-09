/**
 * Shortens text to at most `max` characters without cutting a word: whole
 * sentences while they fit, otherwise the words that fit followed by "…".
 * Used for search-engine descriptions, which are cut off at about 160 characters.
 */
export function clampText(text: string, max: number): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean

  const sentences = clean.match(/[^.!?]+[.!?]+(?=\s|$)/g) ?? []
  let fitted = ''
  for (const sentence of sentences) {
    if ((fitted + sentence).trim().length > max) break
    fitted += sentence
  }
  if (fitted.trim().length >= max * 0.5) return fitted.trim()

  const cut = clean.slice(0, max - 1)
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:.\s]+$/, '')}…`
}
