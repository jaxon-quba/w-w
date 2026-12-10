<script setup lang="ts">
import type { Service } from '#content'

defineProps<{ example: Service['example'] }>()
</script>

<template>
  <figure class="service-exhibit">
    <figcaption>
      <span class="eyebrow exhibit-label">Illustrative example</span>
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
                {{ step }}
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
  padding: clamp(1rem, 2.4vw, 1.65rem);
  border-block-start: 2px solid var(--blue);
  border-block-end: 1px solid var(--line);
  background: var(--surface);
  color: var(--ink);
  font: normal 0.96rem/1.5 var(--sans);
  overflow-wrap: anywhere;
}

.service-exhibit :is(dl, dd, dt, p, ol, li) {
  margin: 0;
}

.service-exhibit ol {
  padding: 0;
  list-style: none;
}

.exhibit-label,
.service-exhibit dt {
  color: var(--blue);
  font: 650 0.75rem/1.4 var(--sans);
  letter-spacing: 0.075em;
  text-transform: uppercase;
}

.exhibit-title {
  display: block;
  margin-block-start: 0.45rem;
  font: 400 clamp(1.55rem, 1.27rem + 0.8vw, 2.1rem)/1.12 var(--serif);
  text-wrap: balance;
}

.exhibit-context,
.exhibit-conclusion dd {
  max-inline-size: 64ch;
}

.service-exhibit .exhibit-context {
  margin-block: 0.65rem 1.1rem;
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
  padding-block: 0.7rem;
  border-block-start: 1px solid var(--line);
}

.service-exhibit dd {
  margin-block-start: 0.3rem;
}

.exhibit-sources q {
  font: 400 1.16rem/1.3 var(--serif);
}

.service-exhibit .exhibit-conclusion {
  margin-block-start: 0.7rem;
  padding-inline-start: 0.9rem;
  border-inline-start: 2px solid var(--blue);
}

.exhibit-states li {
  display: grid;
  grid-template-columns: 1.8rem minmax(0, 1fr);
  gap: 0.15rem 0.45rem;
  align-items: baseline;
}

.exhibit-states p {
  grid-column: 2;
}

.exhibit-ordinal {
  color: var(--blue);
  font: italic 1.15rem/1.35 var(--serif);
  font-variant-numeric: tabular-nums;
}

.exhibit-steps {
  display: flex;
  flex-wrap: wrap;
  gap: 0.15rem 0.5rem;
}

.exhibit-arrow {
  margin-inline-end: 0.28rem;
  color: var(--blue);
}

.exhibit-fixture samp {
  color: var(--blue);
  font: 500 1.45rem/1.25 ui-monospace, monospace;
}

@container (min-width: 25rem) {
  .exhibit-sources {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1.25rem;
  }

  .exhibit-register > div,
  .exhibit-paths > div {
    display: grid;
    grid-template-columns: 8rem minmax(0, 1fr);
    gap: 0.85rem;
    align-items: baseline;
  }

  .exhibit-register dd,
  .exhibit-paths dd {
    margin: 0;
  }

  .exhibit-states li {
    grid-template-columns: 2rem 6.25rem minmax(0, 1fr);
  }

  .exhibit-states p {
    grid-column: 3;
  }
}
</style>
