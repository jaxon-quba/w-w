<script setup lang="ts">
import { careers, findRole, listRoles, site } from '#content'
import { findRoleBody } from '#content/bodies'

const route = useRoute()
const role = findRole(String(route.params.slug))

if (!role) {
  throw createError({ statusCode: 404, statusMessage: 'Role not found', fatal: true })
}

const { canonical } = usePageSeo({
  title: `${role.title}: careers at YBX Labs`,
  description: `${role.summary} ${role.location}, ${role.employmentType.toLowerCase()}, ${role.experience} of experience.`.slice(0, 300),
})

const config = useRuntimeConfig().public
const body = findRoleBody(role.slug) ?? []
const roleCount = listRoles().length
const others = listRoles().filter(item => item.slug !== role.slug).slice(0, 3)

useStructuredData({
  '@type': 'BreadcrumbList',
  'itemListElement': [
    { '@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': `${config.siteUrl}/` },
    { '@type': 'ListItem', 'position': 2, 'name': 'Careers', 'item': `${config.siteUrl}/careers` },
    { '@type': 'ListItem', 'position': 3, 'name': role.title, 'item': canonical },
  ],
})
</script>

<template>
  <div v-if="role">
    <PageHero
      :label="role.department"
      :parent="{ label: 'Careers', href: '/careers' }"
      :title="role.title"
      :lead="role.summary"
    >
      <template #actions>
        <Btn to="#apply" size="lg" :arrow="false">
          Apply for this role
        </Btn>
      </template>
      <dl class="role-facts">
        <div>
          <dt>Team</dt>
          <dd>{{ role.department }}</dd>
        </div>
        <div>
          <dt>Location</dt>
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
    </PageHero>

    <section data-theme="paper" class="section-y-sm">
      <div class="wrap">
        <div class="role-layout">
          <article>
            <SpineLabel index="01" label="The role" class="mb-8" />
            <RichBlocks :blocks="body" />
          </article>

          <aside class="role-aside">
            <h2 class="t-h4">
              Working here
            </h2>
            <ul class="mt-5 grid gap-4">
              <li v-for="perk in careers.perks" :key="perk.title" class="role-perk">
                <Icon :name="perk.icon" />
                <span><strong>{{ perk.title }}.</strong> {{ perk.body }}</span>
              </li>
            </ul>
          </aside>
        </div>
      </div>
    </section>

    <section id="apply" data-theme="paper" class="section-y-sm scroll-mt-20 border-t border-rule">
      <div class="wrap">
        <div class="role-layout">
          <div class="card role-apply">
            <SpineLabel index="02" label="Apply" class="mb-6" />
            <h2 class="t-h3 mb-8">
              Apply for {{ role.title }}
            </h2>
            <ApplicationForm :role="role" />
          </div>

          <aside class="role-aside">
            <h2 class="t-h4">
              How to apply
            </h2>
            <ol class="mt-5 grid gap-5">
              <li v-for="(step, index) in careers.applySteps" :key="step.title" class="role-step">
                <span class="t-label text-accent">0{{ index + 1 }}</span>
                <span><strong>{{ step.title }}.</strong> {{ step.body }}</span>
              </li>
            </ol>
            <p class="mt-8 border-t border-rule pt-6 text-sm text-muted">
              Prefer email? Send everything to
              <a :href="`mailto:${site.contact.email}?subject=${encodeURIComponent(`Application: ${role.title}`)}`" class="underline underline-offset-4 hover:text-fg">{{ site.contact.email }}</a>.
            </p>
          </aside>
        </div>
      </div>
    </section>

    <section data-theme="ink" class="section-y-sm">
      <div class="wrap">
        <SectionHead label="Other roles" title="Not quite _you_?" size="h3" />
        <LinkCards
          class="mt-10"
          :items="others.map(item => ({ href: `/careers/${item.slug}`, kicker: `${item.department} · ${item.employmentType}`, title: item.title, body: item.summary }))"
        />
      </div>
    </section>

    <CtaBand
      label="Careers"
      title="See every _open_ role."
      :body="`${roleCount} roles across engineering, AI, design, operations and business development. All remote.`"
      action="All open roles"
      to="/careers"
      :talk="false"
    />
  </div>
</template>

<style>
.role-facts {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.25rem;
  padding-top: 1.75rem;
  border-top: 1px solid var(--rule);
}

@media (min-width: 48rem) {
  .role-facts {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

.role-facts dt {
  font-family: "JetBrains Mono", ui-monospace, monospace;
  font-size: 0.6875rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--faint);
}

.role-facts dd {
  margin-top: 0.4rem;
  font-size: 1.1rem;
  font-weight: 500;
  letter-spacing: -0.01em;
}

.role-layout {
  display: grid;
  gap: 3rem;
}

@media (min-width: 64rem) {
  .role-layout {
    grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr);
    gap: 5rem;
    align-items: start;
  }

  .role-aside {
    position: sticky;
    top: calc(var(--header-h) + 2rem);
  }
}

.role-perk,
.role-step {
  display: grid;
  grid-template-columns: 1.75rem minmax(0, 1fr);
  gap: 0.5rem;
  align-items: baseline;
  font-size: 0.95rem;
  line-height: 1.5;
  color: var(--muted);
}

.role-perk svg {
  align-self: start;
  margin-top: 0.15rem;
  font-size: 1.15rem;
  color: var(--accent);
}

.role-perk strong,
.role-step strong {
  font-weight: 600;
  color: var(--fg);
}

.role-apply {
  padding: clamp(1.5rem, 1rem + 2.4vw, 3rem);
  background: var(--bg-raised);
}
</style>
