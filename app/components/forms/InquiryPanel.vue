<script setup lang="ts">
import { site } from '#content'
import type { InquiryInput } from '#shared/inquiry'

// Keep the submission lifecycle the same for all three inquiries. useInquiry owns
// the security check, source/UTM attribution, API call and server reference.
const props = defineProps<{
  kind: 'project' | 'contact' | 'career'
  title: string
  intro?: string
  subject: string
  summary: string
  getDraft: () => Pick<InquiryInput, 'contact' | 'details'>
  validateDetails: () => Record<string, string>
}>()
const emit = defineEmits<{ sent: [reference: string], another: [] }>()
const labels = {
  project: { prefix: 'brief', test: 'brief', item: 'brief', send: 'Send brief', received: 'Project brief received', another: 'Send another brief' },
  contact: { prefix: 'contact', test: 'contact', item: 'message', send: 'Send message', received: 'Message received', another: 'Send another message' },
  career: { prefix: 'apply', test: 'application', item: 'application', send: 'Send application', received: 'Application received', another: '' },
} as const
const copy = computed(() => labels[props.kind])
const { status, reference, message, fields, unavailable, send, reset } = useInquiry()
const root = ref<HTMLElement | null>(null)
const formAlert = ref<HTMLElement | null>(null)
const receipt = ref<HTMLElement | null>(null)
const website = ref('')
const errors = ref<Record<string, string>>({})
const feedback = ref('')
const ready = ref(false)
onMounted(() => { ready.value = true })

async function focusProblem() {
  await nextTick()
  const problem = root.value?.querySelector<HTMLElement>('[aria-invalid="true"]') ?? formAlert.value
  problem?.focus()
}

async function submit() {
  if (!ready.value || status.value === 'sending' || status.value === 'sent') return

  const draft = props.getDraft()
  const found = props.validateDetails()
  if ((draft.contact.name?.trim().length ?? 0) < 2) found['contact.name'] = 'Tell us your name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(draft.contact.email.trim())) found['contact.email'] = 'Enter a valid email address.'
  errors.value = found
  feedback.value = ''
  if (Object.keys(found).length) {
    await focusProblem()
    return
  }

  const ok = await send({ type: props.kind, ...draft, website: website.value || undefined })
  if (!ok) {
    errors.value = fields.value
    feedback.value = unavailable.value
      ? `We could not take your ${copy.value.item} just now.`
      : message.value || 'Nothing was sent. You can try again with the same details.'
    await focusProblem()
    return
  }

  emit('sent', reference.value)
  await nextTick()
  receipt.value?.focus()
}

async function another() {
  reset()
  feedback.value = ''
  errors.value = {}
  website.value = ''
  emit('another')
  await nextTick()
  root.value?.querySelector<HTMLElement>('fieldset button, fieldset input, fieldset textarea')?.focus()
}

const draftMail = computed(() => `mailto:${site.contact.email}?subject=${encodeURIComponent(props.subject)}&body=${encodeURIComponent(props.summary)}`)
const draftTelegram = computed(() => `${site.contact.telegram.url}?text=${encodeURIComponent(props.summary)}`)
const followUpSubject = computed(() => `${props.subject} ${reference.value}`)
const followUpMail = computed(() => `mailto:${site.contact.email}?subject=${encodeURIComponent(followUpSubject.value)}`)
const followUpTelegram = computed(() => `${site.contact.telegram.url}?text=${encodeURIComponent(followUpSubject.value)}`)
</script>

<template>
  <div ref="root" class="inquiry-panel sheet" :data-testid="`${copy.test}-panel`">
    <div v-if="status === 'sent'" ref="receipt" role="status" tabindex="-1" class="inquiry-receipt">
      <h2 class="inquiry-title">{{ copy.received }}</h2>
      <p class="receipt-label">Your reference</p>
      <p class="reference" :data-testid="`${copy.test}-reference`">{{ reference }}</p>
      <p class="receipt-detail"><slot name="receipt" /></p>
      <p class="actions">
        <a :href="followUpMail" class="text-link">Email us</a>
        <a v-if="kind !== 'contact'" :href="followUpTelegram" class="text-link" target="_blank" rel="noopener">Message us on Telegram<span class="sr-only"> (opens in a new tab)</span></a>
      </p>
      <button v-if="copy.another" type="button" class="text-link form-another" @click="another">
        {{ copy.another }}
      </button>
    </div>

    <form v-else method="post" novalidate :aria-labelledby="`${copy.prefix}-heading`" :aria-busy="status === 'sending'" @submit.prevent="submit">
      <h2 :id="`${copy.prefix}-heading`" class="inquiry-title">{{ title }}</h2>
      <p v-if="intro" class="inquiry-intro">{{ intro }}</p>
      <p v-if="!ready" class="script-fallback">
        To send this {{ copy.item }} without JavaScript, email
        <a :href="`mailto:${site.contact.email}`" class="text-link">{{ site.contact.email }}</a>.
      </p>

      <fieldset class="inquiry-fields" :disabled="status === 'sending'" :aria-labelledby="`${copy.prefix}-heading`">
        <slot :errors="errors" />
      </fieldset>

      <div class="form-trap" aria-hidden="true">
        <label :for="`${copy.prefix}-website`">Website</label>
        <input :id="`${copy.prefix}-website`" v-model="website" type="text" tabindex="-1" autocomplete="off" maxlength="200">
      </div>

      <div v-if="feedback" ref="formAlert" role="alert" tabindex="-1" class="form-failed" :data-testid="`${copy.test}-error`">
        <p>{{ feedback }}</p>
        <template v-if="unavailable">
          <p>Your details are still here. Try again, or send them directly:</p>
          <p class="fallback-links">
            <a :href="draftMail" class="text-link">{{ kind === 'project' ? 'Email it' : 'Send by email' }}</a>
            <a v-if="kind !== 'contact'" :href="draftTelegram" class="text-link" target="_blank" rel="noopener">Send on Telegram<span class="sr-only"> (opens in a new tab)</span></a>
          </p>
        </template>
      </div>

      <div class="form-foot">
        <button type="submit" class="btn" :data-testid="`${copy.test}-send`" :disabled="!ready || status === 'sending'">
          {{ status === 'sending' ? 'Sending…' : copy.send }}
        </button>
        <NuxtLink to="/privacy-policy" class="text-link">Privacy policy</NuxtLink>
      </div>
    </form>
  </div>
</template>

<style scoped>
/* Keep a usable mail link in the server HTML. Unlike nested markup inside
   noscript, an ordinary paragraph has the same DOM when Vue hydrates it. */
@media (scripting: enabled) { .script-fallback { display: none; } }
.inquiry-panel {
  min-width: 0;
  width: 100%;
  padding: clamp(1.2rem, 3vw, 2.5rem);
}
.inquiry-title {
  font: 480 clamp(1.5rem, 1.3vw + 1.05rem, 2.1rem)/1.15 var(--sans);
  letter-spacing: -0.026em;
}
.inquiry-intro,
.receipt-detail {
  margin-top: 0.65rem;
  color: var(--muted);
  line-height: 1.6;
}
.inquiry-fields {
  min-width: 0;
  margin: 1.6rem 0 0;
  padding: 0;
  border: 0;
}
.inquiry-fields :deep(.form-hint) {
  margin-top: 0.3rem;
  color: var(--muted);
  font-size: 0.875rem;
  line-height: 1.5;
}
.receipt-label {
  margin-top: 1.6rem;
  color: var(--muted);
  font-size: 0.9rem;
}
.reference {
  color: var(--ink);
  font: 500 clamp(1.8rem, 3.4vw, 2.75rem)/1.15 var(--mono);
  letter-spacing: -0.02em;
  overflow-wrap: anywhere;
}
.receipt-detail { overflow-wrap: anywhere; }
.inquiry-receipt .actions { margin-top: 1.2rem; }
.form-another { margin-top: 1.1rem; }
.fallback-links { display: flex; flex-wrap: wrap; gap: 0.5rem 1rem; margin-top: 0.5rem; }
</style>
