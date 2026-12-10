import { describe, expect, it } from 'vitest'
import { isSafeHref, parseInline, plainText } from '#shared/inline'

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

  it('keeps the legal destinations and punctuation in an editorial passage', () => {
    const passage = 'Read the [privacy policy](/privacy-policy), then the [terms](/terms-conditions).'
    expect(plainText(passage)).toBe('Read the privacy policy, then the terms.')
    expect(parseInline(passage).filter(part => part.type === 'link')).toEqual([
      { type: 'link', text: 'privacy policy', href: '/privacy-policy' },
      { type: 'link', text: 'terms', href: '/terms-conditions' },
    ])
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

describe('shortening text for search results', () => {
  it('leaves short text alone', async () => {
    const { clampText } = await import('#shared/text')
    expect(clampText('  A short   description. ', 160)).toBe('A short description.')
  })

  it('keeps whole sentences while they fit', async () => {
    const { clampText } = await import('#shared/text')
    const text = 'Remote, contract, 4-7 years of experience. As our manager, you will serve as the critical bridge between engineering and enterprise clients. A third sentence that does not fit any more at all.'
    const short = clampText(text, 160)
    expect(short).toBe('Remote, contract, 4-7 years of experience. As our manager, you will serve as the critical bridge between engineering and enterprise clients.')
    expect(short.length).toBeLessThanOrEqual(160)
  })

  it('cuts at a word, with an ellipsis, when one sentence is too long', async () => {
    const { clampText } = await import('#shared/text')
    const short = clampText('This single sentence goes on and on without any full stop for a very long time so it must be cut somewhere sensible', 60)
    expect(short.length).toBeLessThanOrEqual(60)
    expect(short.endsWith('…')).toBe(true)
    expect(short).not.toMatch(/\s…$/)
  })
})
