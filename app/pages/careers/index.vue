<script setup lang="ts">
import { careersPage as copy, listRoles, site } from '#content'

/** Careers: are we hiring, and for what. The flock flies a V with one place open per role. */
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

const { said, world } = useStation('careers')
onMounted(() => world.setOpenRoles(roles.length))
</script>

<template>
  <OneScreen still="careers" :label="copy.label" :kind="site.workingModel" :ask="copy.ask" :because="copy.because" :said="said">
    <p class="actions">
      <a href="#roles" class="btn btn-orange">
        {{ roles.length }} open {{ roles.length === 1 ? 'role' : 'roles' }} <Icon name="ph:arrow-down" class="btn-arrow" />
      </a>
    </p>

    <template #below>
      <section id="roles" class="below">
        <div class="wrap">
          <ul class="roles">
            <li v-for="(role, index) in roles" :key="role.slug" data-rise :style="{ '--i': index % 4 }">
              <NuxtLink :to="`/careers/${role.slug}`" class="role-row">
                <span class="t-label text-ink-3">{{ String(index + 1).padStart(2, '0') }}</span>
                <span class="role-title">{{ role.title }}</span>
                <span class="role-meta t-label">{{ role.department }} · {{ role.employmentType }} · {{ role.location }}</span>
                <Icon name="ph:arrow-right" class="role-arrow" />
              </NuxtLink>
            </li>
          </ul>

          <div class="apply">
            <ol class="apply-steps">
              <li v-for="(step, index) in copy.steps" :key="step" data-rise :style="{ '--i': index }">
                <span class="t-label text-ink-3">{{ String(index + 1).padStart(2, '0') }}</span>
                <p>{{ step }}</p>
              </li>
            </ol>
            <p class="t-body text-ink-2" data-rise>
              {{ copy.open }}
              <a :href="`mailto:${site.contact.email}`" class="link">{{ site.contact.email }}</a>
            </p>
          </div>
        </div>
      </section>
    </template>
  </OneScreen>
</template>

<style>
.roles {
  border-top: 1.5px solid var(--color-ink);
}

.role-row {
  display: grid;
  grid-template-columns: 2rem 1fr auto;
  grid-template-areas: "no title arrow" ". meta meta";
  align-items: baseline;
  gap: 0.3rem 1rem;
  padding: 1.1rem 0;
  border-bottom: 1px solid var(--color-rule-strong);
  transition: padding 0.3s var(--ease-out), box-shadow 0.2s;
}

.role-row > :first-child {
  grid-area: no;
}

.role-title {
  grid-area: title;
  font-size: clamp(1.3rem, 1.1rem + 1vw, 1.9rem);
  font-weight: 640;
  font-stretch: 78%;
  line-height: 1.05;
}

.role-meta {
  grid-area: meta;
  color: var(--color-ink-3);
}

.role-arrow {
  grid-area: arrow;
  align-self: center;
  font-size: 1.2rem;
  transition: transform 0.3s var(--ease-out);
}

.role-row:hover,
.role-row:focus-visible {
  padding-left: 0.9rem;
  box-shadow: inset 3px 0 0 var(--color-orange);
}

.role-row:hover .role-arrow {
  transform: translateX(4px);
}

@media (min-width: 56rem) {
  .role-row {
    grid-template-columns: 2rem minmax(0, 1.2fr) minmax(0, 1fr) auto;
    grid-template-areas: "no title meta arrow";
  }
}

.apply {
  display: grid;
  gap: 2rem;
  margin-top: 4rem;
}

.apply-steps {
  display: grid;
  gap: 1.5rem;
}

.apply-steps li {
  display: grid;
  gap: 0.4rem;
  max-width: 20rem;
}

.apply-steps p {
  font-weight: 520;
  line-height: 1.35;
}

@media (min-width: 56rem) {
  .apply-steps {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 2.5rem;
  }
}
</style>
