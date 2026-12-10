<script setup lang="ts">
import { findProduct, findService, homePage, listClientStories, listLiveProducts } from '#content'

/**
 * Proof a visitor can check without taking our word for it: products of ours
 * that are public and running, each with a link to the page where its claims
 * are made. Client stories follow them once there are any (content/proof.ts).
 */
const copy = homePage.proof
const live = listLiveProducts()
const stories = listClientStories()

const productName = (slug: string) => findProduct(slug)?.name ?? slug
const serviceName = (slug: string) => findService(slug)?.short ?? slug
</script>

<template>
  <section data-theme="paper" class="section-y">
    <div class="wrap">
      <SectionHead index="07" :label="copy.label" :title="copy.title" :intro="copy.intro" />

      <ul class="proof-live">
        <li v-for="(item, index) in live" :key="item.product" class="proof-card" data-reveal :style="{ '--reveal-i': index }">
          <p class="proof-label t-label">
            <span class="proof-dot" aria-hidden="true" />
            {{ item.label }}
          </p>
          <h3 class="t-h3 mt-5">
            <RichInline :text="item.title" />
          </h3>
          <p class="mt-4 text-muted">
            {{ item.body }}
          </p>
          <FactRow :items="item.facts" class="mt-8" />
          <p class="proof-links">
            <a :href="item.source.url" target="_blank" rel="noopener" class="link">
              Check it at {{ item.source.label }} <Icon name="ph:arrow-up-right" />
              <span class="sr-only">(opens in a new tab)</span>
            </a>
            <NuxtLink :to="`/products/${item.product}`" class="proof-more">
              About {{ productName(item.product) }} <Icon name="ph:arrow-right" />
            </NuxtLink>
          </p>
        </li>
      </ul>

      <div v-if="stories.length" class="proof-stories">
        <h3 class="t-label text-muted">
          {{ copy.stories }}
        </h3>
        <ul class="proof-story-grid">
          <li v-for="(story, index) in stories" :key="story.title" class="proof-card" data-reveal :style="{ '--reveal-i': index }">
            <p class="t-label text-muted">
              {{ story.client }} · {{ story.sector }}
            </p>
            <h4 class="t-h3 mt-5">
              {{ story.title }}
            </h4>
            <p class="mt-4 text-muted">
              {{ story.body }}
            </p>
            <dl v-if="story.results.length" class="proof-results">
              <div v-for="result in story.results" :key="result.label">
                <dt>{{ result.label }}</dt>
                <dd>{{ result.value }}</dd>
              </div>
            </dl>
            <figure v-if="story.quote" class="proof-quote">
              <blockquote>“{{ story.quote.text }}”</blockquote>
              <figcaption>{{ story.quote.name }}, {{ story.quote.role }}</figcaption>
            </figure>
            <ul class="mt-auto flex flex-wrap gap-2 pt-6">
              <li v-for="slug in story.services" :key="slug">
                <NuxtLink :to="`/services/${slug}`" class="proof-chip">
                  {{ serviceName(slug) }}
                </NuxtLink>
              </li>
            </ul>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>

<style>
.proof-live {
  display: grid;
  gap: 1rem;
  margin-top: clamp(2.5rem, 2rem + 3vw, 4.5rem);
}

@media (min-width: 64rem) {
  .proof-live {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.proof-card {
  display: flex;
  flex-direction: column;
  padding: clamp(1.5rem, 1rem + 1.6vw, 2.5rem);
  border-radius: 1.5rem;
  border: 1px solid var(--rule);
  background: var(--bg-raised);
}

.proof-label {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  color: var(--muted);
}

/* A steady green light: this is running now. */
.proof-dot {
  flex: none;
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 50%;
  background: var(--accent);
  box-shadow: 0 0 0 4px color-mix(in oklab, var(--accent) 18%, transparent);
}

.proof-links {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem 1.75rem;
  margin-top: auto;
  padding-top: 2rem;
}

.proof-more {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 2.75rem;
  font-size: 0.95rem;
  color: var(--muted);
  transition: color 0.2s;
}

.proof-more:hover {
  color: var(--fg);
}

.proof-stories {
  margin-top: clamp(3rem, 2rem + 4vw, 5.5rem);
  padding-top: clamp(2.5rem, 2rem + 3vw, 4rem);
  border-top: 1px solid var(--rule);
}

.proof-story-grid {
  display: grid;
  gap: 1rem;
  margin-top: 2rem;
}

@media (min-width: 64rem) {
  .proof-story-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.proof-results {
  display: grid;
  gap: 0.9rem;
  margin-top: 1.75rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--rule);
}

.proof-results > div {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
}

.proof-results dt {
  font-size: 0.85rem;
  color: var(--muted);
}

.proof-results dd {
  font-size: 1.25rem;
  font-weight: 550;
  letter-spacing: -0.02em;
  white-space: nowrap;
}

.proof-quote {
  margin-top: 1.75rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--rule);
}

.proof-quote blockquote {
  font-size: 1.1rem;
  line-height: 1.4;
  letter-spacing: -0.01em;
}

.proof-quote figcaption {
  margin-top: 0.75rem;
  font-size: 0.85rem;
  color: var(--muted);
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
</style>
