<script setup lang="ts">
import { site } from '#content'

/** The assurances shown beside every form: how fast a person answers, who owns the work, and what happens to your details. */
withDefaults(defineProps<{ layout?: 'stack' | 'row' }>(), { layout: 'stack' })

// Only name Turnstile where the security check is actually switched on.
const { isRequired: hasTurnstile } = useTurnstileRequired()
</script>

<template>
  <ul class="trust-notes" :class="`is-${layout}`">
    <li>
      <Icon name="ph:clock" />
      <span><strong>{{ site.contact.responseShort }}.</strong> A person reads every message.</span>
    </li>
    <li>
      <Icon name="ph:key" />
      <span><strong>What we build for you is yours.</strong> On full payment you own the deliverables in your Statement of Work. <NuxtLink to="/terms-conditions" class="underline underline-offset-4">Terms</NuxtLink>.</span>
    </li>
    <li>
      <Icon name="ph:lock-key" />
      <span><strong>Used only to reply to you.</strong> Never sold or shared. <NuxtLink to="/privacy-policy" class="underline underline-offset-4">Privacy policy</NuxtLink>.</span>
    </li>
    <li>
      <Icon name="ph:shield-check" />
      <span v-if="hasTurnstile"><strong>Protected.</strong> Forms are guarded by Cloudflare Turnstile.</span>
      <span v-else><strong>Protected.</strong> Every form is rate limited and checked for spam.</span>
    </li>
  </ul>
</template>

<style>
.trust-notes {
  display: grid;
  gap: 1.1rem;
  font-size: 0.9rem;
  line-height: 1.45;
  color: var(--muted);
}

.trust-notes.is-row {
  gap: 1rem 2rem;
}

@media (min-width: 48rem) {
  .trust-notes.is-row {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 80rem) {
  .trust-notes.is-row {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

.trust-notes li {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 0.7rem;
}

.trust-notes svg {
  margin-top: 0.12rem;
  font-size: 1.15rem;
  color: var(--accent);
}

.trust-notes strong {
  display: block;
  font-weight: 600;
  color: var(--fg);
}
</style>
