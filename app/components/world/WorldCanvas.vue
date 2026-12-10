<script setup lang="ts">
/**
 * The canvas the world is drawn on. It sits behind every page and never
 * takes a click. It appears once the first frame is drawn; until then, and
 * on devices that do not run the world, pages show still frames of the same
 * scene (see FilmStill.vue).
 */
const canvas = ref<HTMLCanvasElement | null>(null)
const world = useWorld()

onMounted(() => {
  // After the first paint, so the still frame and the words are on screen before any of this starts.
  const begin = () => { if (canvas.value) world.start(canvas.value) }
  requestAnimationFrame(() => setTimeout(begin, 30))
})

// The canvas leaves the page with its layout (the payment pages have none): the world stops with it.
onBeforeUnmount(() => world.stop())

// Styles elsewhere need to know whether the world is live: the still frames hide when it is.
watch(world.status, (status) => {
  if (import.meta.client) document.documentElement.dataset.world = status
}, { immediate: true })
</script>

<template>
  <div class="world" :data-status="world.status.value" aria-hidden="true">
    <canvas ref="canvas" class="world-canvas" />
  </div>
</template>

<style>
.world {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.9s var(--ease-out);
  contain: strict;
}

.world[data-status="live"] {
  opacity: 1;
}

.world-canvas {
  width: 100%;
  height: 100%;
}

/* On a page that is one screen and then more, the world is that first screen, and scrolls away with it. */
html[data-world-travels] .world {
  position: absolute;
  inset: 0 0 auto;
  height: var(--world-h, 100svh);
}

/* Its lower edge then meets the rest of the page, and fades into it. */
html[data-world-travels] .world::after {
  content: "";
  position: absolute;
  inset: auto 0 0;
  height: 10%;
  background: linear-gradient(to bottom, rgb(244 243 239 / 0), var(--color-paper));
}

/* Pages that are plain reading (the policies) and the payment pages cover the world. */
html[data-covered] .world {
  visibility: hidden;
}
</style>
