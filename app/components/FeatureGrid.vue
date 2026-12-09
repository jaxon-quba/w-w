<script setup lang="ts">
import type { Feature } from '#content'

/** A grid of capabilities: icon, title and one or two sentences each. */
withDefaults(defineProps<{
  items: Feature[]
  /** How many columns on wide screens. */
  columns?: 2 | 3 | 4
}>(), {
  columns: 3,
})
</script>

<template>
  <ul class="feature-grid ruled" :class="`cols-${columns}`">
    <li v-for="(item, index) in items" :key="item.title" class="feature-card" data-reveal :style="{ '--reveal-i': index % columns }">
      <span class="icon-tile" aria-hidden="true"><Icon :name="item.icon" /></span>
      <h3 class="t-h4 mt-5">
        {{ item.title }}
      </h3>
      <p class="mt-2 text-muted">
        {{ item.body }}
      </p>
    </li>
  </ul>
</template>

<style>
.feature-grid {
  display: grid;
}

@media (min-width: 40rem) {
  .feature-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 64rem) {
  .feature-grid.cols-3 {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .feature-grid.cols-4 {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

.feature-card {
  padding: clamp(1.4rem, 1rem + 1.2vw, 2rem);
  background: var(--bg);
  transition: background-color 0.4s;
}

.feature-card:hover {
  background: var(--bg-raised);
}
</style>
