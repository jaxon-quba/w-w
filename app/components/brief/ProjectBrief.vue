<script setup lang="ts">
import { listProducts, listServices, site, startPage } from '#content'

const emit = defineEmits<{ sent: [reference: string] }>()
const choices = [
  ...listProducts().map(product => ({ slug: product.slug, label: product.name })),
  ...listServices().map(service => ({ slug: service.slug, label: service.short })),
  { slug: 'not-sure', label: 'Not sure yet' },
]
const labels = new Map(choices.map(choice => [choice.slug, choice.label]))
const form = reactive({ needs: [] as string[], message: '', name: '', email: '', company: '' })
const route = useRoute()
const hydrating = useNuxtApp().isHydrating
let editedInterests = false

function preselect(raw: string | (string | null)[] | null | undefined) {
  if (editedInterests) return
  const slugs = (Array.isArray(raw) ? raw : [raw]).flatMap(value => (value ?? '').split(','))
  form.needs = [...new Set(slugs.map(slug => slug.trim()).filter(slug => labels.has(slug)))]
}

onMounted(() => {
  // Prerendered HTML has no query. Only consult the document URL on initial
  // hydration; after a client-side navigation it may belong to an earlier page.
  if (hydrating && route.query.interest === undefined) {
    const url = loadedUrl()
    if (url.pathname.replace(/\/$/, '') === route.path.replace(/\/$/, '')) {
      preselect(url.searchParams.getAll('interest'))
      return
    }
  }
  preselect(route.query.interest)
})
watch(() => route.query.interest, preselect)

function toggle(slug: string) {
  editedInterests = true
  form.needs = form.needs.includes(slug) ? form.needs.filter(item => item !== slug) : [...form.needs, slug]
}

function validateDetails(): Record<string, string> {
  return form.needs.length ? {} : { 'details.services': 'Choose at least one.' }
}

const getDraft = () => ({
  contact: { name: form.name, email: form.email, company: form.company || undefined },
  details: { services: [...form.needs], message: form.message || undefined },
})
const summary = computed(() => [
  `Interests: ${form.needs.map(slug => labels.get(slug)).join(', ')}`,
  form.message,
  [form.name, form.company].filter(Boolean).join(', '),
  form.email,
].filter(Boolean).join('\n'))
</script>

<template>
  <InquiryPanel
    id="brief"
    class="brief"
    kind="project"
    :title="startPage.formTitle"
    subject="Project brief"
    :summary="summary"
    :get-draft="getDraft"
    :validate-details="validateDetails"
    @another="form.message = ''"
    @sent="emit('sent', $event)"
  >
    <template #default="{ errors }">
      <fieldset
        id="brief-interests"
        class="brief-interests"
        :aria-invalid="errors['details.services'] ? 'true' : undefined"
        :aria-describedby="errors['details.services'] ? 'brief-interests-error' : 'brief-interests-hint'"
        :tabindex="errors['details.services'] ? -1 : undefined"
      >
        <legend class="field-label">What do you need?</legend>
        <p id="brief-interests-hint" class="form-hint">{{ startPage.interestsHint }}</p>
        <div class="brief-choices">
          <button
            v-for="choice in choices"
            :key="choice.slug"
            type="button"
            class="chip"
            :data-interest="choice.slug"
            :aria-pressed="form.needs.includes(choice.slug)"
            @click="toggle(choice.slug)"
          >
            <span class="choice-mark" aria-hidden="true"><Icon v-if="form.needs.includes(choice.slug)" name="ph:check" /></span>
            {{ choice.label }}
          </button>
        </div>
        <p v-if="errors['details.services']" id="brief-interests-error" class="field-error">{{ errors['details.services'] }}</p>
      </fieldset>
      <InquiryField id="brief-message" v-model="form.message" type="textarea" label="Describe your project" optional class="form-block" :maxlength="4000" :error="errors['details.message']" />
      <div class="form-row form-block">
        <InquiryField id="brief-name" v-model="form.name" label="Name" autocomplete="name" :maxlength="120" :error="errors['contact.name']" />
        <InquiryField id="brief-email" v-model="form.email" type="email" label="Work email" autocomplete="email" :maxlength="200" :error="errors['contact.email']" />
      </div>
      <InquiryField id="brief-company" v-model="form.company" label="Company" optional autocomplete="organization" class="form-block" :maxlength="160" :error="errors['contact.company']" />
    </template>
    <template #receipt>
      {{ site.contact.reply }} We’ll write to <strong>{{ form.email }}</strong>. Include your reference if you get in touch first.
    </template>
  </InquiryPanel>
</template>

<style scoped>
.brief { scroll-margin-top: 6rem; }
.brief-interests { min-width: 0; margin: 0; padding: 0; border: 0; }
.brief-choices { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 0.75rem; }
.brief-choices .chip { max-width: 100%; white-space: normal; }
.choice-mark {
  display: inline-grid;
  flex: none;
  width: 1rem;
  height: 1rem;
  place-items: center;
  border: 1px solid currentColor;
  border-radius: 2px;
}
.chip[aria-pressed="true"] .choice-mark { background: var(--blue); color: white; border-color: var(--blue); }
</style>
