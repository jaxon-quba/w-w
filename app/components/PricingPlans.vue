<script setup lang="ts">
import type { PricingPlan } from '#content'

/** Published plans of a product, side by side. */
defineProps<{ plans: PricingPlan[] }>()
</script>

<template>
  <ul class="plans ruled">
    <li v-for="(plan, index) in plans" :key="plan.name" class="plan" data-reveal :style="{ '--reveal-i': index }">
      <p class="t-label text-muted">
        {{ plan.name }}
      </p>
      <p class="plan-price">
        {{ plan.price }}
        <span v-if="plan.period">{{ plan.period }}</span>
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
  min-height: 12rem;
  padding: 1.75rem;
  background: var(--bg);
}

.plan-price {
  margin-top: 1.25rem;
  font-size: clamp(2rem, 1.5rem + 1.6vw, 2.9rem);
  line-height: 1;
  letter-spacing: -0.04em;
  font-weight: 500;
}

.plan-price span {
  font-size: 0.95rem;
  letter-spacing: 0;
  font-weight: 400;
  color: var(--muted);
}
</style>
