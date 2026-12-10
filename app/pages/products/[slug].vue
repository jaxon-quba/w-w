<script setup lang="ts">
import { listProducts } from '#content'

definePageMeta({ key: route => route.path })

const route = useRoute()
const products = listProducts()
const position = products.findIndex(item => item.slug === route.params.slug)
const product = products[position]

if (!product) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
}

const folio = (value: number) => String(value).padStart(2, '0')
const index = `${folio(position + 1)} / ${folio(products.length)}`
const sourceHost = product.url ? new URL(product.url).host : undefined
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
</script>

<template>
  <ArticleSheet
    v-if="product"
    section="Products"
    :title="product.name"
    :lead="product.lead"
    :actions="product.actions"
    :index="index"
  >
    <template #figure>
      <WorkspaceFigure v-if="product.exhibit.kind === 'workspace'" />
      <ProductExhibit v-else :exhibit="product.exhibit" />
    </template>

    <template v-for="section in product.sections" :key="section.heading">
      <h2>{{ section.heading }}</h2>
      <p v-for="paragraph in section.paragraphs" :key="paragraph">{{ paragraph }}</p>
    </template>

    <template #aside>
      <dl class="product-details">
        <div>
          <dt class="eyebrow">Product type</dt>
          <dd>{{ product.kind }}</dd>
        </div>
        <div>
          <dt class="eyebrow">Availability</dt>
          <dd class="product-access">{{ product.url ? 'Public product' : 'Available on request' }}</dd>
        </div>
        <div v-if="product.url">
          <dt class="eyebrow">Public site</dt>
          <dd><a class="text-link" :href="product.url">{{ sourceHost }}</a></dd>
        </div>
      </dl>
    </template>
  </ArticleSheet>
</template>

<style scoped>
.product-details {
  display: grid;
  gap: 1.15rem;
  margin: 0;
  font-family: var(--sans);
}
.product-details dd {
  margin: .25rem 0 0;
  overflow-wrap: anywhere;
}
.product-access {
  color: var(--blue, #193e80);
  font-size: .85rem;
  font-weight: 600;
  letter-spacing: .06em;
  text-transform: uppercase;
}
</style>
