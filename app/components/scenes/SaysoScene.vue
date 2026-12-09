<script setup lang="ts">
import { scenes } from '#content'

/**
 * Sayso, as a scene: one rental agreement acted out on the customer's phone.
 * Send, Scan, Say, Sign, Done. The Sign step is real: draw with a finger or a
 * mouse, seal it, and a fingerprint is worked out on this device from the
 * strokes. Nothing drawn here is sent anywhere.
 */
const story = scenes.saysoStory
const steps = story.steps
const sentenceWords = story.sentence.split(' ')

const DURATIONS: Record<string, number> = { send: 3400, scan: 4600, say: 5600, sign: 5200, done: 0 }
const DEMO_FINGERPRINT = 'c555 4fb2 45db 7840'

const root = ref<HTMLElement | null>(null)
const pad = ref<HTMLCanvasElement | null>(null)
const index = ref(0)
const playing = ref(false)
const hasDrawn = ref(false)
const fingerprint = ref(DEMO_FINGERPRINT)

const step = computed(() => steps[index.value]!)

type Stroke = { x: number, y: number, t: number }[]
let strokes: Stroke[] = []
let current: Stroke | null = null
let timer: ReturnType<typeof setTimeout> | undefined
let observer: IntersectionObserver | null = null
let started = false

function schedule() {
  clearTimeout(timer)
  const duration = DURATIONS[step.value.id] ?? 0
  if (!playing.value || !duration) return
  timer = setTimeout(() => go(index.value + 1, true), duration)
}

function go(next: number, auto = false) {
  if (next < 0 || next >= steps.length) return
  if (!auto) playing.value = false
  // Leaving the Sign step without a drawing of our own: keep the demo fingerprint.
  if (steps[next]!.id === 'done' && !hasDrawn.value) fingerprint.value = DEMO_FINGERPRINT
  index.value = next
  schedule()
}

function replay() {
  strokes = []
  hasDrawn.value = false
  fingerprint.value = DEMO_FINGERPRINT
  playing.value = true
  index.value = 0
  schedule()
}

/* The signature pad -------------------------------------------------------- */

function preparePad() {
  const canvas = pad.value
  if (!canvas) return
  const ratio = Math.min(window.devicePixelRatio || 1, 2)
  const rect = canvas.getBoundingClientRect()
  canvas.width = Math.round(rect.width * ratio)
  canvas.height = Math.round(rect.height * ratio)
  const context = canvas.getContext('2d')
  if (!context) return
  context.scale(ratio, ratio)
  context.lineWidth = 2.2
  context.lineCap = 'round'
  context.lineJoin = 'round'
  context.strokeStyle = '#0f2a22'
  redraw()
}

// The pad exists only while the Sign step is showing, and appears after the
// previous step has finished leaving, so it is prepared when it arrives and
// again whenever its size changes.
let padSize: ResizeObserver | null = null
watch(pad, (canvas) => {
  padSize?.disconnect()
  padSize = null
  if (!canvas) return
  padSize = new ResizeObserver(preparePad)
  padSize.observe(canvas)
}, { flush: 'post' })

function redraw() {
  const canvas = pad.value
  const context = canvas?.getContext('2d')
  if (!canvas || !context) return
  context.save()
  context.setTransform(1, 0, 0, 1, 0, 0)
  context.clearRect(0, 0, canvas.width, canvas.height)
  context.restore()
  for (const stroke of strokes) {
    if (stroke.length < 2) continue
    context.beginPath()
    context.moveTo(stroke[0]!.x, stroke[0]!.y)
    for (let i = 1; i < stroke.length; i++) {
      const point = stroke[i]!
      const previous = stroke[i - 1]!
      context.quadraticCurveTo(previous.x, previous.y, (previous.x + point.x) / 2, (previous.y + point.y) / 2)
    }
    context.stroke()
  }
}

function pointFrom(event: PointerEvent) {
  const rect = pad.value!.getBoundingClientRect()
  return { x: event.clientX - rect.left, y: event.clientY - rect.top, t: Math.round(event.timeStamp) }
}

function onPadDown(event: PointerEvent) {
  if (!pad.value) return
  // The visitor has taken over: stop the demo and wait for them.
  playing.value = false
  clearTimeout(timer)
  pad.value.setPointerCapture(event.pointerId)
  current = [pointFrom(event)]
  strokes.push(current)
  hasDrawn.value = true
}

function onPadMove(event: PointerEvent) {
  if (!current) return
  current.push(pointFrom(event))
  redraw()
}

function onPadUp() {
  current = null
}

function clearPad() {
  strokes = []
  hasDrawn.value = false
  redraw()
}

async function seal() {
  if (hasDrawn.value) {
    const flat = strokes.map(stroke => stroke.map(point => `${point.x.toFixed(1)},${point.y.toFixed(1)},${point.t}`).join(';')).join('|')
    try {
      const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(flat))
      const hex = [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, '0')).join('')
      fingerprint.value = hex.slice(0, 16).replace(/(.{4})/g, '$1 ').trim()
    }
    catch {
      fingerprint.value = DEMO_FINGERPRINT
    }
  }
  go(index.value + 1)
}

onMounted(() => {
  if (!root.value) return
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  observer = new IntersectionObserver(([entry]) => {
    if (!entry?.isIntersecting) {
      clearTimeout(timer)
      return
    }
    if (!started) {
      started = true
      playing.value = !reduced
    }
    schedule()
  }, { threshold: 0.4 })
  observer.observe(root.value)
})

onBeforeUnmount(() => {
  clearTimeout(timer)
  observer?.disconnect()
  padSize?.disconnect()
})
</script>

<template>
  <SceneFrame
    title="sayso · one agreement, acted out"
    note="Demo"
    label="Demonstration of Sayso: a rental agreement is sent, the passport scanned, consent spoken, the agreement signed and sealed."
  >
    <div ref="root" class="sayso" :data-step="step.id">
      <div class="sayso-phone-col">
        <div class="phone">
          <span class="phone-island" aria-hidden="true" />
          <div class="phone-screen">
            <div class="phone-status" aria-hidden="true">
              <span>09:1{{ Math.min(index + 1, 4) }}</span>
              <span class="phone-status-icons"><Icon name="ph:cell-signal-full-fill" /><Icon name="ph:wifi-high-fill" /><Icon name="ph:battery-high-fill" /></span>
            </div>

            <Transition name="phone-view" mode="out-in">
              <!-- Send -->
              <div v-if="step.id === 'send'" key="send" class="phone-view phone-lock">
                <p class="phone-lock-date">
                  Friday 20 November
                </p>
                <p class="phone-lock-time">
                  09:11
                </p>
                <div class="phone-notification">
                  <span class="phone-app-icon" aria-hidden="true"><i /><i /><i /></span>
                  <div>
                    <p class="phone-notification-from">
                      {{ story.shop }} <span>now</span>
                    </p>
                    <p class="phone-notification-text">
                      Hi Emma, your rental agreement is ready to sign: lotustrail.example/s/7k3f
                    </p>
                  </div>
                </div>
              </div>

              <!-- Scan -->
              <div v-else-if="step.id === 'scan'" key="scan" class="phone-view phone-app">
                <p class="phone-step">
                  Step 1 of 3 · Your passport
                </p>
                <div class="phone-finder" aria-hidden="true">
                  <div class="phone-passport">
                    <span class="phone-passport-photo" />
                    <span class="phone-passport-lines"><i /><i /><i /></span>
                    <span class="phone-passport-mrz">P&lt;GBRCARTER&lt;&lt;EMMA&lt;LOUISE&lt;&lt;&lt;&lt;&lt;</span>
                  </div>
                  <span class="phone-scanline" />
                </div>
                <dl class="phone-fields">
                  <div style="--i: 0">
                    <dt>Name</dt><dd>{{ story.customer }}</dd>
                  </div>
                  <div style="--i: 1">
                    <dt>Nationality</dt><dd>{{ story.customerCountry }}</dd>
                  </div>
                  <div style="--i: 2">
                    <dt>Renting</dt><dd>{{ story.vehicle }}</dd>
                  </div>
                </dl>
              </div>

              <!-- Say -->
              <div v-else-if="step.id === 'say'" key="say" class="phone-view phone-app">
                <p class="phone-step">
                  Step 2 of 3 · Say it
                </p>
                <div class="phone-voice" aria-hidden="true">
                  <span class="phone-avatar">EC</span>
                  <span class="phone-wave"><i v-for="n in 14" :key="n" :style="{ '--n': n }" /></span>
                </div>
                <p class="phone-sentence">
                  <span v-for="(word, wordIndex) in sentenceWords" :key="wordIndex" :style="{ '--i': wordIndex }">{{ word }}{{ ' ' }}</span>
                </p>
                <p class="phone-consent">
                  <Icon name="ph:check-circle-fill" /> {{ story.consent }}
                </p>
              </div>

              <!-- Sign -->
              <div v-else-if="step.id === 'sign'" key="sign" class="phone-view phone-app">
                <p class="phone-step">
                  Step 3 of 3 · Sign with your finger
                </p>
                <div class="phone-pad">
                  <canvas
                    ref="pad"
                    aria-label="Signature pad. Draw your signature here."
                    @pointerdown="onPadDown"
                    @pointermove="onPadMove"
                    @pointerup="onPadUp"
                    @pointercancel="onPadUp"
                  />
                  <svg v-if="!hasDrawn" class="phone-pad-demo" viewBox="0 0 220 110" fill="none" aria-hidden="true">
                    <path d="M18 74c10-28 22-46 30-44 9 2-6 42 2 44 9 2 16-30 26-30 8 0-2 28 6 28 9 0 12-22 22-24 9-2 2 22 10 22 10 0 14-34 28-36 12-2-6 40 6 40 10 0 18-18 30-22 8-3 14 2 22 0" pathLength="1" />
                  </svg>
                  <span class="phone-pad-line" aria-hidden="true" />
                  <span v-if="!hasDrawn" class="phone-pad-hint">Draw here</span>
                </div>
                <div class="phone-pad-actions">
                  <button type="button" class="phone-button is-quiet" :disabled="!hasDrawn" @click="clearPad">
                    Clear
                  </button>
                  <button type="button" class="phone-button" @click="seal">
                    Seal it
                  </button>
                </div>
              </div>

              <!-- Done -->
              <div v-else key="done" class="phone-view phone-app phone-done">
                <span class="phone-seal" aria-hidden="true"><Icon name="ph:seal-check-fill" /></span>
                <p class="phone-done-title">
                  Signed 09:14
                </p>
                <p class="phone-done-name">
                  {{ story.customer }}
                </p>
                <div class="phone-fingerprint">
                  <p>Record fingerprint</p>
                  <code>{{ fingerprint }}</code>
                </div>
                <p class="phone-done-note">
                  Change one stroke and the fingerprint is another.
                </p>
              </div>
            </Transition>
          </div>
        </div>
      </div>

      <div class="sayso-side">
        <ol class="sayso-steps">
          <li v-for="(item, itemIndex) in steps" :key="item.id">
            <button
              type="button"
              class="sayso-step"
              :class="{ 'is-active': itemIndex === index, 'is-past': itemIndex < index }"
              :aria-current="itemIndex === index ? 'step' : undefined"
              @click="go(itemIndex)"
            >
              <span class="sayso-step-number">{{ itemIndex + 1 }}</span>
              <span class="sayso-step-label">{{ item.label }}</span>
              <span v-if="itemIndex === index && playing && DURATIONS[item.id]" class="sayso-step-progress" :style="{ animationDuration: `${DURATIONS[item.id]}ms` }" aria-hidden="true" />
            </button>
          </li>
        </ol>

        <p class="sayso-caption" aria-live="polite">
          {{ step.caption }}
        </p>

        <ul class="sayso-left" :class="{ 'is-visible': step.id === 'done' }" aria-label="What one signature leaves behind">
          <li v-for="(item, itemIndex) in story.leftBehind" :key="item" :style="{ '--i': itemIndex }">
            <Icon name="ph:check" /> {{ item }}
          </li>
        </ul>

        <div class="sayso-foot">
          <button type="button" class="sayso-replay" @click="replay">
            <Icon name="ph:arrow-clockwise" /> Replay
          </button>
          <p class="sayso-disclosure">
            {{ story.disclosure }}
          </p>
        </div>
      </div>
    </div>
  </SceneFrame>
</template>

<style>
.sayso {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.5rem;
  padding: 1.25rem;
  --sayso-lime: #b8f26b;
  --sayso-green: #0f2a22;
  --sayso-cream: #f4f2ec;
}

@media (min-width: 48rem) {
  .sayso {
    grid-template-columns: auto minmax(0, 1fr);
    align-items: center;
    gap: 2.5rem;
    padding: 2rem;
  }
}

.sayso-phone-col {
  display: flex;
  justify-content: center;
}

/* The phone. */
.phone {
  position: relative;
  width: min(17rem, 78vw);
  aspect-ratio: 9 / 18.6;
  padding: 0.55rem;
  border-radius: 2.6rem;
  background: linear-gradient(160deg, #2a3038, #0c0f12 40%, #1c2127);
  box-shadow:
    inset 0 0 0 1.5px rgb(255 255 255 / 0.14),
    0 30px 60px -20px rgb(0 0 0 / 0.7),
    0 0 0 1px rgb(0 0 0 / 0.6);
}

.phone-island {
  position: absolute;
  top: 1.15rem;
  left: 50%;
  z-index: 2;
  width: 5rem;
  height: 1.35rem;
  margin-left: -2.5rem;
  border-radius: 999px;
  background: #050607;
}

.phone-screen {
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;
  border-radius: 2.1rem;
  background: var(--sayso-cream);
  color: var(--sayso-green);
  overflow: hidden;
  transition: background-color 0.5s;
}

.sayso[data-step="send"] .phone-screen {
  background:
    radial-gradient(90% 60% at 80% 100%, rgb(240 140 60 / 0.5), transparent 70%),
    linear-gradient(170deg, #0f3b30, #0a211b 70%);
  color: #fff;
}

.phone-status {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.95rem 1.35rem 0;
  font-size: 0.7rem;
  font-weight: 600;
}

.phone-status-icons {
  display: inline-flex;
  gap: 0.2rem;
  font-size: 0.8rem;
}

.phone-view {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 1.5rem 1rem 1.1rem;
  min-height: 0;
}

.phone-view-enter-active,
.phone-view-leave-active {
  transition: opacity 0.3s var(--ease-out-quart), transform 0.45s var(--ease-out-expo);
}

.phone-view-enter-from {
  opacity: 0;
  transform: translate3d(0.9rem, 0, 0);
}

.phone-view-leave-to {
  opacity: 0;
  transform: translate3d(-0.9rem, 0, 0);
}

/* Send: the lock screen. */
.phone-lock {
  align-items: center;
  text-align: center;
}

.phone-lock-date {
  margin-top: 1.2rem;
  font-size: 0.8rem;
  opacity: 0.85;
}

.phone-lock-time {
  font-size: 3.6rem;
  line-height: 1;
  font-weight: 600;
  letter-spacing: -0.04em;
}

.phone-notification {
  display: flex;
  gap: 0.6rem;
  margin-top: auto;
  margin-bottom: 1.2rem;
  padding: 0.7rem;
  border-radius: 1.1rem;
  background: rgb(255 255 255 / 0.16);
  -webkit-backdrop-filter: blur(12px);
  backdrop-filter: blur(12px);
  text-align: left;
  animation: phone-notify 0.9s var(--ease-out-expo) 0.5s both;
}

@keyframes phone-notify {
  from {
    opacity: 0;
    transform: translate3d(0, 1.5rem, 0) scale(0.94);
  }
}

.phone-app-icon {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 2px;
  width: 2rem;
  height: 2rem;
  border-radius: 0.55rem;
  background: var(--sayso-lime);
}

.phone-app-icon i {
  width: 2.5px;
  border-radius: 2px;
  background: var(--sayso-green);
}

.phone-app-icon i:nth-child(1) { height: 0.5rem; }
.phone-app-icon i:nth-child(2) { height: 1rem; }
.phone-app-icon i:nth-child(3) { height: 0.7rem; }

.phone-notification-from {
  display: flex;
  justify-content: space-between;
  font-size: 0.72rem;
  font-weight: 600;
}

.phone-notification-from span {
  font-weight: 400;
  opacity: 0.7;
}

.phone-notification-text {
  margin-top: 0.15rem;
  font-size: 0.72rem;
  line-height: 1.35;
  overflow-wrap: anywhere;
}

/* The app screens. */
.phone-step {
  font-size: 0.66rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: #3d6a5c;
}

.phone-finder {
  position: relative;
  display: grid;
  place-items: center;
  margin-top: 0.8rem;
  aspect-ratio: 4 / 3;
  border-radius: 1rem;
  background: #10201b;
  overflow: hidden;
}

.phone-passport {
  position: relative;
  display: grid;
  grid-template-columns: 34% 1fr;
  gap: 0.5rem;
  width: 82%;
  padding: 0.6rem;
  border-radius: 0.5rem;
  background: linear-gradient(140deg, #e9e2d0, #cfc6ad);
  box-shadow: 0 8px 20px rgb(0 0 0 / 0.4);
}

.phone-passport-photo {
  aspect-ratio: 3 / 4;
  border-radius: 0.25rem;
  background: linear-gradient(160deg, #9aa39a, #6f7a72);
}

.phone-passport-lines {
  display: grid;
  gap: 0.3rem;
  align-content: start;
}

.phone-passport-lines i {
  height: 0.3rem;
  border-radius: 2px;
  background: rgb(15 42 34 / 0.35);
}

.phone-passport-lines i:nth-child(2) { width: 70%; }
.phone-passport-lines i:nth-child(3) { width: 50%; }

.phone-passport-mrz {
  grid-column: 1 / -1;
  font-family: "JetBrains Mono", ui-monospace, monospace;
  font-size: 0.42rem;
  letter-spacing: 0.04em;
  color: rgb(15 42 34 / 0.8);
  white-space: nowrap;
  overflow: hidden;
}

.phone-scanline {
  position: absolute;
  left: 6%;
  right: 6%;
  height: 2px;
  border-radius: 2px;
  background: var(--sayso-lime);
  box-shadow: 0 0 14px 3px rgb(184 242 107 / 0.6);
  animation: phone-scan 1.8s var(--ease-in-out-quart) 0.3s 2 both;
}

@keyframes phone-scan {
  0% {
    top: 8%;
    opacity: 0;
  }
  15%,
  85% {
    opacity: 1;
  }
  100% {
    top: 92%;
    opacity: 0;
  }
}

.phone-fields {
  display: grid;
  gap: 0.4rem;
  margin-top: 0.8rem;
}

.phone-fields > div {
  display: flex;
  justify-content: space-between;
  gap: 0.6rem;
  padding: 0.5rem 0.65rem;
  border-radius: 0.6rem;
  background: #fff;
  font-size: 0.7rem;
  animation: phone-field 0.6s var(--ease-out-expo) both;
  animation-delay: calc(1.5s + var(--i) * 0.45s);
}

@keyframes phone-field {
  from {
    opacity: 0;
    transform: translate3d(0, 0.5rem, 0);
  }
}

.phone-fields dt {
  color: #5c7a70;
}

.phone-fields dd {
  font-weight: 600;
  text-align: right;
}

.phone-voice {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  margin-top: 0.8rem;
  padding: 0.7rem;
  border-radius: 1rem;
  background: #10201b;
}

.phone-avatar {
  flex: none;
  display: grid;
  place-items: center;
  width: 2.6rem;
  height: 2.6rem;
  border-radius: 50%;
  background: var(--sayso-lime);
  color: var(--sayso-green);
  font-size: 0.8rem;
  font-weight: 700;
  box-shadow: 0 0 0 3px rgb(184 242 107 / 0.25);
}

.phone-wave {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 2rem;
}

.phone-wave i {
  width: 3px;
  height: 100%;
  border-radius: 3px;
  background: var(--sayso-lime);
  transform: scaleY(0.2);
  animation: phone-wave 0.9s ease-in-out infinite alternate;
  animation-delay: calc(var(--n) * -0.13s);
}

@keyframes phone-wave {
  to {
    transform: scaleY(1);
  }
}

.phone-sentence {
  margin-top: 0.8rem;
  padding: 0.7rem;
  border-radius: 0.8rem;
  background: #fff;
  font-size: 0.78rem;
  line-height: 1.5;
}

.phone-sentence span {
  color: rgb(15 42 34 / 0.3);
  animation: phone-word 0.25s linear both;
  animation-delay: calc(0.5s + var(--i) * 0.17s);
}

@keyframes phone-word {
  to {
    color: var(--sayso-green);
  }
}

.phone-consent {
  display: flex;
  align-items: flex-start;
  gap: 0.35rem;
  margin-top: 0.7rem;
  font-size: 0.68rem;
  font-weight: 600;
  color: #1c7a55;
  animation: phone-field 0.6s var(--ease-out-expo) 4s both;
}

.phone-consent svg {
  flex: none;
  margin-top: 0.1rem;
  font-size: 0.85rem;
}

/* Sign. */
.phone-pad {
  position: relative;
  flex: 1;
  min-height: 7rem;
  margin-top: 0.8rem;
  border-radius: 1rem;
  background: #fff;
  box-shadow: inset 0 0 0 1.5px rgb(15 42 34 / 0.12);
  overflow: hidden;
}

.phone-pad canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  max-width: none;
  touch-action: none;
  cursor: crosshair;
}

.phone-pad-demo {
  position: absolute;
  inset: 12% 6%;
  width: 88%;
  height: 76%;
  pointer-events: none;
}

.phone-pad-demo path {
  stroke: rgb(15 42 34 / 0.55);
  stroke-width: 2.2;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  animation: phone-sign 2.6s var(--ease-in-out-quart) 0.9s both;
}

@keyframes phone-sign {
  to {
    stroke-dashoffset: 0;
  }
}

.phone-pad-line {
  position: absolute;
  left: 8%;
  right: 8%;
  bottom: 22%;
  height: 1px;
  background: rgb(15 42 34 / 0.2);
  pointer-events: none;
}

.phone-pad-hint {
  position: absolute;
  left: 8%;
  bottom: 8%;
  font-size: 0.62rem;
  color: rgb(15 42 34 / 0.5);
  pointer-events: none;
}

.phone-pad-actions {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 0.5rem;
  margin-top: 0.7rem;
}

.phone-button {
  min-height: 2.75rem;
  padding: 0 1rem;
  border-radius: 999px;
  background: var(--sayso-green);
  color: #fff;
  font-size: 0.8rem;
  font-weight: 600;
  transition: background-color 0.2s, opacity 0.2s;
}

.phone-button:hover {
  background: #17503f;
}

.phone-button.is-quiet {
  background: transparent;
  color: var(--sayso-green);
  box-shadow: inset 0 0 0 1.5px rgb(15 42 34 / 0.2);
}

.phone-button:disabled {
  opacity: 0.4;
  cursor: default;
}

/* Done. */
.phone-done {
  align-items: center;
  justify-content: center;
  text-align: center;
}

.phone-seal {
  display: grid;
  place-items: center;
  width: 4rem;
  height: 4rem;
  border-radius: 50%;
  background: var(--sayso-lime);
  color: var(--sayso-green);
  font-size: 2.2rem;
  animation: phone-seal 0.8s var(--ease-out-expo) 0.15s both;
}

@keyframes phone-seal {
  from {
    opacity: 0;
    transform: scale(0.4) rotate(-30deg);
  }
}

.phone-done-title {
  margin-top: 0.9rem;
  font-size: 1.25rem;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.phone-done-name {
  font-size: 0.8rem;
  color: #3d6a5c;
}

.phone-fingerprint {
  margin-top: 1rem;
  padding: 0.6rem 0.8rem;
  border-radius: 0.8rem;
  background: #fff;
  font-size: 0.62rem;
  color: #5c7a70;
}

.phone-fingerprint code {
  display: block;
  margin-top: 0.2rem;
  font-size: 0.82rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--sayso-green);
}

.phone-done-note {
  margin-top: 0.7rem;
  max-width: 12rem;
  font-size: 0.64rem;
  line-height: 1.4;
  color: #5c7a70;
}

/* Beside the phone. */
.sayso-steps {
  display: flex;
  gap: 0.35rem;
}

.sayso-steps > li {
  flex: 1;
  min-width: 0;
}

.sayso-step {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.3rem;
  width: 100%;
  min-height: 3.4rem;
  padding: 0.65rem 0.2rem 0.5rem;
  border-top: 2px solid var(--rule);
  text-align: left;
  color: var(--faint);
  transition: color 0.3s, border-color 0.3s;
}

.sayso-step.is-past {
  border-color: rgb(184 242 107 / 0.6);
  color: var(--muted);
}

.sayso-step.is-active {
  color: var(--fg);
  border-color: rgb(255 255 255 / 0.25);
}

.sayso-step:hover {
  color: var(--fg);
}

.sayso-step-number {
  font-family: "JetBrains Mono", ui-monospace, monospace;
  font-size: 0.62rem;
  letter-spacing: 0.1em;
}

.sayso-step-label {
  font-size: 0.92rem;
  font-weight: 550;
  letter-spacing: -0.01em;
}

.sayso-step-progress {
  position: absolute;
  top: -2px;
  left: 0;
  width: 100%;
  height: 2px;
  background: var(--sayso-lime);
  transform-origin: 0 50%;
  animation: sayso-progress linear both;
}

.sayso-step.is-active:not(:has(.sayso-step-progress)) {
  border-color: var(--sayso-lime);
}

@keyframes sayso-progress {
  from {
    transform: scaleX(0);
  }
}

.sayso-caption {
  margin-top: 1.25rem;
  min-height: 3.2em;
  font-size: clamp(1.05rem, 0.95rem + 0.5vw, 1.3rem);
  line-height: 1.35;
  letter-spacing: -0.015em;
}

.sayso-left {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.5rem 1rem;
  margin-top: 1rem;
  font-size: 0.82rem;
  color: var(--muted);
}

@media (max-width: 29.99rem) {
  .sayso-left {
    grid-template-columns: 1fr;
  }
}

/* Readable from the start as what is about to happen; each item lights up at Done. */
.sayso-left li {
  display: flex;
  align-items: flex-start;
  gap: 0.45rem;
  color: var(--faint);
  transition: color 0.5s;
  transition-delay: calc(0.3s + var(--i) * 0.12s);
}

.sayso-left li svg {
  flex: none;
  margin-top: 0.2rem;
  color: var(--sayso-lime);
  opacity: 0.3;
  transform: scale(0.8);
  transition: opacity 0.4s, transform 0.5s var(--ease-out-expo);
  transition-delay: inherit;
}

.sayso-left.is-visible li {
  color: var(--fg);
}

.sayso-left.is-visible li svg {
  opacity: 1;
  transform: none;
}

.sayso-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem 1.25rem;
  margin-top: 1.5rem;
  padding-top: 1rem;
  border-top: 1px solid var(--rule);
}

.sayso-replay {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  min-height: 2.5rem;
  padding: 0 0.9rem;
  border-radius: 999px;
  border: 1px solid var(--rule-strong);
  font-size: 0.82rem;
  color: var(--muted);
  transition: color 0.2s, border-color 0.2s;
}

.sayso-replay:hover {
  color: var(--fg);
  border-color: var(--fg);
}

.sayso-disclosure {
  font-size: 0.75rem;
  color: var(--faint);
}
</style>
