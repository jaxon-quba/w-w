<script setup lang="ts">
const props = withDefaults(defineProps<{
  id: string
  label: string
  type?: 'text' | 'email' | 'url' | 'textarea'
  maxlength: number
  optional?: boolean
  autocomplete?: string
  rows?: number
  hint?: string
  error?: string
}>(), { type: 'text', rows: 4, autocomplete: undefined, hint: undefined, error: undefined })
const value = defineModel<string>({ required: true })
const description = computed(() => props.error ? `${props.id}-error` : props.hint ? `${props.id}-hint` : undefined)
</script>

<template>
  <div class="inquiry-field">
    <label :for="id" class="field-label">{{ label }} <span v-if="optional" class="form-optional">(optional)</span></label>
    <textarea
      v-if="type === 'textarea'"
      :id="id"
      v-model="value"
      class="field"
      :name="id"
      :rows="rows"
      :maxlength="maxlength"
      :required="!optional"
      :aria-invalid="error ? 'true' : undefined"
      :aria-describedby="description"
    />
    <input
      v-else
      :id="id"
      v-model="value"
      class="field"
      :type="type"
      :inputmode="type === 'email' || type === 'url' ? type : undefined"
      :name="id"
      :maxlength="maxlength"
      :autocomplete="autocomplete"
      :required="!optional"
      :aria-invalid="error ? 'true' : undefined"
      :aria-describedby="description"
    >
    <p v-if="error" :id="`${id}-error`" class="field-error">{{ error }}</p>
    <p v-else-if="hint" :id="`${id}-hint`" class="form-hint">{{ hint }}</p>
  </div>
</template>

<style scoped>
.inquiry-field { min-width: 0; }
.inquiry-field textarea { resize: vertical; }
</style>
