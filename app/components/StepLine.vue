<script setup lang="ts">
import type { Step } from '#content'

/** Steps as stations along one line: down the page on phones, across it on wide screens. */
defineProps<{ items: Step[] }>()
</script>

<template>
  <ol class="step-line" :style="{ '--count': items.length }">
    <li v-for="(step, index) in items" :key="step.title" data-reveal :style="{ '--reveal-i': index }">
      <span class="step-line-node" aria-hidden="true" />
      <p class="t-label text-accent">
        {{ String(index + 1).padStart(2, '0') }}
      </p>
      <h3 class="t-h4 mt-3">
        {{ step.title }}
      </h3>
      <p class="mt-2 text-muted">
        {{ step.body }}
      </p>
    </li>
  </ol>
</template>

<style>
.step-line {
  position: relative;
  display: grid;
  gap: 2.25rem;
  padding-left: 1.75rem;
}

.step-line::before {
  content: "";
  position: absolute;
  left: 4px;
  top: 0.4rem;
  bottom: 0.4rem;
  width: 1px;
  background: var(--rule-strong);
}

.step-line > li {
  position: relative;
}

.step-line-node {
  position: absolute;
  left: -1.75rem;
  top: 0.15rem;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--accent);
  box-shadow: 0 0 0 5px color-mix(in oklab, var(--accent) 16%, transparent);
}

@media (min-width: 64rem) {
  .step-line {
    grid-template-columns: repeat(var(--count), minmax(0, 1fr));
    gap: 2.5rem;
    padding-left: 0;
    padding-top: 2.25rem;
  }

  .step-line::before {
    left: 0;
    right: 0;
    top: 4px;
    bottom: auto;
    width: auto;
    height: 1px;
  }

  .step-line-node {
    left: 0;
    top: -2.25rem;
  }
}
</style>
