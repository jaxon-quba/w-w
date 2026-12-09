<script setup lang="ts">
import { scenes } from '#content'

/**
 * FlavorGPT, as a scene: the real product in screenshots. Tabs switch between
 * parts of the workspace; side panels slide over the chat as they do in the app.
 */
const shots = scenes.workspaceShots
const base = shots[0]!

const root = ref<HTMLElement | null>(null)
const activeId = ref(base.id)
const autoplay = ref(true)
const visited = ref(new Set<string>([base.id]))

const active = computed(() => shots.find(shot => shot.id === activeId.value) ?? base)
const activeIndex = computed(() => shots.indexOf(active.value))

// With a mouse, the screenshot zooms in under the pointer so its text can be read.
const zoom = ref<{ x: number, y: number } | null>(null)

function onPointerMove(event: PointerEvent) {
  if (event.pointerType !== 'mouse') return
  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect()
  zoom.value = {
    x: ((event.clientX - rect.left) / rect.width) * 100,
    y: ((event.clientY - rect.top) / rect.height) * 100,
  }
  stop()
}

function onPointerLeave() {
  zoom.value = null
  start()
}

let timer: ReturnType<typeof setInterval> | undefined
let observer: IntersectionObserver | null = null
let inView = false

function show(id: string) {
  activeId.value = id
  visited.value.add(id)
}

function select(id: string) {
  autoplay.value = false
  stop()
  show(id)
}

function onKeydown(event: KeyboardEvent) {
  if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft' && event.key !== 'Home' && event.key !== 'End') return
  event.preventDefault()
  const count = shots.length
  const next = event.key === 'Home'
    ? 0
    : event.key === 'End'
      ? count - 1
      : (activeIndex.value + (event.key === 'ArrowRight' ? 1 : -1) + count) % count
  select(shots[next]!.id)
  nextTick(() => root.value?.querySelector<HTMLElement>(`#workspace-tab-${shots[next]!.id}`)?.focus())
}

function start() {
  stop()
  if (!autoplay.value || !inView) return
  timer = setInterval(() => {
    show(shots[(activeIndex.value + 1) % shots.length]!.id)
  }, 4200)
}

function stop() {
  clearInterval(timer)
  timer = undefined
}

onMounted(() => {
  if (!root.value) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) autoplay.value = false
  observer = new IntersectionObserver(([entry]) => {
    inView = entry?.isIntersecting ?? false
    if (inView) start()
    else stop()
  }, { threshold: 0.35 })
  observer.observe(root.value)
})

onBeforeUnmount(() => {
  stop()
  observer?.disconnect()
})
</script>

<template>
  <ScenesSceneFrame
    title="flavor-ai.tech"
    note="Real screenshots"
    label="Screenshots of the FlavorGPT workspace, switched with the tabs below."
  >
    <div ref="root" class="workspace">
      <div class="workspace-tabs" role="tablist" aria-label="Parts of the FlavorGPT workspace" @keydown="onKeydown">
        <button
          v-for="shot in shots"
          :id="`workspace-tab-${shot.id}`"
          :key="shot.id"
          type="button"
          role="tab"
          class="workspace-tab"
          :aria-selected="shot.id === activeId"
          aria-controls="workspace-panel"
          :tabindex="shot.id === activeId ? 0 : -1"
          @click="select(shot.id)"
        >
          {{ shot.label }}
        </button>
      </div>

      <div
        id="workspace-panel"
        class="workspace-stage"
        :class="`is-${active.kind}`"
        role="tabpanel"
        :aria-labelledby="`workspace-tab-${active.id}`"
        @pointermove="onPointerMove"
        @pointerleave="onPointerLeave"
      >
        <div
          class="workspace-zoom"
          :class="{ 'is-zoomed': zoom }"
          :style="zoom ? { transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined"
        >
          <!-- The chat is always underneath, as it is in the product. -->
          <Pic
            :name="base.image"
            :alt="active.id === base.id ? base.alt : ''"
            sizes="(min-width: 64rem) 52rem, 100vw"
            class="workspace-base"
            img-class="workspace-img"
          />

          <template v-for="shot in shots.slice(1)" :key="shot.id">
            <div
              v-if="visited.has(shot.id)"
              class="workspace-layer"
              :class="[`is-${shot.kind}`, { 'is-active': shot.id === activeId }]"
              :aria-hidden="shot.id !== activeId"
            >
              <Pic
                :name="shot.image"
                :alt="shot.id === activeId ? shot.alt : ''"
                :sizes="shot.kind === 'panel' ? '(min-width: 64rem) 24rem, 100vw' : '(min-width: 64rem) 52rem, 100vw'"
                img-class="workspace-img"
              />
            </div>
          </template>
        </div>
        <span class="workspace-hint" aria-hidden="true"><Icon name="ph:magnifying-glass-plus" /> Hover to zoom</span>
      </div>

      <p class="workspace-caption">
        <span class="t-label text-line-300">{{ String(activeIndex + 1).padStart(2, '0') }} / {{ String(shots.length).padStart(2, '0') }}</span>
        <span>{{ active.caption }}</span>
      </p>
    </div>
  </ScenesSceneFrame>
</template>

<style>
.workspace {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
}

.workspace-tabs {
  display: flex;
  gap: 0.25rem;
  padding: 0.6rem;
  overflow-x: auto;
  scrollbar-width: none;
  border-bottom: 1px solid var(--rule);
  mask-image: linear-gradient(to right, black calc(100% - 2rem), transparent);
}

.workspace-tabs::-webkit-scrollbar {
  display: none;
}

.workspace-tab {
  flex: none;
  min-height: 2.5rem;
  padding: 0 0.85rem;
  border-radius: 0.6rem;
  font-size: 0.84rem;
  font-weight: 500;
  color: var(--muted);
  white-space: nowrap;
  transition: color 0.2s, background-color 0.2s;
}

.workspace-tab:hover {
  color: var(--fg);
}

.workspace-tab[aria-selected="true"] {
  background: rgb(255 255 255 / 0.1);
  color: var(--fg);
}

.workspace-tab:last-child {
  margin-right: 1.5rem;
}

.workspace-stage {
  position: relative;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  background: #050505;
}

/* On phones a 16:9 screenshot is too small to read, so the stage is taller
   and side panels fill it. */
@media (max-width: 47.99rem) {
  .workspace-stage.is-panel {
    aspect-ratio: 3 / 4;
  }
}

.workspace-zoom {
  position: absolute;
  inset: 0;
  transition: transform 0.5s var(--ease-out-expo);
}

.workspace-zoom.is-zoomed {
  transform: scale(1.9);
}

.workspace-hint {
  position: absolute;
  right: 0.75rem;
  bottom: 0.75rem;
  display: none;
  align-items: center;
  gap: 0.35rem;
  padding: 0.3rem 0.6rem;
  border-radius: 999px;
  background: rgb(0 0 0 / 0.6);
  border: 1px solid var(--rule);
  font-size: 0.7rem;
  color: var(--muted);
  pointer-events: none;
  transition: opacity 0.3s;
}

@media (hover: hover) and (pointer: fine) {
  .workspace-hint {
    display: inline-flex;
  }

  .workspace-stage:hover .workspace-hint {
    opacity: 0;
  }
}

.workspace-base,
.workspace-layer {
  position: absolute;
  inset: 0;
}

.workspace-layer picture {
  display: block;
  width: 100%;
  height: 100%;
}

.workspace-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: left top;
}

.workspace-base {
  transition: filter 0.6s var(--ease-out-quart), opacity 0.6s;
}

.workspace-stage.is-panel .workspace-base {
  filter: blur(6px) brightness(0.5);
}

.workspace-layer {
  opacity: 0;
  visibility: hidden;
  transition: opacity 0.5s var(--ease-out-quart), transform 0.7s var(--ease-out-expo), visibility 0s 0.7s;
}

.workspace-layer.is-active {
  opacity: 1;
  visibility: visible;
  transition-delay: 0s;
}

/* Side panels slide in from the left, as in the product. They are shown
   larger than life so their fields can be read. */
.workspace-layer.is-panel {
  right: auto;
  width: 42%;
  transform: translate3d(-100%, 0, 0);
  box-shadow: 1.5rem 0 3rem rgb(0 0 0 / 0.5);
}

.workspace-layer.is-panel.is-active {
  transform: none;
}

@media (max-width: 47.99rem) {
  .workspace-layer.is-panel {
    width: 100%;
  }
}

.workspace-caption {
  display: flex;
  align-items: baseline;
  gap: 0.9rem;
  min-height: 4.4rem;
  padding: 0.9rem 1rem;
  border-top: 1px solid var(--rule);
  font-size: 0.9rem;
  line-height: 1.45;
  color: var(--muted);
}

.workspace-caption .t-label {
  flex: none;
}
</style>
