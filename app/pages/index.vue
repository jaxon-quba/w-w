<script setup lang="ts">
import { homePage } from '#content'

const home = homePage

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
