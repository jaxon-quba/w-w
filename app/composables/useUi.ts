/** Small pieces of interface state shared across the layout. */

/** The command palette (Ctrl or Cmd + K). */
export function usePalette() {
  const isOpen = useState('palette:open', () => false)
  return {
    isOpen,
    open: () => { isOpen.value = true },
    close: () => { isOpen.value = false },
    toggle: () => { isOpen.value = !isOpen.value },
  }
}

/** The full-screen menu on phones. */
export function useMobileNav() {
  const isOpen = useState('mobile-nav:open', () => false)
  return {
    isOpen,
    open: () => { isOpen.value = true },
    close: () => { isOpen.value = false },
  }
}

/** Whether invented placeholder content is shown in this build. */
export function useSamples() {
  const showSamples = useRuntimeConfig().public.showSamples === true
  return { showSamples }
}

/** What the visitor's device asks for: less motion, and whether it has a mouse. */
export function useDevice() {
  const reducedMotion = ref(false)
  const finePointer = ref(false)

  onMounted(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const pointer = window.matchMedia('(hover: hover) and (pointer: fine)')
    const update = () => {
      reducedMotion.value = motion.matches
      finePointer.value = pointer.matches
    }
    update()
    motion.addEventListener('change', update)
    pointer.addEventListener('change', update)
    onBeforeUnmount(() => {
      motion.removeEventListener('change', update)
      pointer.removeEventListener('change', update)
    })
  })

  return { reducedMotion, finePointer }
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
