<script setup lang="ts">
import { film as copy, listProducts, listServices, type Product } from '#content'
import { gatherAndRelease, provideFilm, smoothstep } from '~/composables/useFilm'
import type { WorldState } from '~/world/scene'

/**
 * The home page: seven questions, each answered "Yes." It is a film driven
 * by the scroll position (composables/useFilm.ts): the camera flies down the
 * runway from station to station, and at each one the flock gathers into a
 * formation as the answer is given.
 */
const config = useRuntimeConfig().public
const products = listProducts()
const services = listServices()
const film = provideFilm()

usePageSeo(copy.seo)

useStructuredData({
  '@type': 'WebPage',
  '@id': `${config.siteUrl}/#webpage`,
  'url': `${config.siteUrl}/`,
  'name': copy.seo.title,
  'description': copy.seo.description,
  'isPartOf': { '@id': `${config.siteUrl}/#website` },
  'about': { '@id': `${config.siteUrl}/#organization` },
})

const two = (index: number) => String(index).padStart(2, '0')

/* 01. Arrival: the flock holds the mark, then breaks into flight, and the answer is given. */
const assembled = ref(true)
let breakTimer: ReturnType<typeof setTimeout> | undefined
const world = useWorld()

function holdThenBreak() {
  clearTimeout(breakTimer)
  assembled.value = true
  film.refresh()
  breakTimer = setTimeout(() => {
    assembled.value = false
    film.refresh()
  }, 1700)
}

onMounted(() => {
  if (!film.on.value) {
    assembled.value = false
    return
  }
  // The mark is held from the first frame; it breaks a moment after the world is running.
  // If the world is slow to start, the answer does not wait for it.
  breakTimer = setTimeout(() => { assembled.value = false }, 4000)
  if (world.status.value === 'live') holdThenBreak()
  const stop = watch(world.status, (status) => {
    if (status === 'live') holdThenBreak()
    else if (status === 'still') assembled.value = false
    if (status === 'live' || status === 'still') nextTick(() => stop())
  })
})
onBeforeUnmount(() => clearTimeout(breakTimer))

let leftTop = false
const arrivalScore = (progress: number): Partial<WorldState> => {
  // Coming back to the very top after scrolling away plays the arrival again.
  if (progress > 0.3) leftTop = true
  else if (progress < 0.01 && leftTop && !assembled.value) {
    leftTop = false
    holdThenBreak()
  }
  return { lock: assembled.value ? 1 - smoothstep(0.02, 0.25, progress) : 0 }
}

/* 02 to 05. The products. */
const dissenter = ref(4)
const sealed = ref(false)
const screen = ref(0)
const model = ref(1)
watch([dissenter, sealed, model], () => film.refresh())
const hostOf = (url: string) => new URL(url).host
/** The still frame behind a product's chapter. FlavorGPT's follows the screen that was picked. */
const stillOf = (product: Product) => (product.screens && screen.value ? `${product.formation}-${screen.value}` : undefined)
/** On a phone, how much of the screen's height each formation needs for itself. */
const reserve: Record<string, number> = { 'flavorai': 0.255, 'flavorai-api': 0.26, 'flavorgpt': 0.28, 'sayso': 0.265 }

const productScore: Record<string, (progress: number) => Partial<WorldState>> = {
  'flavorai': progress => ({ lock: gatherAndRelease(progress), phase: smoothstep(0.46, 0.7, progress), variant: dissenter.value }),
  'flavorai-api': progress => ({ lock: gatherAndRelease(progress), variant: model.value }),
  'flavorgpt': progress => ({
    lock: gatherAndRelease(progress),
    mosaic: smoothstep(0.36, 0.48, progress),
    picture: smoothstep(0.48, 0.6, progress) * (1 - smoothstep(0.86, 0.94, progress)),
  }),
  'sayso': progress => ({ lock: gatherAndRelease(progress), phase: sealed.value ? 1 : smoothstep(0.62, 0.8, progress) }),
}

/* 06. Build with us: four shapes, one per service. Scrolling walks through them; a click picks one. */
const chosenService = ref<number | null>(null)
const buildProgress = ref(0)
const shownService = computed(() => chosenService.value ?? Math.min(services.length - 1, Math.floor(smoothstep(0.3, 0.86, buildProgress.value) * services.length * 0.999)))
const buildScore = (progress: number): Partial<WorldState> => {
  buildProgress.value = progress
  return { lock: gatherAndRelease(progress), variant: services[shownService.value]!.shape }
}
watch(shownService, () => film.refresh())

</script>

<template>
  <div class="film">
    <FilmChapter
      id="arrival"
      station="arrival"
      number="01"
      :label="copy.arrival.label"
      :ask="copy.arrival.ask"
      :because="copy.arrival.because"
      :length="1.8"
      :said="!assembled"
      :score="arrivalScore"
      first
    >
      <template #links>
        <NuxtLink to="/start" class="btn btn-orange">
          {{ copy.arrival.action }} <Icon name="ph:arrow-right" class="btn-arrow" />
        </NuxtLink>
      </template>
    </FilmChapter>

    <FilmChapter
      v-for="(product, index) in products"
      :id="product.slug"
      :key="product.slug"
      :station="product.formation"
      :still="stillOf(product)"
      :number="two(index + 2)"
      :label="product.name"
      :ask="product.ask"
      :because="copy.products[product.slug]"
      :length="3"
      :reserve="reserve[product.slug]"
      :score="productScore[product.slug]!"
    >
      <template #default="{ progress }">
        <VerifyTouch v-if="product.slug === 'flavorai'" v-model:dissenter="dissenter" />
        <RouterTouch v-else-if="product.slug === 'flavorai-api'" v-model:chosen="model" />
        <ScreenTouch v-else-if="product.screens" v-model:chosen="screen" :screens="product.screens" :active="progress > 0.15 && progress < 0.99" />
        <SignTouch v-else-if="product.slug === 'sayso'" v-model:sealed="sealed" />
      </template>
      <template #links>
        <NuxtLink :to="`/products/${product.slug}`" class="go">
          {{ product.name }} <Icon name="ph:arrow-right" />
        </NuxtLink>
        <a v-if="product.url" :href="product.url" class="go" target="_blank" rel="noopener">
          {{ hostOf(product.url) }} <Icon name="ph:arrow-up-right" /><span class="sr-only">(opens in a new tab)</span>
        </a>
      </template>
    </FilmChapter>

    <FilmChapter
      id="build"
      station="build"
      :still="`build-${services[0]!.shape}`"
      :number="two(products.length + 2)"
      :label="copy.build.label"
      :ask="copy.build.ask"
      :because="copy.build.because"
      :length="3.4"
      :reserve="0.31"
      :score="buildScore"
    >
      <ul class="build-list">
        <li v-for="(service, index) in services" :key="service.slug">
          <NuxtLink
            :to="`/services/${service.slug}`"
            class="build-item"
            :aria-current="shownService === index ? 'true' : undefined"
            @pointerenter="chosenService = index"
            @focus="chosenService = index"
            @pointerleave="chosenService = null"
            @blur="chosenService = null"
          >
            <span class="build-name">{{ service.short }}</span>
            <span class="build-line">{{ service.line }}</span>
          </NuxtLink>
        </li>
      </ul>
    </FilmChapter>

    <FilmStart :number="two(products.length + 3)" />
  </div>
</template>

<style>
/* The four services: a strip under the formation on a wide screen, two by two on a phone. */
.build-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.4rem;
}

.build-item {
  display: grid;
  align-content: start;
  gap: 0.3rem;
  height: 100%;
  min-height: 2.75rem;
  padding: 0.7rem 0.85rem 0.75rem;
  background: var(--color-sheet);
  box-shadow: inset 0 0 0 1px rgb(10 10 11 / 0.08), inset 0 3px 0 var(--color-rule-strong);
  transition: box-shadow 0.25s var(--ease-out), background-color 0.25s;
}

.build-name {
  font-weight: 650;
  font-stretch: 88%;
  font-size: 1.1rem;
  line-height: 1.15;
}

.build-line {
  display: none;
  color: var(--color-ink-2);
  font-size: 0.875rem;
  line-height: 1.35;
}

/* The one whose shape the flock is holding. */
.build-item[aria-current="true"] {
  box-shadow: inset 0 0 0 1px rgb(10 10 11 / 0.08), inset 0 3px 0 var(--color-orange);
}

.build-item:hover {
  background: #fff;
}

@media (min-aspect-ratio: 4/5) and (min-width: 48rem) {
  .build-list {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    width: min(100%, 35rem);
  }

  .build-line {
    display: block;
  }
}
</style>
