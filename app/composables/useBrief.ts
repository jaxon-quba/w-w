import type { BriefPreset } from '#content'

/**
 * The "Start a project" brief can be opened from any button on the site.
 * It opens as an overlay; `/start` is the same form as a page, and is where
 * the buttons link to when scripts are not available.
 */
export function useBrief() {
  const isOpen = useState('brief:open', () => false)
  const preset = useState<BriefPreset | null>('brief:preset', () => null)

  function open(next?: BriefPreset | null) {
    preset.value = next ?? null
    isOpen.value = true
  }

  function close() {
    isOpen.value = false
  }

  return { isOpen, preset, open, close }
}

/** The address of the brief page with a preset in its query, used as the link target of brief buttons. */
export function briefHref(preset?: BriefPreset | null): string {
  const query = new URLSearchParams()
  if (preset?.type) query.set('type', preset.type)
  if (preset?.product) query.set('product', preset.product)
  if (preset?.interests?.length) query.set('interest', preset.interests.join(','))
  const search = query.toString()
  return search ? `/start?${search}` : '/start'
}

/** Reads a preset back from the query of `/start`. */
export function briefPresetFromQuery(query: Record<string, unknown>): BriefPreset | null {
  const text = (value: unknown) => (typeof value === 'string' ? value : '')
  const interests = text(query.interest).split(',').map(item => item.trim()).filter(Boolean)
  const type = text(query.type)
  const product = text(query.product)
  if (!interests.length && !type && !product) return null
  return {
    type: type === 'product' ? 'product' : 'project',
    product: product || undefined,
    interests: interests.length ? interests : undefined,
  }
}

/**
 * What the site-wide brief buttons (header, phone action bar, menu) open
 * with: on a service or product page, that service or product is already
 * chosen, so the visitor does not have to say again what they were reading.
 */
export function usePageBriefPreset() {
  const route = useRoute()
  return computed<BriefPreset | true>(() => {
    const match = route.path.match(/^\/(?:services|products)\/([a-z0-9-]+)$/)
    return match ? { type: 'project', interests: [match[1]!] } : true
  })
}
