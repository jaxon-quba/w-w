<script setup lang="ts">
import { home, listProducts, listServices } from '#content'

const services = listServices()
const products = listProducts()
const config = useRuntimeConfig().public
const titleParts = home.title.split(', ')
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
    <section id="arrival" class="opening wrap" aria-labelledby="opening-title">
      <div class="opening-copy">
        <p class="eyebrow"><span class="ink-rule" /> Engineering practice</p>
        <h1 id="opening-title">{{ titleParts[0] }}, <em>{{ titleParts[1] }}</em></h1>
        <p class="opening-lead">{{ home.lead }}</p>
        <NuxtLink to="/start" class="btn">Discuss a project <Icon name="ph:arrow-up-right" /></NuxtLink>
      </div>
      <WorkspaceFigure eager />
    </section>

    <section id="build" class="home-section wrap" data-section="services" aria-labelledby="services-title">
      <div class="index-intro">
        <p class="eyebrow"><span class="section-no">01</span> Practice areas</p>
        <h2 id="services-title">{{ home.services.title }}</h2>
        <p class="section-lead">{{ home.services.lead }}</p>
      </div>
      <ul class="service-index">
        <li v-for="(service, i) in services" :key="service.slug">
          <NuxtLink :to="`/services/${service.slug}`" class="service-row">
            <span class="entry-no" aria-hidden="true">{{ `0${i + 1}` }}</span>
            <div><h3>{{ service.name }}</h3><p>{{ service.summary }}</p></div>
            <Icon name="ph:arrow-up-right" class="entry-arrow" />
          </NuxtLink>
        </li>
      </ul>
    </section>

    <section id="products" class="product-section" data-section="products" aria-labelledby="products-title">
      <div class="wrap">
        <div class="product-intro">
          <div><p class="eyebrow"><span class="section-no">02</span> Product portfolio</p><h2 id="products-title">{{ home.products.title }}</h2></div>
          <p class="section-lead">{{ home.products.lead }}</p>
        </div>
        <ul class="product-index">
          <li v-for="(product, i) in products" :id="product.slug" :key="product.slug">
            <NuxtLink :to="`/products/${product.slug}`" class="product-entry">
              <span class="product-meta"><span>Product {{ `0${i + 1}` }}</span><span>{{ product.url ? 'Public product' : 'On request' }}</span></span>
              <h3>{{ product.name }} <Icon name="ph:arrow-up-right" class="entry-arrow" /></h3>
              <p>{{ product.summary }}</p>
            </NuxtLink>
          </li>
        </ul>
      </div>
    </section>

    <section id="start" class="project-invite" aria-labelledby="invite-title">
      <div class="wrap invite-inner">
        <div><p class="eyebrow"><span class="ink-rule" /> Project inquiries</p><h2 id="invite-title">{{ home.next.title }}</h2><p>{{ home.next.lead }}</p></div>
        <NuxtLink to="/start" class="btn">Discuss a project <Icon name="ph:arrow-up-right" /></NuxtLink>
      </div>
    </section>
  </div>
</template>

<style scoped>
.opening { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: clamp(2.5rem, 5.3vw, 5.4rem); align-items: center; padding-block: clamp(3rem, 5.5vw, 6rem); }
.opening h1 { font-family: var(--serif); font-size: clamp(3.35rem, 4.85vw, 5.05rem); font-weight: 450; letter-spacing: -.05em; line-height: .99; margin-block: 1.65rem 1.25rem; text-wrap: pretty; }
.opening h1 em { font-weight: 420; }
.opening-lead, .section-lead, .invite-inner > div > p:last-child { color: var(--muted); line-height: 1.62; font-size: clamp(1.02rem, 1.18vw, 1.19rem); }
.opening-lead { max-width: 46ch; }
.opening .btn { margin-top: 1.6rem; }
.home-section { display: grid; grid-template-columns: minmax(15rem, 1fr) minmax(0, 1.64fr); gap: clamp(2rem, 6vw, 6rem); border-top: 1px solid var(--ink); padding-block: clamp(2.5rem, 5vw, 5rem); }
.home h2 { font: 450 clamp(2.65rem, 4.2vw, 4.5rem)/1.01 var(--serif); letter-spacing: -.045em; margin-block: 1.05rem .85rem; text-wrap: balance; }
.index-intro .section-lead { max-width: 32ch; }
.section-no { border-right: 1px solid #aeb9ca; padding-right: .65rem; }
.service-index { border-top: 1px solid var(--line); }
.service-row { display: grid; grid-template-columns: 1.6rem 1fr 1.4rem; align-items: baseline; gap: clamp(.55rem, 1.2vw, 1.3rem); padding: 1.55rem 0 1.65rem; border-bottom: 1px solid var(--line); }
.entry-no { color: var(--blue); font: italic 450 1.05rem var(--serif); }
.service-row h3, .product-entry h3 { font: 470 clamp(1.75rem, 2.45vw, 2.55rem)/1.08 var(--serif); letter-spacing: -.035em; }
.service-row p, .product-entry p { max-width: 61ch; padding-top: .55rem; font-size: 1rem; line-height: 1.55; color: var(--muted); }
.entry-arrow { width: 1.2rem; height: 1.2rem; color: var(--blue); }
.service-row:hover h3, .product-entry:hover h3 { color: var(--blue); text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: .15em; }
.product-section { padding-block: clamp(3rem, 5.6vw, 6rem); background: var(--surface); border-block: 1px solid var(--line); }
.product-intro { display: grid; grid-template-columns: 1.2fr 1fr; align-items: end; gap: 2rem; }
.product-intro h2 { margin-bottom: 0; }
.product-intro .section-lead { max-width: 51ch; }
.product-index { margin-top: 2.5rem; display: grid; grid-template-columns: 1fr 1fr; column-gap: clamp(1.4rem, 5vw, 5rem); }
.product-entry { display: block; padding-block: 1.35rem 2rem; border-top: 1px solid var(--ink); height: 100%; }
.product-meta { display: flex; justify-content: space-between; gap: 1rem; color: var(--muted); font-size: .79rem; }
.product-meta span:first-child { color: var(--blue); }
.product-entry h3 { margin-top: 1.3rem; display: flex; justify-content: space-between; align-items: center; gap: 1rem; }
.project-invite { background: var(--blue); color: var(--paper); }
.invite-inner { display: flex; justify-content: space-between; align-items: center; gap: 2.5rem; padding-block: clamp(3rem, 6vw, 6rem); }
.invite-inner .eyebrow { color: #d7e3fc; }
.invite-inner > div > p:last-child { color: #e2e8f4; max-width: 54ch; }
.invite-inner .btn { background: var(--paper); color: var(--blue); flex-shrink: 0; }
@media (max-width: 59.99rem) {
  .opening { grid-template-columns: minmax(0, 1fr); gap: 2.4rem; }
  .opening h1 { font-size: clamp(2.85rem, 8.8vw, 4.6rem); max-width: 19ch; }
  .opening-lead { max-width: 54ch; }
  .opening :deep(.workspace-figure) { max-width: 43rem; }
  .home-section { grid-template-columns: 1fr 1.45fr; gap: 1.75rem; }
}
@media (max-width: 42rem) {
  .opening { padding-block: 2.1rem 2.5rem; }
  .opening h1 { margin-top: 1.35rem; }
  .home-section, .product-intro, .product-index { grid-template-columns: minmax(0,1fr); }
  .index-intro .section-lead { max-width: none; }
  .product-intro { gap: .85rem; }
  .invite-inner { flex-direction: column; align-items: flex-start; gap: 1.5rem; }
  .service-row { padding-block: 1.25rem; grid-template-columns: 1.3rem 1fr 1rem; }
}
</style>
