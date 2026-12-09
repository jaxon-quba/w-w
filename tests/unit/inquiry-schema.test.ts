import { describe, expect, it } from 'vitest'
import { fieldErrors, inquirySchema } from '#shared/inquiry'

const contact = { name: 'Asha Verma', email: 'Asha@Example.com' }

function errorsOf(input: unknown) {
  const result = inquirySchema.safeParse(input)
  return result.success ? {} : fieldErrors(result.error)
}

describe('inquiry contract', () => {
  it('accepts a project brief and normalises it', () => {
    const result = inquirySchema.parse({
      type: 'project',
      contact: { ...contact, company: '  Northwind  ', phone: '' },
      details: { services: ['web3'], message: '  Hello  ' },
    })
    expect(result.contact).toEqual({ name: 'Asha Verma', email: 'asha@example.com', company: 'Northwind', phone: undefined })
    expect(result.details.message).toBe('Hello')
    expect(result.source).toEqual({ page: '/', referrer: undefined })
  })

  it('requires a name, except for a callback', () => {
    expect(errorsOf({ type: 'project', contact: { email: 'a@b.co' }, details: { services: ['web3'] } }))
      .toHaveProperty(['contact.name'])
    expect(errorsOf({ type: 'callback', contact: { email: 'a@b.co' } })).toEqual({})
  })

  it('rejects an address that is not an email', () => {
    expect(errorsOf({ type: 'callback', contact: { email: 'not-an-email' } })).toHaveProperty(['contact.email'])
  })

  it('asks a project brief for at least one need', () => {
    expect(errorsOf({ type: 'project', contact, details: {} })).toHaveProperty(['details.services'])
  })

  it('asks a contact message for a real message', () => {
    expect(errorsOf({ type: 'contact', contact, details: { message: 'hi' } })).toHaveProperty(['details.message'])
    expect(errorsOf({ type: 'contact', contact, details: { message: 'We need a technical audit.' } })).toEqual({})
  })

  it('asks a product request which product', () => {
    expect(errorsOf({ type: 'product', contact, details: {} })).toHaveProperty(['details.product'])
  })

  it('asks a job application for the role and the required profiles', () => {
    const errors = errorsOf({ type: 'career', contact, details: { role: 'AI/ML Engineer', links: { github: 'https://github.com/x' } } })
    expect(errors).toHaveProperty(['details.links.linkedin'])
    expect(errors).toHaveProperty(['details.links.x'])
  })

  it('only takes links that are web addresses', () => {
    const errors = errorsOf({
      type: 'career',
      contact,
      details: { role: 'AI/ML Engineer', links: { linkedin: 'javascript:alert(1)', x: 'https://x.com/someone' } },
    })
    expect(errors).toHaveProperty(['details.links.linkedin'])
  })

  it('refuses unknown kinds of inquiry and oversized text', () => {
    expect(inquirySchema.safeParse({ type: 'spam', contact }).success).toBe(false)
    expect(errorsOf({ type: 'contact', contact, details: { message: 'x'.repeat(5001) } })).toHaveProperty(['details.message'])
  })
})
