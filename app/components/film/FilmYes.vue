<script setup lang="ts">
/**
 * The answer. It is set as wide and as heavy as the typeface goes, and it
 * gets there from narrow and light when `said` turns true: the word opens up.
 * Its full stop is the one orange thing on the page.
 */
const props = withDefaults(defineProps<{
  /** "Yes" everywhere; "No" on the page that does not exist. */
  word?: string
  /** Whether the answer has been given yet. */
  said?: boolean
}>(), { word: 'Yes', said: true })

// With sound on, an answer is heard as well as seen.
const sound = useSound()
watch(() => props.said, (said, before) => {
  if (said && before === false) sound.play(props.word === 'Yes' ? 'yes' : 'no')
})
</script>

<template>
  <p class="yes t-yes" :data-said="said ? '' : undefined">
    <span class="yes-word">{{ word }}</span><span class="yes-stop">.</span>
  </p>
</template>

<style>
.yes {
  display: flex;
  align-items: baseline;
  width: max-content;
  max-width: 100%;
  margin-left: -0.04em;
  user-select: none;
}

.yes-stop {
  color: var(--color-orange);
}

/* Until it is said, the word is there for readers and machines, but thin and unseen. */
html.is-live .yes .yes-word {
  font-stretch: 62%;
  font-weight: 250;
  opacity: 0;
  transition:
    font-stretch 0.85s var(--ease-spring),
    font-weight 0.7s var(--ease-out),
    opacity 0.18s linear;
}

html.is-live .yes .yes-stop {
  display: inline-block;
  transform: scale(0);
  transform-origin: 40% 85%;
  transition: transform 0.5s var(--ease-spring) 0.32s;
}

html.is-live .yes[data-said] .yes-word {
  font-stretch: 125%;
  font-weight: 900;
  opacity: 1;
}

html.is-live .yes[data-said] .yes-stop {
  transform: scale(1);
}
</style>
