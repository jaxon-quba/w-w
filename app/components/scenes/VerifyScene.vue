<script setup lang="ts">
import { scenes } from '#content'

/**
 * FlavorAI, as a scene: one question goes to three models, their answers are
 * compared, and only the answer they agree on gets through. A simulation.
 */
const { question, answers, verdict, note } = scenes.verifyCase

const root = ref<HTMLElement | null>(null)
/** 0 idle, 1 asking, 2 answers in, 3 compared, 4 verdict. */
const stage = ref(0)

let timers: ReturnType<typeof setTimeout>[] = []
let observer: IntersectionObserver | null = null

function clear() {
  for (const timer of timers) clearTimeout(timer)
  timers = []
}

function run() {
  clear()
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    stage.value = 4
    return
  }
  stage.value = 1
  timers.push(
    setTimeout(() => { stage.value = 2 }, 900),
    setTimeout(() => { stage.value = 3 }, 2300),
    setTimeout(() => { stage.value = 4 }, 3300),
  )
}

onMounted(() => {
  if (!root.value) return
  observer = new IntersectionObserver(([entry]) => {
    if (!entry?.isIntersecting) return
    observer?.disconnect()
    run()
  }, { threshold: 0.4 })
  observer.observe(root.value)
})

onBeforeUnmount(() => {
  clear()
  observer?.disconnect()
})
</script>

<template>
  <ScenesSceneFrame
    title="flavorai · cross-verification"
    note="Simulation"
    label="Simulation of FlavorAI checking three model answers against each other and passing on the one they agree on."
  >
    <div ref="root" class="verify" :data-stage="stage">
      <div class="verify-question">
        <p class="t-label text-faint">
          Request
        </p>
        <p class="verify-question-text">
          {{ question }}
        </p>
      </div>

      <svg class="verify-lines verify-split" viewBox="0 0 300 40" preserveAspectRatio="none" fill="none" aria-hidden="true">
        <path d="M150 0 C150 22 50 16 50 40" pathLength="1" vector-effect="non-scaling-stroke" />
        <path d="M150 0 V40" pathLength="1" vector-effect="non-scaling-stroke" />
        <path d="M150 0 C150 22 250 16 250 40" pathLength="1" vector-effect="non-scaling-stroke" />
      </svg>

      <ol class="verify-answers">
        <li
          v-for="(answer, index) in answers"
          :key="answer.model"
          class="verify-answer"
          :class="answer.agrees ? 'is-agreeing' : 'is-dissenting'"
          :style="{ '--i': index }"
        >
          <p class="verify-model">
            <span>{{ answer.model }}</span>
            <span class="verify-flag">
              <Icon :name="answer.agrees ? 'ph:check' : 'ph:warning'" />
              {{ answer.agrees ? 'Agrees' : 'Differs' }}
            </span>
          </p>
          <p class="verify-answer-text">
            <span class="verify-thinking" aria-hidden="true"><i /><i /><i /></span>
            <span class="verify-said">{{ answer.text }}</span>
          </p>
        </li>
      </ol>

      <svg class="verify-lines verify-merge" viewBox="0 0 300 40" preserveAspectRatio="none" fill="none" aria-hidden="true">
        <path d="M50 0 C50 24 150 18 150 40" pathLength="1" vector-effect="non-scaling-stroke" />
        <path d="M150 0 V40" pathLength="1" vector-effect="non-scaling-stroke" />
        <path class="is-held" d="M250 0 C250 14 232 16 228 22" pathLength="1" vector-effect="non-scaling-stroke" />
      </svg>

      <div class="verify-verdict" aria-live="polite">
        <div class="verify-verdict-icon" aria-hidden="true">
          <Icon name="ph:seal-check" />
        </div>
        <div>
          <p class="t-label text-line-300">
            Verified answer
          </p>
          <p class="verify-verdict-text">
            {{ verdict }}
          </p>
          <p class="verify-note">
            {{ note }}
          </p>
        </div>
      </div>

      <div class="verify-controls">
        <button type="button" class="verify-again" @click="run">
          <Icon name="ph:arrow-clockwise" /> Run again
        </button>
      </div>
    </div>
  </ScenesSceneFrame>
</template>

<style>
.verify {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  padding: 1.1rem;
}

@media (min-width: 48rem) {
  .verify {
    padding: 1.5rem;
  }
}

.verify-question {
  padding: 1rem;
  border-radius: 1rem;
  border: 1px solid var(--rule);
  background: var(--card);
}

.verify-question-text {
  margin-top: 0.6rem;
  font-family: "JetBrains Mono", ui-monospace, monospace;
  font-size: 0.85rem;
  line-height: 1.5;
}

.verify-lines {
  display: block;
  width: 100%;
  height: 2.5rem;
}

.verify-lines path {
  stroke: var(--color-line-400);
  stroke-width: 1.25;
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  transition: stroke-dashoffset 0.7s var(--ease-out-quart);
}

.verify-lines path.is-held {
  stroke: var(--color-signal-warn);
  stroke-dasharray: 0.12 0.1;
  stroke-dashoffset: 0;
  opacity: 0;
  transition: opacity 0.5s;
}

.verify[data-stage="1"] .verify-split path,
.verify[data-stage="2"] .verify-split path,
.verify[data-stage="3"] .verify-split path,
.verify[data-stage="4"] .verify-split path,
.verify[data-stage="4"] .verify-merge path {
  stroke-dashoffset: 0;
}

.verify[data-stage="3"] .verify-merge path.is-held,
.verify[data-stage="4"] .verify-merge path.is-held {
  opacity: 0.9;
}

.verify-answers {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.5rem;
}

@media (min-width: 48rem) {
  .verify-answers {
    gap: 0.9rem;
  }
}

.verify-answer {
  padding: 0.8rem;
  border-radius: 0.9rem;
  border: 1px solid var(--rule);
  background: rgb(0 0 0 / 0.25);
  opacity: 0.35;
  transition: opacity 0.5s, border-color 0.5s, background-color 0.5s;
  transition-delay: calc(var(--i) * 0.12s);
}

.verify:not([data-stage="0"]) .verify-answer {
  opacity: 1;
}

.verify-model {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.3rem 0.5rem;
  font-family: "JetBrains Mono", ui-monospace, monospace;
  font-size: 0.68rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--faint);
}

.verify-flag {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  opacity: 0;
  transform: translateY(3px);
  transition: opacity 0.4s, transform 0.5s var(--ease-out-expo);
  transition-delay: calc(var(--i) * 0.14s);
}

.verify[data-stage="3"] .verify-flag,
.verify[data-stage="4"] .verify-flag {
  opacity: 1;
  transform: none;
}

.is-agreeing .verify-flag {
  color: var(--color-line-300);
}

.is-dissenting .verify-flag {
  color: var(--color-signal-warn);
}

.verify-answer-text {
  position: relative;
  margin-top: 0.6rem;
  min-height: 3.2em;
  font-size: 0.86rem;
  line-height: 1.4;
}

@media (min-width: 48rem) {
  .verify-answer-text {
    font-size: 0.95rem;
  }
}

.verify-said {
  opacity: 0;
  transition: opacity 0.5s;
  transition-delay: calc(var(--i) * 0.28s);
}

.verify[data-stage="2"] .verify-said,
.verify[data-stage="3"] .verify-said,
.verify[data-stage="4"] .verify-said {
  opacity: 1;
}

.verify-thinking {
  position: absolute;
  top: 0.35em;
  left: 0;
  display: inline-flex;
  gap: 0.25rem;
  opacity: 0;
  transition: opacity 0.3s;
}

.verify[data-stage="1"] .verify-thinking {
  opacity: 1;
}

.verify-thinking i {
  width: 0.35rem;
  height: 0.35rem;
  border-radius: 50%;
  background: var(--muted);
  animation: verify-blink 1s infinite both;
}

.verify-thinking i:nth-child(2) {
  animation-delay: 0.15s;
}

.verify-thinking i:nth-child(3) {
  animation-delay: 0.3s;
}

@keyframes verify-blink {
  0%,
  80%,
  100% {
    opacity: 0.25;
  }
  40% {
    opacity: 1;
  }
}

.verify[data-stage="3"] .is-agreeing,
.verify[data-stage="4"] .is-agreeing {
  border-color: rgb(45 212 191 / 0.45);
  background: rgb(45 212 191 / 0.07);
}

.verify[data-stage="3"] .is-dissenting,
.verify[data-stage="4"] .is-dissenting {
  border-color: rgb(251 191 36 / 0.45);
  background: rgb(251 191 36 / 0.06);
}

.verify[data-stage="4"] .is-dissenting .verify-said {
  text-decoration: line-through;
  text-decoration-color: rgb(251 191 36 / 0.7);
  color: var(--muted);
}

.verify-verdict {
  display: flex;
  align-items: flex-start;
  gap: 0.9rem;
  padding: 1rem;
  border-radius: 1rem;
  border: 1px solid rgb(45 212 191 / 0.5);
  background: linear-gradient(180deg, rgb(45 212 191 / 0.12), rgb(45 212 191 / 0.04));
  opacity: 0.25;
  transform: translateY(6px);
  transition: opacity 0.6s, transform 0.8s var(--ease-out-expo);
}

.verify[data-stage="4"] .verify-verdict {
  opacity: 1;
  transform: none;
}

.verify-verdict-icon {
  flex: none;
  display: grid;
  place-items: center;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 50%;
  background: var(--color-line-400);
  color: #03110f;
  font-size: 1.3rem;
}

.verify-verdict-text {
  margin-top: 0.35rem;
  font-size: clamp(1.15rem, 1rem + 0.8vw, 1.6rem);
  line-height: 1.15;
  letter-spacing: -0.02em;
  font-weight: 500;
}

.verify-note {
  margin-top: 0.4rem;
  font-size: 0.85rem;
  line-height: 1.45;
  color: var(--muted);
}

.verify-controls {
  display: flex;
  justify-content: flex-end;
  margin-top: 0.9rem;
}

.verify-again {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  min-height: 2.5rem;
  padding: 0 0.9rem;
  border-radius: 999px;
  border: 1px solid var(--rule-strong);
  font-size: 0.82rem;
  color: var(--muted);
  transition: color 0.2s, border-color 0.2s;
}

.verify-again:hover {
  color: var(--fg);
  border-color: var(--fg);
}
</style>
