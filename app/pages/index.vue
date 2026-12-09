<script setup lang="ts">
import { pages } from '#content'

const home = pages.home

usePageSeo(home.seo)
</script>

<template>
  <div>
    <HeroConvergence />
    <HomeProblem />
    <HomeProducts />
    <HomeServices />
    <HomeTrust />
    <HomeProof />
    <HomeCareers />
    <CtaBand :label="home.cta.label" :title="home.cta.title" :body="home.cta.body" />
  </div>
</template>
