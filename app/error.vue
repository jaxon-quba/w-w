<script setup lang="ts">
import type { NuxtError } from '#app'
import { navigation } from '#content'

/** Shown for a page that does not exist (404) and for unexpected errors. */
const props = defineProps<{ error: NuxtError }>()

const isMissing = computed(() => props.error.statusCode === 404)
const groups = navigation()

useSeoMeta({
  title: () => (isMissing.value ? 'Page not found | YBX Labs' : 'Something went wrong | YBX Labs'),
  robots: 'noindex, nofollow',
})

const goHome = () => clearError({ redirect: '/' })
</script>

<template>
  <div class="error-page grain" data-theme="ink">
    <header class="wrap-flush error-top">
      <a href="/" aria-label="YBX Labs home" class="inline-flex min-h-11 items-center" @click.prevent="goHome">
        <LogoFull class="h-[1.55rem] w-auto" />
      </a>
    </header>

    <main class="wrap-flush error-main">
      <!-- A thread that went nowhere. -->
      <svg class="error-thread" viewBox="0 0 600 220" fill="none" aria-hidden="true">
        <path d="M0 40 C140 40 160 180 300 180 S 420 60 470 110" pathLength="1" />
        <circle cx="470" cy="110" r="5" />
        <path class="error-thread-gap" d="M492 128 C520 150 560 150 600 150" />
      </svg>

      <p class="t-label text-accent">
        {{ isMissing ? 'Error 404' : `Error ${error.statusCode ?? 500}` }}
      </p>
      <h1 class="t-h1 mt-6 max-w-[14ch]">
        <template v-if="isMissing">
          This thread leads <em>nowhere</em>.
        </template>
        <template v-else>
          Something came <em>loose</em>.
        </template>
      </h1>
      <p class="t-lead mt-6 max-w-xl text-muted">
        <template v-if="isMissing">
          The page you asked for does not exist, or it has moved. Pick up the line from one of these.
        </template>
        <template v-else>
          An unexpected error stopped this page. Try again in a moment, or start from the home page.
        </template>
      </p>

      <div class="mt-9 flex flex-wrap gap-3">
        <a href="/" class="btn btn-primary btn-lg" @click.prevent="goHome">
          Back to the home page <Icon name="ph:arrow-right" class="btn-arrow" />
        </a>
        <a href="/contact-us" class="btn btn-secondary btn-lg">Contact us</a>
      </div>

      <nav class="error-nav" aria-label="Site sections">
        <div v-for="group in groups" :key="group.label">
          <p class="t-label text-faint">
            {{ group.label }}
          </p>
          <ul class="mt-3 grid gap-0.5">
            <li v-for="link in group.links" :key="link.href">
              <a :href="link.href">{{ link.label }}</a>
            </li>
          </ul>
        </div>
      </nav>
    </main>
  </div>
</template>

<style>
.error-page {
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
}

.error-top {
  display: flex;
  align-items: center;
  height: 5rem;
  padding-left: 1.15rem;
}

.error-main {
  position: relative;
  flex: 1;
  padding-top: clamp(3rem, 2rem + 6vw, 7rem);
  padding-bottom: 4rem;
}

.error-main h1 em {
  color: var(--accent);
}

.error-thread {
  position: absolute;
  top: 0;
  right: 0;
  width: min(60%, 38rem);
  opacity: 0.9;
  pointer-events: none;
}

.error-thread path {
  stroke: var(--accent);
  stroke-width: 1.5;
  stroke-linecap: round;
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  animation: error-draw 1.8s var(--ease-out-quart) 0.2s forwards;
}

.error-thread .error-thread-gap {
  stroke: var(--faint);
  stroke-dasharray: 4 6;
  stroke-dashoffset: 0;
  animation: fade-in 0.8s 1.8s both;
}

.error-thread circle {
  fill: var(--accent);
  animation: fade-in 0.4s 1.8s both;
}

@keyframes error-draw {
  to {
    stroke-dashoffset: 0;
  }
}

.error-nav {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 2rem 1.5rem;
  margin-top: clamp(3.5rem, 3rem + 3vw, 6rem);
  padding-top: 2rem;
  border-top: 1px solid var(--rule);
}

@media (min-width: 48rem) {
  .error-nav {
    grid-template-columns: repeat(3, minmax(0, 14rem));
  }
}

.error-nav a {
  display: inline-flex;
  align-items: center;
  min-height: 2.25rem;
  color: var(--muted);
  transition: color 0.2s;
}

.error-nav a:hover {
  color: var(--fg);
}
</style>
