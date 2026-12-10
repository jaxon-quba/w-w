<script setup lang="ts">
import type { Formation } from '#content'

/**
 * A still frame of the world at one station, drawn ahead of time by
 * `npm run stills`. It is what a visitor sees first, and all a visitor sees
 * of the world with reduced motion, on an old browser or on a slow device.
 * When the live world is running it fades away.
 *
 * The frame is shown at the window's height with its sides cut off, which is
 * exactly how the live world fills a window: so it lies where the world will
 * be, and the change from one to the other cannot be seen.
 */
defineProps<{
  /** A station's name, or `build-2` for one shape of the build station. */
  station: Formation | `build-${number}`
  /** The frame at the top of a page loads at once; the others when they are near. */
  eager?: boolean
}>()
</script>

<template>
  <picture class="still" aria-hidden="true">
    <source media="(max-aspect-ratio: 4/5), (max-width: 47.99rem)" type="image/avif" :srcset="`/world/${station}-tall.avif`">
    <source media="(max-aspect-ratio: 4/5), (max-width: 47.99rem)" type="image/webp" :srcset="`/world/${station}-tall.webp`">
    <source type="image/avif" :srcset="`/world/${station}-wide.avif`">
    <img
      :src="`/world/${station}-wide.webp`"
      alt=""
      :loading="eager ? 'eager' : 'lazy'"
      :fetchpriority="eager ? 'high' : undefined"
      decoding="async"
    >
  </picture>
</template>

<style>
/* One screen high, at the top of its section: the same picture the world would draw there. */
.still {
  position: absolute;
  inset: 0 0 auto;
  z-index: 0;
  height: var(--world-h, 100svh);
  pointer-events: none;
  transition: opacity 0.9s var(--ease-out);
}

.still img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
}

html[data-world="live"] .still {
  opacity: 0;
}

/* Where the page goes on below the frame (every page but the home page), its lower edge fades into the page. */
.one-screen .still::after,
.start .still::after {
  content: "";
  position: absolute;
  inset: auto 0 0;
  height: 10%;
  background: linear-gradient(to bottom, rgb(244 243 239 / 0), var(--color-paper));
}
</style>
