<script setup lang="ts">
import { careers } from '#content'
import type { Role } from '#content'

/**
 * Apply for a role: a name, an address to reply to, and links to an intro
 * video and to the applicant's work. No file uploads; links only.
 */
const props = defineProps<{ role: Role }>()

const form = reactive({
  name: '',
  email: '',
  phone: '',
  video: '',
  linkedin: '',
  x: '',
  github: '',
  resume: '',
  other: '',
  note: '',
})
const website = ref('')
const errors = ref<Record<string, string>>({})

const { status, reference, message: serverMessage, fields, unavailable, send } = useInquiry()

const isLink = (value: string) => /^https?:\/\/[^\s]+\.[^\s]+$/i.test(value.trim())

const LINKS = [
  { key: 'video', label: 'Intro video', hint: 'Under 3 minutes. YouTube unlisted, Loom or Google Drive.', required: false, placeholder: 'https://' },
  { key: 'linkedin', label: 'LinkedIn profile', hint: '', required: true, placeholder: 'https://www.linkedin.com/in/…' },
  { key: 'x', label: 'X profile', hint: '', required: true, placeholder: 'https://x.com/…' },
  { key: 'github', label: 'GitHub profile', hint: '', required: false, placeholder: 'https://github.com/…' },
  { key: 'resume', label: 'Resume or CV', hint: 'A link to a document.', required: false, placeholder: 'https://' },
  { key: 'other', label: 'Anything else', hint: 'Portfolio, blog, a project you are proud of.', required: false, placeholder: 'https://' },
] as const

function validate(): boolean {
  const found: Record<string, string> = {}
  if (form.name.trim().length < 2) found.name = 'Tell us your name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) found.email = 'Enter a valid email address.'
  for (const link of LINKS) {
    const value = form[link.key].trim()
    if (!value && link.required) found[link.key] = `Add your ${link.label}.`
    else if (value && !isLink(value)) found[link.key] = 'Enter a full link, starting with https://'
  }
  errors.value = found
  return Object.keys(found).length === 0
}

async function submit() {
  if (!validate()) {
    await nextTick()
    document.querySelector<HTMLElement>('.application [aria-invalid="true"]')?.focus()
    return
  }
  const links: Record<string, string> = {}
  for (const link of LINKS) {
    const value = form[link.key].trim()
    if (value) links[link.key] = value
  }
  const ok = await send({
    type: 'career',
    contact: { name: form.name, email: form.email, phone: form.phone || undefined },
    details: { role: props.role.title, links, message: form.note || undefined },
    website: website.value || undefined,
  })
  if (!ok) {
    errors.value = Object.fromEntries(Object.entries(fields.value).map(([path, text]) => [path.split('.').pop()!, text]))
  }
}

const telegramHref = computed(() => {
  const text = `Hi! I'd like to apply for "${props.role.title}" at YBX Labs.\n\nIntro video: ${form.video}\nLinkedIn: ${form.linkedin}\nX: ${form.x}\nGitHub: ${form.github}\nResume: ${form.resume}\nAnything else: ${form.other}`
  return `${careers.telegramUrl}?text=${encodeURIComponent(text)}`
})
</script>

<template>
  <div class="application">
    <div v-if="status === 'sent'" role="status">
      <span class="sent-icon" aria-hidden="true"><Icon name="ph:check" /></span>
      <h3 class="t-h3 mt-6">
        Application received.
      </h3>
      <p class="mt-3 max-w-md text-muted">
        Thank you for applying for {{ role.title }}. We read every application and reply to
        <strong class="text-fg">{{ form.email }}</strong>.
        <template v-if="reference">
          Your reference is <strong class="text-fg" data-testid="application-reference">{{ reference }}</strong>.
        </template>
      </p>
    </div>

    <form v-else class="grid gap-4 sm:grid-cols-2" novalidate @submit.prevent="submit">
      <div>
        <label for="apply-name" class="form-label">Name</label>
        <input id="apply-name" v-model="form.name" class="field" type="text" autocomplete="name" maxlength="120" required :aria-invalid="!!errors.name" :aria-describedby="errors.name ? 'apply-name-error' : undefined">
        <p v-if="errors.name" id="apply-name-error" class="form-error" role="alert">
          {{ errors.name }}
        </p>
      </div>
      <div>
        <label for="apply-email" class="form-label">Email</label>
        <input id="apply-email" v-model="form.email" class="field" type="email" autocomplete="email" inputmode="email" maxlength="200" required :aria-invalid="!!errors.email" :aria-describedby="errors.email ? 'apply-email-error' : undefined">
        <p v-if="errors.email" id="apply-email-error" class="form-error" role="alert">
          {{ errors.email }}
        </p>
      </div>

      <div v-for="link in LINKS" :key="link.key">
        <label :for="`apply-${link.key}`" class="form-label">
          {{ link.label }}
          <span v-if="!link.required" class="font-normal text-faint">(optional)</span>
        </label>
        <input
          :id="`apply-${link.key}`"
          v-model="form[link.key]"
          class="field"
          type="url"
          inputmode="url"
          maxlength="500"
          :placeholder="link.placeholder"
          :required="link.required"
          :aria-invalid="!!errors[link.key]"
          :aria-describedby="errors[link.key] ? `apply-${link.key}-error` : link.hint ? `apply-${link.key}-hint` : undefined"
        >
        <p v-if="errors[link.key]" :id="`apply-${link.key}-error`" class="form-error" role="alert">
          {{ errors[link.key] }}
        </p>
        <p v-else-if="link.hint" :id="`apply-${link.key}-hint`" class="mt-1.5 text-sm text-muted">
          {{ link.hint }}
        </p>
      </div>

      <div class="sm:col-span-2">
        <label for="apply-note" class="form-label">Why this role? <span class="font-normal text-faint">(optional)</span></label>
        <textarea id="apply-note" v-model="form.note" class="field" rows="4" maxlength="5000" />
      </div>

      <div class="form-trap" aria-hidden="true">
        <label for="apply-website">Website</label>
        <input id="apply-website" v-model="website" type="text" tabindex="-1" autocomplete="off">
      </div>

      <div v-if="status === 'failed'" class="form-failed sm:col-span-2" role="alert">
        <p class="font-semibold">
          {{ serverMessage }}
        </p>
        <p v-if="unavailable" class="mt-2">
          <a :href="telegramHref" target="_blank" rel="noopener" class="btn btn-secondary btn-sm">Send it on Telegram instead</a>
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-x-5 gap-y-3 sm:col-span-2">
        <button type="submit" class="btn btn-primary btn-lg" :disabled="status === 'sending'">
          {{ status === 'sending' ? 'Sending…' : 'Send application' }}
          <Icon :name="status === 'sending' ? 'ph:circle-notch' : 'ph:paper-plane-tilt'" :class="{ 'animate-spin': status === 'sending' }" />
        </button>
        <a :href="telegramHref" target="_blank" rel="noopener" class="link text-sm">
          Or apply on Telegram <Icon name="ph:arrow-up-right" />
          <span class="sr-only">(opens in a new tab)</span>
        </a>
      </div>
    </form>
  </div>
</template>
