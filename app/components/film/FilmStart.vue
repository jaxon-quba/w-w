<script setup lang="ts">
import { stationIndex } from '~/world/config'

/**
 * The last chapter of the home page: the brief. It is not held on screen
 * like the others, because a form should scroll as a form does. The flock
 * lines the runway while it is on screen.
 */
defineProps<{ number: string }>()

const film = inject(FILM)!
const element = ref<HTMLElement | null>(null)
const progress = ref(0)

onMounted(() => {
  const remove = film.register({
    element: element.value!,
    station: stationIndex('start'),
    progress,
    score: () => ({ lock: 1 }),
  })
  onBeforeUnmount(remove)
})
</script>

<template>
  <section id="start" ref="element" class="chapter chapter-start" aria-labelledby="start-ask">
    <FilmStill station="start" />
    <StartBlock heading="h2" :number="number" />
  </section>
</template>

<style>
.chapter-start {
  min-height: 100svh;
  padding: calc(var(--header-h) + 1.5rem) 0 4rem;
}
</style>
