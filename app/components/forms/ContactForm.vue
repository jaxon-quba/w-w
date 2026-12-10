<script setup lang="ts">
import { site } from '#content'

/** A short message to the team: a name, where to reply, and what it is about. */
const form = reactive({ name: '', email: '', company: '', message: '' })
const website = ref('')
const errors = ref<Record<string, string>>({})
const root = ref<HTMLElement | null>(null)

const { status, reference, message: serverMessage, fields, unavailable, send, reset } = useInquiry()

function validate(): boolean {
  const found: Record<string, string> = {}
  if (form.name.trim().length < 2) found.name = 'Tell us your name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) found.email = 'Enter a valid email address.'
  if (form.message.trim().length < 10) found.message = 'Tell us a little more, at least a sentence.'
  errors.value = found
  return Object.keys(found).length === 0
}

async function submit() {
  if (!validate()) {
    await nextTick()
    root.value?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
    return
  }
  const ok = await send({
    type: 'contact',
    contact: { name: form.name, email: form.email, company: form.company || undefined },
    details: { message: form.message },
    website: website.value || undefined,
  })
  if (!ok) errors.value = Object.fromEntries(Object.entries(fields.value).map(([path, text]) => [path.split('.').pop()!, text]))
}

function another() {
  reset()
  form.message = ''
}

const mailHref = computed(() => `mailto:${site.contact.email}?subject=${encodeURIComponent('Message from the website')}&body=${encodeURIComponent(`${form.message}\n\n${form.name}${form.company ? `, ${form.company}` : ''}\n${form.email}`)}`)
</script>

<template>
  <div ref="root" class="contact-form sheet">
    <div v-if="status === 'sent'" class="form-sent" role="status">
      <p class="t-label text-ink-3">
        Message received
      </p>
      <p class="form-sent-number" data-testid="contact-reference">
        {{ reference }}
      </p>
      <p class="t-body">
        {{ site.contact.reply }} We write to <strong>{{ form.email }}</strong>.
      </p>
      <button type="button" class="form-another" @click="another">
        Send another message
      </button>
    </div>

    <form v-else novalidate @submit.prevent="submit">
      <div class="form-row">
        <div>
          <label class="field-label" for="contact-name">Name</label>
          <input id="contact-name" v-model="form.name" class="field" type="text" autocomplete="name" maxlength="120" :aria-invalid="errors.name ? 'true' : undefined" :aria-describedby="errors.name ? 'contact-name-error' : undefined">
          <p v-if="errors.name" id="contact-name-error" class="field-error">
            {{ errors.name }}
          </p>
        </div>
        <div>
          <label class="field-label" for="contact-email">Email</label>
          <input id="contact-email" v-model="form.email" class="field" type="email" autocomplete="email" inputmode="email" maxlength="200" :aria-invalid="errors.email ? 'true' : undefined" :aria-describedby="errors.email ? 'contact-email-error' : undefined">
          <p v-if="errors.email" id="contact-email-error" class="field-error">
            {{ errors.email }}
          </p>
        </div>
      </div>
      <div class="form-block">
        <label class="field-label" for="contact-company">Company <span class="form-optional">(optional)</span></label>
        <input id="contact-company" v-model="form.company" class="field" type="text" autocomplete="organization" maxlength="160">
      </div>
      <div class="form-block">
        <label class="field-label" for="contact-message">Message</label>
        <textarea id="contact-message" v-model="form.message" class="field" rows="4" maxlength="4000" :aria-invalid="errors.message ? 'true' : undefined" :aria-describedby="errors.message ? 'contact-message-error' : undefined" />
        <p v-if="errors.message" id="contact-message-error" class="field-error">
          {{ errors.message }}
        </p>
      </div>

      <div class="form-trap" aria-hidden="true">
        <label for="contact-website">Website</label>
        <input id="contact-website" v-model="website" type="text" tabindex="-1" autocomplete="off">
      </div>

      <div v-if="status === 'failed'" class="form-failed" role="alert">
        <p>
          <strong>{{ unavailable ? 'We could not take your message just now.' : serverMessage }}</strong>
          <template v-if="unavailable">
            Nothing is lost:
            <a :href="mailHref" class="link">send it by email</a>.
          </template>
        </p>
      </div>

      <div class="form-foot">
        <button type="submit" class="btn" :disabled="status === 'sending'">
          {{ status === 'sending' ? 'Sending' : 'Send message' }} <Icon name="ph:arrow-right" class="btn-arrow" />
        </button>
        <p class="t-small text-ink-2">
          Used only to reply to you.
          <NuxtLink to="/privacy-policy" class="link">
            Privacy
          </NuxtLink>
        </p>
      </div>
    </form>
  </div>
</template>
