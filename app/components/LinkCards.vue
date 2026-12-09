<script setup lang="ts">
/** A row of cards that link to related pages. */
defineProps<{
  items: { href: string, kicker?: string, title: string, body: string }[]
}>()
</script>

<template>
  <ul class="link-cards" :class="{ 'is-four': items.length === 4 }">
    <li v-for="(item, index) in items" :key="item.href" data-reveal :style="{ '--reveal-i': index }">
      <NuxtLink :to="item.href" class="link-card">
        <span v-if="item.kicker" class="t-label text-faint">{{ item.kicker }}</span>
        <span class="t-h3 link-card-title">{{ item.title }}</span>
        <span class="link-card-body">{{ item.body }}</span>
        <span class="link-card-arrow" aria-hidden="true"><Icon name="ph:arrow-right" /></span>
      </NuxtLink>
    </li>
  </ul>
</template>

<style>
.link-cards {
  display: grid;
  gap: 1rem;
}

@media (min-width: 48rem) {
  .link-cards {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 72rem) {
  .link-cards {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .link-cards.is-four {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

.link-card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  height: 100%;
  min-height: 14rem;
  padding: 1.75rem;
  border-radius: 1.25rem;
  border: 1px solid var(--rule);
  background: var(--card);
  transition: border-color 0.4s, background-color 0.4s, transform 0.6s var(--ease-out-expo);
}

.link-card:hover,
.link-card:focus-visible {
  border-color: color-mix(in oklab, var(--accent) 55%, transparent);
  background: color-mix(in oklab, var(--accent) 6%, var(--card));
  transform: translate3d(0, -4px, 0);
}

.link-card-title {
  margin-top: 0.25rem;
}

.link-card-body {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 4;
  line-clamp: 4;
  overflow: hidden;
  font-size: 0.95rem;
  line-height: 1.5;
  color: var(--muted);
}

.link-card-arrow {
  display: grid;
  place-items: center;
  width: 2.5rem;
  height: 2.5rem;
  margin-top: auto;
  border-radius: 50%;
  border: 1px solid var(--rule-strong);
  transition: background-color 0.3s, color 0.3s, border-color 0.3s, transform 0.5s var(--ease-out-expo);
}

.link-card:hover .link-card-arrow,
.link-card:focus-visible .link-card-arrow {
  background: var(--accent);
  border-color: var(--accent);
  color: var(--on-accent);
  transform: translateX(4px);
}
</style>
