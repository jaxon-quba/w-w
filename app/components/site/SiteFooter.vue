<script setup lang="ts">
import { legalLinks, site } from '#content'
const year = new Date().getFullYear()
</script>

<template>
  <footer class="footer wrap">
    <div class="foot-top">
      <NuxtLink to="/" class="foot-brand" aria-label="YBX Labs home"><LogoFull /></NuxtLink>
      <a :href="`mailto:${site.contact.email}`" class="foot-email">{{ site.contact.email }} <Icon name="ph:arrow-up-right" /></a>
    </div>
    <div class="foot-base">
      <p>© {{ year }} {{ site.name }}</p>
      <nav aria-label="Social profiles"><a v-for="social in site.social" :key="social.name" :href="social.url">{{ social.name }}</a></nav>
      <nav aria-label="Policies"><NuxtLink v-for="link in legalLinks" :key="link.href" :to="link.href">{{ link.label }}</NuxtLink></nav>
    </div>
  </footer>
</template>

<style scoped>
.footer { padding-block: 1.8rem 1.2rem; }
.foot-top, .foot-base, nav { display: flex; flex-wrap: wrap; align-items: center; gap: .25rem 1.35rem; }
.foot-top { justify-content: space-between; padding-bottom: 1.3rem; border-bottom: 1px solid var(--line); }
.foot-brand svg { width: 7rem; }
.foot-email { color: var(--blue); }
.foot-base { justify-content: space-between; padding-block: .6rem; color: var(--muted); font-size: .86rem; }
.footer a { display: inline-flex; align-items: center; min-height: 44px; gap: .4rem; }
.footer a:hover { color: var(--blue); text-decoration: underline; text-underline-offset: .23em; }
@media (max-width: 46rem) { .foot-base { align-items: flex-start; flex-direction: column; } .foot-base p { margin-top: .75rem; } }
</style>
