<script setup lang="ts">
import { film } from '#content'

/**
 * The question "Shall we start?" beside the sheet that answers it. Used as
 * the last chapter of the home page and as the /start page.
 *
 * The answer here is the visitor's: "Yes." is given when the sheet is sent.
 */
defineProps<{
  /** The heading level: the page's own title on /start, a chapter title on the home page. */
  heading?: 'h1' | 'h2'
  /** Shown before the label on the home page: "07". */
  number?: string
}>()

const sent = ref(false)
const sound = useSound()

function onSent() {
  sent.value = true
  sound.play('yes')
}
</script>

<template>
  <div class="wrap start-frame">
    <header class="start-head">
      <p class="t-label start-label">
        <span v-if="number" class="start-number">{{ number }}</span>
        <span v-if="number" class="start-rule" aria-hidden="true" />
        <span>{{ film.start.label }}</span>
      </p>
      <component :is="heading ?? 'h1'" id="start-ask" class="t-ask">
        {{ film.start.ask }}
      </component>
      <FilmYes class="start-yes" :said="sent" />
      <p v-if="!sent" class="t-lead start-because">
        {{ film.start.because }}
      </p>
    </header>
    <PaperBrief @sent="onSent" />
  </div>
</template>

<style>
.start-frame {
  position: relative;
  z-index: 1;
  display: grid;
  gap: 2.5rem;
  align-items: center;
}

.start-label {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  color: var(--color-ink-3);
}

.start-number {
  color: var(--color-ink);
  font-weight: 700;
}

.start-rule {
  width: 2.25rem;
  height: 1px;
  background: currentColor;
}

.start-head .t-ask {
  margin-top: 1.1rem;
}

.start-yes {
  margin-top: 0.12em;
  font-size: var(--size-yes-2);
}

/* Until the brief is sent the answer takes no room: it has not been given. */
html.is-live .start-yes:not([data-said]) {
  height: 0;
  margin: 0;
  overflow: hidden;
}

.start-because {
  max-width: 26ch;
  margin-top: 1.25rem;
}

@media (min-width: 62rem) {
  .start-frame {
    grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
    gap: 4rem;
    min-height: calc(100svh - var(--header-h) - 6.5rem);
  }

  .start-frame .brief {
    justify-self: end;
  }
}
</style>
