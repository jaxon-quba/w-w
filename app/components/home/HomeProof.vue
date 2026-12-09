<script setup lang="ts">
import { findService, homePage, listCaseSnapshots, listQuotes } from '#content'

/**
 * Case snapshots and client quotes. Today every item is a placeholder
 * (`sample: true`), so this whole section only appears where samples are
 * shown: in development and staging. It appears in production once real
 * items are added to content/samples.ts.
 */
const copy = homePage.proof
const { showSamples } = useSamples()

const snapshots = listCaseSnapshots(showSamples)
const quotes = listQuotes(showSamples)
const serviceName = (slug: string) => findService(slug)?.short ?? slug
</script>

<template>
  <section v-if="snapshots.length || quotes.length" data-theme="paper" class="section-y">
    <div class="wrap">
      <SectionHead :label="copy.label" :title="copy.title" />

      <ul v-if="snapshots.length" class="proof-grid">
        <li v-for="(snapshot, index) in snapshots" :key="snapshot.title" class="proof-card" data-reveal :style="{ '--reveal-i': index }">
          <p class="flex flex-wrap items-center justify-between gap-2">
            <span class="t-label text-muted">{{ snapshot.sector }}</span>
            <SampleTag v-if="snapshot.sample" />
          </p>
          <h3 class="t-h3 mt-5">
            {{ snapshot.title }}
          </h3>
          <p class="mt-4 text-muted">
            {{ snapshot.body }}
          </p>
          <dl class="proof-metrics">
            <div v-for="metric in snapshot.metrics" :key="metric.label">
              <dt>{{ metric.label }}</dt>
              <dd>{{ metric.value }}</dd>
            </div>
          </dl>
          <ul class="mt-auto flex flex-wrap gap-2 pt-6">
            <li v-for="slug in snapshot.services" :key="slug">
              <NuxtLink :to="`/services/${slug}`" class="proof-chip">
                {{ serviceName(slug) }}
              </NuxtLink>
            </li>
          </ul>
        </li>
      </ul>

      <ul v-if="quotes.length" class="proof-quotes">
        <li v-for="(quote, index) in quotes" :key="quote.text" data-reveal :style="{ '--reveal-i': index }">
          <figure>
            <blockquote class="t-h3">
              “{{ quote.text }}”
            </blockquote>
            <figcaption class="mt-5 flex flex-wrap items-center gap-3 text-[0.95rem] text-muted">
              <span>{{ quote.name }}, {{ quote.role }}</span>
              <SampleTag v-if="quote.sample" />
            </figcaption>
          </figure>
        </li>
      </ul>
    </div>
  </section>
</template>

<style>
.proof-grid {
  display: grid;
  gap: 1rem;
  margin-top: clamp(2.5rem, 2rem + 3vw, 4.5rem);
}

@media (min-width: 64rem) {
  .proof-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.proof-card {
  display: flex;
  flex-direction: column;
  padding: 1.75rem;
  border-radius: 1.25rem;
  border: 1px solid var(--rule);
  background: var(--card);
}

.proof-metrics {
  display: grid;
  gap: 0.9rem;
  margin-top: 1.75rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--rule);
}

.proof-metrics > div {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
}

.proof-metrics dt {
  font-size: 0.85rem;
  color: var(--muted);
}

.proof-metrics dd {
  font-size: 1.25rem;
  font-weight: 550;
  letter-spacing: -0.02em;
  white-space: nowrap;
}

.proof-chip {
  display: inline-flex;
  align-items: center;
  min-height: 2rem;
  padding: 0 0.75rem;
  border-radius: 999px;
  border: 1px solid var(--rule-strong);
  font-size: 0.8rem;
  transition: background-color 0.2s, color 0.2s;
}

.proof-chip:hover {
  background: var(--fg);
  color: var(--bg);
}

.proof-quotes {
  display: grid;
  gap: 3rem;
  margin-top: clamp(3rem, 2rem + 4vw, 5.5rem);
  padding-top: clamp(2.5rem, 2rem + 3vw, 4rem);
  border-top: 1px solid var(--rule);
}

@media (min-width: 64rem) {
  .proof-quotes {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 4rem;
  }
}

.proof-quotes blockquote {
  font-weight: 450;
}
</style>
