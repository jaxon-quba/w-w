<script setup lang="ts">
import type { BriefPreset } from '#content'

/**
 * The site's button. It is a link when it has somewhere to go, and it opens
 * the "Start a project" brief when `brief` is set (linking to /start as the
 * fallback when scripts are not available).
 */
const props = withDefaults(defineProps<{
  /** A page of this site or a full web address. */
  to?: string
  /** Opens the project brief. Pass a preset to preselect interests. */
  brief?: BriefPreset | boolean
  variant?: 'primary' | 'secondary'
  size?: 'sm' | 'md' | 'lg'
  /** Shows an arrow after the label. */
  arrow?: boolean
  type?: 'button' | 'submit'
  disabled?: boolean
}>(), {
  to: undefined,
  brief: false,
  variant: 'primary',
  size: 'md',
  arrow: true,
  type: 'button',
  disabled: false,
})

const emit = defineEmits<{ click: [event: MouseEvent] }>()

const { open } = useBrief()

const preset = computed(() => (typeof props.brief === 'object' ? props.brief : null))
const isExternal = computed(() => !!props.to && /^(https?:|mailto:|tel:)/.test(props.to))
const opensNewTab = computed(() => !!props.to && /^https?:/.test(props.to))

const classes = computed(() => [
  'btn',
  `btn-${props.variant}`,
  props.size === 'sm' ? 'btn-sm' : props.size === 'lg' ? 'btn-lg' : '',
])

function onBriefClick(event: MouseEvent) {
  emit('click', event)
  // Leave modified clicks alone so "open in new tab" still works.
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  open(preset.value)
}
</script>

<template>
  <!-- A plain link on purpose: the click is ours to handle, and /start is where it goes without scripts. -->
  <a
    v-if="brief"
    v-magnetic="variant === 'primary' ? 0.22 : 0"
    :href="briefHref(preset)"
    :class="classes"
    data-brief-open
    @click="onBriefClick"
  >
    <slot />
    <Icon v-if="arrow" name="ph:arrow-right" class="btn-arrow" />
  </a>

  <a
    v-else-if="to && isExternal"
    :href="to"
    :class="classes"
    :target="opensNewTab ? '_blank' : undefined"
    :rel="opensNewTab ? 'noopener' : undefined"
    @click="emit('click', $event)"
  >
    <slot />
    <Icon v-if="arrow" :name="opensNewTab ? 'ph:arrow-up-right' : 'ph:arrow-right'" class="btn-arrow" />
    <span v-if="opensNewTab" class="sr-only">(opens in a new tab)</span>
  </a>

  <NuxtLink v-else-if="to" :to="to" :class="classes" @click="emit('click', $event)">
    <slot />
    <Icon v-if="arrow" name="ph:arrow-right" class="btn-arrow" />
  </NuxtLink>

  <button v-else :type="type" :class="classes" :disabled="disabled" @click="emit('click', $event)">
    <slot />
    <Icon v-if="arrow" name="ph:arrow-right" class="btn-arrow" />
  </button>
</template>
