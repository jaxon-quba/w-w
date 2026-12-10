<script setup lang="ts">
import { startPage } from '#content'

/** The brief as a page of its own: every "Start a project" button leads here. */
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

useStation('start')
</script>

<template>
  <article class="start">
    <FilmStill station="start" eager />
    <StartBlock heading="h1" />
  </article>
</template>

<style>
.start {
  position: relative;
  z-index: 1;
  min-height: 100svh;
  padding: calc(var(--header-h) + 1.5rem) 0 5rem;
}
</style>
