<script setup lang="ts">
import { careersPage, type Role } from '#content'

const props = defineProps<{ role: Role }>()
const form = reactive({ name: '', email: '', linkedin: '', x: '', video: '', github: '', resume: '', other: '', note: '' })
const links = [
  { key: 'linkedin', label: 'LinkedIn profile', required: true, hint: '' },
  { key: 'x', label: 'X profile', required: true, hint: '' },
  { key: 'github', label: 'GitHub profile', required: false, hint: '' },
  { key: 'resume', label: 'Resume or CV', required: false, hint: 'Share a link to the document.' },
  { key: 'video', label: 'Intro video', required: false, hint: 'Under three minutes. A private link is fine if we can open it.' },
  { key: 'other', label: 'Other work', required: false, hint: 'A portfolio, article or project.' },
] as const
function validateDetails(): Record<string, string> {
  const found: Record<string, string> = {}
  for (const link of links) {
    const value = form[link.key].trim()
    const path = `details.links.${link.key}`
    if (!value && link.required) found[path] = `Add your ${link.label}.`
    else if (value && !/^https?:\/\/[^\s]+\.[^\s]+$/i.test(value)) found[path] = 'Enter a full link, starting with https://'
  }
  return found
}
const getDraft = () => ({
  contact: { name: form.name, email: form.email },
  details: {
    role: props.role.title,
    links: Object.fromEntries(links.filter(link => form[link.key].trim()).map(link => [link.key, form[link.key].trim()])),
    message: form.note || undefined,
  },
})
const summary = computed(() => [
  `Application for ${props.role.title}`,
  form.name,
  form.email,
  ...links.filter(link => form[link.key].trim()).map(link => `${link.label}: ${form[link.key].trim()}`),
  form.note,
].filter(Boolean).join('\n'))
</script>

<template>
  <InquiryPanel
    class="application"
    kind="career"
    title="Apply for this role"
    :intro="careersPage.applicationIntro"
    :subject="`Application: ${role.title}`"
    :summary="summary"
    :get-draft="getDraft"
    :validate-details="validateDetails"
  >
    <template #default="{ errors }">
      <div class="form-row">
        <InquiryField id="apply-name" v-model="form.name" label="Name" autocomplete="name" :maxlength="120" :error="errors['contact.name']" />
        <InquiryField id="apply-email" v-model="form.email" type="email" label="Email" autocomplete="email" :maxlength="200" :error="errors['contact.email']" />
      </div>
      <div class="form-row form-block">
        <InquiryField
          v-for="link in links"
          :id="`apply-${link.key}`"
          :key="link.key"
          v-model="form[link.key]"
          type="url"
          :label="link.label"
          :optional="!link.required"
          :hint="link.hint"
          :maxlength="500"
          :error="errors[`details.links.${link.key}`]"
        />
      </div>
      <InquiryField id="apply-note" v-model="form.note" type="textarea" label="A note for the team" optional class="form-block" :rows="3" :maxlength="3000" :error="errors['details.message']" />
    </template>
    <template #receipt>
      Thank you for applying for {{ role.title }}. We’ll reply to <strong>{{ form.email }}</strong>. Include this reference if you have a question about your application.
    </template>
  </InquiryPanel>
</template>
