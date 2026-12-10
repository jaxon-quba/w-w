<script setup lang="ts">
import { aboutPage as copy, site } from '#content'

const config = useRuntimeConfig().public
const { canonical } = usePageSeo(copy.seo)

useStructuredData({
  '@type': 'AboutPage',
  '@id': `${canonical}#webpage`,
  'url': canonical,
  'name': copy.seo.title,
  'description': copy.seo.description,
  'isPartOf': { '@id': `${config.siteUrl}/#website` },
  'about': { '@id': `${config.siteUrl}/#organization` },
})
</script>

<template>
  <article class="about-page wrap">
    <header class="about-mast">
      <div>
        <p class="eyebrow">{{ copy.label }}</p>
        <h1 class="display-title">{{ copy.title }}</h1>
        <p class="lead">{{ copy.lead }}</p>
        <div class="actions">
          <NuxtLink to="/start" class="btn">Start a project <Icon name="ph:arrow-right" /></NuxtLink>
          <NuxtLink to="/careers" class="text-link">Careers at YBX Labs</NuxtLink>
        </div>
      </div>
      <dl class="company-record">
        <div>
          <dt>Company</dt>
          <dd>{{ site.name }}</dd>
        </div>
        <div>
          <dt>Working model</dt>
          <dd>{{ site.workingModel }}</dd>
        </div>
      </dl>
    </header>

    <section class="about-examples" aria-labelledby="about-work">
      <h2 id="about-work">{{ copy.workTitle }}</h2>
      <div v-for="example in copy.work" :key="example.href" class="work-example">
        <h3>
          <NuxtLink :to="example.href" class="text-link">{{ example.name }} <Icon name="ph:arrow-right" /></NuxtLink>
        </h3>
        <p>{{ example.description }}</p>
      </div>
    </section>

    <section class="about-practice" aria-labelledby="about-practice">
      <div>
        <h2 id="about-practice">{{ copy.practiceTitle }}</h2>
        <p class="reading-body">{{ copy.practiceLead }}</p>
      </div>
      <div class="practice-list">
        <section v-for="term in copy.terms" :key="term.title">
          <h3>{{ term.title }}</h3>
          <p>{{ term.description }}</p>
          <NuxtLink :to="term.href" class="text-link">{{ term.link }}</NuxtLink>
        </section>
      </div>
    </section>
  </article>
</template>

<style scoped>
.about-page {
  padding-block: clamp(2.5rem, 5.5vw, 5rem) clamp(3rem, 6vw, 5.5rem);
}
.about-mast,
.about-examples,
.about-practice {
  display: grid;
  gap: clamp(1.75rem, 5vw, 5rem);
}
.about-mast h1 {
  max-width: 15ch;
  margin-block: clamp(1rem, 1.6vw, 1.5rem) 1.25rem;
}
.about-mast .lead {
  max-width: 40rem;
}
.about-mast .actions {
  margin-top: 1.75rem;
}
.company-record {
  align-self: end;
  border-top: 1px solid var(--ink);
}
.company-record div {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1.25rem;
  padding-block: 0.9rem;
  border-bottom: 1px solid var(--line);
}
.company-record dt,
.work-example p,
.practice-list p {
  color: var(--muted);
}
.company-record dd {
  margin: 0;
  font-weight: 520;
}
.about-examples {
  margin-block: clamp(3rem, 7vw, 6rem);
  padding-block: clamp(2rem, 4.5vw, 4rem);
  border-block: 1px solid var(--line);
}
.about-page h2 {
  max-width: 17ch;
  font: 460 clamp(1.85rem, 2.6vw + 0.5rem, 3rem)/1.08 var(--sans);
  letter-spacing: -0.032em;
}
.about-page h3 {
  font: 480 clamp(1.3rem, 1vw + 1rem, 1.7rem)/1.2 var(--sans);
  letter-spacing: -0.022em;
}
.work-example .text-link {
  color: var(--ink);
  font-weight: inherit;
  text-decoration: none;
}
.work-example .text-link:hover {
  color: var(--accent);
}
.about-page h3 + p,
.about-practice .reading-body {
  margin-top: 0.8rem;
}
.work-example p,
.practice-list p {
  line-height: 1.65;
}
.practice-list section {
  padding-block: 1.5rem;
  border-top: 1px solid var(--line);
}
.practice-list section:first-child {
  border-top-color: var(--ink);
}
.practice-list a {
  display: inline-block;
  margin-top: 0.8rem;
}
@media (min-width: 52rem) {
  .about-mast { grid-template-columns: minmax(0, 1fr) minmax(15rem, 0.42fr); }
  .about-examples { grid-template-columns: 0.85fr 1fr 1fr; gap: clamp(1.5rem, 4vw, 3.5rem); }
  .about-practice { grid-template-columns: minmax(0, 0.8fr) minmax(0, 1fr); }
}
</style>
