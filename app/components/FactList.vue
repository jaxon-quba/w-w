<script setup lang="ts">
import type { Fact } from '#content'

/** A few short facts side by side: a value, and under it what the value measures. */
defineProps<{ items: Fact[] }>()
</script>

<template>
  <dl class="facts">
    <div v-for="fact in items" :key="fact.label">
      <dt>{{ fact.label }}</dt>
      <dd>{{ fact.value }}</dd>
    </div>
  </dl>
</template>

<style>
.facts {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
  gap: 1.5rem 2rem;
  padding-top: 1.1rem;
  border-top: 1.5px solid var(--color-ink);
}

/* The value reads first, though the label comes first for screen readers. */
.facts > div {
  display: flex;
  flex-direction: column-reverse;
  justify-content: flex-end;
  gap: 0.45rem;
}

.facts dd {
  font-size: clamp(2rem, 1.5rem + 2vw, 3.4rem);
  font-weight: 700;
  font-stretch: 76%;
  line-height: 0.95;
  letter-spacing: -0.012em;
}

.facts dt {
  max-width: 24rem;
  font-size: 0.9375rem;
  line-height: 1.4;
  color: var(--color-ink-2);
}
</style>
