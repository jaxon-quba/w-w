<script setup lang="ts">
import { contactPage, site } from '#content'

const form = reactive({ name: '', email: '', company: '', message: '' })
const getDraft = () => ({
  contact: { name: form.name, email: form.email, company: form.company || undefined },
  details: { message: form.message },
})
function validateDetails(): Record<string, string> {
  return form.message.trim().length >= 10 ? {} : { 'details.message': 'Tell us a little more, at least a sentence.' }
}
const summary = computed(() => [
  form.message,
  [form.name, form.company].filter(Boolean).join(', '),
  form.email,
].filter(Boolean).join('\n'))
</script>

<template>
  <InquiryPanel
    class="contact-form"
    kind="contact"
    :title="contactPage.formTitle"
    subject="Message from the website"
    :summary="summary"
    :get-draft="getDraft"
    :validate-details="validateDetails"
    @another="form.message = ''"
  >
    <template #default="{ errors }">
      <div class="form-row">
        <InquiryField id="contact-name" v-model="form.name" label="Name" autocomplete="name" :maxlength="120" :error="errors['contact.name']" />
        <InquiryField id="contact-email" v-model="form.email" type="email" label="Email" autocomplete="email" :maxlength="200" :error="errors['contact.email']" />
      </div>
      <InquiryField id="contact-company" v-model="form.company" label="Company" optional autocomplete="organization" class="form-block" :maxlength="160" :error="errors['contact.company']" />
      <InquiryField id="contact-message" v-model="form.message" type="textarea" label="Message" class="form-block" :rows="5" :maxlength="4000" :error="errors['details.message']" />
    </template>
    <template #receipt>
      {{ site.contact.reply }} We’ll write to <strong>{{ form.email }}</strong>. Keep this reference if you’d like to follow up.
    </template>
  </InquiryPanel>
</template>
