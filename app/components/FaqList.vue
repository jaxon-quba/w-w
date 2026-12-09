<script setup lang="ts">
import type { Question } from '#content'
import { plainText } from '#shared/inline'

/**
 * Questions and answers that open in place. The same questions are published
 * as structured data so search engines can show them.
 */
const props = defineProps<{ items: Question[] }>()

useStructuredData({
  '@type': 'FAQPage',
  'mainEntity': props.items.map(item => ({
    '@type': 'Question',
    'name': item.q,
    'acceptedAnswer': { '@type': 'Answer', 'text': plainText(item.a) },
  })),
})
</script>

<template>
  <div class="faq">
    <details v-for="(item, index) in items" :key="item.q" class="faq-item" data-reveal :style="{ '--reveal-i': index % 4 }">
      <summary>
        <span class="faq-question">{{ item.q }}</span>
        <span class="faq-icon" aria-hidden="true"><Icon name="ph:plus" /></span>
      </summary>
      <div class="faq-answer prose-ybx">
        <p><RichInline :text="item.a" /></p>
      </div>
    </details>
  </div>
</template>

<style>
.faq {
  border-top: 1px solid var(--rule);
}

.faq-item {
  border-bottom: 1px solid var(--rule);
}

.faq-item summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
  padding: 1.4rem 0;
  list-style: none;
  transition: color 0.2s;
}

.faq-item summary::-webkit-details-marker {
  display: none;
}

.faq-item summary:hover {
  color: var(--accent);
}

.faq-question {
  font-size: clamp(1.1rem, 1rem + 0.5vw, 1.35rem);
  line-height: 1.25;
  letter-spacing: -0.02em;
  font-weight: 500;
}

.faq-icon {
  flex: none;
  display: grid;
  place-items: center;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 50%;
  border: 1px solid var(--rule-strong);
  transition: transform 0.4s var(--ease-out-expo), background-color 0.3s, color 0.3s;
}

.faq-item[open] .faq-icon {
  transform: rotate(45deg);
  background: var(--fg);
  color: var(--bg);
}

.faq-answer {
  max-width: 44rem;
  padding: 0 3.5rem 1.6rem 0;
}

.faq-item[open] .faq-answer {
  animation: rise 0.5s var(--ease-out-expo) both;
}
</style>
