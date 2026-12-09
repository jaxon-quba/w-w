import type { InquiryInput, InquiryResponse } from '#shared/inquiry'

/**
 * Sends a form to `POST /api/inquiries` and tracks what happened.
 *
 * It adds what every inquiry carries: the page it came from, where the visitor
 * arrived from, campaign tags, how long the form took and the security check.
 * The form itself only supplies `type`, `contact` and `details`.
 */

const SOURCE_KEY = 'ybx:source'

interface StoredSource {
  referrer?: string
  utm?: Record<string, string>
}

/** Remembers, once per visit, where the visitor came from. Called by the layout on first load. */
export function rememberSource() {
  if (import.meta.server) return
  try {
    if (sessionStorage.getItem(SOURCE_KEY)) return
    const params = new URLSearchParams(window.location.search)
    const utm: Record<string, string> = {}
    for (const [key, value] of params) {
      if (key.startsWith('utm_') && value) utm[key.slice(4, 44)] = value.slice(0, 200)
    }
    const external = document.referrer && !document.referrer.startsWith(window.location.origin)
    const stored: StoredSource = {
      referrer: external ? document.referrer.slice(0, 500) : undefined,
      utm: Object.keys(utm).length ? utm : undefined,
    }
    sessionStorage.setItem(SOURCE_KEY, JSON.stringify(stored))
  }
  catch {
    // Storage can be unavailable (private mode); the inquiry is simply sent without it.
  }
}

function readSource(): StoredSource {
  try {
    return JSON.parse(sessionStorage.getItem(SOURCE_KEY) ?? '{}') as StoredSource
  }
  catch {
    return {}
  }
}

export type InquiryForm = Pick<InquiryInput, 'type' | 'contact' | 'details'> & { website?: string }

export function useInquiry() {
  const route = useRoute()
  const { ensureTurnstileToken } = useTurnstileChallenge()

  const status = ref<'idle' | 'sending' | 'sent' | 'failed'>('idle')
  const reference = ref('')
  const message = ref('')
  const fields = ref<Record<string, string>>({})
  /** True when the server could not take the inquiry at all, so the form should offer direct contact. */
  const unavailable = ref(false)

  let shownAt = 0
  onMounted(() => { shownAt = Date.now() })

  async function send(form: InquiryForm): Promise<boolean> {
    if (status.value === 'sending') return false
    status.value = 'sending'
    message.value = ''
    fields.value = {}
    unavailable.value = false

    let token: string
    try {
      await ensurePublicConfig()
      token = await ensureTurnstileToken()
    }
    catch {
      // The visitor closed the security check. Nothing was sent.
      status.value = 'idle'
      return false
    }

    try {
      const response = await $fetch<InquiryResponse>('/api/inquiries', {
        method: 'POST',
        body: {
          ...form,
          source: { page: route.fullPath.slice(0, 300), ...readSource() },
          token: token || undefined,
          elapsedMs: shownAt ? Date.now() - shownAt : undefined,
        } satisfies InquiryInput,
      })
      reference.value = response.id ?? ''
      status.value = 'sent'
      return true
    }
    catch (error) {
      const data = (error as { data?: InquiryResponse }).data
      fields.value = data?.fields ?? {}
      unavailable.value = !data || data.error === 'unavailable'
      message.value = data?.message ?? 'We could not reach the server. Please check your connection and try again.'
      status.value = 'failed'
      return false
    }
  }

  function reset() {
    status.value = 'idle'
    reference.value = ''
    message.value = ''
    fields.value = {}
    unavailable.value = false
    shownAt = Date.now()
  }

  return { status, reference, message, fields, unavailable, send, reset }
}
