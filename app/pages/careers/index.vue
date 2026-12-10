<script setup lang="ts">
import { careersPage as copy, listRoles, site } from '#content'

const roles = listRoles()
const config = useRuntimeConfig().public
const { canonical } = usePageSeo(copy.seo)

useStructuredData({
  '@type': 'CollectionPage',
  '@id': `${canonical}#webpage`,
  'url': canonical,
  'name': copy.seo.title,
  'description': copy.seo.description,
  'isPartOf': { '@id': `${config.siteUrl}/#website` },
})
</script>

<template>
  <article class="careers-page wrap">
    <header class="careers-hero">
      <p class="eyebrow">{{ copy.label }}</p>
      <h1 class="display-title">{{ copy.title }}</h1>
      <p class="lead">{{ copy.lead }}</p>
      <div class="actions">
        <a href="#roles" class="btn">View open roles <Icon name="ph:arrow-down" /></a>
        <a href="#applying" class="text-link">How to apply</a>
      </div>
    </header>

    <section id="roles" aria-labelledby="roles-heading">
      <div class="roles-heading">
        <h2 id="roles-heading">Open roles</h2>
        <span>{{ roles.length }} {{ roles.length === 1 ? 'opening' : 'openings' }}</span>
      </div>
      <ul v-if="roles.length" class="roles-list">
        <li v-for="role in roles" :key="role.slug">
          <NuxtLink :to="`/careers/${role.slug}`" class="role-row" :data-role="role.slug">
            <div class="role-info">
              <h3>{{ role.title }}</h3>
              <p>{{ role.department }}</p>
            </div>
            <span class="role-meta">{{ role.location }} · {{ role.employmentType }}</span>
            <Icon name="ph:arrow-right" class="role-arrow" />
          </NuxtLink>
        </li>
      </ul>
      <p v-else class="reading-body">There are no open roles listed right now.</p>
    </section>

    <section id="applying" class="application-guide" aria-labelledby="applying-heading">
      <h2 id="applying-heading">{{ copy.applyTitle }}</h2>
      <div class="reading-body">
        <p>{{ copy.applyGuide }}</p>
        <p>{{ copy.optionalGuide }}</p>
        <p>{{ copy.open }} <a :href="`mailto:${site.contact.email}`" class="text-link">{{ site.contact.email }}</a></p>
      </div>
    </section>
  </article>
</template>

<style scoped>
.careers-page {
  padding-block: clamp(2.5rem, 5.5vw, 5rem) clamp(3rem, 6vw, 5.5rem);
}
.careers-hero h1 {
  max-width: 17ch;
  margin-block: clamp(1rem, 1.6vw, 1.5rem) 1.25rem;
}
.careers-hero .lead {
  max-width: 42rem;
}
.careers-hero .actions {
  margin-top: 1.75rem;
}
#roles,
.application-guide {
  margin-top: clamp(3.5rem, 7vw, 6rem);
}
.careers-page h2 {
  font: 460 clamp(1.85rem, 2.6vw + 0.5rem, 3rem)/1.08 var(--sans);
  letter-spacing: -0.032em;
}
.roles-heading {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 1rem;
  padding-bottom: 1.1rem;
  border-bottom: 1px solid var(--ink);
}
.roles-heading span,
.role-info p,
.role-meta {
  color: var(--muted);
  font-size: 0.925rem;
}
.roles-list {
  margin: 0;
  padding: 0;
  list-style: none;
}
.role-row {
  display: grid;
  grid-template: "info arrow" auto "meta arrow" auto / minmax(0, 1fr) auto;
  align-items: center;
  gap: 0.5rem 1.25rem;
  padding-block: 1.4rem;
  border-bottom: 1px solid var(--line);
  color: var(--ink);
}
.role-info { grid-area: info; }
.role-info h3 {
  margin-bottom: 0.3rem;
  font: 460 clamp(1.35rem, 1.1vw + 1rem, 1.85rem)/1.15 var(--sans);
  letter-spacing: -0.026em;
  transition: color 0.2s ease;
}
.role-meta { grid-area: meta; }
.role-arrow {
  grid-area: arrow;
  width: 1.25rem;
  height: 1.25rem;
  transition: transform 0.2s ease, color 0.2s ease;
}
.role-row:is(:hover, :focus-visible) h3,
.role-row:is(:hover, :focus-visible) .role-arrow {
  color: var(--accent);
}
.role-row:is(:hover, :focus-visible) .role-arrow {
  transform: translateX(0.3rem);
}
.application-guide {
  display: grid;
  gap: 1.5rem;
  padding-block: 2rem;
  border-top: 1px solid var(--line);
}
.application-guide .reading-body {
  max-width: 62ch;
}
.application-guide p + p { margin-top: 1rem; }
@media (min-width: 48rem) {
  .role-row { grid-template: "info meta arrow" auto / minmax(0, 1fr) minmax(11rem, 0.42fr) auto; }
  .application-guide { grid-template-columns: minmax(0, 0.65fr) minmax(0, 1fr); }
}
</style>
