import type { Directive } from 'vue'

/**
 * `v-magnetic`: the element leans a few pixels towards the pointer when it is
 * near, and springs back when it leaves. Only on devices with a mouse, and
 * not for visitors who ask for reduced motion.
 */
interface MagneticState {
  onMove: (event: PointerEvent) => void
  onLeave: () => void
}

const states = new WeakMap<HTMLElement, MagneticState>()

const magnetic: Directive<HTMLElement, number | undefined> = {
  mounted(element, binding) {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const strength = binding.value ?? 0.28
    let frame = 0

    const onMove = (event: PointerEvent) => {
      const rect = element.getBoundingClientRect()
      const x = (event.clientX - (rect.left + rect.width / 2)) * strength
      const y = (event.clientY - (rect.top + rect.height / 2)) * strength
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        element.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
      })
    }
    const onLeave = () => {
      cancelAnimationFrame(frame)
      element.style.transform = ''
    }

    element.addEventListener('pointermove', onMove)
    element.addEventListener('pointerleave', onLeave)
    states.set(element, { onMove, onLeave })
  },
  beforeUnmount(element) {
    const state = states.get(element)
    if (!state) return
    element.removeEventListener('pointermove', state.onMove)
    element.removeEventListener('pointerleave', state.onLeave)
  },
  getSSRProps: () => ({}),
}

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.directive('magnetic', magnetic)
})
