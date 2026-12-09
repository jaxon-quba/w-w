<script setup lang="ts">
import { findProduct, pricingPage } from '#content'

const pricing = pricingPage
const sayso = findProduct('sayso')!

usePageSeo(pricing.seo)

const productRows = [
  {
    slug: 'flavorai',
    name: 'FlavorAI',
    price: 'Enterprise agreement',
    detail: 'Scoped per deployment, with service levels in writing.',
    action: { label: 'Request a walkthrough', brief: { type: 'product' as const, product: 'flavorai', interests: ['flavorai'] } },
  },
  {
    slug: 'flavorai-api',
    name: 'FlavorAI API',
    price: 'Enterprise licence',
    detail: 'Self-hosted on your servers, with your own provider accounts.',
    action: { label: 'Request access', brief: { type: 'product' as const, product: 'flavorai-api', interests: ['flavorai-api'] } },
  },
  {
    slug: 'flavorgpt',
    name: 'FlavorGPT',
    price: 'Free tier available',
    detail: 'No credit card required. Paid plans are listed on the FlavorGPT site.',
    action: { label: 'See FlavorGPT plans', href: 'https://flavor-ai.tech/' },
  },
]
</script>

<template>
  <div>
    <PageHero :label="pricing.label" :title="pricing.headline" :lead="pricing.intro">
      <template #actions>
        <Btn brief size="lg">
          Get a tailored quote
        </Btn>
        <Btn to="/payment" variant="secondary" size="lg" :arrow="false">
          Pay an invoice
        </Btn>
      </template>
    </PageHero>

    <section data-theme="paper" class="section-y">
      <div class="wrap">
        <SectionHead index="01" :label="pricing.models.label" :title="pricing.models.title" />
        <ul class="pricing-models ruled">
          <li v-for="(model, index) in pricing.models.items" :key="model.name" data-reveal :style="{ '--reveal-i': index }">
            <p class="t-label text-accent">
              0{{ index + 1 }}
            </p>
            <h3 class="t-h3 mt-4">
              {{ model.name }}
            </h3>
            <p class="mt-3 text-muted">
              {{ model.body }}
            </p>
            <p class="mt-auto border-t border-rule pt-5 text-sm">
              <span class="t-label block text-faint">Fits</span>
              <span class="mt-1.5 block">{{ model.fit }}</span>
            </p>
          </li>
        </ul>

        <div class="mt-[clamp(4rem,3rem+5vw,7rem)]">
          <SectionHead index="02" :label="pricing.averages.label" :title="pricing.averages.title" />
          <dl class="pricing-averages">
            <div v-for="(item, index) in pricing.averages.items" :key="item.name" data-reveal :style="{ '--reveal-i': index }">
              <dt>{{ item.name }}</dt>
              <dd>{{ item.price }}</dd>
            </div>
          </dl>
          <p class="mt-6 max-w-2xl text-muted" data-reveal>
            {{ pricing.averages.note }}
          </p>
        </div>
      </div>
    </section>

    <section data-theme="ink" class="section-y grain">
      <div class="wrap">
        <SectionHead index="03" :label="pricing.products.label" :title="pricing.products.title" />

        <ul class="pricing-products">
          <li v-for="(row, index) in productRows" :key="row.slug" data-reveal :style="{ '--reveal-i': index }">
            <div>
              <NuxtLink :to="`/products/${row.slug}`" class="t-h3 hover:text-accent">
                {{ row.name }}
              </NuxtLink>
              <p class="mt-2 text-muted">
                {{ row.detail }}
              </p>
            </div>
            <p class="pricing-product-price">
              {{ row.price }}
            </p>
            <ActionButtons :actions="[row.action]" size="sm" />
          </li>
        </ul>

        <div v-if="sayso.pricing" class="mt-16">
          <div class="flex flex-wrap items-end justify-between gap-4" data-reveal>
            <div>
              <NuxtLink to="/products/sayso" class="t-h3 hover:text-accent">
                Sayso
              </NuxtLink>
              <p class="mt-2 max-w-xl text-muted">
                {{ sayso.pricing.intro }}
              </p>
            </div>
            <Btn to="https://sayso.ybxlabs.com/signup" size="sm">
              Start Sayso free
            </Btn>
          </div>
          <PricingPlans :plans="sayso.pricing.plans" class="mt-8" />
          <p class="mt-5 text-sm text-muted" data-reveal>
            {{ sayso.pricing.note }}
          </p>
        </div>
      </div>
    </section>

    <section data-theme="paper" class="section-y">
      <div class="wrap">
        <SectionHead index="04" :label="pricing.terms.label" :title="pricing.terms.title">
          <template #aside>
            <NuxtLink :to="pricing.terms.link.href" class="link">
              {{ pricing.terms.link.label }} <Icon name="ph:arrow-right" />
            </NuxtLink>
          </template>
        </SectionHead>
        <ul class="pricing-terms">
          <li v-for="(term, index) in pricing.terms.items" :key="term.title" data-reveal :style="{ '--reveal-i': index }">
            <h3 class="t-h4">
              {{ term.title }}
            </h3>
            <p class="mt-2 text-muted">
              {{ term.body }}
            </p>
          </li>
        </ul>

        <div class="mt-[clamp(4rem,3rem+5vw,7rem)] grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
          <SectionHead index="05" label="Questions" title="Before you _ask_." size="h3" />
          <FaqList :items="pricing.faq" />
        </div>
      </div>
    </section>

    <CtaBand
      label="Quote"
      title="Get a number you can _plan_ around."
      body="Share your idea and you get a tailored plan with scope, timeline and cost. A person replies within 24 hours on business days."
      action="Get a tailored quote"
    />
  </div>
</template>

<style>
.pricing-models {
  display: grid;
  margin-top: 3rem;
}

@media (min-width: 64rem) {
  .pricing-models {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.pricing-models > li {
  display: flex;
  flex-direction: column;
  gap: 0;
  min-height: 17rem;
  padding: 2rem;
  background: var(--bg-raised);
}

.pricing-models > li > p:nth-of-type(2) {
  margin-bottom: 2rem;
}

.pricing-averages {
  display: grid;
  gap: 1rem;
  margin-top: 3rem;
}

@media (min-width: 48rem) {
  .pricing-averages {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.pricing-averages > div {
  display: flex;
  flex-direction: column-reverse;
  gap: 0.75rem;
  padding: 1.75rem;
  border-radius: 1.25rem;
  border: 1px solid var(--rule);
  background: var(--card);
}

.pricing-averages dd {
  font-size: clamp(2.2rem, 1.6rem + 2vw, 3.4rem);
  line-height: 1;
  letter-spacing: -0.04em;
  font-weight: 500;
}

.pricing-averages dt {
  color: var(--muted);
}

.pricing-products {
  margin-top: 3rem;
  border-top: 1px solid var(--rule);
}

.pricing-products > li {
  display: grid;
  gap: 1rem 2rem;
  padding: 1.75rem 0;
  border-bottom: 1px solid var(--rule);
}

@media (min-width: 64rem) {
  .pricing-products > li {
    grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr) auto;
    align-items: center;
  }
}

.pricing-product-price {
  font-size: 1.25rem;
  font-weight: 500;
  letter-spacing: -0.02em;
}

.pricing-terms {
  display: grid;
  gap: 2rem;
  margin-top: 3rem;
}

@media (min-width: 48rem) {
  .pricing-terms {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 2.5rem 4rem;
  }
}

.pricing-terms > li {
  padding-top: 1.5rem;
  border-top: 1px solid var(--rule-strong);
}
</style>
