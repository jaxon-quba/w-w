/**
 * Real readings for the status line: which Cloudflare location answered this
 * visitor, how long a round trip to it takes, and the visitor's local time.
 * Each is measured, or left out. Nothing is made up.
 */
interface Edge {
  /** The three-letter code of the Cloudflare location, for example "FRA". */
  colo: string
  /** Round trip to it, in milliseconds. */
  ms: number
}

let asked = false

export function useStatus() {
  const edge = useState<Edge | null>('status:edge', () => null)
  const clock = useState('status:clock', () => '')

  async function measure() {
    // A copy running on this machine is not behind Cloudflare: there is nothing to ask.
    if (/^(localhost|127\.|\[::1\])/.test(window.location.hostname)) return
    try {
      // Every site behind Cloudflare answers this address itself, at the nearest location.
      const url = `/cdn-cgi/trace?t=${Date.now()}`
      const started = performance.now()
      const response = await fetch(url, { cache: 'no-store' })
      const text = await response.text()
      const elapsed = performance.now() - started
      const colo = text.match(/^colo=([A-Z]{3})$/m)?.[1]
      if (!response.ok || !colo) return
      // The browser's own timing of the request leaves out queueing in the page.
      const timing = performance.getEntriesByName(new URL(url, window.location.href).href).pop() as PerformanceResourceTiming | undefined
      const precise = timing && timing.responseStart > 0 ? timing.responseStart - timing.requestStart : elapsed
      edge.value = { colo, ms: Math.max(1, Math.round(precise)) }
    }
    catch {
      // Not behind Cloudflare (development), or offline: the reading is left out.
    }
  }

  function tick() {
    const now = new Date()
    clock.value = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
  }

  onMounted(() => {
    tick()
    const timer = setInterval(tick, 20_000)
    onBeforeUnmount(() => clearInterval(timer))
    if (asked) return
    asked = true
    if ('requestIdleCallback' in window) window.requestIdleCallback(() => { measure() }, { timeout: 4000 })
    else setTimeout(measure, 1500)
  })

  return { edge, clock }
}
