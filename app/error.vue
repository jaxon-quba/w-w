<script setup lang="ts">
import type { NuxtError } from '#app'
import { film, notFoundPage } from '#content'

/**
 * The page that does not exist, and the page for anything that broke.
 * It is the only place on the site that says "No."
 */
const props = defineProps<{ error: NuxtError }>()

const isMissing = computed(() => props.error.statusCode === 404)

useSeoMeta({
  title: () => (isMissing.value ? 'Page not found | YBX Labs' : 'Something went wrong | YBX Labs'),
  robots: 'noindex, nofollow',
})

const goHome = () => clearError({ redirect: '/' })
</script>

<template>
  <div class="nowhere">
    <FilmStill station="nowhere" eager />
    <header class="nowhere-top">
      <a href="/" aria-label="YBX Labs home" class="nowhere-logo" @click.prevent="goHome">
        <LogoFull />
      </a>
    </header>
    <main class="wrap nowhere-main">
      <p class="t-label text-ink-3">
        {{ isMissing ? 'Error 404' : `Error ${error.statusCode ?? 500}` }}
      </p>
      <h1 class="sr-only">
        {{ isMissing ? notFoundPage.title : 'Something went wrong' }}
      </h1>
      <FilmYes :word="film.no" aria-hidden="true" />
      <p class="t-lead nowhere-line">
        {{ isMissing ? notFoundPage.because : notFoundPage.broken }}
      </p>
      <a href="/" class="btn btn-orange nowhere-action" @click.prevent="goHome">
        {{ notFoundPage.action }} <Icon name="ph:arrow-right" class="btn-arrow" />
      </a>
    </main>
  </div>
</template>

<style>
.nowhere {
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: 100dvh;
  overflow: hidden;
}

.nowhere-top {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  height: var(--header-h);
  padding: 0 var(--gutter);
}

.nowhere-logo {
  display: inline-flex;
  align-items: center;
  min-height: 2.75rem;
}

.nowhere-logo svg {
  width: auto;
  height: 1.6rem;
}

.nowhere-main {
  position: relative;
  z-index: 1;
  display: flex;
  flex: 1;
  flex-direction: column;
  justify-content: center;
  padding-bottom: 5rem;
}

.nowhere-main .yes {
  margin-top: 1.5rem;
}

.nowhere-line {
  max-width: 26ch;
  margin-top: 1.75rem;
}

.nowhere-action {
  align-self: flex-start;
  margin-top: 2rem;
}
</style>
