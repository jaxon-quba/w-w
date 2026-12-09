import type Lenis from 'lenis'

/**
 * Motion that every page shares.
 *
 * 1. Reveals: any element with `data-reveal` or `data-split` gets the
 *    attribute `data-in` the first time it scrolls into view. The CSS in
 *    main.css does the rest. Elements are found automatically, including after
 *    page changes. It is an attribute and not a class because Vue rewrites an
 *    element's whole class list when a bound class changes, which would undo it.
 *    An element that was jumped past (End key, a link to a section, a dragged
 *    scrollbar) counts as seen, so nothing stays hidden above the reader.
 * 2. Smooth scrolling (Lenis) on devices with a mouse. Touch devices keep
 *    their native scrolling, and so does anyone who asks for reduced motion.
 *    The payment pages always scroll natively, so nothing stands between a
 *    visitor and a payment gateway's own window.
 */
export default defineNuxtPlugin((nuxtApp) => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches

  /* Reveals ---------------------------------------------------------------- */

  const SELECTOR = '[data-reveal], [data-split]'

  // The observed area reaches far above the screen, so "in view" here means
  // "at or above the line 12% up from the bottom of the screen".
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      entry.target.setAttribute('data-in', '')
      io.unobserve(entry.target)
    }
  }, { rootMargin: '1000000px 0px -12% 0px', threshold: 0.01 })

  const observe = (root: ParentNode) => {
    for (const element of root.querySelectorAll(SELECTOR)) {
      if (!element.hasAttribute('data-in')) io.observe(element)
    }
  }

  nuxtApp.hook('app:mounted', () => {
    observe(document)
    new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        for (const node of mutation.addedNodes) {
          if (!(node instanceof Element)) continue
          if (node.matches(SELECTOR) && !node.hasAttribute('data-in')) io.observe(node)
          observe(node)
        }
      }
    }).observe(document.body, { childList: true, subtree: true })

    document.documentElement.classList.add('reveal-ready')
  })

  /* Smooth scrolling -------------------------------------------------------- */

  const smooth = reactive<{ lenis: Lenis | null }>({ lenis: null })
  const wantsSmooth = finePointer && !reducedMotion
  const isPaymentPath = (path: string) => path === '/pay' || path.startsWith('/payment')

  const router = useRouter()

  async function syncSmoothScroll(path: string) {
    const enable = wantsSmooth && !isPaymentPath(path)
    if (enable && !smooth.lenis) {
      // Loaded on demand: phones never download it.
      const { default: LenisClass } = await import('lenis')
      // The visitor may have moved on while it loaded.
      if (smooth.lenis || isPaymentPath(router.currentRoute.value.path)) return
      smooth.lenis = markRaw(new LenisClass({
        autoRaf: true,
        lerp: 0.11,
        // Overlays and anything marked data-lenis-prevent scroll natively.
        prevent: node => node.closest('[data-lenis-prevent]') !== null,
      }))
    }
    else if (!enable && smooth.lenis) {
      smooth.lenis.destroy()
      smooth.lenis = null
    }
  }

  nuxtApp.hook('app:mounted', () => {
    const start = () => { syncSmoothScroll(router.currentRoute.value.path) }
    if ('requestIdleCallback' in window) window.requestIdleCallback(start, { timeout: 1500 })
    else setTimeout(start, 300)
  })
  router.afterEach((to) => { syncSmoothScroll(to.path) })

  return {
    provide: {
      smooth,
      motion: { reducedMotion, finePointer },
    },
  }
})
