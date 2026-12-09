<script setup lang="ts">
import { findService, homePage } from '#content'
import { splitWords } from '#shared/inline'

/**
 * The problem, stated in one paragraph that lights up as it is read, and the
 * four disciplines that converge into the line.
 */
const { problem, disciplines } = homePage

const words = splitWords(problem.text)

const THREADS = ['#a08cff', '#ffb454', '#5aa9ff', '#7ccf3a']

const items = disciplines.slugs
  .map(slug => findService(slug))
  .filter(service => service !== undefined)
  .map((service, index) => ({ service, color: THREADS[index % THREADS.length]! }))

const paragraph = ref<HTMLElement | null>(null)
useScrollProgress(paragraph, { start: 0.82, end: 0.5 })
</script>

<template>
  <section data-theme="paper" class="section-y">
    <div class="wrap">
      <SpineLabel index="01" :label="problem.label" />
      <p ref="paragraph" class="problem-text t-h2 mt-8" :style="{ '--n': words.length }">
        <template v-for="(word, index) in words" :key="index">
          <span class="problem-word" :style="{ '--i': index }"><template v-for="(part, partIndex) in word" :key="partIndex"><em v-if="part.em">{{ part.text }}</em><template v-else>{{ part.text }}</template></template></span>{{ ' ' }}
        </template>
      </p>

      <div class="mt-[clamp(4rem,3rem+5vw,8rem)]">
        <SpineLabel index="02" :label="disciplines.label" />
        <div class="mt-7 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:items-end lg:gap-16">
          <Headline :text="disciplines.title" class="t-h2 max-w-[14ch]" />
          <p class="t-lead text-muted" data-reveal>
            {{ disciplines.intro }}
          </p>
        </div>

        <ol class="discipline-list mt-12">
          <li v-for="({ service, color }, index) in items" :key="service.slug" data-reveal :style="{ '--reveal-i': index, '--thread': color }">
            <!-- The thread that joins the line. -->
            <svg class="discipline-branch" viewBox="0 0 72 30" preserveAspectRatio="none" fill="none" aria-hidden="true">
              <defs>
                <linearGradient :id="`branch-${index}`" x1="72" y1="0" x2="0" y2="0" gradientUnits="userSpaceOnUse">
                  <stop offset="0" :stop-color="color" />
                  <stop offset="1" stop-color="#0f766e" />
                </linearGradient>
              </defs>
              <path d="M72 1.5 H24 Q1 1.5 1 24 V30" :stroke="`url(#branch-${index})`" stroke-width="1.5" vector-effect="non-scaling-stroke" />
            </svg>
            <NuxtLink :to="`/services/${service.slug}`" class="discipline-row">
              <span class="discipline-index t-label">
                <span class="discipline-dot" aria-hidden="true" />
                0{{ index + 1 }}
              </span>
              <span class="discipline-name t-h3">{{ service.short }}</span>
              <span class="discipline-summary">{{ service.summary }}</span>
              <span class="discipline-arrow" aria-hidden="true"><Icon name="ph:arrow-right" /></span>
            </NuxtLink>
          </li>
        </ol>

        <p class="mt-8" data-reveal>
          <NuxtLink to="/services" class="link">
            All seven services <Icon name="ph:arrow-right" />
          </NuxtLink>
        </p>
      </div>
    </div>
  </section>
</template>

<style>
.problem-text {
  max-width: 24ch;
  font-size: clamp(1.9rem, 1.15rem + 3.2vw, 4.1rem);
  line-height: 1.04;
}

@media (min-width: 64rem) {
  .problem-text {
    max-width: 22ch;
  }
}

/* Each word comes to full strength as the paragraph is scrolled through. */
.problem-word {
  opacity: clamp(0.14, calc(var(--p, 1) * (var(--n) + 5) - var(--i)), 1);
}

.problem-word em {
  color: var(--accent);
}

.discipline-list {
  border-top: 1px solid var(--rule);
}

.discipline-list > li {
  position: relative;
  border-bottom: 1px solid var(--rule);
}

.discipline-branch {
  position: absolute;
  top: 50%;
  left: calc(var(--edge) / -2);
  width: calc(var(--edge) / 2 - 0.25rem);
  height: 1.25rem;
  margin-top: -1px;
  overflow: visible;
}

@media (min-width: 64rem) {
  .discipline-branch {
    left: calc(var(--rail) * -1);
    width: calc(var(--rail) - 1rem);
    height: 1.9rem;
  }
}

.discipline-row {
  display: grid;
  grid-template-columns: 1fr auto;
  grid-template-areas:
    "index arrow"
    "name arrow"
    "summary summary";
  gap: 0.5rem 1rem;
  align-items: center;
  padding: 1.5rem 0;
  transition: padding 0.5s var(--ease-out-expo);
}

@media (min-width: 64rem) {
  .discipline-row {
    grid-template-columns: 5rem minmax(0, 0.8fr) minmax(0, 1.2fr) 3rem;
    grid-template-areas: "index name summary arrow";
    gap: 2rem;
    padding: 2rem 0;
  }

  .discipline-row:hover {
    padding-left: 0.75rem;
  }
}

.discipline-index {
  grid-area: index;
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  color: var(--muted);
}

.discipline-dot {
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 50%;
  background: var(--thread);
}

.discipline-name {
  grid-area: name;
}

.discipline-summary {
  grid-area: summary;
  color: var(--muted);
  max-width: 34rem;
}

.discipline-arrow {
  grid-area: arrow;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 3rem;
  height: 3rem;
  border-radius: 50%;
  border: 1px solid var(--rule-strong);
  font-size: 1.1rem;
  transition: background-color 0.3s, color 0.3s, border-color 0.3s, transform 0.5s var(--ease-out-expo);
}

.discipline-row:hover .discipline-arrow,
.discipline-row:focus-visible .discipline-arrow {
  background: var(--fg);
  border-color: var(--fg);
  color: var(--bg);
  transform: rotate(-45deg);
}
</style>
