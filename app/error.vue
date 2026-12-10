<script setup lang="ts">
import type { NuxtError } from '#app'
import { notFoundPage as copy, site } from '#content'

const props = defineProps<{ error: NuxtError }>()
const isMissing = computed(() => props.error.statusCode === 404)
const title = computed(() => isMissing.value ? copy.title : copy.errorTitle)

useSeoMeta({
  title: () => isMissing.value ? copy.seo.title : `${copy.errorTitle} | ${site.name}`,
  description: () => isMissing.value ? copy.seo.description : copy.errorDescription,
  robots: 'noindex, nofollow',
})

const goHome = () => clearError({ redirect: '/' })
</script>

<template>
  <div class="error-page">
    <header class="error-bar">
      <div class="wrap">
        <a href="/" class="error-logo" aria-label="YBX Labs home" @click.prevent="goHome"><LogoFull /></a>
      </div>
    </header>
    <main class="error-main wrap">
      <p class="eyebrow">Error {{ error.statusCode ?? 500 }}</p>
      <h1 class="display-title">{{ title }}</h1>
      <p class="lead">{{ isMissing ? copy.description : copy.errorDescription }}</p>
      <div class="actions">
        <a href="/" class="btn" @click.prevent="goHome">{{ copy.action }} <Icon name="ph:arrow-right" /></a>
        <a v-if="!isMissing" href="" class="text-link">Try this page again</a>
        <a v-else href="/contact-us" class="text-link">Contact the team</a>
      </div>
      <p v-if="!isMissing" class="error-contact">
        You can also reach us at <a :href="`mailto:${site.contact.email}`" class="text-link">{{ site.contact.email }}</a>.
      </p>
    </main>
  </div>
</template>

<style scoped>
.error-page {
  min-height: 100dvh;
  background: var(--ground);
  color: var(--ink);
}
.error-bar { padding-block: 1.15rem; border-bottom: 1px solid var(--line); }
.error-logo { display: inline-flex; align-items: center; min-height: 2.75rem; }
.error-logo :deep(svg) { width: auto; height: 1.6rem; }
.error-main { padding-block: clamp(4rem, 11vw, 11rem); }
.error-main h1 { margin-block: 0.6rem 1.2rem; }
.error-main .lead { max-width: 46ch; }
.error-main .actions { margin-top: 1.8rem; }
.error-contact { margin-top: 1.5rem; color: var(--muted); }
</style>
