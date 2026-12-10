<script setup lang="ts">
import { findProduct, listServices, site } from '#content'

definePageMeta({ key: route => route.path })

const route = useRoute()
const services = listServices()
const position = services.findIndex(item => item.slug === route.params.slug)
const service = services[position]

if (!service) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
}

const config = useRuntimeConfig().public
const { canonical } = usePageSeo(service.seo)
const indexLabel = [position + 1, services.length].map(n => String(n).padStart(2, '0')).join(' / ')
const brief = briefHref(service.slug)
const actions = [{ href: brief, label: 'Start a project' }]
const related = service.shownBy ? findProduct(service.shownBy) : undefined
if (related) actions.push({ href: `/products/${related.slug}`, label: `About ${related.name}` })

const passages = [
  { id: 'scope', ...service.scope },
  { id: 'decisions', ...service.decisions },
  { id: 'handover', ...service.handover },
]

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
      { '@type': 'ListItem', 'position': 1, 'name': site.name, 'item': `${config.siteUrl}/` },
      { '@type': 'ListItem', 'position': 2, 'name': service.name, 'item': canonical },
    ],
  },
])
</script>

<template>
  <ArticleSheet
    v-if="service"
    section="Services"
    :title="service.name"
    :lead="service.lead"
    :actions="actions"
    :index="indexLabel"
  >
    <template #figure>
      <ServiceFigure :example="service.example" />
    </template>

    <template v-for="passage in passages" :key="passage.id">
      <h2 :id="passage.id">{{ passage.heading }}</h2>
      <p v-for="paragraph in passage.paragraphs" :key="paragraph" class="service-paragraph">
        <RichInline :text="paragraph" />
      </p>
    </template>

    <template #aside>
      <p class="eyebrow">For your project brief</p>
      <p>{{ service.briefNote }}</p>
      <NuxtLink :to="brief" class="text-link">Open the project brief</NuxtLink>
    </template>
  </ArticleSheet>
</template>

<style scoped>
.service-paragraph :deep(a) {
  color: #193e80;
  text-decoration: underline;
  text-underline-offset: 0.15em;
}
</style>
