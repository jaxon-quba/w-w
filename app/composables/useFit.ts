import type { Ref } from 'vue'

/**
 * Makes a screen's words fit the height they have.
 *
 * The big type (the question and the answer) is multiplied by `--fit`, a
 * number of at most 1. This finds the largest value at which the words fit,
 * by trying: text wraps differently at each size, so the height cannot be
 * worked out, only measured.
 *
 * Rather than let the type go below `dropBelow`, the frame is first marked
 * `data-compact`, and the caller's CSS drops what the screen can do without
 * (on a phone, the thing to touch). Then the type may go down to `least`.
 */
export interface FitOptions {
  /** The element `--fit` and `data-compact` are set on. Everything measured is inside it. */
  frame: Ref<HTMLElement | null>
  /** The height of the words as they are now, in pixels. */
  height: () => number
  /** The height they may take, in pixels. */
  room: () => number
  /** Whether fitting applies at all. When false, `--fit` is 1. */
  enabled?: () => boolean
  /** The smallest the big type may get. */
  least?: () => number
  /** The size under which something is dropped instead. Defaults to `least`: nothing is dropped until nothing else helps. */
  dropBelow?: () => number
}

export function useFit(options: FitOptions) {
  const fit = ref(1)
  const compact = ref(false)

  function measure() {
    const frame = options.frame.value
    if (!frame) return
    frame.removeAttribute('data-compact')
    if (options.enabled && !options.enabled()) {
      frame.style.setProperty('--fit', '1')
      fit.value = 1
      compact.value = false
      return
    }
    const room = options.room()
    const least = options.least?.() ?? 0.8
    const dropBelow = Math.max(least, options.dropBelow?.() ?? least)
    const fits = (value: number) => {
      frame.style.setProperty('--fit', value.toFixed(3))
      return options.height() <= room + 0.5
    }
    /** The largest size between `low` and 1 that fits, given that `low` does. */
    const largest = (low: number) => {
      let high = 1
      for (let step = 0; step < 5; step++) {
        const middle = (low + high) / 2
        if (fits(middle)) low = middle
        else high = middle
      }
      return low
    }
    let value = 1
    let isCompact = false
    if (!fits(1)) {
      if (fits(dropBelow)) {
        value = largest(dropBelow)
      }
      else {
        frame.setAttribute('data-compact', '')
        isCompact = true
        value = fits(1) ? 1 : fits(least) ? largest(least) : least
      }
    }
    frame.style.setProperty('--fit', value.toFixed(3))
    fit.value = value
    compact.value = isCompact
  }

  let queued = 0
  const schedule = () => {
    if (queued) return
    queued = requestAnimationFrame(() => {
      queued = 0
      measure()
    })
  }

  onMounted(() => {
    measure()
    window.addEventListener('resize', schedule, { passive: true })
    // The typefaces arriving change every line's width.
    document.fonts?.ready.then(schedule)
  })
  onBeforeUnmount(() => {
    window.removeEventListener('resize', schedule)
    cancelAnimationFrame(queued)
  })

  return { fit, compact, measure: schedule }
}

/** True on a screen that is taller than it is wide, or simply narrow: the formation is above, the words below. */
export const TALL_QUERY = '(max-aspect-ratio: 4/5), (max-width: 47.99rem)'
