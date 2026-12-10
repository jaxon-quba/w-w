<script setup lang="ts">
import { careersPage, findRole, site } from '#content'
import { findRoleBody } from '#content/bodies'

definePageMeta({ key: route => route.path })

const route = useRoute()
const role = findRole(String(route.params.slug))

if (!role) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
}

const body = findRoleBody(role.slug) ?? []
const intro = careersPage.roleIntros[role.slug] ?? role.summary
const config = useRuntimeConfig().public
const { canonical } = usePageSeo({ title: `${role.title}: careers`, description: intro })

useStructuredData({
  '@type': 'BreadcrumbList',
  'itemListElement': [
    { '@type': 'ListItem', 'position': 1, 'name': site.name, 'item': `${config.siteUrl}/` },
    { '@type': 'ListItem', 'position': 2, 'name': 'Careers', 'item': `${config.siteUrl}/careers` },
    { '@type': 'ListItem', 'position': 3, 'name': role.title, 'item': canonical },
  ],
})
</script>

<template>
  <article v-if="role" class="role-page wrap">
    <header>
      <NuxtLink to="/careers#roles" class="text-link role-back">
        <Icon name="ph:arrow-left" /> All open roles
      </NuxtLink>
      <p class="eyebrow">{{ role.department }}</p>
      <h1 class="display-title">{{ role.title }}</h1>
      <p class="lead">{{ intro }}</p>
      <div class="actions">
        <a href="#apply" class="btn">Apply for this role <Icon name="ph:arrow-down" /></a>
      </div>
      <dl class="role-facts">
        <div><dt>Location</dt><dd>{{ role.location }}</dd></div>
        <div><dt>Employment</dt><dd>{{ role.employmentType }}</dd></div>
        <div><dt>Experience</dt><dd>{{ role.experience }}</dd></div>
      </dl>
    </header>
    <div class="role-columns">
      <RichBlocks :blocks="body" class="prose reading-body" />
      <div id="apply">
        <ApplicationForm :role="role" />
      </div>
    </div>
  </article>
</template>

<style scoped>
.role-page {
  padding-block: clamp(2.5rem, 6vw, 6rem);
}
.role-back {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: clamp(2rem, 4vw, 3.5rem);
}
.role-page h1 {
  max-width: 22ch;
  margin-block: 0.6rem 1.15rem;
  overflow-wrap: anywhere;
}
.role-page .lead { max-width: 56ch; }
.role-page .actions { margin-top: 1.5rem; }
.role-facts {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem clamp(2rem, 6vw, 6rem);
  margin-top: clamp(2rem, 4vw, 3.5rem);
  padding-block: 1.25rem;
  border-block: 1px solid var(--line);
}
.role-facts dt { color: var(--muted); font-size: 0.875rem; }
.role-facts dd { margin: 0.2rem 0 0; font-weight: 600; }
.role-columns {
  display: grid;
  align-items: start;
  gap: clamp(2.5rem, 5vw, 5rem);
  margin-top: clamp(2.5rem, 5vw, 4.5rem);
}
.role-columns :deep(.prose > :first-child) { margin-top: 0; }
#apply { scroll-margin-top: 6rem; }
@media (min-width: 64rem) {
  .role-columns { grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); }
}
</style>
