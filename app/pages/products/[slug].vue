<script setup lang="ts">
import { findProduct } from '#content'
import type { StationName } from '~/world/config'

/** A product, on one screen: its question, the answer, three facts, and something to touch. */
const route = useRoute()
const product = findProduct(String(route.params.slug))

if (!product) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
}

const config = useRuntimeConfig().public
const { canonical } = usePageSeo(product.seo)

useStructuredData([
  {
    '@type': 'SoftwareApplication',
    '@id': `${canonical}#product`,
    'name': product.name,
    'description': product.summary,
    'url': product.url ?? canonical,
    'applicationCategory': 'BusinessApplication',
    'operatingSystem': 'Web',
    'publisher': { '@id': `${config.siteUrl}/#organization` },
  },
  {
    '@type': 'BreadcrumbList',
    'itemListElement': [
      { '@type': 'ListItem', 'position': 1, 'name': 'YBX Labs', 'item': `${config.siteUrl}/` },
      { '@type': 'ListItem', 'position': 2, 'name': product.name, 'item': canonical },
    ],
  },
])

/* What the flock does here. Each product's formation has its own finished state. */
const dissenter = ref(4)
const sealed = ref(false)
const screen = ref(0)
const model = ref(1)
/** The still frame behind the page. FlavorGPT's follows the screen that was picked. */
const still = computed(() => (product.screens && screen.value ? `${product.formation}-${screen.value}` : product.formation))
const finished = computed(() => {
  switch (product.slug) {
    case 'flavorai': return { phase: 1, variant: dissenter.value }
    case 'flavorai-api': return { variant: model.value }
    case 'flavorgpt': return { mosaic: 1, picture: 1 }
    case 'sayso': return { phase: sealed.value ? 1 : 0 }
    default: return {}
  }
})
const { said, world } = useStation(product.formation as StationName, finished.value)
watch(finished, state => world.set(state))
</script>

<template>
  <OneScreen
    v-if="product"
    :still="still"
    :label="product.name"
    :kind="product.kind"
    :ask="product.ask"
    :because="product.because"
    :said="said"
  >
    <template #status>
      <span class="status-tag" :data-live="product.url ? '' : undefined">{{ product.url ? 'Live' : 'On request' }}</span>
    </template>

    <p class="actions">
      <template v-for="(action, index) in product.actions" :key="action.href">
        <a
          v-if="action.external"
          :href="action.href"
          :class="index === 0 ? 'btn btn-orange' : 'go'"
          target="_blank"
          rel="noopener"
        >
          {{ action.label }} <Icon name="ph:arrow-up-right" class="btn-arrow" /><span class="sr-only">(opens in a new tab)</span>
        </a>
        <NuxtLink v-else :to="action.href" :class="index === 0 ? 'btn btn-orange' : 'go'">
          {{ action.label }} <Icon name="ph:arrow-right" class="btn-arrow" />
        </NuxtLink>
      </template>
    </p>

    <template #aside>
      <VerifyTouch v-if="product.slug === 'flavorai'" v-model:dissenter="dissenter" />
      <RouterTouch v-else-if="product.slug === 'flavorai-api'" v-model:chosen="model" />
      <ScreenTouch v-else-if="product.screens" v-model:chosen="screen" :screens="product.screens" active />
      <SignTouch v-else-if="product.slug === 'sayso'" v-model:sealed="sealed" />
    </template>

    <template #below>
      <section class="below band" :aria-label="`${product.name} in three facts`">
        <div class="wrap">
          <FactList :items="product.facts" />
          <ul v-if="product.screens" class="screens">
            <li v-for="(shot, index) in product.screens" :key="shot.picture" data-rise :style="{ '--i': index }">
              <figure>
                <div class="screens-shot sheet">
                  <Pic :name="shot.picture" :alt="shot.alt" sizes="(min-width: 48rem) 31vw, 92vw" />
                </div>
                <figcaption class="t-label text-ink-3">
                  {{ shot.label }}
                </figcaption>
              </figure>
            </li>
          </ul>
        </div>
      </section>
    </template>
  </OneScreen>
</template>

<style>
/* The product's real screens, flat, so they can be read. */
.screens {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
  gap: 1.5rem;
  margin-top: clamp(2rem, 1.5rem + 2vw, 3rem);
}

.screens-shot {
  padding: 0.3rem;
}

.screens-shot img {
  display: block;
  width: 100%;
  height: auto;
}

.screens figcaption {
  margin-top: 0.7rem;
}
</style>
