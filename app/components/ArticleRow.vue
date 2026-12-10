<script setup lang="ts">
/**
 * One named part of a service or product page: its number and name in the
 * margin, its heading and text in the reading column. On a wide screen the
 * name stays in view while its part is being read.
 */
const props = defineProps<{
  /** Position on the page, starting at 1. */
  no: number
  /** What this part is: "The problem", "Its limits". */
  label: string
  heading: string
  /** Fragment for links to this part. Defaults to the label in lower case. */
  id?: string
}>()

const anchor = computed(() => props.id ?? props.label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''))
</script>

<template>
  <section :id="anchor" class="article-row" :aria-labelledby="`${anchor}-title`">
    <p class="row-label"><span class="row-no" aria-hidden="true">{{ String(no).padStart(2, '0') }}</span><span class="row-name">{{ label }}</span></p>
    <div class="row-body">
      <h2 :id="`${anchor}-title`" class="row-heading">{{ heading }}</h2>
      <div v-if="$slots.default" class="row-text article-body">
        <slot />
      </div>
      <slot name="after" />
    </div>
  </section>
</template>

<style scoped>
.article-row {
  display: grid;
  gap: 1rem clamp(2rem, 5vw, 5rem);
  padding-block: clamp(2.25rem, 4.5vw, 4.25rem);
  border-top: 1px solid var(--line);
}

.article-row:first-child {
  border-top-color: var(--ink);
}

.row-label {
  display: flex;
  align-items: baseline;
  gap: 0.9rem;
  font: 560 0.78rem/1.4 var(--sans);
  letter-spacing: 0.09em;
  text-transform: uppercase;
}

.row-no {
  color: var(--accent);
  font-variant-numeric: tabular-nums;
}

.row-body {
  min-width: 0;
}

.row-heading {
  max-width: 22em;
  font: 460 clamp(1.6rem, 1.6vw + 1.05rem, 2.4rem)/1.1 var(--sans);
  letter-spacing: -0.03em;
}

.row-text {
  max-width: 43rem;
  margin-top: clamp(1rem, 1.6vw, 1.4rem);
}

@media (min-width: 60rem) {
  .article-row {
    grid-template-columns: minmax(0, 0.8fr) minmax(0, 2.2fr);
    align-items: start;
  }

  .row-label {
    position: sticky;
    top: calc(var(--header-h) + 1.75rem);
    padding-top: 0.55rem;
  }
}
</style>
