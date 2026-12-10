<script setup lang="ts">
import type { ProductExample } from '#content/product-types'

/**
 * An illustrative example on a product page: a decision trace or a request.
 * Like the service examples, it is set in type on a plain sheet and labeled,
 * so it is never mistaken for a picture of the product.
 */
defineProps<{ exhibit: ProductExample }>()
</script>

<template>
  <figure class="product-exhibit">
    <figcaption>
      <span class="exhibit-label">{{ exhibit.label }}</span>
      <span class="exhibit-title">{{ exhibit.title }}</span>
    </figcaption>

    <div v-if="exhibit.kind === 'request'" class="exhibit-request">
      <p class="exhibit-endpoint"><code>{{ exhibit.endpoint }}</code></p>
      <pre><code>{{ exhibit.body }}</code></pre>
    </div>
    <template v-else>
      <blockquote class="exhibit-passage">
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
  min-width: 0;
  margin: 0;
  padding: clamp(1.15rem, 2.6vw, 2rem);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
  color: var(--ink);
  font: 400 0.97rem/1.5 var(--sans);
}

.exhibit-label {
  display: inline-block;
  padding: 0.22rem 0.55rem;
  border: 1px solid var(--field-line);
  border-radius: 99px;
  color: var(--muted);
  font: 560 0.72rem/1.4 var(--sans);
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.exhibit-title {
  display: block;
  margin-top: 0.85rem;
  font: 500 clamp(1.25rem, 1.05rem + 0.8vw, 1.6rem)/1.18 var(--sans);
  letter-spacing: -0.02em;
}

.exhibit-passage {
  margin: 1.1rem 0 0;
  padding: 0.9rem 1rem;
  border-inline-start: 2px solid var(--ink);
  background: var(--ground);
  font: 480 1.08rem/1.4 var(--sans);
  letter-spacing: -0.01em;
}

.exhibit-steps {
  margin: 1.1rem 0 0;
  padding: 0;
  list-style: none;
  counter-reset: step;
}

.exhibit-steps li {
  display: grid;
  grid-template-columns: 1.9rem minmax(0, 1fr);
  align-items: baseline;
  padding-block: 0.8rem;
  border-top: 1px solid var(--line);
  counter-increment: step;
}

.exhibit-steps li::before {
  content: counter(step, decimal-leading-zero);
  color: var(--muted);
  font: 480 0.8rem/1.5 var(--sans);
  font-variant-numeric: tabular-nums;
}

.exhibit-entry {
  display: flex;
  flex-wrap: wrap;
  gap: 0.15rem 1rem;
  line-height: 1.5;
}

.exhibit-entry strong {
  flex: 0 0 5.5rem;
  font-weight: 560;
}

.exhibit-entry span {
  flex: 1 1 13rem;
  color: var(--muted);
}

.exhibit-request {
  margin-top: 1.1rem;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: #fff;
}

.exhibit-request code {
  font-family: var(--mono);
  font-size: 0.9rem;
}

.exhibit-endpoint {
  margin: 0;
  padding: 0.7rem 1rem;
  border-bottom: 1px solid var(--line);
  font-weight: 600;
}

.exhibit-request pre {
  margin: 0;
  padding: 1rem;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  line-height: 1.6;
}

.exhibit-note {
  max-width: 62ch;
  margin: 1rem 0 0;
  color: var(--muted);
  font-size: 0.88rem;
  line-height: 1.5;
}
</style>
