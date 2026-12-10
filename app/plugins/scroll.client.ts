import type Lenis from 'lenis'

/**
 * Scrolling and arriving, for every page.
 *
 * 1. `html.is-live` says the page's script is running. Styles that hide
 *    something until it "arrives" only apply under it, so without scripts
 *    everything is simply there. It is set before the first paint by a few
 *    lines in the page's head (nuxt.config.ts), which take it back if this
 *    app has not said it started within a few seconds.
 * 2. An element with `data-rise` gets `data-in` the first time it is scrolled
 *    to, and the stylesheet lets it rise into place. An element that was
 *    jumped past counts as seen.
 * 3. Smooth scrolling (Lenis) on devices with a mouse. Touch devices keep
 *    their own scrolling, and so does anyone who asks for reduced motion.
 *    The payment pages always scroll natively.
 */
export default defineNuxtPlugin((nuxtApp) => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
  const router = useRouter()

  /* Arriving ----------------------------------------------------------------- */

  const SELECTOR = '[data-rise]'
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      entry.target.setAttribute('data-in', '')
      observer.unobserve(entry.target)
    }
    // The observed area reaches far above the screen: "seen" means at or above a line near its bottom.
  }, { rootMargin: '1000000px 0px -8% 0px', threshold: 0.01 })

  const watch = (root: ParentNode) => {
    for (const element of root.querySelectorAll(SELECTOR)) {
      if (!element.hasAttribute('data-in')) observer.observe(element)
    }
  }

  nuxtApp.hook('app:mounted', () => {
    watch(document)
    new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        for (const node of mutation.addedNodes) {
          if (!(node instanceof Element)) continue
          if (node.matches(SELECTOR) && !node.hasAttribute('data-in')) observer.observe(node)
          watch(node)
        }
      }
    }).observe(document.body, { childList: true, subtree: true })
    ;(window as Window & { __ybxStarted?: boolean }).__ybxStarted = true
    document.documentElement.classList.add('is-live')
  })

  /* Smooth scrolling ---------------------------------------------------------- */

  const smooth = reactive<{ lenis: Lenis | null }>({ lenis: null })
  const wantsSmooth = finePointer && !reducedMotion
  const isPaymentPath = (path: string) => path === '/pay' || path.startsWith('/payment')

  async function sync(path: string) {
    const enable = wantsSmooth && !isPaymentPath(path)
    if (enable && !smooth.lenis) {
      const { default: LenisClass } = await import('lenis')
      if (smooth.lenis || isPaymentPath(router.currentRoute.value.path)) return
      smooth.lenis = markRaw(new LenisClass({
        autoRaf: true,
        lerp: 0.12,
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
    const begin = () => { sync(router.currentRoute.value.path) }
    if ('requestIdleCallback' in window) window.requestIdleCallback(begin, { timeout: 1200 })
    else setTimeout(begin, 250)
  })
  router.afterEach((to) => { sync(to.path) })

  return {
    provide: {
      smooth,
      motion: { reducedMotion, finePointer },
    },
  }
})
