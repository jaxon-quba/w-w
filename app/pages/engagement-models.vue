<script setup lang="ts">
import { engagementPage } from '#content'

/**
 * How the company engages: the models, what every engagement includes, how
 * one starts, how the products are licensed, and the commercial terms.
 * The site publishes no prices; this page says how work is scoped instead.
 */
const page = engagementPage

usePageSeo(page.seo)
</script>

<template>
  <div>
    <PageHero :label="page.label" :title="page.headline" :lead="page.intro">
      <template #actions>
        <Btn brief size="lg">
          Start a project
        </Btn>
        <Btn to="/contact-us" variant="secondary" size="lg" :arrow="false">
          Talk to a person
        </Btn>
      </template>
    </PageHero>

    <section data-theme="paper" class="section-y">
      <div class="wrap">
        <SectionHead index="01" :label="page.models.label" :title="page.models.title" />
        <ul class="engagement-models ruled">
          <li v-for="(model, index) in page.models.items" :key="model.name" data-reveal :style="{ '--reveal-i': index }">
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
          <SectionHead index="02" :label="page.included.label" :title="page.included.title" />
          <FeatureGrid :items="page.included.items" :columns="4" class="mt-12" />
        </div>
      </div>
    </section>

    <section data-theme="ink" class="section-y grain">
      <div class="wrap">
        <SectionHead index="03" :label="page.start.label" :title="page.start.title" />
        <StepLine :items="page.start.items" class="mt-[clamp(2.5rem,2rem+3vw,4.5rem)]" />

        <div class="mt-[clamp(4rem,3rem+5vw,7rem)]">
          <SectionHead index="04" :label="page.products.label" :title="page.products.title" />
          <ul class="engagement-products">
            <li v-for="(row, index) in page.products.rows" :key="row.slug" data-reveal :style="{ '--reveal-i': index }">
              <div>
                <NuxtLink :to="`/products/${row.slug}`" class="t-h3 hover:text-accent">
                  {{ row.name }}
                </NuxtLink>
                <p class="mt-2 text-muted">
                  {{ row.detail }}
                </p>
              </div>
              <p class="engagement-product-license">
                {{ row.license }}
              </p>
              <ActionButtons :actions="[row.action]" size="sm" />
            </li>
          </ul>
        </div>
      </div>
    </section>

    <section data-theme="paper" class="section-y">
      <div class="wrap">
        <SectionHead index="05" :label="page.terms.label" :title="page.terms.title">
          <template #aside>
            <NuxtLink :to="page.terms.link.href" class="link">
              {{ page.terms.link.label }} <Icon name="ph:arrow-right" />
            </NuxtLink>
          </template>
        </SectionHead>
        <ul class="engagement-terms">
          <li v-for="(term, index) in page.terms.items" :key="term.title" data-reveal :style="{ '--reveal-i': index }">
            <h3 class="t-h4">
              {{ term.title }}
            </h3>
            <p class="mt-2 text-muted">
              {{ term.body }}
            </p>
          </li>
        </ul>

        <div class="mt-[clamp(4rem,3rem+5vw,7rem)] grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
          <SectionHead index="06" label="Questions" title="Before you _ask_." size="h3" />
          <FaqList :items="page.faq" />
        </div>
      </div>
    </section>

    <CtaBand
      label="Proposal"
      title="Get a plan you can _sign_."
      body="Tell us what you are building and you get a tailored plan with scope, timeline and cost. A person replies within 24 hours on business days."
    />
  </div>
</template>

<style>
.engagement-models {
  display: grid;
  margin-top: 3rem;
}

@media (min-width: 40rem) {
  .engagement-models {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 80rem) {
  .engagement-models {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

.engagement-models > li {
  display: flex;
  flex-direction: column;
  min-height: 17rem;
  padding: 2rem;
  background: var(--bg-raised);
}

.engagement-models > li > p:nth-of-type(2) {
  margin-bottom: 2rem;
}

.engagement-products {
  margin-top: 3rem;
  border-top: 1px solid var(--rule);
}

.engagement-products > li {
  display: grid;
  gap: 1rem 2rem;
  padding: 1.75rem 0;
  border-bottom: 1px solid var(--rule);
}

@media (min-width: 64rem) {
  .engagement-products > li {
    grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr) minmax(13rem, auto);
    align-items: center;
  }
}

.engagement-product-license {
  font-size: 1.25rem;
  font-weight: 500;
  letter-spacing: -0.02em;
}

.engagement-terms {
  display: grid;
  gap: 2rem;
  margin-top: 3rem;
}

@media (min-width: 48rem) {
  .engagement-terms {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 2.5rem 4rem;
  }
}

.engagement-terms > li {
  padding-top: 1.5rem;
  border-top: 1px solid var(--rule-strong);
}
</style>
