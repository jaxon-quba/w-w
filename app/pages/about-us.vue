<script setup lang="ts">
import { aboutPage, listProducts, listServices, site } from '#content'

const about = aboutPage
const products = listProducts()
const productNames = products.map(product => product.name).join(', ')
const serviceNames = listServices().map(service => service.short).join(', ')

const { canonical } = usePageSeo(about.seo)
const config = useRuntimeConfig().public

useStructuredData({
  '@type': 'AboutPage',
  'url': canonical,
  'name': about.seo.title,
  'description': about.seo.description,
  'mainEntity': { '@id': `${config.siteUrl}/#organization` },
})

const productCards = products.map(product => ({
  href: `/products/${product.slug}`,
  kicker: product.kicker,
  title: product.name,
  body: product.summary,
}))
</script>

<template>
  <div>
    <PageHero :label="about.label" :title="about.headline" :lead="about.intro">
      <template #actions>
        <Btn brief size="lg">
          Start a project
        </Btn>
        <Btn to="/careers" variant="secondary" size="lg" :arrow="false">
          Work with us
        </Btn>
      </template>
      <template #aside>
        <figure class="about-figure">
          <Pic
            name="brand/threads-converge"
            alt="Many fine threads of different colors sweeping in from the left and converging into a single teal strand."
            sizes="(min-width: 64rem) 32rem, 100vw"
            eager
            img-class="size-full object-cover"
          />
        </figure>
      </template>
    </PageHero>

    <section data-theme="paper" class="section-y">
      <div class="wrap">
        <SpineLabel index="01" :label="about.story.label" />
        <Headline :text="about.story.title" class="t-h2 mt-7 max-w-[20ch]" />
        <div class="mt-10 grid gap-6 lg:grid-cols-2 lg:gap-16">
          <p v-for="(paragraph, index) in about.story.paragraphs" :key="index" class="t-lead text-muted" data-reveal :style="{ '--reveal-i': index }">
            {{ paragraph }}
          </p>
        </div>

        <div class="mt-[clamp(4rem,3rem+5vw,7rem)]">
          <SpineLabel index="02" :label="about.principles.label" />
          <Headline :text="about.principles.title" class="t-h2 mt-7 max-w-[18ch]" />
          <FeatureGrid :items="about.principles.items" :columns="4" class="mt-12" />
        </div>
      </div>
    </section>

    <section data-theme="ink" class="section-y grain">
      <div class="wrap">
        <SectionHead index="03" :label="about.build.label" :title="about.build.title" :intro="about.build.body" />
        <LinkCards :items="productCards" class="mt-12" />
      </div>
    </section>

    <section data-theme="paper" class="section-y">
      <div class="wrap">
        <SectionHead index="04" :label="about.help.label" :title="about.help.title" :intro="about.help.body" />
        <ul class="about-help">
          <li v-for="(item, index) in about.help.items" :key="item.slug" data-reveal :style="{ '--reveal-i': index }">
            <NuxtLink :to="`/services/${item.slug}`" class="about-help-row">
              <span class="t-label text-accent">0{{ index + 1 }}</span>
              <span class="t-h3">{{ item.title }}</span>
              <span class="text-muted">{{ item.body }}</span>
              <Icon name="ph:arrow-up-right" class="about-help-arrow" />
            </NuxtLink>
          </li>
        </ul>

        <div class="mt-[clamp(4rem,3rem+5vw,7rem)]">
          <SpineLabel index="05" :label="about.facts.label" />
          <Headline :text="about.facts.title" class="t-h2 mt-7" />
          <dl class="about-facts ruled" data-reveal>
            <div>
              <dt>Company</dt>
              <dd>{{ site.name }} <span class="text-muted">(formerly {{ site.formerName }})</span></dd>
            </div>
            <div>
              <dt>Products</dt>
              <dd>{{ productNames }}</dd>
            </div>
            <div>
              <dt>Services</dt>
              <dd>{{ serviceNames }}</dd>
            </div>
            <div>
              <dt>How we work</dt>
              <dd>{{ site.workingModel }}</dd>
            </div>
            <div>
              <dt>Contracts</dt>
              <dd>Statement of Work or Enterprise Agreement</dd>
            </div>
            <div>
              <dt>Contact</dt>
              <dd>
                <a :href="`mailto:${site.contact.email}`" class="underline decoration-rule-strong underline-offset-4 hover:text-accent">{{ site.contact.email }}</a><br>
                <NuxtLink to="/contact-us" class="underline decoration-rule-strong underline-offset-4 hover:text-accent">All contact details</NuxtLink>
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </section>

    <CtaBand />
  </div>
</template>

<style>
.about-figure {
  aspect-ratio: 16 / 10;
  border-radius: 1.5rem;
  overflow: hidden;
  border: 1px solid var(--rule);
  box-shadow: 0 40px 80px -30px rgb(0 0 0 / 0.6);
}

.about-figure picture {
  display: block;
  width: 100%;
  height: 100%;
}

.about-help {
  margin-top: 3rem;
  border-top: 1px solid var(--rule);
}

.about-help > li {
  border-bottom: 1px solid var(--rule);
}

.about-help-row {
  display: grid;
  gap: 0.6rem 2rem;
  padding: 1.75rem 0;
  transition: padding 0.5s var(--ease-out-expo);
}

@media (min-width: 64rem) {
  .about-help-row {
    grid-template-columns: 3rem minmax(0, 0.8fr) minmax(0, 1.2fr) auto;
    align-items: center;
  }

  .about-help-row:hover {
    padding-left: 0.75rem;
  }
}

.about-help-arrow {
  font-size: 1.3rem;
  color: var(--faint);
  transition: color 0.3s, transform 0.5s var(--ease-out-expo);
}

.about-help-row:hover .about-help-arrow {
  color: var(--accent);
  transform: translate(2px, -2px);
}

.about-facts {
  display: grid;
  margin-top: 3rem;
}

@media (min-width: 40rem) {
  .about-facts {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 72rem) {
  .about-facts {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.about-facts > div {
  padding: 1.5rem 1.75rem;
  background: var(--bg-raised);
}

.about-facts dt {
  font-family: "JetBrains Mono", ui-monospace, monospace;
  font-size: 0.6875rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--faint);
}

.about-facts dd {
  margin-top: 0.6rem;
  font-size: 1.05rem;
  line-height: 1.45;
  overflow-wrap: anywhere;
}
</style>
