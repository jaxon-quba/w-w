<script setup lang="ts">
import type { SceneName } from '#content'

/**
 * A small line drawing for each product, in the language of the site:
 * lines that split, meet, slide and sign.
 */
defineProps<{ name: SceneName }>()
</script>

<template>
  <svg class="product-glyph" viewBox="0 0 120 80" fill="none" aria-hidden="true">
    <!-- FlavorAI: three answers checked into one. -->
    <g v-if="name === 'verify'">
      <path class="glyph-thread" d="M8 14 C40 14 44 40 70 40" />
      <path class="glyph-thread" d="M8 40 H70" />
      <path class="glyph-thread is-held" d="M8 66 C30 66 36 54 46 50" />
      <path class="glyph-line" d="M70 40 H96" />
      <circle class="glyph-node" cx="70" cy="40" r="4" />
      <path class="glyph-line" d="M100 40 l5 5 l9 -11" />
    </g>

    <!-- FlavorAI API: one endpoint fanning out to many models. -->
    <g v-else-if="name === 'router'">
      <path class="glyph-line" d="M6 40 H40" />
      <path class="glyph-thread" d="M40 40 C70 40 62 10 112 10" />
      <path class="glyph-thread" d="M40 40 C70 40 66 25 112 25" />
      <path class="glyph-line" d="M40 40 H112" />
      <path class="glyph-thread" d="M40 40 C70 40 66 55 112 55" />
      <path class="glyph-thread" d="M40 40 C70 40 62 70 112 70" />
      <circle class="glyph-node" cx="40" cy="40" r="4" />
      <circle class="glyph-dot" cx="112" cy="40" r="2.5" />
    </g>

    <!-- FlavorGPT: a workspace with a tool panel sliding in. -->
    <g v-else-if="name === 'workspace'">
      <rect class="glyph-thread" x="8" y="10" width="104" height="60" rx="6" />
      <path class="glyph-thread" d="M8 22 H112" />
      <rect class="glyph-line" x="8" y="22" width="34" height="48" rx="0" />
      <path class="glyph-line" d="M16 34 H34 M16 43 H30 M16 52 H34" />
      <path class="glyph-thread" d="M56 46 H98" />
      <circle class="glyph-dot" cx="100" cy="46" r="2.5" />
    </g>

    <!-- Sayso: a voice, then a signature. -->
    <g v-else>
      <path class="glyph-thread" d="M10 30 V44 M18 24 V50 M26 32 V42 M34 20 V54 M42 30 V44" />
      <path class="glyph-line" d="M54 50 c6 -18 12 -28 16 -26 c5 2 -4 26 1 27 c5 1 9 -18 15 -18 c5 0 -1 16 4 16 c6 0 8 -14 14 -15 c5 -1 1 12 6 12" />
      <path class="glyph-thread" d="M52 62 H112" />
    </g>
  </svg>
</template>

<style>
.product-glyph {
  width: 100%;
  height: auto;
}

.product-glyph path,
.product-glyph rect,
.product-glyph circle {
  stroke-width: 1.5;
  stroke-linecap: round;
  stroke-linejoin: round;
  vector-effect: non-scaling-stroke;
}

.glyph-thread {
  stroke: var(--faint);
}

.glyph-thread.is-held {
  stroke-dasharray: 3 4;
}

.glyph-line {
  stroke: var(--accent);
}

.glyph-node {
  fill: var(--bg);
  stroke: var(--accent);
}

.glyph-dot {
  fill: var(--accent);
  stroke: none;
}
</style>
