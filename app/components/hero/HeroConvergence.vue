<script setup lang="ts">
import { homePage } from '#content'
import type { ThreadScene } from '~/utils/thread-scene'
import { createWorkerThreadScene } from '~/utils/thread-scene-client'
import { createThreads, LINE_HEX, threadPath } from '~/utils/threads'

/**
 * The home page hero: scattered threads converge on the YBX mark, and one
 * line leaves it. That line is the spine that runs down the rest of the page.
 *
 * What is painted first is an SVG poster of the threads, rendered on the
 * server. When WebGL2 is available, motion is welcome and the device keeps
 * up, the live scene fades in over it. Otherwise the poster stays. The live
 * scene is drawn by a worker, so it costs the page itself nothing.
 */
const hero = homePage.hero

const layouts = { wide: createThreads('wide'), tall: createThreads('tall') }

const scene = ref<HTMLElement | null>(null)
const canvas = ref<HTMLCanvasElement | null>(null)
const live = ref(false)

let threadScene: ThreadScene | null = null
let resizeObserver: ResizeObserver | null = null
let visibility: IntersectionObserver | null = null
let wideQuery: MediaQueryList | null = null
let inView = true
let revealTimer: ReturnType<typeof setTimeout> | undefined

const variant = () => (wideQuery?.matches ? 'wide' : 'tall')

function sync() {
  if (!threadScene) return
  if (live.value && inView && !document.hidden) threadScene.start()
  else threadScene.stop()
}

function onPointerMove(event: PointerEvent) {
  if (!threadScene || !scene.value || event.pointerType !== 'mouse') return
  const rect = scene.value.getBoundingClientRect()
  threadScene.setPointer((event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height, true)
}

function onPointerLeave() {
  threadScene?.setPointer(0.5, 0.5, false)
}

function onLayoutChange() {
  threadScene?.setLayout(layouts[variant()])
}

let disposed = false
let sceneReady = false
let posterDone = false

/** The live scene replaces the poster once it is ready and the poster has finished drawing itself. */
function revealWhenReady() {
  if (disposed || !threadScene || !sceneReady || !posterDone) return
  live.value = true
  sync()
}

/** Goes back to the poster for good: the scene failed, or the device cannot keep up. */
function dropLiveScene() {
  live.value = false
  threadScene?.destroy()
  threadScene = null
}

/** Sets up the live scene. Runs once the page is idle, so it never competes with the page starting up. */
function startLiveScene() {
  const element = scene.value
  const target = canvas.value
  if (disposed || !element || !target) return

  wideQuery = window.matchMedia('(min-width: 64rem)')
  threadScene = createWorkerThreadScene(target, layouts[variant()], {
    ready: () => {
      sceneReady = true
      revealWhenReady()
    },
    failed: dropLiveScene,
    slow: dropLiveScene,
  })
  if (!threadScene) return

  const pixelRatio = () => Math.min(window.devicePixelRatio || 1, wideQuery?.matches ? 2 : 1.75)
  resizeObserver = new ResizeObserver(() => {
    threadScene?.resize(element.clientWidth, element.clientHeight, pixelRatio())
  })
  resizeObserver.observe(element)
  threadScene.resize(element.clientWidth, element.clientHeight, pixelRatio())

  visibility = new IntersectionObserver(([entry]) => {
    inView = entry?.isIntersecting ?? true
    sync()
  })
  visibility.observe(element)

  wideQuery.addEventListener('change', onLayoutChange)
  document.addEventListener('visibilitychange', sync)

  // Let the poster finish drawing itself before the live scene comes in over it.
  revealTimer = setTimeout(() => {
    posterDone = true
    revealWhenReady()
  }, Math.max(0, 1700 - (performance.now() - mountedAt)))
}

let mountedAt = 0
let idleHandle: number | undefined

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return

  mountedAt = performance.now()
  if ('requestIdleCallback' in window) idleHandle = window.requestIdleCallback(() => { startLiveScene() }, { timeout: 1200 })
  else revealTimer = setTimeout(startLiveScene, 300)
})

onBeforeUnmount(() => {
  disposed = true
  if (idleHandle !== undefined) window.cancelIdleCallback(idleHandle)
  clearTimeout(revealTimer)
  resizeObserver?.disconnect()
  visibility?.disconnect()
  wideQuery?.removeEventListener('change', onLayoutChange)
  document.removeEventListener('visibilitychange', sync)
  threadScene?.destroy()
  threadScene = null
})
</script>

<template>
  <section class="hero grain" data-theme="ink" @pointermove="onPointerMove" @pointerleave="onPointerLeave">
    <div class="hero-upper">
      <div ref="scene" class="hero-scene" :class="{ 'is-live': live }" aria-hidden="true">
        <svg
          v-for="(layout, name) in layouts"
          :key="name"
          class="hero-poster"
          :class="`hero-poster-${name}`"
          viewBox="0 0 1 1"
          preserveAspectRatio="none"
          fill="none"
        >
          <defs>
            <linearGradient
              v-for="(thread, index) in layout.threads"
              :id="`thread-${name}-${index}`"
              :key="index"
              gradientUnits="userSpaceOnUse"
              :x1="thread.start[0]"
              :y1="thread.start[1]"
              :x2="layout.focus[0]"
              :y2="layout.focus[1]"
            >
              <stop offset="0" :stop-color="thread.hex" stop-opacity="0.05" />
              <stop offset="0.45" :stop-color="thread.hex" stop-opacity="0.4" />
              <stop offset="0.9" :stop-color="LINE_HEX" stop-opacity="0.95" />
            </linearGradient>
          </defs>
          <path
            v-for="(thread, index) in layout.threads"
            :key="index"
            :d="threadPath(thread, layout.focus)"
            :stroke="`url(#thread-${name}-${index})`"
            vector-effect="non-scaling-stroke"
            stroke-width="1.4"
            stroke-linecap="round"
          />
        </svg>
        <canvas ref="canvas" class="hero-canvas" />
        <div class="hero-shade" />
      </div>

      <div class="wrap hero-content">
        <p class="t-label rise flex items-center gap-3 text-muted" style="--d: 0">
          <span class="hero-eyebrow-line" aria-hidden="true" />
          {{ hero.eyebrow }}
        </p>
        <h1 class="t-hero hero-title mt-7" :aria-label="hero.lines.map(line => line.replace(/_/g, '')).join(' ')">
          <Headline
            v-for="(line, index) in hero.lines"
            :key="index"
            tag="span"
            :text="line"
            :reveal="false"
            :offset="index * 3"
            class="words-rise block"
            aria-hidden="true"
          />
        </h1>
        <p class="t-lead rise-solid mt-8 max-w-[34rem] text-muted" style="--d: 5">
          {{ hero.body }}
        </p>
        <div class="rise mt-10 flex flex-wrap items-center gap-3" style="--d: 6">
          <Btn brief size="lg">
            {{ hero.primary }}
          </Btn>
          <Btn :to="hero.secondary.href" variant="secondary" size="lg" :arrow="false">
            {{ hero.secondary.label }}
          </Btn>
        </div>
      </div>

      <!-- Where the threads meet. The line starts under it. -->
      <div class="hero-focus" data-spine-start aria-hidden="true">
        <span class="hero-focus-ring" />
        <span class="hero-focus-pulse" />
        <LogoMark class="hero-focus-mark" />
      </div>
    </div>

    <div class="wrap hero-lower">
      <span class="hero-turn" data-spine-turn aria-hidden="true" />
      <dl class="hero-facts">
        <div v-for="(fact, index) in hero.facts" :key="fact.label" class="rise" :style="{ '--d': 8 + index }">
          <dt class="t-small text-muted">
            {{ fact.label }}
          </dt>
          <dd class="hero-fact-value">
            {{ fact.value }}
          </dd>
        </div>
      </dl>
    </div>
  </section>
</template>

<style>
.hero {
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: max(100svh, 44rem);
  overflow: hidden;

  --focus-x: 50%;
  --focus-size: 5.25rem;
}

@media (min-width: 64rem) {
  .hero {
    min-height: max(100svh, 46rem);
    --focus-x: 73.5%;
    --focus-size: 6.75rem;
  }
}

.hero-upper {
  position: relative;
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  /* Room below the text for the threads to gather before they meet. */
  padding-top: calc(var(--header-h) + 2.5rem);
  padding-bottom: calc(var(--focus-size) / 2 + 9rem);
}

@media (min-width: 64rem) {
  .hero-upper {
    padding-top: calc(var(--header-h) + 1.25rem);
    padding-bottom: calc(var(--focus-size) / 2 + 1.5rem);
  }
}

.hero-scene {
  position: absolute;
  inset: 0;
  z-index: -1;
}

.hero-poster,
.hero-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

/* The poster draws itself from the edges towards the meeting point. */
.hero-poster {
  animation: poster-draw 1.5s var(--ease-out-quart) 0.15s both;
  transition: opacity 0.9s var(--ease-out-quart);
}

.hero-poster-wide {
  display: none;
}

@media (min-width: 64rem) {
  .hero-poster-wide {
    display: block;
  }

  .hero-poster-tall {
    display: none;
  }
}

@keyframes poster-draw {
  from {
    clip-path: inset(0 0 100% 0);
    opacity: 0.4;
  }
  to {
    clip-path: inset(0 0 0 0);
    opacity: 1;
  }
}

.hero-canvas {
  opacity: 0;
  transition: opacity 0.9s var(--ease-out-quart);
}

.hero-scene.is-live .hero-canvas {
  opacity: 1;
}

.hero-scene.is-live .hero-poster {
  opacity: 0;
}

/* Keeps the text legible where threads pass behind it. */
.hero-shade {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(to bottom, rgb(7 9 11 / 0.72) 0%, rgb(7 9 11 / 0.55) 55%, rgb(7 9 11 / 0) 82%);
}

@media (min-width: 64rem) {
  .hero-shade {
    background:
      linear-gradient(to right, rgb(7 9 11 / 0.9) 0%, rgb(7 9 11 / 0.6) 34%, rgb(7 9 11 / 0) 58%);
  }
}

.hero-content {
  position: relative;
}

.hero-title {
  max-width: 12ch;
}

@media (min-width: 64rem) {
  .hero-content {
    /* Leave the right of the hero to the threads. */
    padding-right: 34%;
  }

  /* On wide screens the title also answers to the screen's height, so the
     mark and the facts below it stay in view on a laptop. */
  .hero-title {
    font-size: min(clamp(2.85rem, 1.05rem + 7.4vw, 7.75rem), 11.4svh);
  }
}

.hero-eyebrow-line {
  display: inline-block;
  width: 2.5rem;
  height: 1px;
  background: var(--accent);
}

.hero-focus {
  position: absolute;
  left: var(--focus-x);
  bottom: 0;
  width: var(--focus-size);
  height: var(--focus-size);
  transform: translate(-50%, 50%);
  display: grid;
  place-items: center;
  animation: focus-in 1.1s var(--ease-out-expo) 1.05s both;
}

@keyframes focus-in {
  from {
    opacity: 0;
    transform: translate(-50%, 50%) scale(0.6);
  }
}

.hero-focus-ring {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background:
    radial-gradient(circle at 50% 30%, rgb(45 212 191 / 0.22), rgb(7 9 11 / 0.96) 62%),
    var(--color-ink-900);
  border: 1px solid rgb(45 212 191 / 0.45);
  box-shadow:
    0 0 0 0.5rem rgb(45 212 191 / 0.05),
    0 0 4rem 0.5rem rgb(45 212 191 / 0.22);
}

.hero-focus-pulse {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 1px solid rgb(45 212 191 / 0.6);
  animation: pulse-ring 3.2s var(--ease-out-quart) 2.2s infinite;
}

.hero-focus-mark {
  position: relative;
  width: 46%;
  color: #eafffb;
  filter: drop-shadow(0 0 0.6rem rgb(45 212 191 / 0.7));
}

.hero-lower {
  position: relative;
  padding-top: calc(var(--focus-size) / 2 + 2.25rem);
  padding-bottom: clamp(1.75rem, 1rem + 2vw, 2.75rem);
}

/* The height at which the line turns towards the rail. */
.hero-turn {
  position: absolute;
  left: 0;
  top: calc(var(--focus-size) / 2 + 1.1rem);
  width: 0;
  height: 0;
}

.hero-facts {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.5rem 1.25rem;
}

@media (min-width: 64rem) {
  .hero-facts {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 2rem;
    /* Stay clear of the mark and the line that drops from it. */
    padding-right: 34%;
  }
}

.hero-facts > div {
  display: flex;
  flex-direction: column-reverse;
  gap: 0.35rem;
}

.hero-fact-value {
  font-size: clamp(1.75rem, 1.3rem + 1.6vw, 2.6rem);
  line-height: 1;
  letter-spacing: -0.04em;
  font-weight: 500;
}
</style>
