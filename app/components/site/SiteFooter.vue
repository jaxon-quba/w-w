<script setup lang="ts">
import { legalLinks, listProducts, listServices, site } from '#content'

const year = new Date().getFullYear()
const columns = [
  { title: 'Services', links: listServices().map(service => ({ label: service.name, href: `/services/${service.slug}` })) },
  { title: 'Products', links: listProducts().map(product => ({ label: product.name, href: `/products/${product.slug}` })) },
  {
    title: 'Company',
    links: [
      { label: 'About', href: '/about-us' },
      { label: 'Careers', href: '/careers' },
      { label: 'Contact', href: '/contact-us' },
      { label: 'Start a project', href: '/start' },
    ],
  },
]
</script>

<template>
  <footer class="footer no-print">
    <div class="wrap">
      <div class="foot-top">
        <div class="foot-brand">
          <NuxtLink to="/" class="foot-logo" aria-label="YBX Labs home"><LogoFull /></NuxtLink>
          <p>{{ site.description }}</p>
          <a :href="`mailto:${site.contact.email}`" class="foot-email">{{ site.contact.email }}</a>
        </div>
        <nav v-for="column in columns" :key="column.title" class="foot-column" :aria-label="column.title">
          <h2 class="eyebrow">{{ column.title }}</h2>
          <ul>
            <li v-for="link in column.links" :key="link.href"><NuxtLink :to="link.href">{{ link.label }}</NuxtLink></li>
          </ul>
        </nav>
      </div>
      <div class="foot-base">
        <p>© {{ year }} {{ site.name }}</p>
        <nav aria-label="Social profiles"><a v-for="social in site.social" :key="social.name" :href="social.url">{{ social.name }}</a></nav>
        <nav aria-label="Policies"><NuxtLink v-for="link in legalLinks" :key="link.href" :to="link.href">{{ link.label }}</NuxtLink></nav>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  padding-block: clamp(2.75rem, 5vw, 4.5rem) 1rem;
  border-top: 1px solid var(--line);
}

.foot-top {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 2.25rem 1.5rem;
  padding-bottom: clamp(2.25rem, 4vw, 3.5rem);
}

.foot-brand {
  grid-column: 1 / -1;
  display: grid;
  justify-items: start;
  gap: 0.9rem;
  max-width: 25rem;
}

.foot-logo {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
}

.foot-logo svg {
  width: 6.8rem;
  height: auto;
}

.foot-brand p {
  color: var(--muted);
  font-size: 0.95rem;
  line-height: 1.55;
}

.foot-column ul {
  margin-top: 0.6rem;
}

.footer a {
  display: inline-flex;
  align-items: center;
  min-height: 2.5rem;
}

.footer a:hover {
  color: var(--accent);
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 0.25em;
}

.foot-email {
  font-weight: 520;
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 0.25em;
}

.foot-column a {
  font-size: 0.97rem;
}

.foot-base {
  display: flex;
  flex-direction: column;
  gap: 0.25rem 2rem;
  padding-block: 0.75rem;
  border-top: 1px solid var(--line);
  color: var(--muted);
  font-size: 0.88rem;
}

.foot-base nav {
  display: flex;
  flex-wrap: wrap;
  gap: 0 1.35rem;
}

.foot-base p {
  display: flex;
  align-items: center;
  min-height: 2.5rem;
}

@media (min-width: 48rem) {
  .foot-top {
    grid-template-columns: minmax(0, 1.5fr) repeat(3, minmax(0, 1fr));
    gap: 2rem clamp(1.5rem, 4vw, 4rem);
  }

  .foot-brand {
    grid-column: auto;
    padding-right: 1.5rem;
  }

  .foot-base {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
}
</style>
