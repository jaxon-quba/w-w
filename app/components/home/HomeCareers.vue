<script setup lang="ts">
import { homePage, listRoles } from '#content'

/** A short invitation to the careers page, with the open roles. */
const copy = homePage.careers
const roles = listRoles()
</script>

<template>
  <section data-theme="paper" class="section-y-sm home-careers">
    <div class="wrap">
      <div class="home-careers-inner">
        <div>
          <SpineLabel index="08" :label="copy.label" />
          <Headline :text="copy.title" class="t-h2 mt-7" />
          <p class="t-lead mt-6 max-w-md text-muted" data-reveal>
            {{ copy.body }}
          </p>
          <div class="mt-8" data-reveal style="--reveal-i: 1">
            <Btn :to="copy.link.href" variant="secondary">
              {{ copy.link.label }}
            </Btn>
          </div>
        </div>

        <ul class="home-roles">
          <li v-for="(role, index) in roles" :key="role.slug" data-reveal :style="{ '--reveal-i': index % 3 }">
            <NuxtLink :to="`/careers/${role.slug}`" class="home-role">
              <span class="home-role-title">{{ role.title }}</span>
              <span class="home-role-meta">{{ role.department }} · {{ role.location }} · {{ role.employmentType }}</span>
              <Icon name="ph:arrow-up-right" class="home-role-arrow" />
            </NuxtLink>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>

<style>
.home-careers {
  border-top: 1px solid var(--rule);
}

.home-careers-inner {
  display: grid;
  gap: 3rem;
}

@media (min-width: 64rem) {
  .home-careers-inner {
    grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
    gap: 5rem;
    align-items: start;
  }
}

.home-roles {
  border-top: 1px solid var(--rule);
}

.home-roles > li {
  border-bottom: 1px solid var(--rule);
}

.home-role {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 0.15rem 1rem;
  align-items: center;
  padding: 1.1rem 0;
  transition: padding 0.5s var(--ease-out-expo);
}

.home-role:hover {
  padding-left: 0.6rem;
}

.home-role-title {
  font-size: 1.15rem;
  font-weight: 550;
  letter-spacing: -0.02em;
}

.home-role-meta {
  grid-column: 1;
  font-size: 0.85rem;
  color: var(--muted);
}

.home-role-arrow {
  grid-column: 2;
  grid-row: 1 / span 2;
  font-size: 1.2rem;
  color: var(--faint);
  transition: color 0.3s, transform 0.5s var(--ease-out-expo);
}

.home-role:hover .home-role-arrow {
  color: var(--accent);
  transform: translate(2px, -2px);
}
</style>
