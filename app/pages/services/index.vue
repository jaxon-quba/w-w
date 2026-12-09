<script setup lang="ts">
import { homePage, listServices } from '#content'

const services = listServices()
const process = homePage.process

usePageSeo({
  title: 'Services: AI, Web3, architecture, open source, development and consulting',
  description: 'Engineering services from YBX Labs: AI and machine learning, Web3 and blockchain, architecture planning, open source, development, consulting and workshops.',
})

const config = useRuntimeConfig().public

useStructuredData({
  '@type': 'ItemList',
  'name': 'YBX Labs services',
  'itemListElement': services.map((service, index) => ({
    '@type': 'ListItem',
    'position': index + 1,
    'name': service.name,
    'url': `${config.siteUrl}/services/${service.slug}`,
  })),
})
</script>

<template>
  <div>
    <PageHero
      label="Services"
      title="Hire the team that _builds_ the products."
      lead="Every enterprise has its own technical hurdles. Beyond our products, we step in as architectural partners with targeted, specialised services designed to scale alongside your organisation."
    >
      <template #actions>
        <Btn brief size="lg">
          Start a project
        </Btn>
        <Btn to="/pricing" variant="secondary" size="lg" :arrow="false">
          How we price
        </Btn>
      </template>
    </PageHero>

    <section data-theme="paper" class="section-y">
      <div class="wrap">
        <SpineLabel index="01" label="Seven services" />
        <ul class="service-index">
          <li v-for="(service, index) in services" :key="service.slug" data-reveal :style="{ '--reveal-i': index % 3 }">
            <NuxtLink :to="`/services/${service.slug}`" class="service-card">
              <span class="service-card-picture">
                <Pic :name="service.image" :alt="service.imageAlt" sizes="(min-width: 64rem) 40rem, 100vw" img-class="size-full object-cover" />
              </span>
              <span class="service-card-body">
                <span class="t-label flex items-center gap-3 text-muted">
                  <span class="text-accent">0{{ index + 1 }}</span>
                  <Icon :name="service.icon" class="text-base" />
                </span>
                <span class="t-h3 mt-4 block">{{ service.name }}</span>
                <span class="mt-3 block text-muted">{{ service.summary }}</span>
                <span class="link mt-5 text-[0.95rem]">Read more <Icon name="ph:arrow-right" /></span>
              </span>
            </NuxtLink>
          </li>
        </ul>
      </div>
    </section>

    <section data-theme="ink" class="section-y grain">
      <div class="wrap">
        <SectionHead index="02" :label="process.label" :title="process.title" :intro="process.intro" />
        <StepLine :items="process.steps" class="mt-[clamp(2.5rem,2rem+3vw,4.5rem)]" />
      </div>
    </section>

    <CtaBand
      label="Start"
      title="Not sure which one you _need_?"
      body="Most projects cross several of these. Describe the problem and we will tell you which disciplines it takes, with a plan, a timeline and a cost."
    />
  </div>
</template>

<style>
.service-index {
  display: grid;
  gap: 1.25rem;
  margin-top: 2.5rem;
}

@media (min-width: 48rem) {
  .service-index {
    grid-template-columns: repeat(12, minmax(0, 1fr));
  }

  .service-index > li {
    grid-column: span 6;
  }
}

@media (min-width: 72rem) {
  /* Two wide cards, three narrow ones, two wide ones. */
  .service-index > li:nth-child(n + 3):nth-child(-n + 5) {
    grid-column: span 4;
  }
}

.service-card {
  display: flex;
  flex-direction: column;
  height: 100%;
  border-radius: 1.5rem;
  overflow: hidden;
  border: 1px solid var(--rule);
  background: var(--card);
  transition: border-color 0.4s, transform 0.6s var(--ease-out-expo), box-shadow 0.6s;
}

.service-card:hover,
.service-card:focus-visible {
  border-color: var(--rule-strong);
  transform: translate3d(0, -4px, 0);
  box-shadow: 0 30px 60px -30px rgb(13 17 20 / 0.35);
}

.service-card-picture {
  display: block;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  background: var(--color-ink-800);
}

.service-card-picture picture {
  display: block;
  width: 100%;
  height: 100%;
}

.service-card-picture img {
  transition: transform 1.2s var(--ease-out-expo);
}

.service-card:hover .service-card-picture img {
  transform: scale(1.05);
}

.service-card-body {
  display: block;
  padding: clamp(1.4rem, 1rem + 1.2vw, 2rem);
}
</style>
