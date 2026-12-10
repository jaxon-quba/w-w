<script setup lang="ts">
import { film } from '#content'

/**
 * Sayso, to touch: a line to sign on. The flock writes whatever is signed
 * here; "Seal it" closes the signature into a seal and shows its fingerprint,
 * a short code worked out from the strokes themselves.
 */
const sealed = defineModel<boolean>('sealed', { default: false })

const copy = film.touch.sign
const world = useWorld()
const pad = ref<HTMLCanvasElement | null>(null)
const signed = ref(false)
const fingerprint = ref('')
/**
 * Under a finger the pad starts unarmed: a swipe up or down across it scrolls the page, as
 * anywhere else. A tap arms it, and so does a first stroke that sets off sideways; from then
 * on every touch on it is ink, whichever way it moves.
 */
const armed = ref(false)
let disarm: ReturnType<typeof setTimeout> | undefined

let context: CanvasRenderingContext2D | null = null
/** Every stroke of the signature, as points in the pad's own coordinates. */
let strokes: [number, number][][] = []
/** The stroke being drawn, if a finger or the mouse is down. */
let current: [number, number][] | null = null
const allPoints = () => strokes.flat()

function size() {
  const canvas = pad.value
  if (!canvas) return
  const ratio = Math.min(2, window.devicePixelRatio || 1)
  const box = canvas.getBoundingClientRect()
  canvas.width = Math.round(box.width * ratio)
  canvas.height = Math.round(box.height * ratio)
  context = canvas.getContext('2d')
  if (!context) return
  context.scale(ratio, ratio)
  context.lineWidth = 2.4
  context.lineCap = 'round'
  context.lineJoin = 'round'
  context.strokeStyle = '#0a0a0b'
  redraw()
}

function redraw() {
  const canvas = pad.value
  if (!canvas || !context) return
  context.save()
  context.setTransform(1, 0, 0, 1, 0, 0)
  context.clearRect(0, 0, canvas.width, canvas.height)
  context.restore()
  for (const stroke of strokes) {
    context.beginPath()
    stroke.forEach(([x, y], index) => (index ? context!.lineTo(x, y) : context!.moveTo(x, y)))
    context.stroke()
  }
}

function at(event: PointerEvent): [number, number] {
  const box = pad.value!.getBoundingClientRect()
  return [event.clientX - box.left, event.clientY - box.top]
}

function begin(event: PointerEvent) {
  if (sealed.value) return
  // Unarmed, a finger may be starting a scroll instead: that is for the browser to decide (touch-action: pan-y).
  if (event.pointerType === 'mouse') event.preventDefault()
  pad.value!.setPointerCapture(event.pointerId)
  clearTimeout(disarm)
  current = [at(event)]
  strokes.push(current)
}

function move(event: PointerEvent) {
  if (!current) return
  const point = at(event)
  const last = current[current.length - 1]!
  if (Math.hypot(point[0] - last[0], point[1] - last[1]) < 2) return
  current.push(point)
  context?.beginPath()
  context?.moveTo(last[0], last[1])
  context?.lineTo(point[0], point[1])
  context?.stroke()
}

function end() {
  if (!current) return
  const stroke = current
  current = null
  armed.value = true
  // Left alone for a while, the pad lets the page scroll across it again.
  clearTimeout(disarm)
  disarm = setTimeout(() => { armed.value = false }, 6000)
  if (stroke.length < 3) {
    // A tap, not a stroke: it only armed the pad.
    strokes.pop()
    redraw()
    return
  }
  if (allPoints().length < 6) return
  signed.value = true
  sendToFlock()
}

/** The browser took the gesture to scroll the page: that stroke was never meant, and is taken back. */
function cancel() {
  if (!current) return
  strokes.pop()
  current = null
  redraw()
}

/** The signature as the world wants it: at most 140 points in a box from -1 to 1, y up. */
function sendToFlock() {
  const box = pad.value!.getBoundingClientRect()
  const points = allPoints()
  const step = Math.max(1, Math.ceil(points.length / 140))
  const sampled = points.filter((_, index) => index % step === 0 || index === points.length - 1)
  world.setSignature(sampled.map(([x, y]): [number, number] => [(x / box.width) * 2 - 1, -((y / box.height) * 2 - 1)]))
}

async function seal() {
  // The fingerprint is a SHA-256 of the strokes: sign differently, and it is a different code.
  const bytes = new TextEncoder().encode(allPoints().map(([x, y]) => `${Math.round(x)},${Math.round(y)}`).join(' ') || 'yes')
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  const hex = [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, '0')).join('')
  fingerprint.value = hex.slice(0, 16).replace(/(.{4})/g, '$1 ').trim()
  sealed.value = true
  armed.value = false
}

function again() {
  strokes = []
  current = null
  signed.value = false
  sealed.value = false
  fingerprint.value = ''
  redraw()
  world.setSignature(null)
}

onMounted(() => {
  size()
  window.addEventListener('resize', size, { passive: true })
})
onBeforeUnmount(() => {
  clearTimeout(disarm)
  window.removeEventListener('resize', size)
  // The next page should not inherit this visitor's signature.
  world.setSignature(null)
})
</script>

<template>
  <div class="sign sheet" :data-sealed="sealed ? '' : undefined">
    <div class="sign-pad">
      <canvas
        ref="pad"
        class="sign-canvas"
        :data-armed="armed ? '' : undefined"
        role="img"
        aria-label="Signature pad. Draw your signature here."
        @pointerdown="begin"
        @pointermove="move"
        @pointerup="end"
        @pointercancel="cancel"
      />
      <span v-if="!signed" class="sign-invite t-label" aria-hidden="true">
        <Icon v-if="!armed" name="ph:hand-tap" class="sign-tap" />
        {{ copy.invite }}
      </span>
      <span class="sign-line" aria-hidden="true"><i>&times;</i></span>
    </div>
    <div class="sign-foot">
      <p v-if="sealed" class="sign-sealed" role="status">
        <Icon name="ph:seal-check" />
        <span class="t-label">{{ copy.sealed }}</span>
        <span class="t-mono sign-print" data-testid="sign-fingerprint">{{ fingerprint }}</span>
      </p>
      <button v-else type="button" class="btn btn-small" @click="seal">
        {{ copy.seal }}
      </button>
      <button v-if="signed || sealed" type="button" class="sign-again" @click="again">
        {{ copy.again }}
      </button>
    </div>
  </div>
</template>

<style>
.sign {
  width: min(100%, 25rem);
  padding: 0.9rem 1.1rem 0.9rem;
}

.sign-pad {
  position: relative;
  height: 6.5rem;
}

/*
 * On a phone the pad lies where a thumb scrolls, so it must never hold the page still: until it
 * is armed (a tap, or a first stroke sideways), a finger moving up or down across it scrolls
 * the page as it always does. Armed, every touch on it is ink.
 */
.sign-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  touch-action: pan-y;
  cursor: crosshair;
}

.sign-canvas[data-armed] {
  touch-action: none;
}

/* Armed, the line to sign on is the one orange thing here. */
.sign-pad:has(.sign-canvas[data-armed]) .sign-line {
  border-bottom-color: var(--color-orange);
}

/* Under a finger, a small hand says the pad wants a tap first. A mouse needs no arming, and is not told. */
.sign-tap {
  display: none;
  margin-right: 0.35rem;
  font-size: 1.05rem;
  vertical-align: -0.2em;
  color: var(--color-ink);
}

@media (hover: none) and (pointer: coarse) {
  .sign-tap {
    display: inline-block;
  }
}

.sign-invite {
  position: absolute;
  left: 1.6rem;
  bottom: 1.55rem;
  color: var(--color-ink-3);
  pointer-events: none;
}

.sign-line {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 1.1rem;
  border-bottom: 1.5px solid var(--color-ink);
  pointer-events: none;
}

.sign-line i {
  position: absolute;
  left: 0.1rem;
  bottom: 0.1rem;
  font-style: normal;
  font-size: 1.2rem;
  line-height: 1;
}

.sign-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  min-height: 2.75rem;
}

.sign-sealed {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-width: 0;
}

.sign-sealed svg {
  flex: none;
  font-size: 1.3rem;
  color: var(--color-ok);
}

.sign-print {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sign-again {
  min-height: 2.75rem;
  padding: 0 0.2rem;
  border: 0;
  background: none;
  font-weight: 600;
  font-size: 0.9375rem;
  cursor: pointer;
  border-bottom: 1.5px solid transparent;
}

.sign-again:hover {
  border-bottom-color: var(--color-orange);
}

.sign[data-sealed] .sign-canvas {
  cursor: default;
}

/* In the film on a phone: one row, the line to sign on and the button beside it. */
@media (max-aspect-ratio: 4/5), (max-width: 47.99rem) {
  html.film .chapter-held .sign {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    gap: 0.6rem;
    padding: 0.4rem 0.65rem;
  }

  html.film .chapter-held .sign-pad {
    height: 3.75rem;
  }

  html.film .chapter-held .sign-line {
    bottom: 0.7rem;
  }

  html.film .chapter-held .sign-invite {
    bottom: 1.05rem;
  }

  html.film .chapter-held .sign-foot {
    gap: 0.5rem;
  }

  /* Once sealed, the flock holds the signature; the row holds its fingerprint. */
  html.film .chapter-held .sign[data-sealed] {
    grid-template-columns: minmax(0, 1fr);
  }

  html.film .chapter-held .sign[data-sealed] .sign-pad {
    display: none;
  }
}
</style>
