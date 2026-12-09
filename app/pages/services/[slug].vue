<script setup lang="ts">
import { findProduct, findService, pages, site } from '#content'

const route = useRoute()
const service = findService(String(route.params.slug))

if (!service) {
  throw createError({ statusCode: 404, statusMessage: 'Service not found', fatal: true })
}

const { canonical } = usePageSeo(service.seo)
const config = useRuntimeConfig().public

// Every engagement follows the same four steps unless a service describes its own.
const process = service.process ?? { title: pages.home.process.title, items: pages.home.process.steps }

const related = service.related
  .map(slug => findProduct(slug))
  .filter(product => product !== undefined)
  .map(product => ({
    href: `/products/${product.slug}`,
    kicker: product.kicker,
    title: product.name,
    body: product.summary,
  }))

const columns = service.capabilities.length === 4 ? 2 : 3

useStructuredData([
  {
    '@type': 'Service',
    'name': service.name,
    'description': service.summary,
    'serviceType': service.name,
    'url': canonical,
    'provider': { '@type': 'Organization', 'name': site.name, 'url': config.siteUrl },
    'areaServed': 'Worldwide',
  },
  {
    '@type': 'BreadcrumbList',
    'itemListElement': [
      { '@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': `${config.siteUrl}/` },
      { '@type': 'ListItem', 'position': 2, 'name': 'Services', 'item': `${config.siteUrl}/services` },
      { '@type': 'ListItem', 'position': 3, 'name': service.name, 'item': canonical },
    ],
  },
])
</script>

<template>
  <div v-if="service">
    <PageHero
      :label="service.short"
      :parent="{ label: 'Services', href: '/services' }"
      :title="service.headline"
      :lead="service.summary"
    >
      <template #actions>
        <Btn :brief="{ type: 'project', interests: [service.slug] }" size="lg">
          Start a project
        </Btn>
        <Btn to="/contact-us" variant="secondary" size="lg" :arrow="false">
          Talk to a person
        </Btn>
      </template>
      <template #aside>
        <figure class="service-figure">
          <Pic :name="service.image" :alt="service.imageAlt" sizes="(min-width: 64rem) 32rem, 100vw" eager img-class="size-full object-cover" />
        </figure>
      </template>
    </PageHero>

    <section data-theme="paper" class="section-y">
      <div class="wrap">
        <div class="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
          <div>
            <SpineLabel index="01" label="Capabilities" />
            <Headline :text="service.capabilitiesTitle" class="t-h2 mt-7 max-w-[16ch]" />
          </div>
          <p class="t-lead self-end text-muted" data-reveal>
            {{ service.lead }}
          </p>
        </div>
        <FeatureGrid :items="service.capabilities" :columns="columns" class="mt-[clamp(2.5rem,2rem+3vw,4.5rem)]" />

        <div v-if="service.details" class="service-details">
          <div v-for="detail in service.details" :key="detail.title" data-reveal>
            <h3 class="t-h3">
              {{ detail.title }}
            </h3>
            <dl class="service-detail-list">
              <div v-for="item in detail.items" :key="item.label">
                <dt>{{ item.label }}</dt>
                <dd>{{ item.text }}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>

    <section data-theme="ink" class="section-y grain">
      <div class="wrap">
        <SectionHead index="02" label="How we work" :title="process.title" :intro="pages.home.process.intro" />
        <StepLine :items="process.items" class="mt-[clamp(2.5rem,2rem+3vw,4.5rem)]" />

        <div v-if="service.reasons" class="mt-[clamp(4rem,3rem+5vw,7rem)]">
          <SectionHead label="Why us" :title="service.reasons.title" size="h3" />
          <ul class="service-reasons ruled">
            <li v-for="(reason, index) in service.reasons.items" :key="reason.title" data-reveal :style="{ '--reveal-i': index }">
              <h3 class="t-h4">
                {{ reason.title }}
              </h3>
              <p class="mt-2 text-muted">
                {{ reason.body }}
              </p>
            </li>
          </ul>
        </div>
      </div>
    </section>

    <section v-if="service.faq?.length" data-theme="paper" class="section-y">
      <div class="wrap">
        <div class="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
          <SectionHead index="03" label="Questions" title="Asked before we _start_." size="h3" />
          <FaqList :items="service.faq" />
        </div>
      </div>
    </section>

    <section :data-theme="service.faq?.length ? 'ink' : 'paper'" class="section-y">
      <div class="wrap">
        <SectionHead label="In practice" title="The same work, in our _own_ products." intro="We use this discipline every day in the products we build and run ourselves." size="h3" />
        <LinkCards :items="related" class="mt-12" />
      </div>
    </section>

    <CtaBand
      :label="service.short"
      title="Let's scope _your_ project."
      body="Tell us what you need. You get a tailored plan with scope, timeline and cost, and a reply within 24 hours on business days."
      :preset="{ type: 'project', interests: [service.slug] }"
    />
  </div>
</template>

<style>
.service-figure {
  aspect-ratio: 4 / 3;
  border-radius: 1.5rem;
  overflow: hidden;
  border: 1px solid var(--rule);
  box-shadow: 0 40px 80px -30px rgb(0 0 0 / 0.6);
}

.service-figure picture {
  display: block;
  width: 100%;
  height: 100%;
}

.service-details {
  display: grid;
  gap: 3rem;
  margin-top: clamp(3.5rem, 3rem + 3vw, 6rem);
}

@media (min-width: 64rem) {
  .service-details {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 4rem;
  }
}

.service-detail-list {
  margin-top: 1.5rem;
  border-top: 1px solid var(--rule);
}

.service-detail-list > div {
  display: grid;
  gap: 0.25rem 1.5rem;
  padding: 1rem 0;
  border-bottom: 1px solid var(--rule);
}

@media (min-width: 40rem) {
  .service-detail-list > div {
    grid-template-columns: 11rem minmax(0, 1fr);
  }
}

.service-detail-list dt {
  font-weight: 600;
}

.service-detail-list dd {
  color: var(--muted);
}

.service-reasons {
  display: grid;
  margin-top: 2.5rem;
}

@media (min-width: 40rem) {
  .service-reasons {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 72rem) {
  .service-reasons {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

.service-reasons > li {
  padding: 1.75rem;
  background: var(--bg);
}
</style>
