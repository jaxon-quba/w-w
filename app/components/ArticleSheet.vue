<script setup lang="ts">
import type { Action } from '#content'

defineProps<{ section: string, index?: string, title: string, lead?: string, actions?: Action[] }>()
</script>

<template>
  <article class="article-sheet wrap" :class="{ 'has-plate': $slots.figure }">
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
    <footer v-if="actions?.[0]" class="article-end">
      <NuxtLink v-if="section === 'Services' || section === 'Products'" :to="section === 'Services' ? '/#build' : '/#products'" class="text-link"><Icon name="ph:arrow-left" /> All {{ section.toLowerCase() }}</NuxtLink>
      <a v-if="actions[0].external" :href="actions[0].href" class="text-link">{{ actions[0].label }} <Icon name="ph:arrow-up-right" /></a>
      <NuxtLink v-else :to="actions[0].href" class="text-link">{{ actions[0].label }} <Icon name="ph:arrow-right" /></NuxtLink>
    </footer>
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
.article-aside > :deep(p:not(.eyebrow)) { margin: .75rem 0 .45rem; line-height: 1.63; color: var(--muted); max-width: 38ch; }
.article-end { display: flex; justify-content: space-between; align-items: baseline; flex-wrap: wrap; gap: .5rem 1rem; margin-top: clamp(2.4rem, 5vw, 4rem); padding-top: .75rem; border-top: 1px solid var(--line); }
.has-aside { display: grid; align-items: start; gap: clamp(2rem, 6vw, 6.5rem); grid-template-columns: minmax(0, 1.8fr) minmax(16rem, .9fr); }
@media (min-width: 60rem) {
  .has-plate { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.08fr); column-gap: clamp(2.5rem, 6vw, 6rem); }
  .has-plate .article-head { align-self: center; }
  .has-plate .article-plate { margin-top: 0; width: 100%; align-self: center; }
  .article-plate :deep(.product-exhibit), .article-plate :deep(.service-exhibit) { padding: clamp(1.2rem, 2.4vw, 2rem); background: var(--surface); }
  .has-plate .article-columns, .has-plate .article-end { grid-column: 1 / -1; }
}
@media (max-width: 52rem) { .has-aside { grid-template-columns: minmax(0, 1fr); } }
</style>
