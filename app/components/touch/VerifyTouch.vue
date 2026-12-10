<script setup lang="ts">
import { film } from '#content'

/**
 * FlavorAI, to touch: five models answer one question, and the one that
 * disagrees is set aside. "Ask again" picks a different one to disagree,
 * and the flock's squadrons follow (`dissenter` is the squadron that leaves).
 */
const dissenter = defineModel<number>('dissenter', { default: 4 })
defineProps<{ shown?: boolean }>()

const copy = film.touch.verify
const models = ['A', 'B', 'C', 'D', 'E']

function askAgain() {
  let next = dissenter.value
  while (next === dissenter.value) next = Math.floor(Math.random() * models.length)
  dissenter.value = next
}
</script>

<template>
  <div class="verify sheet" :data-shown="shown === false ? undefined : ''">
    <p class="verify-question">
      <span class="t-label text-ink-3">{{ copy.note }}</span>
      {{ copy.question }}
    </p>
    <ul class="verify-answers">
      <li v-for="(model, index) in models" :key="model" :data-out="index === dissenter ? '' : undefined" :style="{ '--i': index }">
        <span class="t-label">{{ model }}</span>
        <span class="verify-answer">{{ index === dissenter ? copy.dissent : copy.agreed }}</span>
      </li>
    </ul>
    <p class="verify-verdict">
      <span><strong>{{ copy.agreed }}.</strong> {{ copy.verdict }}</span>
      <button type="button" class="verify-again" @click="askAgain">
        <Icon name="ph:arrows-clockwise" /> {{ copy.again }}
      </button>
    </p>
  </div>
</template>

<style>
.verify {
  width: min(100%, 27rem);
  padding: 1rem 1.1rem 0.9rem;
}

.verify-question {
  display: grid;
  gap: 0.35rem;
  font-weight: 560;
  line-height: 1.3;
}

.verify-answers {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 0.35rem;
  margin-top: 0.85rem;
}

.verify-answers li {
  display: grid;
  gap: 0.2rem;
  padding: 0.5rem 0.45rem;
  background: var(--color-ink);
  color: var(--color-paper);
  transition: background-color 0.35s var(--ease-out), color 0.35s, transform 0.5s var(--ease-spring);
}

.verify-answers .t-label {
  opacity: 0.7;
}

.verify-answer {
  font-size: 0.8125rem;
  font-weight: 620;
  white-space: nowrap;
}

/* The one that disagrees: orange, lifted out of the row, struck through. */
.verify-answers li[data-out] {
  background: var(--color-orange);
  color: var(--color-ink);
  transform: translateY(-0.4rem) rotate(-3deg);
}

.verify-answers li[data-out] .verify-answer {
  text-decoration: line-through;
  text-decoration-thickness: 1.5px;
}

.verify-verdict {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-top: 0.7rem;
  font-size: 0.9375rem;
}

.verify-again {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 2.75rem;
  padding: 0 0.2rem;
  border: 0;
  background: none;
  font-weight: 600;
  font-size: 0.9375rem;
  white-space: nowrap;
  cursor: pointer;
  border-bottom: 1.5px solid transparent;
}

.verify-again:hover {
  border-bottom-color: var(--color-orange);
}

@media (max-width: 26rem) {
  .verify-answer {
    font-size: 0.75rem;
  }

  .verify-answers li {
    padding: 0.45rem 0.3rem;
  }
}

/* In the film on a phone there is room for the five answers and the verdict, not for the example's question. */
@media (max-aspect-ratio: 4/5), (max-width: 47.99rem) {
  html.film .chapter-held .verify {
    padding: 0.7rem 0.75rem 0.25rem;
  }

  html.film .chapter-held .verify-question {
    display: none;
  }

  html.film .chapter-held .verify-answers {
    margin-top: 0;
  }

  html.film .chapter-held .verify-answers li {
    padding: 0.35rem 0.4rem;
  }

  html.film .chapter-held .verify-verdict {
    margin-top: 0.15rem;
  }
}
</style>
