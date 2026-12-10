<script setup lang="ts">
import { findProduct, findService } from '#content'

/** A service, on one screen: its question, the answer, and what the work consists of. */
const route = useRoute()
const service = findService(String(route.params.slug))

if (!service) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
}

const config = useRuntimeConfig().public
const { canonical } = usePageSeo(service.seo)
const shownBy = service.shownBy ? findProduct(service.shownBy) : undefined

useStructuredData([
  {
    '@type': 'Service',
    '@id': `${canonical}#service`,
    'name': service.name,
    'description': service.summary,
    'serviceType': service.name,
    'provider': { '@id': `${config.siteUrl}/#organization` },
    'url': canonical,
  },
  {
    '@type': 'BreadcrumbList',
    'itemListElement': [
      { '@type': 'ListItem', 'position': 1, 'name': 'YBX Labs', 'item': `${config.siteUrl}/` },
      { '@type': 'ListItem', 'position': 2, 'name': service.name, 'item': canonical },
    ],
  },
])

const { said } = useStation('build', { variant: service.shape })
</script>

<template>
  <OneScreen
    v-if="service"
    :still="`build-${service.shape}`"
    label="Service"
    :kind="service.name"
    :ask="service.ask"
    :because="service.because"
    :said="said"
  >
    <p class="actions">
      <NuxtLink :to="briefHref(service.slug)" class="btn btn-orange">
        Start a project <Icon name="ph:arrow-right" class="btn-arrow" />
      </NuxtLink>
      <NuxtLink v-if="shownBy" :to="`/products/${shownBy.slug}`" class="go">
        See it in {{ shownBy.name }} <Icon name="ph:arrow-right" />
      </NuxtLink>
    </p>

    <template #below>
      <section class="below band" :aria-label="`What ${service.name} work includes`">
        <div class="wrap">
          <ol class="does">
            <li v-for="(line, index) in service.does" :key="line" data-rise :style="{ '--i': index }">
              <span class="t-label text-ink-3">{{ String(index + 1).padStart(2, '0') }}</span>
              {{ line }}
            </li>
          </ol>
          <p v-if="service.note" class="does-note t-small text-ink-2">
            {{ service.note }}
          </p>
        </div>
      </section>
    </template>
  </OneScreen>
</template>

<style>
.does {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
  gap: 0 1.5rem;
  border-top: 1.5px solid var(--color-ink);
}

.does li {
  display: grid;
  align-content: start;
  gap: 0.6rem;
  padding: 1rem 0 1.1rem;
  border-bottom: 1px solid var(--color-rule-strong);
  font-weight: 620;
  font-stretch: 88%;
  font-size: clamp(1.15rem, 1rem + 0.5vw, 1.4rem);
  line-height: 1.15;
}

.does-note {
  max-width: 34rem;
  margin-top: 1.1rem;
}
</style>
