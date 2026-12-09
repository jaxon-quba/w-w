/**
 * Behaviour every overlay (menu, brief, command palette, prompts) needs:
 * keep keyboard focus inside while it is open, close on Escape, stop the page
 * behind from scrolling, and hand focus back to where it was on close.
 */
const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

export function useOverlay(
  container: Ref<HTMLElement | null>,
  isOpen: Ref<boolean>,
  options: { onClose: () => void, initialFocus?: () => HTMLElement | null | undefined },
) {
  let returnTo: HTMLElement | null = null

  const focusable = () =>
    [...(container.value?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])]
      .filter(element => element.offsetParent !== null || element === document.activeElement)

  function onKeydown(event: KeyboardEvent) {
    if (!isOpen.value) return
    if (event.key === 'Escape') {
      event.preventDefault()
      options.onClose()
      return
    }
    if (event.key !== 'Tab') return
    const items = focusable()
    if (!items.length) {
      event.preventDefault()
      return
    }
    const first = items[0]!
    const last = items[items.length - 1]!
    const current = document.activeElement
    if (event.shiftKey && (current === first || !container.value?.contains(current))) {
      event.preventDefault()
      last.focus()
    }
    else if (!event.shiftKey && (current === last || !container.value?.contains(current))) {
      event.preventDefault()
      first.focus()
    }
  }

  useScrollLock(isOpen)

  watch(isOpen, (open) => {
    if (import.meta.server) return
    if (open) {
      returnTo = document.activeElement instanceof HTMLElement ? document.activeElement : null
      document.addEventListener('keydown', onKeydown)
    }
    else {
      document.removeEventListener('keydown', onKeydown)
      returnTo?.focus({ preventScroll: true })
      returnTo = null
    }
    // `immediate` because an overlay's code is loaded the first time it opens,
    // so it can mount with `isOpen` already true.
  }, { flush: 'post', immediate: true })

  // Focus moves in once the overlay is on the page. Watching the element as
  // well as `isOpen` covers the first opening, when the element appears a
  // moment after the overlay's code has loaded.
  watch([isOpen, container], ([open, element]) => {
    if (import.meta.server || !open || !element || element.contains(document.activeElement)) return
    const target = options.initialFocus?.() ?? focusable()[0] ?? element
    target.focus({ preventScroll: true })
  }, { flush: 'post', immediate: true })

  onBeforeUnmount(() => {
    if (import.meta.client) document.removeEventListener('keydown', onKeydown)
  })
}
