<script setup lang="ts">
import type { ProductExample } from '#content/product-types'

defineProps<{ exhibit: ProductExample }>()
</script>

<template>
  <figure class="product-exhibit">
    <figcaption>
      <span class="eyebrow exhibit-label">{{ exhibit.label }}</span>
      <span class="exhibit-title">{{ exhibit.title }}</span>
    </figcaption>

    <div v-if="exhibit.kind === 'request'" class="exhibit-request">
      <p class="exhibit-endpoint"><code>{{ exhibit.endpoint }}</code></p>
      <pre><code>{{ exhibit.body }}</code></pre>
    </div>
    <template v-else>
      <blockquote v-if="exhibit.kind === 'trace'" class="exhibit-passage">
        “{{ exhibit.passage }}”
      </blockquote>
      <ol class="exhibit-steps">
        <li v-for="step in exhibit.steps" :key="step.label">
          <div class="exhibit-entry">
            <strong>{{ step.label }}</strong>
            <span>{{ step.detail }}</span>
          </div>
        </li>
      </ol>
    </template>

    <p class="exhibit-note">{{ exhibit.caption }}</p>
  </figure>
</template>

<style scoped>
.product-exhibit {
  --exhibit-ink: var(--blue, #193e80);
  --exhibit-rule: color-mix(in srgb, var(--exhibit-ink) 25%, transparent);
  min-width: 0;
  margin: 0;
  padding-block: 1rem;
  border-block-start: 2px solid var(--exhibit-ink);
  border-block-end: 1px solid var(--exhibit-rule);
  color: var(--ink);
  font-family: var(--sans);
}
.exhibit-label,
.exhibit-title {
  display: block;
}
.exhibit-label,
.exhibit-endpoint,
.exhibit-entry strong {
  color: var(--exhibit-ink);
}
.exhibit-title {
  margin-top: .35rem;
  font: normal clamp(1.65rem, 1.2rem + 1.4vw, 2.45rem)/1.1 var(--serif);
}
.exhibit-passage {
  margin: 1.1rem 0 0;
  padding-inline-start: .9rem;
  border-inline-start: 2px solid var(--exhibit-ink);
  font: italic 1.2rem/1.35 var(--serif);
}
.exhibit-steps {
  margin: 1rem 0 0;
  padding-inline-start: 2rem;
  list-style: decimal-leading-zero outside;
}
.exhibit-steps li {
  border-top: 1px solid var(--exhibit-rule);
  padding: .6rem 0 .6rem .25rem;
}
.exhibit-steps li::marker {
  color: var(--exhibit-ink);
  font-size: .8rem;
  font-variant-numeric: tabular-nums;
}
.exhibit-entry {
  display: flex;
  flex-wrap: wrap;
  gap: .15rem 1rem;
  font-size: .95rem;
  line-height: 1.45;
}
.exhibit-entry strong {
  flex: 0 0 5rem;
  font-weight: 600;
}
.exhibit-entry span {
  flex: 1 1 12rem;
}
.exhibit-request {
  margin-top: 1rem;
  padding: clamp(.85rem, 2vw, 1.4rem);
  background: color-mix(in srgb, var(--exhibit-ink) 5%, var(--paper));
}
.exhibit-request code {
  font-family: ui-monospace, monospace;
  font-size: .9rem;
}
.exhibit-endpoint {
  margin: 0 0 .8rem;
  padding-bottom: .6rem;
  border-bottom: 1px solid var(--exhibit-rule);
  font-weight: 600;
}
.exhibit-request pre {
  margin: 0;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  line-height: 1.55;
}
.exhibit-note {
  max-width: 62ch;
  margin: .85rem 0 0;
  font-size: .85rem;
  line-height: 1.45;
}
</style>
