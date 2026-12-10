<script setup lang="ts">
import type { Action } from '#content'

defineProps<{ section: string, index?: string, title: string, lead?: string, actions?: Action[] }>()
</script>

<template>
  <article class="article-sheet wrap">
    <header class="article-head">
      <p class="eyebrow"><span class="ink-rule" />{{ section }} <span v-if="index" class="article-index">{{ index }}</span></p>
      <h1 class="display-title">{{ title }}</h1>
      <p v-if="lead" class="lead">{{ lead }}</p>
      <div v-if="actions?.length" class="actions">
        <template v-for="(action, i) in actions" :key="action.href">
          <a v-if="action.external" :class="i ? 'text-link' : 'btn'" :href="action.href">{{ action.label }} <Icon name="ph:arrow-up-right" /></a>
          <NuxtLink v-else :class="i ? 'text-link' : 'btn'" :to="action.href">{{ action.label }} <Icon name="ph:arrow-right" /></NuxtLink>
        </template>
      </div>
    </header>
    <div v-if="$slots.figure" class="article-plate"><slot name="figure" /></div>
    <div class="article-columns" :class="{ 'has-aside': $slots.aside }">
      <div class="article-body"><slot /></div>
      <aside v-if="$slots.aside" class="article-aside"><slot name="aside" /></aside>
    </div>
  </article>
</template>

<style scoped>
.article-sheet { padding-block: clamp(2.4rem, 5.4vw, 5rem) clamp(3.2rem, 6vw, 6rem); }
.article-head { max-width: 64rem; }
.article-index { color: var(--muted); font-weight: 450; margin-left: .3rem; }
.article-head .display-title { margin-block: 1.45rem .85rem; max-width: 22ch; }
.article-head .lead { max-width: 58ch; }
.article-head .actions { margin-top: 1.5rem; }
.article-plate { margin-top: 2rem; max-width: 57rem; }
.article-columns { margin-top: clamp(2.4rem, 4vw, 4rem); padding-top: clamp(1.7rem, 3.2vw, 3.2rem); border-top: 1px solid var(--ink); }
.article-body { min-width: 0; max-width: 46rem; }
.article-aside { min-width: 0; }
.has-aside { display: grid; align-items: start; gap: clamp(2rem, 6vw, 6.5rem); grid-template-columns: minmax(0, 1.8fr) minmax(16rem, .9fr); }
@media (max-width: 52rem) { .has-aside { grid-template-columns: minmax(0, 1fr); } }
</style>
