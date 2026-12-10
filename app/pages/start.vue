<script setup lang="ts">
import { site, startPage } from '#content'

const config = useRuntimeConfig().public
const { canonical } = usePageSeo(startPage.seo)

useStructuredData({
  '@type': 'ContactPage',
  '@id': `${canonical}#webpage`,
  'url': canonical,
  'name': startPage.seo.title,
  'description': startPage.seo.description,
  'isPartOf': { '@id': `${config.siteUrl}/#website` },
})
</script>

<template>
  <article class="start-page wrap">
    <header class="start-intro">
      <p class="eyebrow">{{ startPage.label }}</p>
      <h1 class="display-title">{{ startPage.title }}</h1>
      <p class="lead">{{ startPage.lead }}</p>
    </header>
    <ProjectBrief class="start-form" />
    <aside class="start-context" aria-labelledby="brief-guide">
      <h2 id="brief-guide">{{ startPage.contextTitle }}</h2>
      <p>{{ startPage.context }}</p>
      <p>Prefer email? <a :href="`mailto:${site.contact.email}`" class="text-link">{{ site.contact.email }}</a></p>
      <p>{{ site.contact.reply }}</p>
    </aside>
  </article>
</template>

<style scoped>
.start-page {
  display: grid;
  grid-template-areas: "intro" "form" "context";
  align-items: start;
  gap: 2rem;
  padding-block: clamp(3rem, 7vw, 7rem);
}
.start-intro { grid-area: intro; }
.start-intro h1 {
  max-width: 13ch;
  margin-block: 0.6rem 1.2rem;
}
.start-intro .lead { max-width: 46ch; }
.start-form { grid-area: form; }
.start-context {
  grid-area: context;
  max-width: 46ch;
  padding-top: 1.2rem;
  border-top: 1px solid var(--line);
}
.start-context h2 {
  font: normal 1.65rem/1.2 var(--serif);
}
.start-context p {
  margin-top: 0.8rem;
  line-height: 1.65;
  color: var(--muted);
}
@media (min-width: 59rem) {
  .start-page {
    grid-template: "intro form" auto "context form" 1fr / minmax(0, 0.83fr) minmax(0, 1fr);
    gap: 2.5rem clamp(2.5rem, 6vw, 6rem);
  }
}
</style>
