<script setup lang="ts">
import { legalLinks, site } from '#content'

/** The foot of every page: who, how to reach us, and the policies. */
const year = new Date().getFullYear()
</script>

<template>
  <footer class="foot">
    <div class="wrap foot-inner">
      <p class="foot-mark">
        <LogoMark />
        <span>&copy; {{ year }} {{ site.name }}</span>
      </p>
      <nav class="foot-links" aria-label="Contact and policies">
        <a :href="`mailto:${site.contact.email}`">{{ site.contact.email }}</a>
        <a v-for="social in site.social" :key="social.name" :href="social.url" target="_blank" rel="noopener">{{ social.name }}<span class="sr-only"> (opens in a new tab)</span></a>
        <NuxtLink v-for="link in legalLinks" :key="link.href" :to="link.href">
          {{ link.label }}
        </NuxtLink>
      </nav>
    </div>
  </footer>
</template>

<style>
.foot {
  position: relative;
  z-index: 1;
  padding: 2.5rem 0 4.75rem;
}

.foot-inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem 2rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--color-rule-strong);
}

.foot-mark {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  font-family: var(--font-mono);
  font-size: 0.6875rem;
  letter-spacing: 0.07em;
  text-transform: uppercase;
  color: var(--color-ink-3);
}

.foot-mark svg {
  width: 1.4rem;
  height: auto;
  color: var(--color-ink);
}

.foot-links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.15rem 1.4rem;
}

.foot-links a {
  display: inline-flex;
  align-items: center;
  min-height: 2.75rem;
  font-size: 0.9375rem;
  color: var(--color-ink-2);
  transition: color 0.2s;
}

.foot-links a:hover {
  color: var(--color-ink);
  text-decoration: underline;
  text-decoration-color: var(--color-orange);
  text-decoration-thickness: 1.5px;
  text-underline-offset: 0.25em;
}
</style>
