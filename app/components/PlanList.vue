<script setup lang="ts">
import type { Plan } from '#content'

/** The plans of a product, side by side: a name and who it is for. Prices are on the product's own site. */
defineProps<{ plans: Plan[] }>()
</script>

<template>
  <ul class="plans ruled">
    <li v-for="(plan, index) in plans" :key="plan.name" class="plan" data-reveal :style="{ '--reveal-i': index }">
      <p class="t-label text-accent">
        0{{ index + 1 }}
      </p>
      <p class="plan-name">
        {{ plan.name }}
      </p>
      <p class="mt-auto pt-6 text-muted">
        {{ plan.detail }}
      </p>
    </li>
  </ul>
</template>

<style>
.plans {
  display: grid;
}

@media (min-width: 40rem) {
  .plans {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 72rem) {
  .plans {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

.plan {
  display: flex;
  flex-direction: column;
  min-height: 10rem;
  padding: 1.75rem;
  background: var(--bg);
}

.plan-name {
  margin-top: 1rem;
  font-size: clamp(1.6rem, 1.3rem + 1vw, 2.1rem);
  line-height: 1.05;
  letter-spacing: -0.035em;
  font-weight: 500;
}
</style>
