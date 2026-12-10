<script setup lang="ts">
import { LOGO_MARK_PATH } from '~/utils/logo'

/** The mark on its own: a folded dart, cut into four. Coloured by `currentColor`. */
defineProps<{ title?: string }>()
</script>

<template>
  <svg viewBox="0 8 155 123" fill="currentColor" :role="title ? 'img' : undefined" :aria-label="title" :aria-hidden="title ? undefined : true">
    <path fill-rule="evenodd" clip-rule="evenodd" :d="LOGO_MARK_PATH" />
  </svg>
</template>
