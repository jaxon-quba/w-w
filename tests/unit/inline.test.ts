import { describe, expect, it } from 'vitest'
import { isSafeHref, parseInline, plainText, splitWords } from '#shared/inline'

describe('inline markup', () => {
  it('parses strong, emphasis and links', () => {
    expect(parseInline('Plain **bold** and _soft_ with [a link](/pricing).')).toEqual([
      { type: 'text', text: 'Plain ' },
      { type: 'strong', text: 'bold' },
      { type: 'text', text: ' and ' },
      { type: 'em', text: 'soft' },
      { type: 'text', text: ' with ' },
      { type: 'link', text: 'a link', href: '/pricing' },
      { type: 'text', text: '.' },
    ])
  })

  it('leaves underscores inside words alone', () => {
    expect(parseInline('cool_deer_7055 is a user')).toEqual([{ type: 'text', text: 'cool_deer_7055 is a user' }])
  })

  it('strips markup for plain text', () => {
    expect(plainText('Many models. _One_ answer, see [terms](/terms-conditions).')).toBe('Many models. One answer, see terms.')
  })

  it('keeps punctuation attached to the word before it', () => {
    const words = splitWords('We bring it into _one line_.')
    expect(words.map(word => word.map(part => part.text).join(''))).toEqual(['We', 'bring', 'it', 'into', 'one', 'line.'])
    expect(words[5]).toEqual([{ text: 'line', em: true }, { text: '.', em: false }])
  })

  it('only accepts link targets that are safe to render', () => {
    expect(isSafeHref('/pricing')).toBe(true)
    expect(isSafeHref('https://sayso.ybxlabs.com/')).toBe(true)
    expect(isSafeHref('mailto:hi@example.com')).toBe(true)
    expect(isSafeHref('javascript:alert(1)')).toBe(false)
    expect(isSafeHref('//evil.example')).toBe(false)
    expect(isSafeHref('data:text/html,hi')).toBe(false)
  })
})
