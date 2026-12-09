/**
 * Reports how far an element has travelled through the viewport, from 0 (its
 * top reaches `start` of the viewport height) to 1 (its bottom reaches `end`).
 * The value is written to the CSS variable `--p` on the element and passed to
 * `onProgress`. Only runs while the element is near the viewport.
 */
export function useScrollProgress(
  element: Ref<HTMLElement | null>,
  options: { start?: number, end?: number, onProgress?: (progress: number) => void } = {},
) {
  const { start = 0.85, end = 0.45, onProgress } = options
  const progress = ref(0)

  let active = false
  let frame = 0
  let observer: IntersectionObserver | null = null

  function measure() {
    frame = 0
    const target = element.value
    if (!target) return
    const rect = target.getBoundingClientRect()
    const viewport = window.innerHeight
    const from = viewport * start
    const to = viewport * end - rect.height
    const value = Math.min(1, Math.max(0, (from - rect.top) / Math.max(1, from - to)))
    if (value !== progress.value) {
      progress.value = value
      target.style.setProperty('--p', value.toFixed(4))
      onProgress?.(value)
    }
  }

  function onScroll() {
    if (active && !frame) frame = requestAnimationFrame(measure)
  }

  onMounted(() => {
    const target = element.value
    if (!target) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      progress.value = 1
      target.style.setProperty('--p', '1')
      onProgress?.(1)
      return
    }
    observer = new IntersectionObserver(([entry]) => {
      active = entry?.isIntersecting ?? false
      if (active) measure()
    }, { rootMargin: '20% 0px 20% 0px' })
    observer.observe(target)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    measure()
  })

  onBeforeUnmount(() => {
    observer?.disconnect()
    window.removeEventListener('scroll', onScroll)
    window.removeEventListener('resize', onScroll)
    cancelAnimationFrame(frame)
  })

  return { progress }
}
