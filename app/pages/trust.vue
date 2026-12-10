<script setup lang="ts">
import { legalLinks, site, trustPage } from '#content'

const trust = trustPage

usePageSeo(trust.seo)
</script>

<template>
  <div>
    <PageHero :label="trust.label" :title="trust.headline" :lead="trust.intro">
      <template #actions>
        <Btn :to="`mailto:${site.contact.email}?subject=Security%20documentation`" size="lg" :arrow="false">
          Ask for security documentation
        </Btn>
        <Btn to="/privacy-policy" variant="secondary" size="lg" :arrow="false">
          Read the privacy policy
        </Btn>
      </template>
    </PageHero>

    <section data-theme="paper" class="section-y">
      <div class="wrap">
        <SpineLabel index="01" label="Our commitments" />
        <div class="trust-commitments">
          <article v-for="(item, index) in trust.commitments" :id="item.id" :key="item.id" class="trust-commitment scroll-mt-28" data-reveal :style="{ '--reveal-i': index % 2 }">
            <div class="flex items-center gap-4">
              <span class="icon-tile" aria-hidden="true"><Icon :name="item.icon" /></span>
              <p class="t-label text-muted">
                {{ item.label }}
              </p>
            </div>
            <h2 class="t-h3 mt-6">
              <RichInline :text="item.title" />
            </h2>
            <ul class="trust-points">
              <li v-for="point in item.points" :key="point">
                <Icon name="ph:check" />
                <span>{{ point }}</span>
              </li>
            </ul>
            <p class="mt-auto pt-6 text-sm text-muted">
              Written down in:
              <NuxtLink :to="item.source.href" class="underline underline-offset-4 hover:text-fg">{{ item.source.label }}</NuxtLink>
            </p>
          </article>
        </div>
      </div>
    </section>

    <section data-theme="ink" class="section-y grain">
      <div class="wrap">
        <SectionHead index="02" :label="trust.products.label" :title="trust.products.title" />
        <LinkCards
          class="mt-12"
          :items="trust.products.items.map(item => ({ href: `/products/${item.slug}`, kicker: 'Product', title: item.name, body: item.body }))"
        />
      </div>
    </section>

    <section data-theme="paper" class="section-y">
      <div class="wrap">
        <div class="grid gap-14 lg:grid-cols-2 lg:gap-16">
          <div>
            <SpineLabel index="03" :label="trust.website.label" />
            <Headline :text="trust.website.title" class="t-h3 mt-7" />
            <ul class="trust-points mt-8">
              <li v-for="point in trust.website.points" :key="point">
                <Icon name="ph:check" />
                <span>{{ point }}</span>
              </li>
            </ul>
          </div>
          <div class="trust-claims" data-reveal>
            <p class="t-label text-accent">
              {{ trust.claims.label }}
            </p>
            <h2 class="t-h3 mt-5">
              <RichInline :text="trust.claims.title" />
            </h2>
            <p class="mt-4 text-muted">
              {{ trust.claims.body }}
            </p>
          </div>
        </div>

        <div class="mt-[clamp(4rem,3rem+5vw,7rem)]">
          <SpineLabel index="04" :label="trust.company.label" />
          <Headline :text="trust.company.title" class="t-h2 mt-7 max-w-[18ch]" />
          <dl class="trust-company ruled" data-reveal>
            <div>
              <dt>Company</dt>
              <dd>{{ site.name }} <span class="text-muted">(formerly {{ site.formerName }})</span></dd>
            </div>
            <div>
              <dt>Contracts</dt>
              <dd>Statement of Work or Enterprise Agreement, with deliverables, timelines and service levels</dd>
            </div>
            <div>
              <dt>Security contact</dt>
              <dd><a :href="`mailto:${site.contact.email}`" class="underline underline-offset-4 hover:text-accent">{{ site.contact.email }}</a></dd>
            </div>
            <div>
              <dt>Registered office</dt>
              <dd><NuxtLink to="/contact-us#company" class="underline underline-offset-4 hover:text-accent">Published on the contact page</NuxtLink></dd>
            </div>
            <div>
              <dt>Policies</dt>
              <dd>
                <template v-for="(link, index) in legalLinks" :key="link.href">
                  <NuxtLink :to="link.href" class="underline underline-offset-4 hover:text-accent">{{ link.label }}</NuxtLink><template v-if="index < legalLinks.length - 1">, </template>
                </template>
              </dd>
            </div>
            <div>
              <dt>Departments</dt>
              <dd>
                <a :href="`mailto:${site.departments.privacy}`" class="hover:text-accent">{{ site.departments.privacy }}</a><br>
                <a :href="`mailto:${site.departments.legal}`" class="hover:text-accent">{{ site.departments.legal }}</a><br>
                <a :href="`mailto:${site.departments.billing}`" class="hover:text-accent">{{ site.departments.billing }}</a>
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </section>

    <CtaBand
      :label="trust.report.label"
      :title="trust.report.title"
      :body="trust.report.body"
      action="Write to us"
      to="/contact-us"
    />
  </div>
</template>

<style>
.trust-commitments {
  display: grid;
  gap: 1.25rem;
  margin-top: 2.5rem;
}

@media (min-width: 64rem) {
  .trust-commitments {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.trust-commitment {
  display: flex;
  flex-direction: column;
  padding: clamp(1.5rem, 1rem + 1.6vw, 2.5rem);
  border-radius: 1.5rem;
  border: 1px solid var(--rule);
  background: var(--bg-raised);
}

.trust-points {
  display: grid;
  gap: 0.9rem;
  margin-top: 1.5rem;
}

.trust-points li {
  display: grid;
  grid-template-columns: 1.5rem minmax(0, 1fr);
  gap: 0.5rem;
  line-height: 1.5;
}

.trust-points svg {
  margin-top: 0.25rem;
  color: var(--accent);
}

.trust-claims {
  align-self: start;
  padding: clamp(1.5rem, 1rem + 1.6vw, 2.5rem);
  border-radius: 1.5rem;
  border: 1px dashed var(--rule-strong);
}

.trust-company {
  display: grid;
  margin-top: 3rem;
}

@media (min-width: 48rem) {
  .trust-company {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 72rem) {
  .trust-company {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.trust-company > div {
  padding: 1.5rem 1.75rem;
  background: var(--bg-raised);
}

.trust-company dt {
  font-family: "JetBrains Mono", ui-monospace, monospace;
  font-size: 0.6875rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--faint);
}

.trust-company dd {
  margin-top: 0.6rem;
  line-height: 1.5;
  overflow-wrap: anywhere;
}
</style>
