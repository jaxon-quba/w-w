/**
 * Choices offered by the "Start a project" brief. They live apart from the
 * validation schema so the browser can use them without loading the schema.
 * The server accepts any short text for these fields, so changing the wording
 * here needs no other change.
 */
export const BRIEF_STAGES = ['Just an idea', 'Planned and specified', 'In development', 'Live and scaling'] as const
export const BRIEF_BUDGETS = ['Under $5k', '$5k to $20k', '$20k to $75k', '$75k and above', 'Not sure yet'] as const
export const BRIEF_TIMELINES = ['As soon as possible', 'Within 1 to 3 months', 'Within 3 to 6 months', 'Just exploring'] as const

/** Offered beside the services and products, for visitors who cannot place their need yet. */
export const BRIEF_UNSURE = { slug: 'not-sure', label: 'Not sure yet' } as const
