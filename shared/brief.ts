/**
 * Choices offered by the "Start a project" brief. They live apart from the
 * validation schema so the browser can use them without loading the schema.
 * The server accepts any short text for these fields, so changing the wording
 * here needs no other change.
 */
export const BRIEF_STAGES = ['Just an idea', 'Planned and specified', 'In development', 'Live and scaling'] as const
/** The shapes an engagement can take. They match the models on the Engagement models page. */
export const BRIEF_ENGAGEMENTS = ['A fixed-scope project', 'A dedicated team', 'Advisory or an audit', 'A product license', 'Not sure yet'] as const
export const BRIEF_TIMELINES = ['As soon as possible', 'Within 1 to 3 months', 'Within 3 to 6 months', 'Just exploring'] as const

/** Offered beside the services and products, for visitors who cannot place their need yet. */
export const BRIEF_UNSURE = { slug: 'not-sure', label: 'Not sure yet' } as const
