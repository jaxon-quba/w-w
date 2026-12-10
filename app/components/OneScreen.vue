<script setup lang="ts">
import { TALL_QUERY } from '~/composables/useFit'

/**
 * A page that is one screen: a label, the question as the page's heading,
 * the answer, one or two sentences, and the page's buttons (the default
 * slot). Something to touch goes in the `aside` slot: on a wide screen it
 * lies under the formation, bottom right. Anything longer goes in the
 * `below` slot, under the first screen.
 */
withDefaults(defineProps<{
  /** The still frame behind the page: a station's name, or `build-2` for a shape of the build station. */
  still: string
  label: string
  /** A second, quieter label after the first: a product's kind, a status. */
  kind?: string
  ask: string
  because: string
  /** "Yes" everywhere it is used. */
  answer?: string
  /** Whether the answer has been given yet (the flock has gathered). */
  said?: boolean
}>(), { answer: 'Yes', said: true, kind: '' })

const screen = ref<HTMLElement | null>(null)
const frame = ref<HTMLElement | null>(null)
const words = ref<HTMLElement | null>(null)

/* On a wide screen the big type is sized down until the words fit the window's height. */
useFit({
  frame,
  enabled: () => !window.matchMedia(TALL_QUERY).matches,
  height: () => words.value!.offsetHeight,
  room: () => {
    const style = getComputedStyle(screen.value!)
    return window.innerHeight - Number.parseFloat(style.paddingTop) - Number.parseFloat(style.paddingBottom)
  },
  least: () => 0.6,
})
</script>

<template>
  <article class="one">
    <section ref="screen" class="one-screen">
      <FilmStill :station="(still as never)" eager />
      <div ref="frame" class="wrap one-frame">
        <div ref="words" class="one-words">
          <p class="one-label t-label">
            <span class="one-label-main">{{ label }}</span>
            <template v-if="kind">
              <span class="one-rule" aria-hidden="true" />
              <span>{{ kind }}</span>
            </template>
            <slot name="status" />
          </p>
          <h1 class="one-ask t-ask">
            {{ ask }}
          </h1>
          <FilmYes class="one-yes" :word="answer" :said="said" />
          <p class="one-because t-lead" data-rise style="--i: 2">
            {{ because }}
          </p>
          <div class="one-more" data-rise style="--i: 3">
            <slot />
          </div>
        </div>
        <div v-if="$slots.aside" class="one-aside" data-rise style="--i: 4">
          <slot name="aside" />
        </div>
      </div>
    </section>
    <slot name="below" />
  </article>
</template>

<style>
.one {
  position: relative;
  z-index: 1;
}

.one-screen {
  position: relative;
  display: flex;
  min-height: 100svh;
  /* On a phone the formation has the top of the screen; the words start below it. */
  padding: 38svh 0 3.5rem;
}

.one-frame {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-content: end;
}

.one-words {
  width: min(100%, 44rem);
}

.one-label {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem 0.7rem;
  color: var(--color-ink-3);
}

.one-label-main {
  color: var(--color-ink);
  font-weight: 700;
}

.one-rule {
  width: 2.25rem;
  height: 1px;
  background: currentColor;
}

.one .one-ask {
  max-width: 17ch;
  margin-top: 1rem;
  font-size: calc(var(--fit, 1) * clamp(2.4rem, 1.3rem + 3.6 * var(--vu), 4.6rem));
}

.one .one-yes {
  margin-top: 0.1em;
  font-size: calc(var(--fit, 1) * clamp(4.75rem, 1.2rem + 10 * var(--vu), 10.5rem));
}

.one .one-because {
  max-width: 36ch;
  margin-top: 1.1rem;
  font-size: clamp(1.1rem, 1rem + 0.4vw, 1.3rem);
}

.one-more {
  margin-top: 1.3rem;
}

.one-more:empty {
  display: none;
}

.one-aside {
  margin-top: 1.75rem;
}

@media (min-aspect-ratio: 4/5) and (min-width: 48rem) {
  .one-screen {
    padding: calc(var(--header-h) + 0.75rem) 0 4.25rem;
  }

  .one-frame {
    grid-template-columns: minmax(0, 47%) minmax(0, 1fr);
    grid-template-rows: minmax(0, 1fr) auto;
    column-gap: 2.5rem;
    align-content: stretch;
  }

  .one-words {
    grid-area: 1 / 1 / 3 / 2;
    align-self: center;
    width: min(100%, 41rem);
  }

  /* What can be touched lies on the floor under the formation. */
  .one-aside {
    display: flex;
    justify-content: flex-end;
    grid-area: 2 / 2;
    align-self: end;
    margin-top: 0;
  }
}
</style>
