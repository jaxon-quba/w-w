<script setup lang="ts">
import type { Formation } from '#content'
import { TALL_QUERY } from '~/composables/useFit'
import { stationIndex } from '~/world/config'
import type { WorldState } from '~/world/scene'

/**
 * One chapter of the home page: a question, the answer, one line, something
 * to touch (the default slot) and where to go next (the `links` slot).
 *
 * When the film is running, the chapter is a tall block whose stage stays on
 * screen while it scrolls; the question arrives, the flock gathers, the
 * answer is given, and everything leaves before the camera flies on.
 *
 * On a wide screen the words are on the left and the thing to touch lies
 * under the formation, bottom right. On a tall one the formation has the top
 * of the screen and everything else is stacked below it.
 */
const props = withDefaults(defineProps<{
  id: string
  station: Formation
  /** The still frame behind the chapter, when it is not simply the station's (`build-0`). */
  still?: string
  /** Shown before the label: "02". */
  number: string
  label: string
  ask: string
  because?: string
  /** How many screens of scrolling the chapter takes on a wide screen. */
  length?: number
  /** The first chapter holds the page's main heading. */
  first?: boolean
  /** Where in the chapter the answer is given. */
  answerAt?: number
  /** Overrides "has the answer been given": the first chapter answers on a timer, the last when the brief is sent. */
  said?: boolean
  /** On a tall screen, the share of the height the formation needs for itself. */
  reserve?: number
  /** What the world does through the chapter. */
  score: (progress: number) => Partial<WorldState>
}>(), { length: 3, answerAt: 0.44, said: undefined, because: '', still: undefined, reserve: 0.3 })

const film = inject(FILM)!
const element = ref<HTMLElement | null>(null)
const frame = ref<HTMLElement | null>(null)
const words = ref<HTMLElement | null>(null)
const progress = ref(0)

/* The big type is sized down until the chapter fits its stage (composables/useFit.ts). */
const { measure } = useFit({
  frame,
  enabled: () => film.on.value,
  room: () => frame.value!.clientHeight,
  height: () => {
    const box = frame.value!
    const top = words.value!.getBoundingClientRect().top
    // On a wide screen the thing to touch has its own corner, and is not part of the column.
    const column = window.matchMedia(TALL_QUERY).matches
      ? [...box.children]
      : [...box.children].filter(child => !child.classList.contains('chapter-touch'))
    return Math.max(...column.map(child => child.getBoundingClientRect().bottom)) - top
  },
  // A phone would sooner lose the thing to touch than read a small question.
  least: () => (window.matchMedia(TALL_QUERY).matches ? 0.72 : 0.6),
  dropBelow: () => (window.matchMedia(TALL_QUERY).matches ? 0.8 : 0.6),
})

onMounted(() => {
  const remove = film.register({
    element: element.value!,
    station: stationIndex(props.station),
    progress,
    score: value => props.score(value),
  })
  const observer = new ResizeObserver(measure)
  if (frame.value) for (const child of frame.value.children) observer.observe(child)
  watch(film.on, () => nextTick(measure))
  onBeforeUnmount(() => {
    remove()
    observer.disconnect()
  })
})

const asked = computed(() => !film.on.value || props.first || progress.value > 0.035)
const answered = computed(() => props.said ?? (!film.on.value || progress.value >= props.answerAt))
const leaving = computed(() => film.on.value && progress.value > 0.9)
</script>

<template>
  <section
    :id="id"
    ref="element"
    class="chapter chapter-held"
    :style="{ '--length': length, '--reserve': reserve }"
    :data-asked="asked ? '' : undefined"
    :data-answered="answered ? '' : undefined"
    :data-leaving="leaving ? '' : undefined"
    :aria-labelledby="`${id}-ask`"
  >
    <div class="chapter-stage">
      <FilmStill :station="((still ?? station) as never)" :eager="first" />
      <div ref="frame" class="wrap chapter-frame">
        <div ref="words" class="chapter-words">
          <p class="chapter-label t-label">
            <span class="chapter-number">{{ number }}</span>
            <span class="chapter-rule" aria-hidden="true" />
            <span>{{ label }}</span>
          </p>
          <component :is="first ? 'h1' : 'h2'" :id="`${id}-ask`" class="chapter-ask t-ask">
            {{ ask }}
          </component>
          <FilmYes class="chapter-yes" :said="answered" />
          <p v-if="because" class="chapter-because t-lead">
            {{ because }}
          </p>
        </div>
        <div v-if="$slots.default" class="chapter-touch">
          <slot :progress="progress" :answered="answered" />
        </div>
        <div v-if="$slots.links" class="chapter-links">
          <slot name="links" />
        </div>
      </div>
    </div>
  </section>
</template>

<style>
.chapter {
  position: relative;
  z-index: 1;
}

.chapter-stage {
  position: relative;
  display: flex;
  min-height: 100svh;
  /* The formation has the top of the screen; the words start below it. */
  padding: max(var(--header-h) + 1.5rem, var(--reserve, 0.3) * 100svh) 0 3.5rem;
}

.chapter-frame {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-content: end;
}

.chapter-words {
  width: min(100%, 44rem);
}

.chapter-label {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  color: var(--color-ink-3);
}

.chapter-number {
  color: var(--color-ink);
  font-weight: 700;
}

.chapter-rule {
  width: 2.25rem;
  height: 1px;
  background: currentColor;
}

.chapter .chapter-ask {
  max-width: 16ch;
  margin-top: 1.1rem;
  font-size: calc(var(--fit, 1) * var(--size-ask));
}

.chapter .chapter-yes {
  margin-top: 0.12em;
  font-size: calc(var(--fit, 1) * var(--size-yes));
}

/* After the first chapter the answer is a size down: it shares the screen with the formation. */
.chapter:not(:first-child) .chapter-yes {
  font-size: calc(var(--fit, 1) * var(--size-yes-2));
}

.chapter-because {
  max-width: 30ch;
  margin-top: 1.4rem;
}

.chapter-touch {
  margin-top: 1.25rem;
}

.chapter-links {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.25rem 1.6rem;
  margin-top: 0.9rem;
}

/* What can be done without, when a small screen has no room for it. */
.chapter-frame[data-compact] .chapter-touch {
  display: none;
}

/* On a wide screen the words sit to the left, centred in the height; the world has the right. */
@media (min-aspect-ratio: 4/5) and (min-width: 48rem) {
  .chapter-stage {
    padding: calc(var(--header-h) + 1.5rem) 0 4.5rem;
  }

  .chapter-frame {
    grid-template-columns: minmax(0, 46%) minmax(0, 1fr);
    grid-template-rows: 1fr auto auto 1fr;
    column-gap: 2.5rem;
    align-content: stretch;
  }

  .chapter-words {
    grid-area: 2 / 1;
    width: min(100%, 40rem);
  }

  .chapter-links {
    grid-area: 3 / 1;
    margin-top: 1.25rem;
  }

  /* The thing to touch lies on the floor under the formation. */
  .chapter-touch {
    display: flex;
    justify-content: flex-end;
    grid-area: 1 / 2 / 5 / 3;
    align-self: end;
    margin-top: 0;
  }
}

/* The film: `html.film` is set before the first paint on a visit that gets it (see nuxt.config.ts). ---- */

html.film .chapter-held {
  height: calc(var(--length) * 100svh);
}

/*
 * The stage is as high as the window is right now (dvh): on a phone that is taller once the
 * address bar has slid away, and the world behind fills the same height. The chapter's own
 * length stays in svh, so the page does not change length under the visitor's thumb.
 */
html.film .chapter-held .chapter-stage {
  position: sticky;
  top: 0;
  height: 100dvh;
  min-height: 0;
  overflow: clip;
}

html.film .chapter-held .chapter-label,
html.film .chapter-held .chapter-ask,
html.film .chapter-held .chapter-because,
html.film .chapter-held .chapter-touch,
html.film .chapter-held .chapter-links {
  opacity: 0;
  transform: translate3d(0, 1.1rem, 0);
  transition: opacity 0.5s var(--ease-out), transform 0.8s var(--ease-out);
}

html.film .chapter-held .chapter-touch,
html.film .chapter-held .chapter-links {
  pointer-events: none;
}

html.film .chapter-held .chapter-words {
  transition: opacity 0.4s linear, transform 0.6s var(--ease-in-out);
}

/* A chapter reached with the keyboard shows itself whole, wherever the scroll is. */
html.film .chapter-held:is([data-asked], :focus-within) .chapter-label,
html.film .chapter-held:is([data-asked], :focus-within) .chapter-ask,
html.film .chapter-held:is([data-answered], :focus-within) .chapter-because,
html.film .chapter-held:is([data-answered], :focus-within) .chapter-touch,
html.film .chapter-held:is([data-answered], :focus-within) .chapter-links {
  opacity: 1;
  transform: none;
  pointer-events: auto;
}

html.film .chapter-held[data-asked] .chapter-ask {
  transition-delay: 0.08s;
}

html.film .chapter-held[data-answered] .chapter-because {
  transition-delay: 0.42s;
}

html.film .chapter-held[data-answered] .chapter-touch {
  transition-delay: 0.52s;
}

html.film .chapter-held[data-answered] .chapter-links {
  transition-delay: 0.6s;
}

/* Everything leaves before the camera moves on. */
html.film .chapter-held[data-leaving]:not(:focus-within) .chapter-frame > * {
  opacity: 0;
  transform: translate3d(0, -1.4rem, 0);
  transition: opacity 0.4s linear, transform 0.6s var(--ease-in-out);
  transition-delay: 0s;
  pointer-events: none;
}

@media (max-aspect-ratio: 4/5), (max-width: 47.99rem) {
  html.film .chapter-held {
    height: calc(var(--length) * 86svh);
  }

  /* The formation's share of the screen is a share of the same height. */
  html.film .chapter-held .chapter-stage {
    padding-top: max(var(--header-h) + 1.5rem, var(--reserve, 0.3) * 100dvh);
  }

  /* A phone's width is short enough a line already. */
  .chapter .chapter-ask {
    max-width: none;
  }
}
</style>
