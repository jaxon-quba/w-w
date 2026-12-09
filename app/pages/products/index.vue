<script setup lang="ts">
import { listProducts } from '#content'

const products = listProducts()

usePageSeo({
  title: 'Products: FlavorAI, FlavorAI API, FlavorGPT and Sayso',
  description: 'Four products built in-house by YBX Labs: an AI operating layer, one API for 200+ models, an AI workspace, and rental agreements signed on the customer\'s phone.',
})

const config = useRuntimeConfig().public

useStructuredData({
  '@type': 'ItemList',
  'name': 'YBX Labs products',
  'itemListElement': products.map((product, index) => ({
    '@type': 'ListItem',
    'position': index + 1,
    'name': product.name,
    'url': `${config.siteUrl}/products/${product.slug}`,
  })),
})
</script>

<template>
  <div>
    <PageHero
      label="Products"
      title="We run what we _sell_."
      lead="Four products, designed and built in-house. Each one is a working answer to a scattered problem, and each one is proof of the engineering we offer as a service."
    >
      <template #actions>
        <Btn brief size="lg">
          Start a project
        </Btn>
        <Btn to="/services" variant="secondary" size="lg" :arrow="false">
          See services
        </Btn>
      </template>
    </PageHero>

    <section data-theme="paper" class="section-y">
      <div class="wrap">
        <SpineLabel index="01" label="The four" />
        <ul class="product-index">
          <li v-for="(product, index) in products" :key="product.slug" data-reveal>
            <NuxtLink :to="`/products/${product.slug}`" class="product-index-row">
              <div class="product-index-glyph" aria-hidden="true">
                <ProductGlyph :name="product.scene" />
              </div>
              <div class="product-index-text">
                <p class="t-label flex flex-wrap gap-x-3 gap-y-1 text-muted">
                  <span class="text-accent">0{{ index + 1 }}</span>
                  <span>{{ product.kicker }}</span>
                </p>
                <h2 class="t-h2 mt-4">
                  {{ product.name }}
                </h2>
                <p class="t-lead mt-4 max-w-2xl text-muted">
                  {{ product.summary }}
                </p>
                <ul class="product-index-facts">
                  <li v-for="fact in product.facts.slice(0, 3)" :key="fact.label">
                    <strong>{{ fact.value }}</strong>
                    <span>{{ fact.label }}</span>
                  </li>
                </ul>
              </div>
              <span class="product-index-arrow" aria-hidden="true"><Icon name="ph:arrow-right" /></span>
            </NuxtLink>
          </li>
        </ul>
      </div>
    </section>

    <CtaBand
      label="Start"
      title="Need one of these, _your way_?"
      body="White-label, self-hosted or built into your own systems. Tell us what you need and a person replies within 24 hours on business days."
      :preset="{ type: 'product' }"
    />
  </div>
</template>

<style>
.product-index {
  margin-top: 2.5rem;
  border-top: 1px solid var(--rule);
}

.product-index > li {
  border-bottom: 1px solid var(--rule);
}

.product-index-row {
  display: grid;
  gap: 1.5rem;
  padding: clamp(2rem, 1.5rem + 2vw, 3.5rem) 0;
  transition: padding 0.6s var(--ease-out-expo);
}

@media (min-width: 64rem) {
  .product-index-row {
    grid-template-columns: 13rem minmax(0, 1fr) auto;
    align-items: center;
    gap: 3.5rem;
  }

  .product-index-row:hover {
    padding-left: 1rem;
  }
}

.product-index-glyph {
  width: 9rem;
  padding: 1.25rem;
  border-radius: 1.25rem;
  border: 1px solid var(--rule);
  background: var(--card);
}

@media (min-width: 64rem) {
  .product-index-glyph {
    width: 100%;
    padding: 1.75rem;
  }
}

.product-index-facts {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem 2.25rem;
  margin-top: 1.75rem;
  font-size: 0.9rem;
  color: var(--muted);
}

.product-index-facts li {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
}

.product-index-facts strong {
  font-size: 1.15rem;
  font-weight: 550;
  letter-spacing: -0.02em;
  color: var(--fg);
}

.product-index-arrow {
  display: none;
}

@media (min-width: 64rem) {
  .product-index-arrow {
    display: grid;
    place-items: center;
    width: 4rem;
    height: 4rem;
    border-radius: 50%;
    border: 1px solid var(--rule-strong);
    font-size: 1.4rem;
    transition: background-color 0.3s, color 0.3s, border-color 0.3s, transform 0.6s var(--ease-out-expo);
  }

  .product-index-row:hover .product-index-arrow,
  .product-index-row:focus-visible .product-index-arrow {
    background: var(--fg);
    border-color: var(--fg);
    color: var(--bg);
    transform: rotate(-45deg);
  }
}
</style>
