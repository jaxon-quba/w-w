<script setup lang="ts">
import type { Action } from '#content'

/**
 * The frame of a service or product page.
 *
 * The head names the page and then leads with `statement`: the situation as
 * the reader's own business would describe it. The body is a stack of
 * `ArticleRow`s, each a named part of the argument. `closing` holds what the
 * reader should do next. `figure` (beside the introduction) and `showcase`
 * (a band across the page) are for real product pictures only; illustrative
 * examples belong in a row, under their own label.
 */
defineProps<{
  section: 'Services' | 'Products'
  /** Position in the directory, for example `03 / 04`. */
  index?: string
  title: string
  statement?: string
  lead?: string
  actions?: Action[]
  /** The next page of the same directory. */
  next?: { label: string, href: string }
}>()
</script>

<template>
  <article class="article">
    <header class="article-head wrap" :class="{ 'has-figure': $slots.figure }">
      <div class="article-intro">
        <p class="eyebrow article-trail">
          <NuxtLink :to="section === 'Services' ? '/#build' : '/#products'">{{ section }}</NuxtLink>
          <span v-if="index" class="article-index">{{ index }}</span>
        </p>
        <h1 class="article-title">{{ title }}</h1>
        <p v-if="statement" class="article-statement">{{ statement }}</p>
        <p v-if="lead" class="lead article-lead">{{ lead }}</p>
        <div v-if="actions?.length" class="actions">
          <template v-for="(action, i) in actions" :key="action.href">
            <a v-if="action.external" :class="i ? 'text-link' : 'btn'" :href="action.href">{{ action.label }} <Icon name="ph:arrow-up-right" /></a>
            <NuxtLink v-else :class="i ? 'text-link' : 'btn'" :to="action.href">{{ action.label }} <Icon name="ph:arrow-right" /></NuxtLink>
          </template>
        </div>
      </div>
      <div v-if="$slots.figure" class="article-figure"><slot name="figure" /></div>
    </header>

    <div v-if="$slots.showcase" class="article-showcase">
      <div class="wrap"><slot name="showcase" /></div>
    </div>

    <div class="article-rows wrap" :class="{ 'after-showcase': $slots.showcase }">
      <slot />
    </div>

    <div v-if="$slots.closing" class="article-closing wrap">
      <slot name="closing" />
    </div>

    <footer class="article-end wrap">
      <NuxtLink :to="section === 'Services' ? '/#build' : '/#products'" class="text-link"><Icon name="ph:arrow-left" /> All {{ section.toLowerCase() }}</NuxtLink>
      <NuxtLink v-if="next" :to="next.href" class="text-link">Next: {{ next.label }} <Icon name="ph:arrow-right" /></NuxtLink>
    </footer>
  </article>
</template>

<style scoped>
.article-head {
  display: grid;
  gap: clamp(2.25rem, 5vw, 5rem);
  padding-block: clamp(2.5rem, 5.5vw, 5rem) clamp(2.75rem, 5.5vw, 5rem);
}

.article-trail {
  display: flex;
  align-items: center;
  gap: 0.9rem;
}

.article-trail a {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  color: var(--ink);
}

.article-trail a:hover {
  color: var(--accent);
}

.article-index {
  padding-left: 0.9rem;
  border-left: 1px solid var(--line);
  font-variant-numeric: tabular-nums;
}

.article-title {
  margin-top: clamp(0.5rem, 1.2vw, 1rem);
  font: 520 clamp(1.15rem, 0.5vw + 1.02rem, 1.4rem)/1.3 var(--sans);
  letter-spacing: -0.012em;
}

/* Without a statement, the title is the headline. */
.article-title:not(:has(+ .article-statement)) {
  font: 460 clamp(2.3rem, 4.4vw + 0.3rem, 4.25rem)/1.03 var(--sans);
  letter-spacing: -0.038em;
}

.article-statement {
  max-width: 21em;
  margin-top: clamp(0.6rem, 1.2vw, 1rem);
  font: 460 clamp(2rem, 3.3vw + 0.6rem, 3.7rem)/1.04 var(--sans);
  letter-spacing: -0.04em;
  text-wrap: balance;
}

.article-lead {
  max-width: 44rem;
  margin-top: clamp(1.4rem, 2.4vw, 2.25rem);
}

.article-head .actions {
  margin-top: clamp(1.5rem, 2.4vw, 2rem);
}

.article-figure {
  min-width: 0;
}

/* Real product pictures, across the full width, on the deeper ground that holds work. */
.article-showcase {
  padding-block: clamp(2.75rem, 5.5vw, 5rem);
  border-block: 1px solid var(--line);
  background: var(--ground-deep);
}

.article-rows {
  border-bottom: 1px solid var(--line);
}

/* The band above already draws the line the first row would. */
.article-rows.after-showcase :deep(.article-row:first-child) {
  border-top: 0;
}

.article-closing {
  padding-block: clamp(2.5rem, 5vw, 4.5rem);
}

.article-end {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.25rem 2rem;
  padding-block: 1rem clamp(3rem, 6vw, 5.5rem);
  border-top: 1px solid var(--line);
}

@media (min-width: 60rem) {
  .article-head.has-figure {
    grid-template-columns: minmax(0, 1fr) minmax(0, 0.92fr);
    align-items: center;
  }

  .has-figure .article-statement {
    font-size: clamp(2rem, 2.6vw + 0.5rem, 3.1rem);
  }
}
</style>
