<script setup lang="ts">
/**
 * The line.
 *
 * One teal line runs down every page. It leaves the hero (or the top of the
 * page), follows the rail on the left, passes through each section's node and
 * ends beside the call to action. It draws itself as the page is scrolled.
 *
 * The path is measured from markers in the page, so pages only place markers:
 *   [data-spine-start]  where the line begins (optional; default is the top of the rail)
 *   [data-spine-turn]   the height at which a line that began off the rail turns onto it
 *   [data-spine-node]   a station the line passes through (see SpineLabel.vue)
 *   [data-spine-end]    where the line stops
 * Sections with data-theme decide the line's colour as it passes over them.
 */
const host = ref<HTMLElement | null>(null)
const pathEl = ref<SVGPathElement | null>(null)

const d = ref('')
const height = ref(0)
const width = ref(0)
const total = ref(0)
const drawn = ref(0)
const head = ref<{ x: number, y: number } | null>(null)
const stops = ref<{ offset: number, color: string }[]>([])
const ready = ref(false)

const gradientId = useId()

const COLOR = { ink: '#2dd4bf', paper: '#0f766e' } as const
/** How far down the viewport the tip of the line travels. */
const TIP = 0.62
const RADIUS = 22

interface Station { element: Element, length: number }
let stations: Station[] = []
let target = 0
let frame = 0
let reducedMotion = false
let resizeObserver: ResizeObserver | null = null
let buildQueued = false

function lengthAtY(path: SVGPathElement, y: number, totalLength: number): number {
  // The path never travels upwards, so the height along it can be searched.
  let low = 0
  let high = totalLength
  for (let step = 0; step < 22; step++) {
    const middle = (low + high) / 2
    if (path.getPointAtLength(middle).y <= y) low = middle
    else high = middle
  }
  return low
}

function build() {
  buildQueued = false
  const overlay = host.value
  const path = pathEl.value
  const container = overlay?.parentElement
  if (!overlay || !path || !container) return

  const box = container.getBoundingClientRect()
  const centre = (element: Element) => {
    const rect = element.getBoundingClientRect()
    return { x: rect.left + rect.width / 2 - box.left, y: rect.top + rect.height / 2 - box.top }
  }

  const nodes = [...container.querySelectorAll('[data-spine-node]')]
  const startEl = container.querySelector('[data-spine-start]')
  const turnEl = container.querySelector('[data-spine-turn]')
  const endEl = container.querySelector('[data-spine-end]')

  if (!nodes.length) {
    d.value = ''
    ready.value = false
    return
  }

  const railX = centre(nodes[0]!).x
  const points: { x: number, y: number }[] = []

  if (startEl) {
    const rect = startEl.getBoundingClientRect()
    const start = { x: rect.left + rect.width / 2 - box.left, y: rect.bottom - box.top }
    points.push(start)
    if (Math.abs(start.x - railX) > 1) {
      const turnY = turnEl ? centre(turnEl).y : start.y + 120
      points.push({ x: start.x, y: turnY }, { x: railX, y: turnY })
    }
  }
  else {
    points.push({ x: railX, y: 0 })
  }

  const lastNodeY = centre(nodes[nodes.length - 1]!).y
  if (endEl) {
    const end = centre(endEl)
    if (Math.abs(end.x - railX) > 1) points.push({ x: railX, y: end.y }, end)
    else points.push({ x: railX, y: end.y })
  }
  else {
    points.push({ x: railX, y: Math.max(lastNodeY, box.height) })
  }

  // Straight runs joined by rounded corners.
  let pathData = `M${points[0]!.x.toFixed(1)} ${points[0]!.y.toFixed(1)}`
  for (let i = 1; i < points.length; i++) {
    const current = points[i]!
    const previous = points[i - 1]!
    const next = points[i + 1]
    if (!next) {
      pathData += ` L${current.x.toFixed(1)} ${current.y.toFixed(1)}`
      continue
    }
    const inLength = Math.hypot(current.x - previous.x, current.y - previous.y)
    const outLength = Math.hypot(next.x - current.x, next.y - current.y)
    const radius = Math.min(RADIUS, inLength / 2, outLength / 2)
    const before = {
      x: current.x - ((current.x - previous.x) / inLength) * radius,
      y: current.y - ((current.y - previous.y) / inLength) * radius,
    }
    const after = {
      x: current.x + ((next.x - current.x) / outLength) * radius,
      y: current.y + ((next.y - current.y) / outLength) * radius,
    }
    pathData += ` L${before.x.toFixed(1)} ${before.y.toFixed(1)} Q${current.x.toFixed(1)} ${current.y.toFixed(1)} ${after.x.toFixed(1)} ${after.y.toFixed(1)}`
  }

  d.value = pathData
  width.value = box.width
  height.value = box.height

  // The line is teal on dark sections and a deeper teal on light ones.
  const sections = [...container.querySelectorAll<HTMLElement>('[data-theme]')]
    .filter((section) => {
      // Only the page's own sections count, not themed cards nested inside them.
      const outer = section.parentElement?.closest('[data-theme]')
      return !outer || !container.contains(outer)
    })
    .map((section) => {
      const rect = section.getBoundingClientRect()
      return { top: rect.top - box.top, bottom: rect.bottom - box.top, theme: section.dataset.theme === 'paper' ? 'paper' : 'ink' as const }
    })
    .sort((a, b) => a.top - b.top)

  const nextStops: { offset: number, color: string }[] = []
  for (const section of sections) {
    const color = COLOR[section.theme as keyof typeof COLOR]
    nextStops.push(
      { offset: Math.max(0, section.top / box.height), color },
      { offset: Math.min(1, section.bottom / box.height), color },
    )
  }
  stops.value = nextStops.length ? nextStops : [{ offset: 0, color: COLOR.ink }, { offset: 1, color: COLOR.ink }]

  nextTick(() => {
    const totalLength = path.getTotalLength()
    total.value = totalLength
    stations = nodes.map(element => ({ element, length: lengthAtY(path, centre(element).y, totalLength) }))
    ready.value = true
    if (reducedMotion) {
      drawn.value = totalLength
      head.value = null
      for (const station of stations) station.element.classList.add('is-reached')
      return
    }
    update(true)
  })
}

function queueBuild() {
  if (buildQueued) return
  buildQueued = true
  requestAnimationFrame(build)
}

function update(immediate = false) {
  const path = pathEl.value
  const container = host.value?.parentElement
  if (!path || !container || !total.value) return

  const box = container.getBoundingClientRect()
  const tipY = window.innerHeight * TIP - box.top
  target = lengthAtY(path, tipY, total.value)

  // Never start empty: the first stretch is always drawn, as an invitation to scroll.
  const first = stations[0]?.length ?? 0
  target = Math.max(target, Math.min(first, total.value))

  if (immediate) drawn.value = target
  if (!frame) frame = requestAnimationFrame(step)
}

function step() {
  frame = 0
  const path = pathEl.value
  if (!path) return

  const distance = target - drawn.value
  drawn.value = Math.abs(distance) < 0.6 ? target : drawn.value + distance * 0.14

  const point = path.getPointAtLength(drawn.value)
  head.value = { x: point.x, y: point.y }

  for (const station of stations) {
    station.element.classList.toggle('is-reached', drawn.value >= station.length - 2)
  }

  if (drawn.value !== target) frame = requestAnimationFrame(step)
}

const onScroll = () => update()

onMounted(() => {
  reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const container = host.value?.parentElement
  if (!container) return

  resizeObserver = new ResizeObserver(queueBuild)
  resizeObserver.observe(container)
  window.addEventListener('scroll', onScroll, { passive: true })
  document.fonts?.ready.then(queueBuild)
  queueBuild()
})

// A new page has new markers.
const nuxtApp = useNuxtApp()
const stopFinish = nuxtApp.hook('page:finish', () => nextTick(queueBuild))
const stopTransition = nuxtApp.hook('page:transition:finish', () => nextTick(queueBuild))

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  window.removeEventListener('scroll', onScroll)
  cancelAnimationFrame(frame)
  stopFinish()
  stopTransition()
})
</script>

<template>
  <div ref="host" class="spine" aria-hidden="true">
    <svg
      v-show="ready"
      :width="width"
      :height="height"
      :viewBox="`0 0 ${width} ${height}`"
      fill="none"
    >
      <defs>
        <linearGradient :id="gradientId" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" :y2="height">
          <stop v-for="(stop, index) in stops" :key="index" :offset="stop.offset" :stop-color="stop.color" />
        </linearGradient>
      </defs>
      <path :d="d" class="spine-track" />
      <path
        ref="pathEl"
        :d="d"
        :stroke="`url(#${gradientId})`"
        class="spine-path"
        :stroke-dasharray="`${drawn} ${Math.max(total, 1)}`"
      />
      <template v-if="head">
        <circle r="9" class="spine-halo" :fill="`url(#${gradientId})`" :cx="head.x" :cy="head.y" />
        <circle r="3.25" :fill="`url(#${gradientId})`" :cx="head.x" :cy="head.y" />
      </template>
    </svg>
  </div>
</template>

<style>
.spine {
  position: absolute;
  inset: 0;
  z-index: 5;
  pointer-events: none;
  overflow: hidden;
}

.spine svg {
  position: absolute;
  top: 0;
  left: 0;
  max-width: none;
}

.spine-track {
  stroke: rgb(128 138 148 / 0.2);
  stroke-width: 1;
}

.spine-path {
  stroke-width: 1.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.spine-halo {
  opacity: 0.22;
}
</style>
