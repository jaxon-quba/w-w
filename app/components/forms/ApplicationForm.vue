<script setup lang="ts">
import { site } from '#content'
import type { Role } from '#content'

/**
 * Apply for a role: a name, an address to reply to, and links to an intro
 * video and to the applicant's work. No file uploads; links only.
 */
const props = defineProps<{ role: Role }>()

const form = reactive({ name: '', email: '', video: '', linkedin: '', x: '', github: '', resume: '', other: '', note: '' })
const website = ref('')
const errors = ref<Record<string, string>>({})
const root = ref<HTMLElement | null>(null)

const { status, reference, message: serverMessage, fields, unavailable, send } = useInquiry()

const isLink = (value: string) => /^https?:\/\/[^\s]+\.[^\s]+$/i.test(value.trim())

const LINKS = [
  { key: 'video', label: 'Intro video', hint: 'Under 3 minutes. YouTube unlisted, Loom or Google Drive.', required: false },
  { key: 'linkedin', label: 'LinkedIn profile', hint: '', required: true },
  { key: 'x', label: 'X profile', hint: '', required: true },
  { key: 'github', label: 'GitHub profile', hint: '', required: false },
  { key: 'resume', label: 'Resume or CV', hint: 'A link to a document.', required: false },
  { key: 'other', label: 'Anything else', hint: 'Portfolio, blog, a project you are proud of.', required: false },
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
    root.value?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
    return
  }
  const links: Record<string, string> = {}
  for (const link of LINKS) {
    const value = form[link.key].trim()
    if (value) links[link.key] = value
  }
  const ok = await send({
    type: 'career',
    contact: { name: form.name, email: form.email },
    details: { role: props.role.title, links, message: form.note || undefined },
    website: website.value || undefined,
  })
  if (!ok) errors.value = Object.fromEntries(Object.entries(fields.value).map(([path, text]) => [path.split('.').pop()!, text]))
}

const telegramHref = computed(() => {
  const text = `Hi! I'd like to apply for "${props.role.title}" at YBX Labs.\n\nIntro video: ${form.video}\nLinkedIn: ${form.linkedin}\nX: ${form.x}\nGitHub: ${form.github}\nResume: ${form.resume}\nAnything else: ${form.other}`
  return `${site.contact.telegram.url}?text=${encodeURIComponent(text)}`
})
</script>

<template>
  <div ref="root" class="application sheet">
    <div v-if="status === 'sent'" class="form-sent" role="status">
      <p class="t-label text-ink-3">
        Application received
      </p>
      <p class="form-sent-number" data-testid="application-reference">
        {{ reference }}
      </p>
      <p class="t-body">
        Thank you for applying for {{ role.title }}. We read every application and reply to <strong>{{ form.email }}</strong>.
      </p>
    </div>

    <form v-else novalidate @submit.prevent="submit">
      <p class="t-label">
        Apply for this role
      </p>
      <div class="form-row form-block">
        <div>
          <label class="field-label" for="apply-name">Name</label>
          <input id="apply-name" v-model="form.name" class="field" type="text" autocomplete="name" maxlength="120" :aria-invalid="errors.name ? 'true' : undefined" :aria-describedby="errors.name ? 'apply-name-error' : undefined">
          <p v-if="errors.name" id="apply-name-error" class="field-error">
            {{ errors.name }}
          </p>
        </div>
        <div>
          <label class="field-label" for="apply-email">Email</label>
          <input id="apply-email" v-model="form.email" class="field" type="email" autocomplete="email" inputmode="email" maxlength="200" :aria-invalid="errors.email ? 'true' : undefined" :aria-describedby="errors.email ? 'apply-email-error' : undefined">
          <p v-if="errors.email" id="apply-email-error" class="field-error">
            {{ errors.email }}
          </p>
        </div>
      </div>
      <div class="form-links">
        <div v-for="link in LINKS" :key="link.key">
          <label class="field-label" :for="`apply-${link.key}`">{{ link.label }} <span v-if="!link.required" class="form-optional">(optional)</span></label>
          <input
            :id="`apply-${link.key}`"
            v-model="form[link.key]"
            class="field"
            type="url"
            inputmode="url"
            placeholder="https://"
            maxlength="500"
            :aria-invalid="errors[link.key] ? 'true' : undefined"
            :aria-describedby="errors[link.key] ? `apply-${link.key}-error` : link.hint ? `apply-${link.key}-hint` : undefined"
          >
          <p v-if="errors[link.key]" :id="`apply-${link.key}-error`" class="field-error">
            {{ errors[link.key] }}
          </p>
          <p v-else-if="link.hint" :id="`apply-${link.key}-hint`" class="form-hint">
            {{ link.hint }}
          </p>
        </div>
      </div>
      <div class="form-block">
        <label class="field-label" for="apply-note">A note <span class="form-optional">(optional)</span></label>
        <textarea id="apply-note" v-model="form.note" class="field" rows="3" maxlength="3000" />
      </div>

      <div class="form-trap" aria-hidden="true">
        <label for="apply-website">Website</label>
        <input id="apply-website" v-model="website" type="text" tabindex="-1" autocomplete="off">
      </div>

      <div v-if="status === 'failed'" class="form-failed" role="alert">
        <p>
          <strong>{{ unavailable ? 'We could not take your application just now.' : serverMessage }}</strong>
          <template v-if="unavailable">
            Nothing is lost:
            <a :href="telegramHref" class="link" target="_blank" rel="noopener">send the same links on Telegram</a>.
          </template>
        </p>
      </div>

      <div class="form-foot">
        <button type="submit" class="btn" :disabled="status === 'sending'">
          {{ status === 'sending' ? 'Sending' : 'Send application' }} <Icon name="ph:arrow-right" class="btn-arrow" />
        </button>
        <p class="t-small text-ink-2">
          Used only for this application.
          <NuxtLink to="/privacy-policy" class="link">
            Privacy
          </NuxtLink>
        </p>
      </div>
    </form>
  </div>
</template>
