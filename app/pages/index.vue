<script setup lang="ts">
import { home, listProducts, listServices, site } from '#content'

const services = listServices()
const products = listProducts()
const config = useRuntimeConfig().public
const two = (value: number) => String(value).padStart(2, '0')

usePageSeo(home.seo)
useStructuredData({
  '@type': 'WebPage',
  '@id': `${config.siteUrl}/#webpage`,
  'url': `${config.siteUrl}/`,
  'name': home.title,
  'description': home.seo.description,
  'isPartOf': { '@id': `${config.siteUrl}/#website` },
  'about': { '@id': `${config.siteUrl}/#organization` },
})
</script>

<template>
  <div class="home">
    <section id="arrival" class="intro wrap" aria-labelledby="intro-title">
      <p class="eyebrow">{{ home.label }}</p>
      <h1 id="intro-title" class="intro-title">
        <template v-for="(line, i) in home.titleLines" :key="line"><span>{{ line }}</span>{{ i + 1 < home.titleLines.length ? ' ' : '' }}</template>
      </h1>
      <div class="intro-body">
        <div class="intro-main">
          <p class="lead">{{ home.lead }}</p>
          <NuxtLink to="/start" class="btn">{{ home.action }} <Icon name="ph:arrow-right" /></NuxtLink>
        </div>
        <dl class="intro-facts">
          <div>
            <dt>Services</dt>
            <dd>{{ services.map(service => service.short).join(' · ') }}</dd>
          </div>
          <div>
            <dt>Products</dt>
            <dd>{{ products.map(product => product.name).join(' · ') }}</dd>
          </div>
          <div>
            <dt>Working model</dt>
            <dd>{{ site.workingModel }}</dd>
          </div>
        </dl>
      </div>
    </section>

    <SaysoPortrait />

    <section id="build" class="situations wrap" data-section="services" aria-labelledby="services-title">
      <header class="section-head">
        <h2 id="services-title" class="section-title">{{ home.services.title }}</h2>
        <p class="section-lead">{{ home.services.lead }}</p>
      </header>
      <ol class="situation-list">
        <li v-for="(service, i) in services" :key="service.slug" class="situation">
          <span class="row-no" aria-hidden="true">{{ two(i + 1) }}</span>
          <div class="situation-body">
            <h3 class="situation-name"><NuxtLink :to="`/services/${service.slug}`" class="row-link">{{ service.name }}</NuxtLink></h3>
            <p class="situation-text">{{ service.situation }}</p>
            <p class="situation-fit">{{ service.fit }}</p>
          </div>
          <Icon name="ph:arrow-right" class="row-arrow" />
        </li>
      </ol>
    </section>

    <section id="products" class="portfolio" data-section="products" aria-labelledby="products-title">
      <div class="wrap">
        <header class="section-head section-head-wide">
          <h2 id="products-title" class="section-title">{{ home.products.title }}</h2>
          <p class="section-lead">{{ home.products.lead }}</p>
        </header>
        <ul class="product-list">
          <li v-for="product in products" :id="product.slug" :key="product.slug" class="product">
            <h3 class="product-name"><NuxtLink :to="`/products/${product.slug}`" class="row-link">{{ product.name }}</NuxtLink></h3>
            <div class="product-body">
              <p class="product-kind">{{ product.kind }}</p>
              <p class="product-summary">{{ product.summary }}</p>
            </div>
            <p class="product-access" :class="{ 'is-public': product.url }">{{ product.url ? 'Public product' : 'On request' }}</p>
            <Icon name="ph:arrow-right" class="row-arrow" />
          </li>
        </ul>
      </div>
    </section>

    <section id="start" class="invite" aria-labelledby="invite-title">
      <div class="wrap invite-inner">
        <div class="invite-main">
          <h2 id="invite-title" class="section-title">{{ home.next.title }}</h2>
          <p class="invite-lead">{{ home.next.lead }}</p>
          <div class="invite-actions">
            <NuxtLink to="/start" class="btn invite-btn">{{ home.action }} <Icon name="ph:arrow-right" /></NuxtLink>
            <a :href="`mailto:${site.contact.email}`" class="invite-mail">{{ site.contact.email }}</a>
          </div>
        </div>
        <div class="invite-expect">
          <h3 class="eyebrow">{{ home.next.expectTitle }}</h3>
          <ul>
            <li v-for="item in home.next.expect" :key="item.text">
              <p>{{ item.text }}</p>
              <NuxtLink v-if="item.href" :to="item.href">{{ item.link }}</NuxtLink>
            </li>
          </ul>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* Introduction ------------------------------------------------------------ */

.intro {
  padding-block: clamp(2.5rem, 5.5vw, 5rem) clamp(2.75rem, 5vw, 4.5rem);
}

.intro-title {
  margin-top: clamp(1rem, 1.6vw, 1.5rem);
  font: 460 clamp(2.3rem, 3.7vw + 0.55rem, 4rem)/1.02 var(--sans);
  letter-spacing: -0.042em;
  text-wrap: balance;
}

/* Each phrase of the headline stays whole where the line is long enough to hold it. */
@media (min-width: 60rem) {
  .intro-title {
    text-wrap: wrap;
  }

  .intro-title span {
    display: inline-block;
  }
}

.intro-body {
  display: grid;
  gap: 2.5rem clamp(2rem, 6vw, 6rem);
  margin-top: clamp(1.5rem, 2.6vw, 2.5rem);
}

.intro-main {
  display: grid;
  justify-items: start;
  gap: clamp(1.5rem, 2.4vw, 2rem);
  max-width: 46rem;
}

/* What the firm is, at a glance. Plain text: the one action stays the button. */
.intro-facts {
  align-self: end;
  margin: 0;
  border-top: 1px solid var(--ink);
}

.intro-facts div {
  display: grid;
  grid-template-columns: 8.5rem minmax(0, 1fr);
  gap: 1rem;
  align-items: baseline;
  padding-block: 0.8rem;
  border-bottom: 1px solid var(--line);
}

.intro-facts dt {
  color: var(--muted);
  font: 560 0.78rem/1.4 var(--sans);
  letter-spacing: 0.09em;
  text-transform: uppercase;
}

.intro-facts dd {
  margin: 0;
  font-size: 0.98rem;
  line-height: 1.5;
}

@media (min-width: 60rem) {
  .intro-body {
    grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
  }
}

/* Shared by the two directories ------------------------------------------- */

.section-lead {
  color: var(--muted);
  font-size: clamp(1.02rem, 0.3vw + 0.96rem, 1.14rem);
  line-height: 1.58;
}

/* A row is one link: the name carries it, and its hit area covers the row. */
.situation,
.product {
  position: relative;
}

.row-link::after {
  content: "";
  position: absolute;
  inset: 0;
}

.row-link:focus-visible {
  outline: none;
}

.row-link:focus-visible::after {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

.row-no {
  color: var(--muted);
  font: 480 0.85rem/1 var(--sans);
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.04em;
}

.row-arrow {
  width: 1.25rem;
  height: 1.25rem;
  color: var(--ink);
  transition: transform 0.2s ease, color 0.2s ease;
}

:is(.situation, .product):hover .row-arrow {
  color: var(--accent);
  transform: translateX(0.3rem);
}

/* Where we are brought in -------------------------------------------------- */

.situations {
  display: grid;
  gap: clamp(2rem, 5vw, 5rem);
  padding-block: var(--section);
}

.situations .section-lead {
  max-width: 30rem;
  margin-top: 1.25rem;
}

.situation-list {
  border-bottom: 1px solid var(--line);
}

.situation {
  display: grid;
  grid-template-columns: 2.6rem minmax(0, 1fr) auto;
  align-items: baseline;
  gap: 0 clamp(0.5rem, 1.5vw, 1.5rem);
  padding-block: clamp(1.6rem, 2.6vw, 2.4rem);
  border-top: 1px solid var(--line);
}

.situation:first-child {
  border-top-color: var(--ink);
}

.situation-name {
  font: 560 0.78rem/1.4 var(--sans);
  letter-spacing: 0.09em;
  text-transform: uppercase;
  color: var(--muted);
  transition: color 0.2s ease;
}

.situation:hover .situation-name {
  color: var(--accent);
}

.situation-text {
  max-width: 32ch;
  margin-top: 0.7rem;
  font: 460 clamp(1.4rem, 1.2vw + 1rem, 1.95rem)/1.18 var(--sans);
  letter-spacing: -0.024em;
  text-wrap: pretty;
}

.situation-fit {
  max-width: 36rem;
  margin-top: 0.8rem;
  color: var(--muted);
  line-height: 1.58;
}

.situation .row-arrow {
  align-self: center;
}

/* Products ----------------------------------------------------------------- */

.portfolio {
  padding-block: var(--section);
  border-top: 1px solid var(--line);
}

.section-head-wide {
  display: grid;
  gap: 1.25rem clamp(2rem, 5vw, 5rem);
}

.product-list {
  margin-top: clamp(2.25rem, 4vw, 3.75rem);
  border-bottom: 1px solid var(--line);
}

.product {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: baseline;
  gap: 0.35rem 1.5rem;
  padding-block: clamp(1.4rem, 2.2vw, 2rem);
  border-top: 1px solid var(--line);
}

.product:first-child {
  border-top-color: var(--ink);
}

.product-name {
  font: 460 clamp(1.5rem, 1.3vw + 1.05rem, 2.1rem)/1.1 var(--sans);
  letter-spacing: -0.03em;
  transition: color 0.2s ease;
}

.product:hover .product-name {
  color: var(--accent);
}

.product-body {
  grid-column: 1 / -1;
}

.product-kind {
  font-weight: 520;
}

.product-summary {
  max-width: 38rem;
  margin-top: 0.3rem;
  color: var(--muted);
  line-height: 1.55;
}

.product-access {
  grid-column: 1;
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  margin-top: 0.4rem;
  font: 560 0.78rem/1.4 var(--sans);
  letter-spacing: 0.09em;
  text-transform: uppercase;
  color: var(--muted);
}

.product-access::before {
  content: "";
  width: 0.5rem;
  height: 0.5rem;
  border: 1.5px solid currentColor;
  border-radius: 50%;
}

.product-access.is-public {
  color: var(--ink);
}

.product-access.is-public::before {
  border-color: var(--accent);
  background: var(--accent);
}

.product .row-arrow {
  grid-column: 2;
  grid-row: 1;
  align-self: center;
}

/* The conversation ---------------------------------------------------------- */

.invite {
  background: var(--accent);
  color: #f6efe9;
}

.invite-inner {
  display: grid;
  gap: clamp(2.5rem, 6vw, 6rem);
  padding-block: clamp(3.5rem, 8vw, 7.5rem);
}

.invite-lead {
  max-width: 32rem;
  margin-top: 1.25rem;
  color: #ecdcd8;
  font-size: clamp(1.08rem, 0.5vw + 0.98rem, 1.3rem);
  line-height: 1.5;
}

.invite-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem 2rem;
  margin-top: clamp(1.75rem, 3vw, 2.5rem);
}

.invite-btn {
  border-color: #f6efe9;
  background: #f6efe9;
  color: var(--accent-deep);
}

.invite-btn:hover {
  border-color: #fff;
  background: #fff;
}

.invite-mail {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 0.25em;
}

.invite-mail:hover {
  text-decoration-thickness: 2px;
}

.invite :focus-visible {
  outline-color: #fff;
}

.invite-expect .eyebrow {
  color: #e4cbc6;
}

.invite-expect ul {
  margin-top: 1rem;
  border-bottom: 1px solid rgb(255 255 255 / 0.22);
}

.invite-expect li {
  display: grid;
  gap: 0.2rem;
  padding-block: 1rem;
  border-top: 1px solid rgb(255 255 255 / 0.22);
  line-height: 1.5;
}

.invite-expect a {
  justify-self: start;
  display: inline-flex;
  align-items: center;
  min-height: 2rem;
  color: #e9d5d1;
  font-size: 0.92rem;
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 0.25em;
}

.invite-expect a:hover {
  color: #fff;
}

@media (min-width: 48rem) {
  .product {
    grid-template-columns: minmax(11rem, 0.9fr) minmax(0, 1.9fr) minmax(8.5rem, auto) 1.5rem;
    gap: 0 clamp(1.25rem, 3vw, 3rem);
  }

  .product-body,
  .product-access,
  .product .row-arrow {
    grid-column: auto;
    grid-row: auto;
    margin-top: 0;
  }

  .section-head-wide {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr);
    align-items: end;
  }

  .section-head-wide .section-lead {
    max-width: 38rem;
  }
}

@media (min-width: 60rem) {
  .situations {
    grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.25fr);
    align-items: start;
  }

  .situations .section-head {
    position: sticky;
    top: calc(var(--header-h) + 2rem);
  }

  .invite-inner {
    grid-template-columns: minmax(0, 1fr) minmax(0, 0.9fr);
    align-items: start;
  }
}
</style>
