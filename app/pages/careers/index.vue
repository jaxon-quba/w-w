<script setup lang="ts">
import { careers, listRoles, site } from '#content'

const roles = listRoles()

usePageSeo({
  title: 'Careers at YBX Labs',
  description: `Join the YBX Labs team. ${roles.length} open roles in engineering, AI, design and business development. Remote-first, with open source as part of the job.`,
})
</script>

<template>
  <div>
    <PageHero label="Careers" :title="careers.heading" :lead="careers.subtitle">
      <template #actions>
        <Btn to="#roles" size="lg" :arrow="false">
          See {{ roles.length }} open roles
        </Btn>
      </template>
    </PageHero>

    <section data-theme="paper" class="section-y">
      <div class="wrap">
        <SectionHead index="01" label="Why here" title="Real work, from the _first_ week." />
        <FeatureGrid :items="careers.perks" :columns="4" class="mt-12" />

        <div id="roles" class="mt-[clamp(4rem,3rem+5vw,7rem)] scroll-mt-28">
          <SectionHead index="02" label="Open roles" :title="`${roles.length} roles, all _remote_.`" />
          <ul class="role-list">
            <li v-for="(role, index) in roles" :key="role.slug" data-reveal :style="{ '--reveal-i': index % 3 }">
              <NuxtLink :to="`/careers/${role.slug}`" class="role-row">
                <span class="role-row-main">
                  <span class="t-h3">{{ role.title }}</span>
                  <span class="mt-2 block max-w-2xl text-muted">{{ role.summary }}</span>
                </span>
                <span class="role-row-meta">
                  <span>{{ role.department }}</span>
                  <span>{{ role.location }} · {{ role.employmentType }}</span>
                  <span>{{ role.experience }}</span>
                </span>
                <span class="role-row-arrow" aria-hidden="true"><Icon name="ph:arrow-right" /></span>
              </NuxtLink>
            </li>
          </ul>
        </div>
      </div>
    </section>

    <section data-theme="ink" class="section-y grain">
      <div class="wrap">
        <SectionHead index="03" label="How to apply" title="Three steps. No _cover letter_." />
        <StepLine :items="careers.applySteps" class="mt-[clamp(2.5rem,2rem+3vw,4.5rem)]" />

        <div class="careers-open" data-reveal>
          <div>
            <h2 class="t-h3">
              Don't see a perfect fit?
            </h2>
            <p class="mt-3 max-w-xl text-muted">
              {{ careers.openApplication }}
            </p>
          </div>
          <div class="flex flex-wrap gap-3">
            <Btn :to="careers.telegramUrl" variant="secondary">
              Message us on Telegram
            </Btn>
            <Btn :to="`mailto:${site.contact.email}?subject=Open%20application`" variant="secondary" :arrow="false">
              Email us
            </Btn>
          </div>
        </div>
      </div>
    </section>

    <CtaBand
      label="Not looking for a job?"
      title="Hire the team _instead_."
      body="If you have a project and not a CV, tell us what you are building. A person replies within 24 hours on business days."
    />
  </div>
</template>

<style>
.role-list {
  margin-top: 3rem;
  border-top: 1px solid var(--rule);
}

.role-list > li {
  border-bottom: 1px solid var(--rule);
}

.role-row {
  display: grid;
  gap: 1rem 2rem;
  padding: 1.75rem 0;
  transition: padding 0.5s var(--ease-out-expo);
}

@media (min-width: 64rem) {
  .role-row {
    grid-template-columns: minmax(0, 1fr) 16rem auto;
    align-items: center;
  }

  .role-row:hover {
    padding-left: 0.75rem;
  }
}

.role-row-meta {
  display: grid;
  gap: 0.2rem;
  font-size: 0.9rem;
  color: var(--muted);
}

.role-row-arrow {
  display: none;
}

@media (min-width: 64rem) {
  .role-row-arrow {
    display: grid;
    place-items: center;
    width: 3rem;
    height: 3rem;
    border-radius: 50%;
    border: 1px solid var(--rule-strong);
    transition: background-color 0.3s, color 0.3s, border-color 0.3s, transform 0.5s var(--ease-out-expo);
  }

  .role-row:hover .role-row-arrow,
  .role-row:focus-visible .role-row-arrow {
    background: var(--fg);
    border-color: var(--fg);
    color: var(--bg);
    transform: rotate(-45deg);
  }
}

.careers-open {
  display: grid;
  gap: 1.5rem;
  margin-top: clamp(3.5rem, 3rem + 3vw, 6rem);
  padding: clamp(1.5rem, 1rem + 2vw, 2.5rem);
  border-radius: 1.25rem;
  border: 1px solid var(--rule);
  background: var(--card);
}

@media (min-width: 64rem) {
  .careers-open {
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
  }
}
</style>
