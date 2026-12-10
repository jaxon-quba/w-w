<script setup lang="ts">
import type { Fact } from '#content'

/** A row of short facts: a large value with a small label under it. */
defineProps<{ items: Fact[] }>()
</script>

<template>
  <dl class="fact-row" :style="{ '--count': Math.min(items.length, 4) }">
    <div v-for="fact in items" :key="fact.label">
      <dt>{{ fact.label }}</dt>
      <dd>{{ fact.value }}</dd>
    </div>
  </dl>
</template>

<style>
.fact-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.5rem 1.25rem;
  padding-top: 1.75rem;
  border-top: 1px solid var(--rule);
}

@media (min-width: 48rem) {
  .fact-row {
    grid-template-columns: repeat(var(--count), minmax(0, 1fr));
    gap: 2rem;
  }
}

/* Reversed so the value shows above its label; "flex-end" is then the top,
   which keeps the values on one line when the labels differ in length. */
.fact-row > div {
  display: flex;
  flex-direction: column-reverse;
  justify-content: flex-end;
  gap: 0.45rem;
}

.fact-row dd {
  font-size: clamp(1.6rem, 1.2rem + 1.5vw, 2.4rem);
  line-height: 1;
  letter-spacing: -0.04em;
  font-weight: 500;
}

.fact-row dt {
  max-width: 16rem;
  font-size: 0.875rem;
  line-height: 1.4;
  color: var(--muted);
}
</style>
