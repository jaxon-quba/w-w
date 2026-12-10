<script setup lang="ts">
import type { Service } from '#content'

/**
 * The worked example on a service page. It is drawn in type and rules, never
 * as a screen, and carries the label "Illustrative example", so it cannot be
 * taken for a product picture or for client work.
 */
defineProps<{ example: Service['example'] }>()
</script>

<template>
  <figure class="service-exhibit">
    <figcaption>
      <span class="exhibit-label">Illustrative example</span>
      <span class="exhibit-title">{{ example.title }}</span>
    </figcaption>
    <p class="exhibit-context">{{ example.context }}</p>

    <template v-if="example.kind === 'source-check'">
      <dl class="exhibit-sources">
        <div v-for="source in example.sources" :key="source.label">
          <dt>{{ source.label }}</dt>
          <dd><q>{{ source.text }}</q></dd>
        </div>
      </dl>
      <dl class="exhibit-conclusion">
        <dt>{{ example.result.label }}</dt>
        <dd>{{ example.result.text }}</dd>
      </dl>
    </template>

    <ol v-else-if="example.kind === 'settlement'" class="exhibit-states" role="list">
      <li v-for="(state, index) in example.states" :key="state.label">
        <span class="exhibit-ordinal" aria-hidden="true">{{ String(index + 1).padStart(2, '0') }}</span>
        <strong>{{ state.label }}</strong>
        <p>{{ state.text }}</p>
      </li>
    </ol>

    <template v-else-if="example.kind === 'queue'">
      <dl class="exhibit-paths">
        <div v-for="path in example.paths" :key="path.label">
          <dt>{{ path.label }}</dt>
          <dd>
            <ol class="exhibit-steps" role="list">
              <li v-for="(step, index) in path.steps" :key="step">
                <span v-if="index" class="exhibit-arrow" aria-hidden="true">→</span>
                <span class="exhibit-step">{{ step }}</span>
              </li>
            </ol>
          </dd>
        </div>
      </dl>
      <dl class="exhibit-conclusion">
        <dt>{{ example.boundary.label }}</dt>
        <dd>{{ example.boundary.text }}</dd>
      </dl>
    </template>

    <template v-else-if="example.kind === 'patch'">
      <dl class="exhibit-fixture">
        <dt>{{ example.fixture.label }}</dt>
        <dd><samp>{{ example.fixture.text }}</samp></dd>
      </dl>
      <dl class="exhibit-register">
        <div v-for="entry in example.entries" :key="entry.label">
          <dt>{{ entry.label }}</dt>
          <dd>{{ entry.text }}</dd>
        </div>
      </dl>
    </template>
  </figure>
</template>

<style scoped>
.service-exhibit {
  box-sizing: border-box;
  container-type: inline-size;
  inline-size: 100%;
  min-inline-size: 0;
  margin: 0;
  padding: clamp(1.15rem, 2.6vw, 2rem);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
  color: var(--ink);
  font: 400 0.97rem/1.5 var(--sans);
  overflow-wrap: anywhere;
}

.service-exhibit :is(dl, dd, dt, p, ol, li) {
  margin: 0;
}

.service-exhibit ol {
  padding: 0;
  list-style: none;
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

.service-exhibit dt {
  color: var(--muted);
  font: 560 0.74rem/1.4 var(--sans);
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.exhibit-title {
  display: block;
  margin-block-start: 0.85rem;
  font: 500 clamp(1.25rem, 1.05rem + 0.8vw, 1.6rem)/1.18 var(--sans);
  letter-spacing: -0.02em;
  text-wrap: balance;
}

.exhibit-context,
.exhibit-conclusion dd {
  max-inline-size: 62ch;
}

.service-exhibit .exhibit-context {
  margin-block: 0.5rem 1.25rem;
  color: var(--muted);
}

.exhibit-sources,
.exhibit-register > div {
  display: grid;
}

.exhibit-sources > div,
.exhibit-paths > div,
.exhibit-register > div,
.exhibit-states li,
.exhibit-fixture {
  padding-block: 0.85rem;
  border-block-start: 1px solid var(--line);
}

.service-exhibit dd {
  margin-block-start: 0.35rem;
}

.exhibit-sources q {
  font: 480 1.08rem/1.35 var(--sans);
  letter-spacing: -0.01em;
}

/* The line that settles the example: what is returned, shared or decided. */
.service-exhibit .exhibit-conclusion {
  margin-block-start: 0.25rem;
  padding: 0.9rem 1rem;
  border-inline-start: 2px solid var(--ink);
  background: var(--ground);
}

.exhibit-states li {
  display: grid;
  grid-template-columns: 1.9rem minmax(0, 1fr);
  gap: 0.15rem 0.5rem;
  align-items: baseline;
}

.exhibit-states strong {
  font-weight: 560;
}

.exhibit-states p {
  grid-column: 2;
  color: var(--muted);
}

.exhibit-ordinal {
  color: var(--muted);
  font: 480 0.8rem/1.5 var(--sans);
  font-variant-numeric: tabular-nums;
}

.exhibit-steps {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.4rem 0;
}

.exhibit-steps li {
  display: inline-flex;
  align-items: center;
}

.exhibit-step {
  padding: 0.38rem 0.7rem;
  border: 1px solid var(--field-line);
  border-radius: var(--radius);
  background: #fff;
  font-weight: 480;
  white-space: nowrap;
}

.exhibit-arrow {
  margin-inline: 0.5rem;
  color: var(--muted);
}

.exhibit-fixture samp {
  display: inline-block;
  padding: 0.3rem 0.7rem;
  border: 1px solid var(--field-line);
  border-radius: var(--radius);
  background: #fff;
  font: 500 1.2rem/1.3 var(--mono);
}

@container (min-width: 27rem) {
  .exhibit-sources {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1.5rem;
  }

  .exhibit-register > div,
  .exhibit-paths > div {
    display: grid;
    grid-template-columns: 8.5rem minmax(0, 1fr);
    gap: 1rem;
    align-items: baseline;
  }

  .exhibit-paths > div {
    align-items: center;
  }

  .exhibit-register dd,
  .exhibit-paths dd {
    margin: 0;
  }

  .exhibit-states li {
    grid-template-columns: 1.9rem 6.5rem minmax(0, 1fr);
  }

  .exhibit-states p {
    grid-column: 3;
  }
}
</style>
