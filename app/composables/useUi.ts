/** Small pieces of interface state shared across the layout. */

/** The departures board: the site's menu. */
export function useBoard() {
  const isOpen = useState('board:open', () => false)
  return {
    isOpen,
    open: () => { isOpen.value = true },
    close: () => { isOpen.value = false },
    toggle: () => { isOpen.value = !isOpen.value },
  }
}

// How many open overlays are holding the page still. Counted so that one
// overlay closing does not release the page while another is still open.
let scrollLocks = 0

/**
 * Stops the page behind an overlay from scrolling while `locked` is true.
 * Works with native scrolling and with Lenis.
 */
export function useScrollLock(locked: Ref<boolean>) {
  if (import.meta.server) return
  const { $smooth } = useNuxtApp()
  let holding = false

  const apply = (on: boolean) => {
    if (on === holding) return
    holding = on
    scrollLocks += on ? 1 : -1
    const anyOpen = scrollLocks > 0
    document.documentElement.classList.toggle('scroll-locked', anyOpen)
    if (anyOpen) $smooth.lenis?.stop()
    else $smooth.lenis?.start()
  }

  watch(locked, apply, { immediate: true })
  onBeforeUnmount(() => apply(false))
}

/** The address of the brief with a product or a service already chosen. */
export function briefHref(interest?: string): string {
  return interest ? `/start?interest=${encodeURIComponent(interest)}` : '/start'
}
