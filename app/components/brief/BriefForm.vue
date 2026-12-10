<script setup lang="ts">
import { listProducts, listServices, site } from '#content'
import type { BriefPreset } from '#content'
import { BRIEF_ENGAGEMENTS, BRIEF_STAGES, BRIEF_TIMELINES, BRIEF_UNSURE } from '#shared/brief'

/**
 * The "Start a project" brief: four short steps (need, scope, engagement and
 * timing, contact). The draft is kept in the visitor's own browser until it
 * is sent, so nothing is lost if they leave and come back.
 */
const props = defineProps<{
  preset?: BriefPreset | null
  /** Shown as a page (true) or inside the overlay (false). Changes the heading level only. */
  page?: boolean
}>()

const emit = defineEmits<{ sent: [reference: string] }>()

const DRAFT_KEY = 'ybx:brief:v1'

const services = listServices().map(service => ({ slug: service.slug, label: service.short }))
const products = listProducts().map(product => ({ slug: product.slug, label: product.name }))
const labelOf = (slug: string) =>
  [...services, ...products, BRIEF_UNSURE].find(item => item.slug === slug)?.label ?? slug

interface Draft {
  interests: string[]
  stage: string
  message: string
  engagement: string
  timeline: string
  name: string
  email: string
  company: string
  phone: string
}

const emptyDraft = (): Draft => ({
  interests: [],
  stage: '',
  message: '',
  engagement: '',
  timeline: '',
  name: '',
  email: '',
  company: '',
  phone: '',
})

const draft = reactive<Draft>(emptyDraft())
const website = ref('')
const step = ref(0)
const restored = ref(false)
const errors = ref<Record<string, string>>({})
const heading = ref<HTMLElement | null>(null)

const { status, reference, message: serverMessage, fields, unavailable, send } = useInquiry()

const STEPS = [
  { title: 'What do you need?', hint: 'Choose everything that applies. You can change it later.' },
  { title: 'Where are you now?', hint: 'A sentence or two is enough to start a useful conversation.' },
  { title: 'Engagement and timing', hint: 'Rough answers are fine. They help us propose the right shape of engagement.' },
  { title: 'Where do we reply?', hint: site.contact.responseShort },
] as const

function applyPreset(preset?: BriefPreset | null) {
  if (!preset?.interests?.length) return
  for (const slug of preset.interests) {
    if (!draft.interests.includes(slug)) draft.interests.push(slug)
  }
}

onMounted(() => {
  try {
    const saved = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? 'null') as Partial<Draft> | null
    if (saved && typeof saved === 'object') {
      const defaults = emptyDraft()
      for (const key of Object.keys(defaults) as (keyof Draft)[]) {
        const value = saved[key]
        if (key === 'interests') {
          if (Array.isArray(value)) draft.interests = value.filter(item => typeof item === 'string').slice(0, 16)
        }
        else if (typeof value === 'string') {
          draft[key] = value.slice(0, 5000)
        }
      }
      restored.value = draft.interests.length > 0 || !!draft.message || !!draft.name || !!draft.email
    }
  }
  catch {
    // No saved draft, or storage is unavailable.
  }
  applyPreset(props.preset)
})

watch(() => props.preset, applyPreset)

let saveTimer: ReturnType<typeof setTimeout> | undefined
watch(draft, () => {
  clearTimeout(saveTimer)
  // A brief that has been sent is no longer a draft.
  if (status.value === 'sent') return
  saveTimer = setTimeout(() => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft))
    }
    catch {
      // Storage is unavailable; the draft simply is not kept.
    }
  }, 300)
}, { deep: true })

onBeforeUnmount(() => clearTimeout(saveTimer))

function clearDraft() {
  Object.assign(draft, emptyDraft())
  restored.value = false
  step.value = 0
  try {
    localStorage.removeItem(DRAFT_KEY)
  }
  catch {
    // Nothing to remove.
  }
}

function toggleInterest(slug: string) {
  const index = draft.interests.indexOf(slug)
  if (index >= 0) draft.interests.splice(index, 1)
  else draft.interests.push(slug)
  const { interests: _cleared, ...rest } = errors.value
  errors.value = rest
}

function validate(target: number): boolean {
  const found: Record<string, string> = {}
  if (target === 0 && !draft.interests.length) found.interests = 'Choose at least one, or "Not sure yet".'
  if (target === 3) {
    if (draft.name.trim().length < 2) found.name = 'Tell us your name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(draft.email.trim())) found.email = 'Enter a valid email address.'
  }
  errors.value = found
  return Object.keys(found).length === 0
}

async function focusHeading() {
  await nextTick()
  heading.value?.focus({ preventScroll: true })
}

function goTo(target: number) {
  if (target > step.value && !validate(step.value)) return
  step.value = Math.max(0, Math.min(STEPS.length - 1, target))
  focusHeading()
}

async function submit() {
  if (!validate(3)) return

  const isProduct = props.preset?.type === 'product' && !!props.preset.product
  const ok = await send({
    type: isProduct ? 'product' : 'project',
    contact: {
      name: draft.name,
      email: draft.email,
      company: draft.company || undefined,
      phone: draft.phone || undefined,
    },
    details: {
      services: draft.interests,
      product: isProduct ? props.preset?.product : undefined,
      stage: draft.stage || undefined,
      engagement: draft.engagement || undefined,
      timeline: draft.timeline || undefined,
      message: draft.message || undefined,
    },
    website: website.value || undefined,
  })

  if (ok) {
    clearTimeout(saveTimer)
    try {
      localStorage.removeItem(DRAFT_KEY)
    }
    catch {
      // Nothing to remove.
    }
    emit('sent', reference.value)
    focusHeading()
  }
  else {
    // Show the server's message next to the field it is about.
    const found: Record<string, string> = {}
    if (fields.value['contact.name']) found.name = fields.value['contact.name']
    if (fields.value['contact.email']) found.email = fields.value['contact.email']
    if (fields.value['details.services']) {
      found.interests = fields.value['details.services']
      step.value = 0
    }
    errors.value = found
  }
}

const summary = computed(() => [
  draft.interests.length ? `Needs: ${draft.interests.map(labelOf).join(', ')}` : '',
  draft.stage ? `Stage: ${draft.stage}` : '',
  draft.engagement ? `Engagement: ${draft.engagement}` : '',
  draft.timeline ? `Timeline: ${draft.timeline}` : '',
  draft.message ? `\n${draft.message}` : '',
  `\n${draft.name}${draft.company ? `, ${draft.company}` : ''}`,
  draft.phone,
].filter(Boolean).join('\n'))

const mailtoHref = computed(() =>
  `mailto:${site.contact.email}?subject=${encodeURIComponent('Project brief')}&body=${encodeURIComponent(summary.value)}`)

const followUpHref = computed(() =>
  `mailto:${site.contact.email}?subject=${encodeURIComponent(`Project brief ${reference.value}`)}`)

const telegramHref = computed(() => {
  const text = reference.value
    ? `Hi, I just sent a project brief on ybxlabs.com. My reference is ${reference.value}.`
    : `Hi, I would like to talk about a project.\n\n${summary.value}`
  return `${site.contact.telegram.url}?text=${encodeURIComponent(text)}`
})

const headingTag = computed(() => (props.page ? 'h2' : 'h3'))
</script>

<template>
  <div class="brief" :data-status="status">
    <!-- Sent -->
    <div v-if="status === 'sent'" class="brief-sent" role="status">
      <span class="sent-icon" aria-hidden="true"><Icon name="ph:check" /></span>
      <component :is="headingTag" ref="heading" tabindex="-1" class="t-h3 mt-6 outline-none">
        We have your brief.
      </component>
      <p class="mt-3 max-w-md text-muted">
        A person reads it and replies to <strong class="text-fg">{{ draft.email }}</strong> within 24 hours on business days.
      </p>
      <p v-if="reference" class="brief-reference">
        <span class="t-label text-faint">Your reference</span>
        <code data-testid="brief-reference">{{ reference }}</code>
      </p>
      <div class="mt-8 flex flex-wrap gap-3">
        <Btn :to="telegramHref" variant="secondary">
          Message us on Telegram
        </Btn>
        <Btn :to="followUpHref" variant="secondary" :arrow="false">
          <Icon name="ph:envelope-simple" /> Email us
        </Btn>
      </div>
    </div>

    <!-- The four steps -->
    <template v-else>
      <ol class="brief-progress" aria-label="Steps">
        <li v-for="(item, index) in STEPS" :key="item.title" :class="{ 'is-done': index < step, 'is-current': index === step }">
          <button type="button" :disabled="index > step" :aria-current="index === step ? 'step' : undefined" @click="goTo(index)">
            <span class="brief-progress-node" aria-hidden="true" />
            <span class="brief-progress-label"><span class="sr-only">Step {{ index + 1 }}: </span>{{ item.title }}</span>
          </button>
        </li>
      </ol>

      <p v-if="restored && step === 0" class="brief-restored">
        <Icon name="ph:clock-counter-clockwise" />
        <span>We kept your draft from last time.</span>
        <button type="button" class="underline underline-offset-4" @click="clearDraft">
          Start over
        </button>
      </p>

      <form class="brief-step" novalidate @submit.prevent="step === STEPS.length - 1 ? submit() : goTo(step + 1)">
        <p class="t-label text-accent">
          Step {{ step + 1 }} of {{ STEPS.length }}
        </p>
        <component :is="headingTag" ref="heading" tabindex="-1" class="t-h3 mt-3 outline-none">
          {{ STEPS[step]!.title }}
        </component>
        <p class="mt-2 text-muted">
          {{ STEPS[step]!.hint }}
        </p>

        <!-- 1. Need -->
        <div v-if="step === 0" class="mt-7 grid gap-6">
          <fieldset>
            <legend class="form-label">
              Services
            </legend>
            <div class="brief-chips">
              <button
                v-for="item in services"
                :key="item.slug"
                type="button"
                class="brief-chip"
                :aria-pressed="draft.interests.includes(item.slug)"
                @click="toggleInterest(item.slug)"
              >
                <Icon :name="draft.interests.includes(item.slug) ? 'ph:check' : 'ph:plus'" />
                {{ item.label }}
              </button>
            </div>
          </fieldset>
          <fieldset>
            <legend class="form-label">
              Products
            </legend>
            <div class="brief-chips">
              <button
                v-for="item in products"
                :key="item.slug"
                type="button"
                class="brief-chip"
                :aria-pressed="draft.interests.includes(item.slug)"
                @click="toggleInterest(item.slug)"
              >
                <Icon :name="draft.interests.includes(item.slug) ? 'ph:check' : 'ph:plus'" />
                {{ item.label }}
              </button>
              <button
                type="button"
                class="brief-chip"
                :aria-pressed="draft.interests.includes(BRIEF_UNSURE.slug)"
                @click="toggleInterest(BRIEF_UNSURE.slug)"
              >
                <Icon :name="draft.interests.includes(BRIEF_UNSURE.slug) ? 'ph:check' : 'ph:plus'" />
                {{ BRIEF_UNSURE.label }}
              </button>
            </div>
          </fieldset>
          <p v-if="errors.interests" class="form-error" role="alert">
            {{ errors.interests }}
          </p>
        </div>

        <!-- 2. Scope -->
        <div v-else-if="step === 1" class="mt-7 grid gap-6">
          <fieldset>
            <legend class="form-label">
              Stage
            </legend>
            <div class="brief-options">
              <label v-for="option in BRIEF_STAGES" :key="option" class="brief-option">
                <input v-model="draft.stage" type="radio" name="stage" :value="option" class="sr-only">
                <span>{{ option }}</span>
              </label>
            </div>
          </fieldset>
          <div>
            <label for="brief-message" class="form-label">What are you building? <span class="text-faint">(optional)</span></label>
            <textarea
              id="brief-message"
              v-model="draft.message"
              class="field"
              rows="5"
              maxlength="5000"
              placeholder="The problem, who it is for, and anything already in place."
            />
          </div>
        </div>

        <!-- 3. Engagement and timing -->
        <div v-else-if="step === 2" class="mt-7 grid gap-6">
          <fieldset>
            <legend class="form-label">
              Engagement
            </legend>
            <div class="brief-options">
              <label v-for="option in BRIEF_ENGAGEMENTS" :key="option" class="brief-option">
                <input v-model="draft.engagement" type="radio" name="engagement" :value="option" class="sr-only">
                <span>{{ option }}</span>
              </label>
            </div>
          </fieldset>
          <fieldset>
            <legend class="form-label">
              Timing
            </legend>
            <div class="brief-options">
              <label v-for="option in BRIEF_TIMELINES" :key="option" class="brief-option">
                <input v-model="draft.timeline" type="radio" name="timeline" :value="option" class="sr-only">
                <span>{{ option }}</span>
              </label>
            </div>
          </fieldset>
        </div>

        <!-- 4. Contact -->
        <div v-else class="mt-7 grid gap-4 sm:grid-cols-2">
          <div>
            <label for="brief-name" class="form-label">Name</label>
            <input
              id="brief-name"
              v-model="draft.name"
              class="field"
              type="text"
              name="name"
              autocomplete="name"
              maxlength="120"
              required
              :aria-invalid="!!errors.name"
              :aria-describedby="errors.name ? 'brief-name-error' : undefined"
            >
            <p v-if="errors.name" id="brief-name-error" class="form-error" role="alert">
              {{ errors.name }}
            </p>
          </div>
          <div>
            <label for="brief-email" class="form-label">Work email</label>
            <input
              id="brief-email"
              v-model="draft.email"
              class="field"
              type="email"
              name="email"
              autocomplete="email"
              inputmode="email"
              maxlength="200"
              required
              :aria-invalid="!!errors.email"
              :aria-describedby="errors.email ? 'brief-email-error' : undefined"
            >
            <p v-if="errors.email" id="brief-email-error" class="form-error" role="alert">
              {{ errors.email }}
            </p>
          </div>
          <div>
            <label for="brief-company" class="form-label">Company <span class="text-faint">(optional)</span></label>
            <input id="brief-company" v-model="draft.company" class="field" type="text" name="organization" autocomplete="organization" maxlength="160">
          </div>
          <div>
            <label for="brief-phone" class="form-label">Phone or WhatsApp <span class="text-faint">(optional)</span></label>
            <input id="brief-phone" v-model="draft.phone" class="field" type="tel" name="tel" autocomplete="tel" inputmode="tel" maxlength="40">
          </div>
          <!-- Not for people: bots fill this in, and then the brief is dropped. -->
          <div class="form-trap" aria-hidden="true">
            <label for="brief-website">Website</label>
            <input id="brief-website" v-model="website" type="text" name="website" tabindex="-1" autocomplete="off">
          </div>
          <p class="text-sm text-muted sm:col-span-2">
            We use these details only to reply to you.
            <NuxtLink to="/privacy-policy" class="underline underline-offset-4 hover:text-fg">Privacy policy</NuxtLink>.
          </p>
        </div>

        <!-- The server could not take it: never lose the lead. -->
        <div v-if="status === 'failed'" class="form-failed mt-6" role="alert">
          <p class="font-semibold">
            {{ serverMessage }}
          </p>
          <p v-if="unavailable" class="mt-2 text-sm">
            Your answers are still here. You can send them another way:
          </p>
          <div v-if="unavailable" class="mt-3 flex flex-wrap gap-2">
            <a :href="mailtoHref" class="btn btn-secondary btn-sm">Send by email</a>
            <a :href="telegramHref" target="_blank" rel="noopener" class="btn btn-secondary btn-sm">Send on Telegram</a>
          </div>
        </div>

        <div class="brief-actions">
          <button v-if="step > 0" type="button" class="btn btn-secondary" @click="goTo(step - 1)">
            <Icon name="ph:arrow-left" /> Back
          </button>
          <span v-else />
          <button type="submit" class="btn btn-primary" :disabled="status === 'sending'" data-testid="brief-next">
            <template v-if="step < STEPS.length - 1">
              Continue <Icon name="ph:arrow-right" class="btn-arrow" />
            </template>
            <template v-else>
              {{ status === 'sending' ? 'Sending…' : 'Send brief' }}
              <Icon :name="status === 'sending' ? 'ph:circle-notch' : 'ph:paper-plane-tilt'" :class="{ 'animate-spin': status === 'sending' }" />
            </template>
          </button>
        </div>
      </form>
    </template>
  </div>
</template>

<style>
.brief-progress {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.4rem;
}

.brief-progress button {
  display: block;
  width: 100%;
  padding-top: 0.9rem;
  border-top: 2px solid var(--rule);
  text-align: left;
  color: var(--faint);
  transition: color 0.3s, border-color 0.4s;
}

.brief-progress button:disabled {
  cursor: default;
}

.brief-progress li.is-done button {
  border-color: color-mix(in oklab, var(--accent) 60%, transparent);
  color: var(--muted);
}

.brief-progress li.is-current button {
  border-color: var(--accent);
  color: var(--fg);
}

.brief-progress-node {
  display: block;
  width: 9px;
  height: 9px;
  margin-top: calc(-0.9rem - 5.5px);
  margin-bottom: 0.7rem;
  border-radius: 50%;
  background: var(--bg);
  border: 1.5px solid var(--faint);
  transition: background-color 0.3s, border-color 0.3s;
}

.brief-progress li.is-done .brief-progress-node,
.brief-progress li.is-current .brief-progress-node {
  background: var(--accent);
  border-color: var(--accent);
}

.brief-progress-label {
  display: block;
  font-size: 0.8rem;
  line-height: 1.25;
  font-weight: 500;
}

@media (max-width: 39.99rem) {
  .brief-progress-label {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
}

.brief-restored {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem 0.75rem;
  margin-top: 1.25rem;
  padding: 0.7rem 0.9rem;
  border-radius: 0.8rem;
  background: color-mix(in oklab, var(--accent) 10%, transparent);
  font-size: 0.875rem;
}

.brief-step {
  margin-top: 2rem;
}

.brief-chips,
.brief-options {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.brief-chip,
.brief-option > span {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  min-height: 2.75rem;
  padding: 0.5rem 1rem;
  border-radius: 999px;
  border: 1px solid var(--rule-strong);
  font-size: 0.95rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s, color 0.2s, border-color 0.2s;
  -webkit-tap-highlight-color: transparent;
}

.brief-chip:hover,
.brief-option:hover > span {
  border-color: var(--fg);
}

.brief-chip[aria-pressed="true"],
.brief-option input:checked + span {
  background: var(--fg);
  border-color: var(--fg);
  color: var(--bg);
}

.brief-option input:focus-visible + span {
  outline: 2px solid var(--accent);
  outline-offset: 3px;
}

.brief-chip svg {
  font-size: 0.85rem;
}

.brief-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-top: 2rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--rule);
}

.brief-reference {
  display: inline-grid;
  gap: 0.35rem;
  margin-top: 1.75rem;
  padding: 1rem 1.25rem;
  border-radius: 1rem;
  border: 1px solid var(--rule-strong);
}

.brief-reference code {
  font-size: 1.5rem;
  font-weight: 600;
  letter-spacing: 0.06em;
}
</style>
