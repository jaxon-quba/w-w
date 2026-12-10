<script setup lang="ts">
import { findRole } from '#content'
import { findRoleBody } from '#content/bodies'

/** One open role: what it is, and the form to apply. */
const route = useRoute()
const role = findRole(String(route.params.slug))

if (!role) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
}

const body = findRoleBody(role.slug) ?? []
const config = useRuntimeConfig().public
const { canonical } = usePageSeo({ title: `${role.title}: careers`, description: role.summary })

useStructuredData({
  '@type': 'BreadcrumbList',
  'itemListElement': [
    { '@type': 'ListItem', 'position': 1, 'name': 'YBX Labs', 'item': `${config.siteUrl}/` },
    { '@type': 'ListItem', 'position': 2, 'name': 'Careers', 'item': `${config.siteUrl}/careers` },
    { '@type': 'ListItem', 'position': 3, 'name': role.title, 'item': canonical },
  ],
})

useCoveredWorld()
</script>

<template>
  <article v-if="role" class="reading">
    <div class="wrap reading-frame">
      <header class="reading-head">
        <NuxtLink to="/careers" class="reading-back t-label">
          <Icon name="ph:arrow-left" /> Careers
        </NuxtLink>
        <h1 class="t-ask reading-title">
          {{ role.title }}
        </h1>
        <dl class="reading-meta">
          <div>
            <dt>Team</dt>
            <dd>{{ role.department }}</dd>
          </div>
          <div>
            <dt>Where</dt>
            <dd>{{ role.location }}</dd>
          </div>
          <div>
            <dt>Type</dt>
            <dd>{{ role.employmentType }}</dd>
          </div>
          <div>
            <dt>Experience</dt>
            <dd>{{ role.experience }}</dd>
          </div>
        </dl>
      </header>
      <div class="reading-columns">
        <RichBlocks :blocks="body" class="prose" />
        <div class="reading-aside">
          <ApplicationForm :role="role" />
        </div>
      </div>
    </div>
  </article>
</template>
