<script setup lang="ts">
/**
 * The opening section of every page except the home page: a label on the
 * line, the page title, an introduction, and room for buttons and a visual.
 */
withDefaults(defineProps<{
  label: string
  /** Where the label's first part links back to, for example the services overview. */
  parent?: { label: string, href: string }
  /** The page title. `_word_` is set in the serif italic. */
  title: string
  lead?: string
  theme?: 'ink' | 'paper'
}>(), {
  parent: undefined,
  lead: undefined,
  theme: 'ink',
})
</script>

<template>
  <section class="page-hero" :class="{ grain: theme === 'ink' }" :data-theme="theme">
    <div v-if="theme === 'ink'" class="page-hero-glow" aria-hidden="true" />
    <div class="wrap page-hero-inner">
      <div class="page-hero-text">
        <SpineLabel class="rise" style="--d: 0">
          <template v-if="parent">
            <NuxtLink :to="parent.href" class="text-accent hover:underline">{{ parent.label }}</NuxtLink>
            <span aria-hidden="true">/</span>
          </template>
          <span>{{ label }}</span>
        </SpineLabel>
        <Headline tag="h1" :text="title" :reveal="false" class="t-h1 page-hero-title words-rise mt-7" />
        <p v-if="lead" class="t-lead rise-solid mt-7 max-w-2xl text-muted" style="--d: 3">
          {{ lead }}
        </p>
        <div v-if="$slots.actions" class="rise mt-9 flex flex-wrap items-center gap-3" style="--d: 4">
          <slot name="actions" />
        </div>
      </div>
      <div v-if="$slots.aside" class="page-hero-aside rise" style="--d: 3">
        <slot name="aside" />
      </div>
    </div>
    <div v-if="$slots.default" class="wrap rise pb-[clamp(3rem,2rem+4vw,5.5rem)]" style="--d: 5">
      <slot />
    </div>
  </section>
</template>

<style>
.page-hero {
  position: relative;
  overflow: hidden;
}

.page-hero-glow {
  position: absolute;
  inset: -30% -10% auto 35%;
  height: 120%;
  z-index: -1;
  background:
    radial-gradient(45% 50% at 70% 30%, rgb(45 212 191 / 0.13), transparent 70%),
    radial-gradient(35% 40% at 30% 10%, rgb(90 169 255 / 0.08), transparent 70%);
  pointer-events: none;
}

.page-hero-inner {
  display: grid;
  gap: 3rem;
  padding-top: calc(var(--header-h) + clamp(3.5rem, 2rem + 6vw, 7.5rem));
  padding-bottom: clamp(3rem, 2rem + 4vw, 5.5rem);
}

@media (min-width: 64rem) {
  .page-hero-inner:has(.page-hero-aside) {
    grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
    align-items: end;
    gap: 4rem;
  }
}

.page-hero-title {
  max-width: 18ch;
}
</style>
