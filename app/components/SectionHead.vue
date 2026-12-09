<script setup lang="ts">
/**
 * The opening of a section: its label on the line, a headline and an optional
 * introduction. Extra content (a link, a small figure) goes in the `aside` slot.
 */
withDefaults(defineProps<{
  index?: string
  label: string
  /** The headline. `_word_` is set in the serif italic. */
  title: string
  intro?: string
  size?: 'h2' | 'h3'
}>(), {
  index: undefined,
  intro: undefined,
  size: 'h2',
})
</script>

<template>
  <div class="section-head">
    <div>
      <SpineLabel :index="index" :label="label" />
      <Headline :text="title" :class="[size === 'h2' ? 't-h2' : 't-h3', 'mt-7 max-w-[18ch]']" />
      <p v-if="intro" class="t-lead mt-7 max-w-2xl text-muted" data-reveal>
        {{ intro }}
      </p>
    </div>
    <div v-if="$slots.aside" class="section-head-aside" data-reveal style="--reveal-i: 1">
      <slot name="aside" />
    </div>
  </div>
</template>

<style>
.section-head {
  display: grid;
  gap: 2rem;
}

@media (min-width: 64rem) {
  .section-head:has(.section-head-aside) {
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: end;
    gap: 4rem;
  }
}
</style>
