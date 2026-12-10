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

let context: CanvasRenderingContext2D | null = null
let drawing = false
/** Every point of the signature, in the pad's own coordinates. */
let points: [number, number][] = []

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
}

function at(event: PointerEvent): [number, number] {
  const box = pad.value!.getBoundingClientRect()
  return [event.clientX - box.left, event.clientY - box.top]
}

function begin(event: PointerEvent) {
  if (sealed.value) return
  event.preventDefault()
  pad.value!.setPointerCapture(event.pointerId)
  drawing = true
  const point = at(event)
  points.push(point)
  context?.beginPath()
  context?.moveTo(point[0], point[1])
}

function move(event: PointerEvent) {
  if (!drawing) return
  const point = at(event)
  const last = points[points.length - 1]!
  if (Math.hypot(point[0] - last[0], point[1] - last[1]) < 2) return
  points.push(point)
  context?.lineTo(point[0], point[1])
  context?.stroke()
}

function end() {
  if (!drawing) return
  drawing = false
  if (points.length < 6) return
  signed.value = true
  sendToFlock()
}

/** The signature as the world wants it: at most 140 points in a box from -1 to 1, y up. */
function sendToFlock() {
  const box = pad.value!.getBoundingClientRect()
  const step = Math.max(1, Math.ceil(points.length / 140))
  const sampled = points.filter((_, index) => index % step === 0 || index === points.length - 1)
  world.setSignature(sampled.map(([x, y]): [number, number] => [(x / box.width) * 2 - 1, -((y / box.height) * 2 - 1)]))
}

async function seal() {
  // The fingerprint is a SHA-256 of the strokes: sign differently, and it is a different code.
  const bytes = new TextEncoder().encode(points.map(([x, y]) => `${Math.round(x)},${Math.round(y)}`).join(' ') || 'yes')
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  const hex = [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, '0')).join('')
  fingerprint.value = hex.slice(0, 16).replace(/(.{4})/g, '$1 ').trim()
  sealed.value = true
}

function again() {
  points = []
  signed.value = false
  sealed.value = false
  fingerprint.value = ''
  const canvas = pad.value
  if (canvas && context) context.clearRect(0, 0, canvas.width, canvas.height)
  world.setSignature(null)
}

onMounted(() => {
  size()
  window.addEventListener('resize', size, { passive: true })
})
onBeforeUnmount(() => {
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
        role="img"
        aria-label="Signature pad. Draw your signature here."
        @pointerdown="begin"
        @pointermove="move"
        @pointerup="end"
        @pointercancel="end"
      />
      <span v-if="!signed" class="sign-invite t-label" aria-hidden="true">{{ copy.invite }}</span>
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

.sign-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  touch-action: none;
  cursor: crosshair;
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
