<script setup lang="ts">
import { site } from '#content'

/** The short contact form: a name, an address to reply to, and a message. */
const form = reactive({ name: '', email: '', company: '', phone: '', message: '' })
const website = ref('')
const errors = ref<Record<string, string>>({})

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
  if (!validate()) return
  const ok = await send({
    type: 'contact',
    contact: { name: form.name, email: form.email, company: form.company || undefined, phone: form.phone || undefined },
    details: { message: form.message },
    website: website.value || undefined,
  })
  if (!ok) {
    const found: Record<string, string> = {}
    if (fields.value['contact.name']) found.name = fields.value['contact.name']
    if (fields.value['contact.email']) found.email = fields.value['contact.email']
    if (fields.value['details.message']) found.message = fields.value['details.message']
    errors.value = found
  }
}

function another() {
  Object.assign(form, { name: '', email: '', company: '', phone: '', message: '' })
  reset()
}

const mailtoHref = computed(() =>
  `mailto:${site.contact.email}?subject=${encodeURIComponent('Message from the website')}&body=${encodeURIComponent(`${form.message}\n\n${form.name}${form.company ? `, ${form.company}` : ''}\n${form.phone}`)}`)
</script>

<template>
  <div>
    <div v-if="status === 'sent'" role="status">
      <span class="sent-icon" aria-hidden="true"><Icon name="ph:check" /></span>
      <h2 class="t-h3 mt-6">
        Message received.
      </h2>
      <p class="mt-3 max-w-md text-muted">
        Thanks for reaching out. We will reply to <strong class="text-fg">{{ form.email }}</strong> within 24 hours on business days.
        <template v-if="reference">
          Your reference is <strong class="text-fg" data-testid="contact-reference">{{ reference }}</strong>.
        </template>
      </p>
      <button type="button" class="btn btn-secondary mt-6" @click="another">
        Send another message
      </button>
    </div>

    <form v-else class="grid gap-4 sm:grid-cols-2" novalidate @submit.prevent="submit">
      <div>
        <label for="contact-name" class="form-label">Name</label>
        <input
          id="contact-name"
          v-model="form.name"
          class="field"
          type="text"
          autocomplete="name"
          maxlength="120"
          required
          :aria-invalid="!!errors.name"
          :aria-describedby="errors.name ? 'contact-name-error' : undefined"
        >
        <p v-if="errors.name" id="contact-name-error" class="form-error" role="alert">
          {{ errors.name }}
        </p>
      </div>
      <div>
        <label for="contact-email" class="form-label">Email</label>
        <input
          id="contact-email"
          v-model="form.email"
          class="field"
          type="email"
          autocomplete="email"
          inputmode="email"
          maxlength="200"
          required
          :aria-invalid="!!errors.email"
          :aria-describedby="errors.email ? 'contact-email-error' : undefined"
        >
        <p v-if="errors.email" id="contact-email-error" class="form-error" role="alert">
          {{ errors.email }}
        </p>
      </div>
      <div>
        <label for="contact-company" class="form-label">Company <span class="font-normal text-faint">(optional)</span></label>
        <input id="contact-company" v-model="form.company" class="field" type="text" autocomplete="organization" maxlength="160">
      </div>
      <div>
        <label for="contact-phone" class="form-label">Phone <span class="font-normal text-faint">(optional)</span></label>
        <input id="contact-phone" v-model="form.phone" class="field" type="tel" autocomplete="tel" inputmode="tel" maxlength="40">
      </div>
      <div class="sm:col-span-2">
        <label for="contact-message" class="form-label">Message</label>
        <textarea
          id="contact-message"
          v-model="form.message"
          class="field"
          rows="6"
          maxlength="5000"
          required
          placeholder="Tell us about your project, its scope and your timeline."
          :aria-invalid="!!errors.message"
          :aria-describedby="errors.message ? 'contact-message-error' : undefined"
        />
        <p v-if="errors.message" id="contact-message-error" class="form-error" role="alert">
          {{ errors.message }}
        </p>
      </div>
      <div class="form-trap" aria-hidden="true">
        <label for="contact-website">Website</label>
        <input id="contact-website" v-model="website" type="text" tabindex="-1" autocomplete="off">
      </div>

      <div v-if="status === 'failed'" class="form-failed sm:col-span-2" role="alert">
        <p class="font-semibold">
          {{ serverMessage }}
        </p>
        <p v-if="unavailable" class="mt-2 flex flex-wrap gap-2">
          <a :href="mailtoHref" class="btn btn-secondary btn-sm">Send by email</a>
          <a :href="site.contact.telegram.url" target="_blank" rel="noopener" class="btn btn-secondary btn-sm">Send on Telegram</a>
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-x-5 gap-y-3 sm:col-span-2">
        <button type="submit" class="btn btn-primary btn-lg" :disabled="status === 'sending'">
          {{ status === 'sending' ? 'Sending…' : 'Send message' }}
          <Icon :name="status === 'sending' ? 'ph:circle-notch' : 'ph:paper-plane-tilt'" :class="{ 'animate-spin': status === 'sending' }" />
        </button>
        <p class="text-sm text-muted">
          We use these details only to reply to you.
          <NuxtLink to="/privacy-policy" class="underline underline-offset-4 hover:text-fg">Privacy policy</NuxtLink>.
        </p>
      </div>
    </form>
  </div>
</template>
