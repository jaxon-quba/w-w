<script setup lang="ts">
import { film } from '#content'

/**
 * FlavorAI API, to touch: one request, and a choice of model. Whichever is
 * picked, the endpoint and the key stay the same; only one line changes.
 * Behind the ring, the flock's stream swings over to the way that model lies
 * (`chosen` is passed to the world as the ring's variant).
 */
const copy = film.touch.router
const chosen = defineModel<number>('chosen', { default: 1 })
const flip = ref(0)

function pick(index: number) {
  if (index === chosen.value) return
  chosen.value = index
  flip.value++
}
</script>

<template>
  <div class="router sheet">
    <div class="router-models" role="group" aria-label="Model">
      <button
        v-for="(model, index) in copy.models"
        :key="model"
        type="button"
        class="chip router-chip"
        :aria-pressed="index === chosen"
        @click="pick(index)"
      >
        {{ model }}
      </button>
    </div>
    <pre class="router-code t-mono" aria-live="polite"><span class="router-endpoint"><span class="router-dim">POST</span> /v1/chat/completions
</span><span class="router-line">{
  </span>"model": <span :key="flip" class="router-model">"{{ copy.models[chosen] }}"</span><span class="router-line">,
  "messages": [<span class="router-dim">…</span>]
}</span></pre>
    <p class="router-caption t-label text-ink-3">
      {{ copy.caption }}
    </p>
  </div>
</template>

<style>
.router {
  width: min(100%, 25rem);
  padding: 1rem 1.1rem;
}

.router-models {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.router-chip {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  letter-spacing: 0.01em;
}

.router-code {
  margin: 0.9rem 0 0.8rem;
  padding: 0.85rem 0.95rem;
  background: var(--color-ink);
  color: var(--color-paper);
  white-space: pre;
  overflow-x: auto;
}

.router-dim {
  opacity: 0.55;
}

.router-model {
  display: inline-block;
  color: var(--color-orange);
  animation: router-flip 0.45s var(--ease-out);
  transform-origin: 50% 100%;
}

@keyframes router-flip {
  from {
    opacity: 0;
    transform: rotateX(-80deg);
  }
}

/* Where the window is low and wide, the request is cut to the endpoint and the one line that changes. */
@media (max-height: 45rem) and (min-aspect-ratio: 4/5) and (min-width: 48rem) {
  .router-line {
    display: none;
  }
}

/* In the film on a phone: the choice of model, and the one line of the request that changes. */
@media (max-aspect-ratio: 4/5), (max-width: 47.99rem) {
  html.film .chapter-held .router {
    padding: 0.6rem 0.65rem;
  }

  html.film .chapter-held .router-models {
    flex-wrap: nowrap;
    gap: 0.3rem;
  }

  html.film .chapter-held .router-chip {
    flex: 1 1 0;
    justify-content: center;
    min-width: 0;
    padding: 0 0.3rem;
    font-size: 0.6875rem;
    letter-spacing: 0;
    white-space: nowrap;
  }

  html.film .chapter-held .router-code {
    margin: 0.4rem 0 0;
    padding: 0.45rem 0.7rem;
  }

  html.film .chapter-held .router-line,
  html.film .chapter-held .router-endpoint,
  html.film .chapter-held .router-caption {
    display: none;
  }
}
</style>
