<script setup lang="ts">
import { aboutPage as about, site } from '#content'

/** About: one question, the answer, and the facts. */
const config = useRuntimeConfig().public
const { canonical } = usePageSeo(about.seo)

useStructuredData({
  '@type': 'AboutPage',
  '@id': `${canonical}#webpage`,
  'url': canonical,
  'name': about.seo.title,
  'description': about.seo.description,
  'isPartOf': { '@id': `${config.siteUrl}/#website` },
  'about': { '@id': `${config.siteUrl}/#organization` },
})

const { said } = useStation('about')
</script>

<template>
  <OneScreen still="about" :label="about.label" :kind="site.name" :ask="about.ask" :because="about.because" :said="said">
    <p class="actions">
      <NuxtLink to="/start" class="btn btn-orange">
        Start a project <Icon name="ph:arrow-right" class="btn-arrow" />
      </NuxtLink>
      <NuxtLink to="/careers" class="go">
        Careers <Icon name="ph:arrow-right" />
      </NuxtLink>
    </p>

    <template #below>
      <section class="below">
        <div class="wrap about-grid">
          <dl class="about-facts">
            <div v-for="fact in about.facts" :key="fact.label" data-rise>
              <dt class="t-label text-ink-3">
                {{ fact.label }}
              </dt>
              <dd>{{ fact.value }}</dd>
            </div>
          </dl>
          <ol class="about-principles">
            <li v-for="(line, index) in about.principles" :key="line" data-rise :style="{ '--i': index }">
              <span class="t-label text-ink-3">{{ String(index + 1).padStart(2, '0') }}</span>
              <p class="t-ask-2">
                {{ line }}
              </p>
            </li>
          </ol>
        </div>
      </section>
    </template>
  </OneScreen>
</template>

<style>
.about-grid {
  display: grid;
  gap: 3.5rem;
}

@media (min-width: 62rem) {
  .about-grid {
    grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
    gap: 6rem;
  }
}

.about-facts {
  display: grid;
  align-content: start;
  border-top: 1.5px solid var(--color-ink);
}

.about-facts > div {
  display: grid;
  grid-template-columns: 7.5rem 1fr;
  gap: 1rem;
  align-items: baseline;
  padding: 0.95rem 0;
  border-bottom: 1px solid var(--color-rule-strong);
}

.about-facts dd {
  font-size: 1.1rem;
  font-weight: 520;
  line-height: 1.35;
}

.about-principles {
  display: grid;
  gap: 2.25rem;
  align-content: start;
}

.about-principles li {
  display: grid;
  gap: 0.6rem;
}

.about-principles p {
  max-width: 22ch;
}
</style>
