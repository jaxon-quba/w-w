<script setup lang="ts">
import type { ProductStills } from '#content/product-types'

/**
 * Real pictures of a product, in the order things happen, each with a line
 * that says what it shows. The credit names where the pictures come from and
 * what in them is demo data.
 */
defineProps<{ stills: ProductStills }>()
</script>

<template>
  <figure class="stills" aria-labelledby="stills-title">
    <figcaption class="stills-head">
      <p class="eyebrow">From the product</p>
      <h2 id="stills-title" class="stills-title">{{ stills.title }}</h2>
    </figcaption>
    <ol class="stills-row">
      <li v-for="(frame, i) in stills.frames" :key="frame.picture" class="still">
        <div class="still-shot">
          <Pic :name="frame.picture" :alt="frame.alt" sizes="(max-width: 39.99rem) 44vw, (max-width: 90rem) 19vw, 17rem" />
        </div>
        <p class="still-label">
          <span class="still-no" aria-hidden="true">{{ i + 1 }}</span>
          <span>{{ frame.label }}</span>
          <span class="still-who">{{ frame.who }}</span>
        </p>
        <p class="still-caption">{{ frame.caption }}</p>
      </li>
    </ol>
    <p class="stills-credit">{{ stills.credit }}</p>
  </figure>
</template>

<style scoped>
.stills {
  margin: 0;
}

.stills-title {
  max-width: 22em;
  margin-top: 0.9rem;
  font: 460 clamp(1.6rem, 1.6vw + 1.05rem, 2.4rem)/1.1 var(--sans);
  letter-spacing: -0.03em;
}

.stills-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: clamp(2rem, 4vw, 3rem) clamp(1.25rem, 4vw, 4rem);
  margin-top: clamp(2rem, 4vw, 3.25rem);
}

.still-shot {
  max-width: 17rem;
}

.still-shot :deep(img) {
  display: block;
  width: 100%;
  height: auto;
  filter: drop-shadow(0 22px 22px rgb(30 33 36 / 0.22));
}

.still-label {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.2rem 0.7rem;
  margin-top: 1.4rem;
  font: 560 0.78rem/1.4 var(--sans);
  letter-spacing: 0.09em;
  text-transform: uppercase;
}

.still-no {
  color: var(--accent);
}

.still-who {
  color: var(--muted);
}

.still-who::before {
  content: "· ";
}

.still-caption {
  max-width: 17rem;
  margin-top: 0.4rem;
  color: var(--muted);
  font-size: 0.96rem;
  line-height: 1.5;
}

.stills-credit {
  max-width: 44rem;
  margin-top: clamp(2rem, 4vw, 3rem);
  padding-top: 1rem;
  border-top: 1px solid var(--line);
  color: var(--muted);
  font-size: 0.86rem;
  line-height: 1.5;
}

@media (min-width: 56rem) {
  .stills-row {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
</style>
