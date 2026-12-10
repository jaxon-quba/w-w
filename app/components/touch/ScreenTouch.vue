<script setup lang="ts">
import type { Screen } from '#content'
import { images } from '#build/ybx-images.mjs'

/**
 * A product's real screens, to touch. Picking one changes the picture the
 * flock's screen shows. Where the world is not running, the caller shows the
 * still frame of the same screen instead (`chosen` says which).
 */
const props = defineProps<{
  screens: Screen[]
  /** Whether this is the part of the page on screen: the world's picture is only changed when it is. */
  active?: boolean
}>()
const chosen = defineModel<number>('chosen', { default: 0 })

const world = useWorld()

/** A version of the picture large enough for the screen in the world. */
function pictureUrl(name: string): string {
  const variants = (images as Record<string, { webp: [number, string][] }>)[name]?.webp ?? []
  return (variants.find(([width]) => width >= 1200) ?? variants[variants.length - 1])?.[1] ?? ''
}

function show() {
  if (import.meta.client) world.setPicture(pictureUrl(props.screens[chosen.value]!.picture))
}

watch(chosen, show)
watch(() => props.active, (active) => { if (active) show() })
onMounted(show)
</script>

<template>
  <div class="screen-touch">
    <div class="screen-tabs" role="group" aria-label="Screen">
      <button
        v-for="(tab, index) in screens"
        :key="tab.label"
        type="button"
        class="chip chip-sheet"
        :aria-pressed="index === chosen"
        @click="chosen = index"
      >
        {{ tab.label }}
      </button>
    </div>
    <!-- The screen itself is drawn by the world, which a screen reader cannot see. -->
    <p class="sr-only" role="status">
      {{ screens[chosen]!.alt }}
    </p>
  </div>
</template>

<style>
.screen-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}
</style>
