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

const following = products[(position + 1) % products.length]!
const next = { label: following.name, href: `/products/${following.slug}` }

// Real pictures stand beside or under the introduction; an illustrative example sits in the article.
const exhibit = product.exhibit
const stills = exhibit.kind === 'stills' ? exhibit : undefined
const example = exhibit.kind === 'trace' || exhibit.kind === 'request' ? exhibit : undefined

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
    :index="index"
    :title="product.name"
    :statement="product.situation"
    :lead="product.lead"
    :actions="product.actions"
    :next="next"
  >
    <template v-if="exhibit.kind === 'workspace'" #figure>
      <WorkspaceFigure eager />
    </template>

    <template v-if="stills" #showcase>
      <ProductStills :stills="stills" />
    </template>

    <ArticleRow v-for="(section, i) in product.sections" :key="section.heading" :no="i + 1" :label="section.label" :heading="section.heading">
      <p v-for="paragraph in section.paragraphs" :key="paragraph">{{ paragraph }}</p>
      <template v-if="section.screen || (section.example && example)" #after>
        <figure v-if="section.screen" class="product-screen">
          <div class="product-screen-frame">
            <Pic :name="section.screen.picture" :alt="section.screen.alt" sizes="(max-width: 59.99rem) calc(100vw - 2.5rem), (max-width: 90rem) 62vw, 56rem" />
          </div>
          <figcaption>{{ product.name }} · {{ section.screen.label }}</figcaption>
        </figure>
        <ProductExhibit v-if="section.example && example" :exhibit="example" class="product-example" />
      </template>
    </ArticleRow>

    <template #closing>
      <aside class="product-get" aria-labelledby="product-get-title">
        <dl class="product-details">
          <div>
            <dt id="product-get-title" class="eyebrow">Availability</dt>
            <dd class="product-access">{{ product.url ? 'Public product' : 'Available on request' }}</dd>
          </div>
          <div>
            <dt class="eyebrow">Product type</dt>
            <dd>{{ product.kind }}</dd>
          </div>
          <div v-if="product.url">
            <dt class="eyebrow">Public site</dt>
            <dd><a class="link" :href="product.url">{{ sourceHost }}</a></dd>
          </div>
        </dl>
        <div class="actions">
          <template v-for="(action, i) in product.actions" :key="action.href">
            <a v-if="action.external" :class="i ? 'text-link' : 'btn'" :href="action.href">{{ action.label }} <Icon name="ph:arrow-up-right" /></a>
            <NuxtLink v-else :class="i ? 'text-link' : 'btn'" :to="action.href">{{ action.label }} <Icon name="ph:arrow-right" /></NuxtLink>
          </template>
        </div>
      </aside>
    </template>
  </ArticleSheet>
</template>

<style scoped>
.product-screen,
.product-example {
  max-width: 56rem;
  margin: clamp(1.75rem, 3vw, 2.5rem) 0 0;
}

.product-screen-frame {
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 6px;
  background: #0c0c0c;
  box-shadow: 0 26px 40px -30px rgb(30 33 36 / 0.55);
}

.product-screen-frame :deep(img) {
  display: block;
  width: 100%;
  height: auto;
}

.product-screen figcaption {
  margin-top: 0.8rem;
  color: var(--muted);
  font: 560 0.78rem/1.4 var(--sans);
  letter-spacing: 0.09em;
  text-transform: uppercase;
}

.product-get {
  display: grid;
  gap: 2rem clamp(2rem, 5vw, 5rem);
  align-items: end;
}

.product-details {
  display: flex;
  flex-wrap: wrap;
  gap: 1.5rem clamp(2rem, 5vw, 5rem);
  margin: 0;
}

.product-details dd {
  margin: 0.55rem 0 0;
  font: 460 clamp(1.2rem, 0.8vw + 1rem, 1.55rem)/1.25 var(--sans);
  letter-spacing: -0.02em;
  overflow-wrap: anywhere;
}

@media (min-width: 60rem) {
  .product-get {
    grid-template-columns: minmax(0, 1fr) auto;
  }
}
</style>
