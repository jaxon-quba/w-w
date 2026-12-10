import { z } from 'zod'

/**
 * The inquiry contract.
 *
 * Every form on the site (project brief, contact, product request, job
 * application, callback) sends this shape to `POST /api/inquiries`. The server
 * checks it with the same schema, stores it, emails it and forwards it to the
 * backend webhook. Change it here and both sides follow.
 */

export const INQUIRY_TYPES = ['project', 'contact', 'product', 'career', 'callback'] as const
export type InquiryType = typeof INQUIRY_TYPES[number]

const optionalText = (max: number) =>
  z.string().trim().max(max).optional().transform(value => value || undefined)

const linkSchema = z.string().trim().max(500).refine(
  value => /^https?:\/\/[^\s]+\.[^\s]+$/i.test(value),
  { message: 'Enter a full link, starting with https://' },
)

export const inquirySchema = z.object({
  type: z.enum(INQUIRY_TYPES),

  contact: z.object({
    name: optionalText(120),
    email: z.string().trim().toLowerCase().max(200).refine(
      value => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value),
      { message: 'Enter a valid email address' },
    ),
    company: optionalText(160),
    phone: optionalText(40),
  }),

  details: z.object({
    /** Slugs of the services and products the visitor is interested in. */
    services: z.array(z.string().trim().min(1).max(60)).max(16).optional(),
    /** For product requests: the product asked about. */
    product: optionalText(60),
    stage: optionalText(80),
    /** The kind of engagement the visitor has in mind, for example "A dedicated team". */
    engagement: optionalText(80),
    timeline: optionalText(80),
    message: optionalText(5000),
    /** For job applications: the role applied for, and links to the applicant's work. */
    role: optionalText(160),
    links: z.object({
      linkedin: linkSchema.optional(),
      x: linkSchema.optional(),
      github: linkSchema.optional(),
      resume: linkSchema.optional(),
      video: linkSchema.optional(),
      other: linkSchema.optional(),
    }).optional(),
  }).prefault({}),

  source: z.object({
    page: z.string().trim().max(300).default('/'),
    referrer: optionalText(500),
    utm: z.record(z.string().max(40), z.string().max(200)).optional(),
  }).prefault({ page: '/' }),

  /** Cloudflare Turnstile token, when the security check is switched on. */
  token: optionalText(4096),
  /** A field people never see. Bots fill it in; then the inquiry is dropped. */
  website: z.string().max(200).optional(),
  /** Milliseconds between the form appearing and being sent. */
  elapsedMs: z.number().int().nonnegative().max(86_400_000).optional(),
}).superRefine((inquiry, context) => {
  const require = (condition: unknown, path: (string | number)[], message: string) => {
    if (!condition) context.addIssue({ code: 'custom', path, message })
  }

  if (inquiry.type !== 'callback') {
    require((inquiry.contact.name?.length ?? 0) >= 2, ['contact', 'name'], 'Tell us your name')
  }
  if (inquiry.type === 'contact') {
    require((inquiry.details.message?.length ?? 0) >= 10, ['details', 'message'], 'Tell us a little more, at least a sentence')
  }
  if (inquiry.type === 'project') {
    require(inquiry.details.services?.length, ['details', 'services'], 'Choose at least one thing you need')
  }
  if (inquiry.type === 'product') {
    require(inquiry.details.product, ['details', 'product'], 'Choose a product')
  }
  if (inquiry.type === 'career') {
    require(inquiry.details.role, ['details', 'role'], 'Choose a role')
    require(inquiry.details.links?.linkedin, ['details', 'links', 'linkedin'], 'Add your LinkedIn profile')
    require(inquiry.details.links?.x, ['details', 'links', 'x'], 'Add your X profile')
  }
})

export type InquiryInput = z.input<typeof inquirySchema>
export type Inquiry = z.output<typeof inquirySchema>

/** What the backend webhook and the store receive: the inquiry without the anti-abuse fields. */
export interface InquiryRecord {
  id: string
  type: InquiryType
  createdAt: string
  contact: Inquiry['contact']
  details: Inquiry['details']
  source: Inquiry['source']
}

export interface InquiryResponse {
  ok: boolean
  /** The reference number shown to the visitor, for example YBX-7F3K2Q. */
  id?: string
  /** Why it failed, for the form to react to. */
  error?: 'validation' | 'verification' | 'rate_limited' | 'unavailable'
  message?: string
  /** Validation messages by field path, for example { "contact.email": "Enter a valid email address" }. */
  fields?: Record<string, string>
}

/** Turns validation issues into one message per field path. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const fields: Record<string, string> = {}
  for (const issue of error.issues) {
    const path = issue.path.join('.')
    if (!fields[path]) fields[path] = issue.message
  }
  return fields
}
