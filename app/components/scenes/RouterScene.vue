<script setup lang="ts">
import { scenes } from '#content'

/**
 * FlavorAI API, as a scene: one request goes to one endpoint, and the route
 * to a model is chosen by what the task needs. Pick a task to watch it route,
 * or pick a model to pin it. The values are illustrative; the page says so.
 */
const models = scenes.routerModels
const tasks = scenes.routerTasks

const root = ref<HTMLElement | null>(null)
const taskId = ref(tasks[0]!.id)
const pinned = ref<string | null>(null)
const phase = ref<'idle' | 'sending' | 'done'>('idle')
const copied = ref(false)

let timer: ReturnType<typeof setTimeout> | undefined
let observer: IntersectionObserver | null = null

const task = computed(() => tasks.find(item => item.id === taskId.value) ?? tasks[0]!)

function routeFor(weights: { quality: number, speed: number, economy: number }) {
  let best = models[0]!
  let bestScore = -Infinity
  for (const model of models) {
    const score = model.quality * weights.quality + model.speed * weights.speed + model.economy * weights.economy
    if (score > bestScore) {
      best = model
      bestScore = score
    }
  }
  return best
}

const chosen = computed(() => models.find(model => model.id === pinned.value) ?? routeFor(task.value.weights))
const chosenIndex = computed(() => models.indexOf(chosen.value))
const reason = computed(() => (pinned.value ? 'Pinned by you: same endpoint, same code.' : task.value.reason))
const latency = computed(() => `${(2.4 - chosen.value.speed * 0.4).toFixed(1)} s`)

const snippet = computed(() => [
  'curl https://ai.your-company.com/v1/chat/completions \\',
  '  -H "Authorization: Bearer $FLAVORAI_KEY" \\',
  '  -H "Content-Type: application/json" \\',
  '  -d \'{',
  `    "model": "${chosen.value.id}",`,
  `    "messages": [{ "role": "user", "content": "${task.value.prompt}" }]`,
  '  }\'',
].join('\n'))

function send() {
  clearTimeout(timer)
  phase.value = 'sending'
  timer = setTimeout(() => { phase.value = 'done' }, 950)
}

function selectTask(id: string) {
  taskId.value = id
  pinned.value = null
  send()
}

function pin(id: string) {
  pinned.value = pinned.value === id ? null : id
  send()
}

async function copy() {
  try {
    await navigator.clipboard.writeText(snippet.value)
    copied.value = true
    setTimeout(() => { copied.value = false }, 1800)
  }
  catch {
    copied.value = false
  }
}

onMounted(() => {
  if (!root.value) return
  // Route the first request when the scene scrolls into view.
  observer = new IntersectionObserver(([entry]) => {
    if (!entry?.isIntersecting) return
    observer?.disconnect()
    send()
  }, { threshold: 0.45 })
  observer.observe(root.value)
})

onBeforeUnmount(() => {
  clearTimeout(timer)
  observer?.disconnect()
})
</script>

<template>
  <ScenesSceneFrame
    title="flavorai-api · one endpoint"
    note="Simulation"
    label="Simulation of FlavorAI API routing one request to one of eight AI models."
  >
    <div ref="root" class="router" :data-phase="phase">
      <div class="router-tasks" role="group" aria-label="Choose a task to send">
        <button
          v-for="item in tasks"
          :key="item.id"
          type="button"
          class="router-chip"
          :aria-pressed="item.id === taskId && !pinned"
          @click="selectTask(item.id)"
        >
          {{ item.label }}
        </button>
      </div>

      <div class="router-flow">
        <div class="router-request">
          <p class="t-label text-faint">
            Your app
          </p>
          <p class="router-prompt">
            {{ task.prompt }}
          </p>
        </div>

        <div class="router-link" aria-hidden="true"><span /></div>

        <div class="router-endpoint">
          <span class="router-endpoint-ring" aria-hidden="true" />
          <BrandLogoMark class="w-7 text-line-300" />
          <code>POST /v1/chat/completions</code>
        </div>

        <svg class="router-fan" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" aria-hidden="true">
          <path
            v-for="(model, index) in models"
            :key="model.id"
            :d="`M0 50 C55 50 45 ${(index + 0.5) * (100 / models.length)} 100 ${(index + 0.5) * (100 / models.length)}`"
            pathLength="1"
            vector-effect="non-scaling-stroke"
            :class="{ 'is-active': index === chosenIndex }"
          />
        </svg>

        <ul class="router-models" aria-label="Connected models">
          <li v-for="model in models" :key="model.id">
            <button
              type="button"
              class="router-model"
              :class="{ 'is-chosen': model.id === chosen.id }"
              :aria-pressed="pinned === model.id"
              :aria-label="`${model.id} via ${model.provider}${pinned === model.id ? ', pinned' : ''}. Press to ${pinned === model.id ? 'unpin' : 'pin'}.`"
              @click="pin(model.id)"
            >
              <span class="router-model-dot" aria-hidden="true" />
              <span class="router-model-id">{{ model.id }}</span>
              <span class="router-model-provider">{{ model.provider }}</span>
            </button>
          </li>
        </ul>
      </div>

      <div class="router-result" aria-live="polite">
        <span class="router-status">
          <span class="router-status-dot" aria-hidden="true" />
          <template v-if="phase === 'sending'">Routing…</template>
          <template v-else>200 OK</template>
        </span>
        <span v-if="phase !== 'sending'" class="router-result-text">
          <strong>{{ chosen.id }}</strong> via {{ chosen.provider }} · {{ latency }} <span class="text-faint">(simulated)</span>
          <span class="router-reason">{{ reason }}</span>
        </span>
      </div>

      <div class="router-code">
        <button type="button" class="router-copy" @click="copy">
          <Icon :name="copied ? 'ph:check' : 'ph:copy'" />
          <span>{{ copied ? 'Copied' : 'Copy' }}</span>
        </button>
        <pre tabindex="0" aria-label="Example request in the OpenAI API format"><code>{{ snippet }}</code></pre>
      </div>
    </div>
  </ScenesSceneFrame>
</template>

<style>
.router {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.1rem;
  padding: 1.1rem;
}

@media (min-width: 48rem) {
  .router {
    gap: 1.4rem;
    padding: 1.5rem;
  }
}

.router-tasks {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.router-chip {
  min-height: 2.5rem;
  padding: 0.4rem 0.95rem;
  border-radius: 999px;
  border: 1px solid var(--rule-strong);
  font-size: 0.85rem;
  font-weight: 500;
  color: var(--muted);
  transition: color 0.2s, background-color 0.2s, border-color 0.2s;
}

.router-chip:hover {
  color: var(--fg);
  border-color: var(--fg);
}

.router-chip[aria-pressed="true"] {
  background: var(--fg);
  border-color: var(--fg);
  color: var(--color-ink-900);
}

.router-flow {
  display: grid;
  gap: 0.9rem;
}

@media (min-width: 48rem) {
  .router-flow {
    grid-template-columns: minmax(0, 1.05fr) 2rem auto minmax(3rem, 0.5fr) minmax(0, 1.25fr);
    align-items: center;
    gap: 0;
    --row: 2.6rem;
  }
}

.router-request {
  padding: 1rem;
  border-radius: 1rem;
  border: 1px solid var(--rule);
  background: var(--card);
}

.router-prompt {
  margin-top: 0.6rem;
  font-family: "JetBrains Mono", ui-monospace, monospace;
  font-size: 0.82rem;
  line-height: 1.5;
  color: var(--fg);
  min-height: 3.7em;
}

/* The line from the app to the endpoint. */
.router-link {
  display: flex;
  justify-content: center;
}

.router-link span {
  display: block;
  width: 1px;
  height: 1.25rem;
  background: var(--rule-strong);
  position: relative;
  overflow: hidden;
}

@media (min-width: 48rem) {
  .router-link span {
    width: 100%;
    height: 1px;
  }
}

.router-link span::after {
  content: "";
  position: absolute;
  inset: 0;
  background: var(--color-line-400);
  transform: translate3d(-101%, 0, 0);
}

.router[data-phase="sending"] .router-link span::after {
  animation: router-travel 0.5s var(--ease-out-quart) both;
}

.router[data-phase="done"] .router-link span::after {
  transform: none;
}

@keyframes router-travel {
  to {
    transform: none;
  }
}

.router-endpoint {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.6rem;
  padding: 1rem 0.9rem;
  border-radius: 1rem;
  border: 1px solid rgb(45 212 191 / 0.4);
  background: rgb(45 212 191 / 0.06);
  text-align: center;
}

.router-endpoint code {
  font-size: 0.68rem;
  letter-spacing: 0.02em;
  color: var(--color-line-300);
  white-space: nowrap;
}

.router-endpoint-ring {
  position: absolute;
  inset: -1px;
  border-radius: inherit;
  border: 1px solid var(--color-line-400);
  opacity: 0;
}

.router[data-phase="sending"] .router-endpoint-ring {
  animation: router-ring 0.9s var(--ease-out-quart) 0.35s both;
}

@keyframes router-ring {
  0% {
    opacity: 0.9;
    transform: scale(1);
  }
  100% {
    opacity: 0;
    transform: scale(1.18);
  }
}

/* The fan of routes from the endpoint to the models. */
.router-fan {
  display: none;
}

@media (min-width: 48rem) {
  .router-fan {
    display: block;
    width: 100%;
    height: calc(var(--row) * 8);
  }
}

.router-fan path {
  stroke: rgb(255 255 255 / 0.12);
  stroke-width: 1;
  transition: stroke 0.3s;
}

.router-fan path.is-active {
  stroke: var(--color-line-400);
  stroke-width: 1.5;
  stroke-dasharray: 1;
  stroke-dashoffset: 0;
}

.router[data-phase="sending"] .router-fan path.is-active {
  animation: router-draw 0.55s var(--ease-out-quart) 0.4s both;
}

@keyframes router-draw {
  from {
    stroke-dashoffset: 1;
  }
}

.router-models {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.4rem;
}

@media (min-width: 48rem) {
  .router-models {
    grid-template-columns: 1fr;
    gap: 0;
  }
}

.router-model {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  width: 100%;
  min-height: 2.75rem;
  padding: 0 0.7rem;
  border-radius: 0.7rem;
  border: 1px solid var(--rule);
  text-align: left;
  transition: background-color 0.25s, border-color 0.25s;
}

@media (min-width: 48rem) {
  .router-model {
    height: var(--row);
    min-height: 0;
    border-color: transparent;
  }
}

.router-model:hover {
  background: var(--card);
}

.router-model.is-chosen {
  background: rgb(45 212 191 / 0.1);
  border-color: rgb(45 212 191 / 0.45);
}

.router[data-phase="sending"] .router-model.is-chosen {
  animation: router-land 0.5s var(--ease-out-quart) 0.75s both;
}

@keyframes router-land {
  from {
    background: transparent;
    border-color: transparent;
  }
}

.router-model-dot {
  flex: none;
  width: 0.45rem;
  height: 0.45rem;
  border-radius: 50%;
  background: rgb(255 255 255 / 0.22);
  transition: background-color 0.3s, box-shadow 0.3s;
}

.router-model.is-chosen .router-model-dot {
  background: var(--color-line-400);
  box-shadow: 0 0 0 4px rgb(45 212 191 / 0.18);
}

.router-model-id {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-family: "JetBrains Mono", ui-monospace, monospace;
  font-size: 0.76rem;
  color: var(--fg);
}

.router-model-provider {
  display: none;
  margin-left: auto;
  font-size: 0.72rem;
  color: var(--faint);
  white-space: nowrap;
}

@media (min-width: 30rem) {
  .router-model-provider {
    display: inline;
  }
}

.router-result {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.5rem 0.9rem;
  min-height: 3.4rem;
  padding: 0.8rem 1rem;
  border-radius: 0.9rem;
  border: 1px solid var(--rule);
  font-size: 0.86rem;
  color: var(--muted);
}

.router-status {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  font-family: "JetBrains Mono", ui-monospace, monospace;
  font-size: 0.74rem;
  color: var(--color-signal-ok);
}

.router[data-phase="sending"] .router-status {
  color: var(--color-signal-warn);
}

.router-status-dot {
  width: 0.45rem;
  height: 0.45rem;
  border-radius: 50%;
  background: currentColor;
}

.router-result-text strong {
  color: var(--fg);
  font-weight: 600;
}

.router-reason {
  display: block;
  margin-top: 0.15rem;
  color: var(--color-line-300);
}

.router-code {
  position: relative;
  border-radius: 0.9rem;
  border: 1px solid var(--rule);
  background: rgb(0 0 0 / 0.35);
}

.router-code pre {
  margin: 0;
  padding: 1rem;
  overflow-x: auto;
  font-size: 0.74rem;
  line-height: 1.65;
  color: #cfd6dd;
  border-radius: inherit;
}

.router-copy {
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 2rem;
  padding: 0 0.65rem;
  border-radius: 0.55rem;
  border: 1px solid var(--rule-strong);
  background: var(--color-ink-800);
  font-size: 0.72rem;
  color: var(--muted);
  transition: color 0.2s, border-color 0.2s;
}

.router-copy:hover {
  color: var(--fg);
  border-color: var(--fg);
}
</style>
