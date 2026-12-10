/**
 * A visitor who has sent a brief has a dart of their own in the flock: an
 * orange one. It is remembered in the browser, so it is still flying on the
 * next visit.
 */
const KEY = 'ybx:dart'

export function useOwnDart() {
  const reference = useState('dart:reference', () => '')
  const world = useWorld()

  function remember(value: string) {
    if (!value) return
    reference.value = value
    try {
      localStorage.setItem(KEY, JSON.stringify({ reference: value, at: Date.now() }))
    }
    catch {
      // Storage can be unavailable; the dart then flies for this visit only.
    }
  }

  onMounted(() => {
    if (reference.value) return
    try {
      const stored = JSON.parse(localStorage.getItem(KEY) ?? 'null') as { reference?: string } | null
      if (stored?.reference) {
        reference.value = stored.reference
        world.setOwnDart(true)
      }
    }
    catch {
      // Nothing remembered.
    }
  })

  return { reference, remember }
}
