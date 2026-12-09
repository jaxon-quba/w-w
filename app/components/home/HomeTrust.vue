<script setup lang="ts">
import { pages, site } from '#content'

/** Why an enterprise can trust us with the hard parts: four commitments, each written into the policies. */
const copy = pages.home.trust
</script>

<template>
  <section data-theme="ink" class="section-y grain">
    <div class="wrap">
      <SectionHead index="06" :label="copy.label" :title="copy.title" :intro="copy.intro">
        <template #aside>
          <NuxtLink :to="copy.link.href" class="link">
            {{ copy.link.label }} <Icon name="ph:arrow-right" />
          </NuxtLink>
        </template>
      </SectionHead>

      <ul class="trust-grid">
        <li v-for="(item, index) in copy.items" :key="item.title" class="trust-card" data-reveal :style="{ '--reveal-i': index }">
          <span class="trust-icon" aria-hidden="true"><Icon :name="item.icon" /></span>
          <h3 class="t-h4 mt-6">
            {{ item.title }}
          </h3>
          <p class="mt-2 text-muted">
            {{ item.body }}
          </p>
        </li>
      </ul>

      <dl class="trust-facts" data-reveal>
        <div>
          <dt>Registered</dt>
          <dd>{{ site.registration.label }} {{ site.registration.number }}</dd>
        </div>
        <div>
          <dt>Based in</dt>
          <dd>{{ site.address.region }}, {{ site.address.country }} · {{ site.workingModel }}</dd>
        </div>
        <div>
          <dt>Governing law</dt>
          <dd>{{ site.governingLaw }}</dd>
        </div>
        <div>
          <dt>Policies</dt>
          <dd>
            <NuxtLink to="/privacy-policy" class="underline decoration-rule-strong underline-offset-4 hover:text-accent">Privacy</NuxtLink>,
            <NuxtLink to="/terms-conditions" class="underline decoration-rule-strong underline-offset-4 hover:text-accent">Terms</NuxtLink>,
            <NuxtLink to="/refund-policy" class="underline decoration-rule-strong underline-offset-4 hover:text-accent">Refunds</NuxtLink>
          </dd>
        </div>
      </dl>
    </div>
  </section>
</template>

<style>
.trust-grid {
  display: grid;
  gap: 1rem;
  margin-top: clamp(2.5rem, 2rem + 3vw, 4.5rem);
}

@media (min-width: 40rem) {
  .trust-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 80rem) {
  .trust-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

.trust-card {
  padding: 1.75rem;
  border-radius: 1.25rem;
  border: 1px solid var(--rule);
  background: var(--card);
  transition: border-color 0.4s, background-color 0.4s, transform 0.6s var(--ease-out-expo);
}

.trust-card:hover {
  border-color: rgb(45 212 191 / 0.4);
  background: rgb(45 212 191 / 0.05);
}

.trust-icon {
  display: grid;
  place-items: center;
  width: 3rem;
  height: 3rem;
  border-radius: 0.9rem;
  border: 1px solid rgb(45 212 191 / 0.35);
  background: rgb(45 212 191 / 0.08);
  color: var(--accent);
  font-size: 1.4rem;
}

.trust-facts {
  display: grid;
  gap: 1.25rem;
  margin-top: 2.5rem;
  padding-top: 2rem;
  border-top: 1px solid var(--rule);
}

@media (min-width: 40rem) {
  .trust-facts {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 80rem) {
  .trust-facts {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

.trust-facts dt {
  font-family: "JetBrains Mono", ui-monospace, monospace;
  font-size: 0.6875rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--faint);
}

.trust-facts dd {
  margin-top: 0.4rem;
  font-size: 0.95rem;
  line-height: 1.45;
}
</style>
