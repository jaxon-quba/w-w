<script setup lang="ts">
import { findProduct, findService, site } from '#content'

const route = useRoute()
const product = findProduct(String(route.params.slug))

if (!product) {
  throw createError({ statusCode: 404, statusMessage: 'Product not found', fatal: true })
}

const { canonical } = usePageSeo(product.seo)

const related = product.related
  .map(slug => findService(slug))
  .filter(service => service !== undefined)
  .map(service => ({
    href: `/services/${service.slug}`,
    kicker: 'Service',
    title: service.short,
    body: service.summary,
  }))

const primary = product.actions[0]!
const config = useRuntimeConfig().public

useStructuredData([
  {
    '@type': 'SoftwareApplication',
    'name': product.name,
    'description': product.summary,
    'applicationCategory': 'BusinessApplication',
    'operatingSystem': 'Web',
    'url': product.url ?? canonical,
    'publisher': { '@type': 'Organization', 'name': site.name, 'url': config.siteUrl },
    ...(product.pricing
      ? {
          offers: product.pricing.plans
            .filter(plan => plan.price.startsWith('$'))
            .map(plan => ({
              '@type': 'Offer',
              'name': plan.name,
              'price': plan.price.replace('$', ''),
              'priceCurrency': 'USD',
              'description': plan.detail,
            })),
        }
      : {}),
  },
  {
    '@type': 'BreadcrumbList',
    'itemListElement': [
      { '@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': `${config.siteUrl}/` },
      { '@type': 'ListItem', 'position': 2, 'name': 'Products', 'item': `${config.siteUrl}/products` },
      { '@type': 'ListItem', 'position': 3, 'name': product.name, 'item': canonical },
    ],
  },
])
</script>

<template>
  <div v-if="product">
    <PageHero
      :label="product.name"
      :parent="{ label: 'Products', href: '/products' }"
      :title="product.headline"
      :lead="product.lead"
    >
      <template #actions>
        <ActionButtons :actions="product.actions" size="lg" />
      </template>
      <FactRow :items="product.facts" />
    </PageHero>

    <section data-theme="ink" class="pb-[clamp(4.5rem,3rem+7vw,9.5rem)]">
      <div class="wrap">
        <SpineLabel index="01" :label="product.scene === 'workspace' ? 'See it' : 'Try it'" />
        <div class="mt-8" data-reveal="scale">
          <LazyProductScene :name="product.scene" hydrate-on-visible />
        </div>
      </div>
    </section>

    <section data-theme="paper" class="section-y">
      <div class="wrap">
        <SectionHead index="02" label="What it does" :title="product.featuresTitle" />
        <FeatureGrid :items="product.features" :columns="product.features.length % 3 === 0 ? 3 : product.features.length % 4 === 0 ? 4 : 3" class="mt-[clamp(2.5rem,2rem+3vw,4.5rem)]" />
      </div>
    </section>

    <section v-if="product.steps" data-theme="ink" class="section-y grain">
      <div class="wrap">
        <SectionHead index="03" label="How it works" :title="product.steps.title" />
        <StepLine :items="product.steps.items" class="mt-[clamp(2.5rem,2rem+3vw,4.5rem)]" />
      </div>
    </section>

    <section v-if="product.extras" data-theme="paper" class="section-y">
      <div class="wrap">
        <SectionHead label="The rest of the desk" :title="product.extras.title" :intro="product.extras.intro" />
        <FeatureGrid :items="product.extras.items" class="mt-[clamp(2.5rem,2rem+3vw,4.5rem)]" />
      </div>
    </section>

    <section v-if="product.pricing" data-theme="ink" class="section-y">
      <div class="wrap">
        <SectionHead label="Pricing" :title="product.pricing.title" :intro="product.pricing.intro" />
        <PricingPlans :plans="product.pricing.plans" class="mt-[clamp(2.5rem,2rem+3vw,4.5rem)]" />
        <p class="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-muted" data-reveal>
          <span>{{ product.pricing.note }}</span>
          <a :href="product.pricing.href" target="_blank" rel="noopener" class="link">
            Work out your price on the {{ product.name }} site <Icon name="ph:arrow-up-right" />
            <span class="sr-only">(opens in a new tab)</span>
          </a>
        </p>
      </div>
    </section>

    <section v-if="product.faq?.length" data-theme="paper" class="section-y">
      <div class="wrap">
        <div class="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
          <SectionHead label="Questions" title="What people ask _first_." size="h3" />
          <FaqList :items="product.faq" />
        </div>
      </div>
    </section>

    <section data-theme="ink" class="section-y">
      <div class="wrap">
        <SectionHead label="The engineering behind it" title="Built by the team you can _hire_." intro="Each product runs on the same disciplines we offer as services." size="h3" />
        <LinkCards :items="related" class="mt-12" />
      </div>
    </section>

    <CtaBand
      :label="product.name"
      :title="product.url ? `See ${product.name} for _yourself_.` : `Put ${product.name} to _work_.`"
      :body="`Tell us where ${product.name} would fit in your business. A person reads it and replies within 24 hours on business days.`"
      :action="primary.brief ? primary.label : `Ask about ${product.name}`"
      :preset="{ type: 'product', product: product.slug, interests: [product.slug] }"
    />
  </div>
</template>
