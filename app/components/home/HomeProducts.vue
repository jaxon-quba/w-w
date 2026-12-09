<script setup lang="ts">
import { homePage, listProducts } from '#content'

/** The four products, each with a scene the visitor can use. */
const copy = homePage.products
const products = listProducts()
</script>

<template>
  <section data-theme="ink" class="section-y grain">
    <div class="wrap">
      <SectionHead index="03" :label="copy.label" :title="copy.title" :intro="copy.intro" />
    </div>

    <div class="wrap product-stages">
      <article
        v-for="(product, index) in products"
        :key="product.slug"
        class="product-stage"
        :class="{ 'is-flipped': index % 2 === 1 }"
      >
        <div class="product-stage-text">
          <p class="t-label flex flex-wrap items-center gap-x-3 gap-y-1 text-muted" data-reveal>
            <span class="text-accent">0{{ index + 1 }} / 0{{ products.length }}</span>
            <span>{{ product.name }}</span>
            <span class="text-faint">{{ product.kicker }}</span>
          </p>
          <h3 class="t-h2 mt-6 max-w-[14ch]">
            <NuxtLink :to="`/products/${product.slug}`" class="product-stage-link">
              <Headline tag="span" :text="product.headline" class="block" />
            </NuxtLink>
          </h3>
          <p class="mt-6 max-w-xl text-[1.05rem] leading-relaxed text-muted" data-reveal>
            {{ product.summary }}
          </p>
          <div class="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4" data-reveal style="--reveal-i: 1">
            <ActionButtons :actions="product.actions.slice(0, 1)" />
            <NuxtLink :to="`/products/${product.slug}`" class="link">
              About {{ product.name }} <Icon name="ph:arrow-right" />
            </NuxtLink>
          </div>
          <dl class="product-stage-facts" data-reveal style="--reveal-i: 2">
            <div v-for="fact in product.facts.slice(0, 3)" :key="fact.label">
              <dt>{{ fact.label }}</dt>
              <dd>{{ fact.value }}</dd>
            </div>
          </dl>
        </div>

        <div class="product-stage-scene" data-reveal="scale">
          <LazyProductScene :name="product.scene" hydrate-on-visible />
        </div>
      </article>
    </div>
  </section>
</template>

<style>
.product-stages {
  display: grid;
  gap: clamp(5rem, 3rem + 8vw, 10rem);
  margin-top: clamp(4rem, 3rem + 5vw, 7rem);
}

.product-stage {
  display: grid;
  gap: 2.5rem;
}

@media (min-width: 72rem) {
  .product-stage {
    grid-template-columns: minmax(0, 0.82fr) minmax(0, 1.18fr);
    align-items: center;
    gap: 4rem;
  }

  .product-stage.is-flipped {
    grid-template-columns: minmax(0, 1.18fr) minmax(0, 0.82fr);
  }

  .product-stage.is-flipped .product-stage-text {
    order: 2;
  }
}

.product-stage-link {
  display: block;
  transition: color 0.3s;
}

.product-stage-link:hover {
  color: var(--accent);
}

.product-stage-facts {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
  margin-top: 2.5rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--rule);
}

.product-stage-facts > div {
  display: flex;
  flex-direction: column-reverse;
  gap: 0.4rem;
}

.product-stage-facts dd {
  font-size: clamp(1.2rem, 1rem + 0.9vw, 1.75rem);
  line-height: 1.05;
  letter-spacing: -0.03em;
  font-weight: 500;
}

.product-stage-facts dt {
  font-size: 0.8rem;
  line-height: 1.35;
  color: var(--muted);
}

.product-stage-scene {
  min-width: 0;
}
</style>
